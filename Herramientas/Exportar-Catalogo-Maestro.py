import sqlite3,json,re,hashlib,shutil,pathlib,unicodedata
p=pathlib.Path(__file__).resolve().parent.parent; d=p/'DietaFacil.Windows/Content'; db=p/'DietaFacil.sqlite'; c=sqlite3.connect(db); c.row_factory=sqlite3.Row
assert c.execute('pragma integrity_check').fetchone()[0]=='ok'; assert not c.execute('pragma foreign_key_check').fetchall()
foods={}; recipes=[]
def norm(s):return ''.join(x for x in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(x)!='Mn')
def makefood(key,name,unit,vals,orig):
 macro=dict(zip(['kcal','proteinas_g','carbohidratos_g','grasas_g'],[round(x,6) for x in vals])); id='df38_'+hashlib.sha256(json.dumps([key,unit,macro],sort_keys=True).encode()).hexdigest()[:16]
 foods[id]={'id':id,'nombre':name,'macro':macro,'unidad':unit,'original':orig,'seleccion_nueva_laboratorio':True};return id
for r in c.execute('select r.*,cl.coleccion_final,cl.familia_id,cl.frecuencia_controlada,cl.prioridad as rank,g.grupo_culinario from recetas r join nutricion_recetas_v1 n on r.id=n.receta_id join clasificacion_recetario cl on r.id=cl.receta_id join grupos_variedad_recetas g on r.id=g.receta_id order by r.id'):
 data=json.loads(r['datos_json']); its=[]
 for i in c.execute('select ci.*,i.texto,a.nombre as aname from calculo_ingredientes ci join ingredientes i using(receta_id,posicion) left join alimentos a on a.id=ci.alimento_id where ci.receta_id=? order by ci.posicion',(r['id'],)):
  q=i['cantidad_base']; assert q>0 and all(i[k] is not None for k in ('kcal','proteinas','hidratos','grasas'))
  txt=i['texto']; name=re.sub(r'\s+\d+(?:[.,]\d+)?\s*(?:g|ml|unidades|unidad)\b.*$','',txt,flags=re.I).strip(); name=name or i['aname'] or txt
  # use exact original name in display, common reference name for shopping
  key=i['alimento_id'] or i['cofid_codigo']; unit=i['unidad_base']; f=makefood(key,i['aname'] or name,unit,[100*i[k]/q for k in ('kcal','proteinas','hidratos','grasas')],i['alimento_id'] or '')
  t=norm(name+' '+(i['aname'] or '')); flags=[]
  for flag,pat in {'carne':r'pollo|pavo|ternera|cerdo|jamon|chorizo|morcilla|panceta|conejo|bacon|carne picada|lomo de cerdo','pescado_marisco':r'pescado|merluza|bacala|abadejo|atun|bonito|salmon|sardin|caballa|boquer|anchoa|gamba|calamar|sepia|mejillon|dorada|lubina','lacteos':r'leche|queso|yogur|cuajada|mantequilla|requeson|mozzarella|kefir','huevo':r'huevo|yema|mayonesa','legumbres_soja':r'garbanzo|lenteja|alubia|judia|guisante|soja|cacahuete','frutos_secos_cacahuete':r'almendra|nuez|nueces|\bpinones?\b|cacahuete|muesli','miel':r'miel'}.items():
   if re.search(pat,t):flags.append(flag)
  if 'bebida de soja' in t and 'lacteos' in flags:flags.remove('lacteos')
  if i['cofid_codigo']=='17-681' and 'carne' not in flags:flags.append('carne')
  # conservative for processed products with uncertain ingredients
  uncertain=bool(re.search(r'galleta|muesli|pan |tortita|tortilla|pisto|caldo|mayonesa|cereales|copos de maiz',t))
  if 'aceite' in t and i['alimento_id']=='olive_oil': bounds=(5,15,5)
  elif i['unidad_original'] in ('unidad','unidades'): step=q/i['cantidad_original'];bounds=(step,min(step*3,max(q,step*2)),step)
  elif re.search(r'arroz seco|arroz.*seco|pasta.*sec|espagueti|macarron|cuscus|avena',t) and not re.search('galleta',t):bounds=(20,100,5)
  elif re.search('patata|boniato',t):bounds=(75,350,25)
  elif re.search('lenteja|garbanzo|alubia|judia pinta',t):bounds=(40,100,5) if re.search('sec',txt,re.I) else (80,250,10)
  elif re.search('pan |^pan$|mollete',t) and not re.search('rallado',t):bounds=(20,120,10)
  elif ('carne' in flags or 'pescado_marisco' in flags) and q>=75 and not re.search('caldo|tinta|chorizo|morcilla|panceta',t):bounds=(75,220,10)
  elif re.search('leche|bebida de soja|yogur|queso fresco batido',t) and q>=100:bounds=(100,300,25)
  elif re.search('copos|muesli|galleta',t):bounds=(20,75,5)
  else:bounds=(q,q,0)
  lo,hi,step=bounds;lo=min(lo,q);hi=max(hi,q)
  its.append(dict(id=f,name=name,q=q,unit=unit,original=txt,originalUnit=i['unidad_original'],originalQty=i['cantidad_original'],lo=lo,hi=hi,step=step,flags=flags,uncertain=uncertain))
 recipes.append(dict(id=r['id'],name=r['nombre'],collection=r['coleccion_final'],family=r['familia_id'],priority=r['rank'],controlled=r['frecuencia_controlada'],group=r['grupo_culinario'],slots=[x[0] for x in c.execute('select toma from tomas_recetario where receta_id=?',(r['id'],))],steps=[data['preparacion']] if isinstance(data['preparacion'],str) else data['preparacion'],items=its))
assert len(recipes)==207 and sum(len(r['items']) for r in recipes)==978
# export calculated economic alternatives as separate variants with same family; only allowed pilot and reajustable via bounded portions
variants=[]
for v in c.execute('select v.*,a.nombre,n.kcal as nk,n.proteinas_g,n.hidratos_declarados_g,n.grasas_g,n.unidad from variantes_economicas_calculadas v join alimentos a on a.id=v.alternativa_id join nutricion_integrada_v1 n on n.alimento_id=a.id'):
 r=next((x for x in recipes if x['id']==v['receta_id']),None)
 if not r:continue
 i=r['items'][v['posicion']];q=v['cantidad_g'];
 if not q or not all(v[k] is not None for k in ('nk','proteinas_g','hidratos_declarados_g','grasas_g')):continue
 # preparation text may explicitly mention original; use simple literal replacement or omit variant if cannot adapt reliably
 orig=i['name']; new=v['nombre']; name=re.sub(re.escape(orig),new,r['name'],flags=re.I)
 # skip if dish title cannot be adapted or complex/unclear preparation
 if name==r['name']:continue
 steps=[re.sub(re.escape(orig),new,s,flags=re.I) for s in r['steps']]
 if steps==r['steps']:continue
 # exported separately for future user-driven substitutions; not silently applied in pilot
 variants.append(dict(recipe=r['id'],position=v['posicion'],alternative=v['alternativa_id'],quantity=q,name=name))
(d/'catalogo_maestro_38_EXPORTACION_REVISION.js').write_text('window.DF38_MASTER='+json.dumps({'recipes':recipes,'foods':list(foods.values()),'alternatives':variants},ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print('Export',len(recipes),len(foods),len(variants)); print('slots', {k:sum(k in x['slots'] for x in recipes) for k in ['desayuno','media_manana','almuerzo','merienda','cena']})
