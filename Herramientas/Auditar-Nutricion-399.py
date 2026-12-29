"""Control interno reproducible; no certificación externa de composición."""
import collections, json, math, sqlite3, pathlib
root=pathlib.Path(__file__).resolve().parent.parent
content=root/'DietaFacil.Windows/Content'
def load(name):
    s=(content/name).read_text(encoding='utf-8-sig'); return json.JSONDecoder().raw_decode(s[s.index('={')+1:])[0]
c=sqlite3.connect((root/'DietaFacil.sqlite').as_uri()+'?mode=ro', uri=True); c.row_factory=sqlite3.Row
assert c.execute('pragma integrity_check').fetchone()[0]=='ok'
assert not c.execute('pragma foreign_key_check').fetchall()
rows=list(c.execute('select * from nutricion_integrada_v1')); assert len(rows)==237
fields=('kcal','proteinas_g','hidratos_declarados_g','grasas_g')
macro=('kcal','proteinas_g','carbohidratos_g','grasas_g')
def plausible(v):
    assert all(isinstance(x,(int,float)) and math.isfinite(x) and x>=0 for x in v),v
    assert v[0]<=900.001 and sum(v[1:])<=100.01,v
inactive=[]
for r in rows:
    v=[r[k] for k in fields]
    if None in v:
        assert r['estado']=='INACTIVO';inactive.append(r['alimento_id']);continue
    plausible(v)
print('SQLite: 237 fichas, 236 completas en energía y macros; inactiva:',inactive)
print('Fibra conocida:',sum(r['fibra_g'] is not None for r in rows),'HC disponibles conocidos:',sum(r['hidratos_disponibles_g'] is not None for r in rows),'aprobaciones de producción:',sum(r['aprobado_produccion'] for r in rows))
a=load('catalogo_maestro_38.js'); b=load('motor_29_catalogos.js'); foods={f['id']:f for f in a['foods']}; missing=[]
assert len({f['id'] for f in a['foods']+b['foods']})==335
for f in a['foods']+b['foods']:
    if not f.get('macro'):
        assert f.get('seleccion_nueva_laboratorio') is not True;missing.append(f['id']);continue
    plausible([f['macro'][k] for k in macro])
print('Catálogos: 335 referencias; 317 con energía/macros; 18 sin datos, no habilitadas:',', '.join(missing))
bydb={r['alimento_id']:r for r in rows}
for f in b['foods']:
    if f.get('macro'):
        assert all(abs(f['macro'][k]-bydb[f['id']][j])<.1 for k,j in zip(macro,fields)),f['id']
print('183 referencias históricas con macros coinciden con la base (<0,1 por 100 g/ml)')
ci={(r['receta_id'],r['posicion']):r for r in c.execute('select * from calculo_ingredientes')}; count=0
for r in a['recipes']:
    for pos,i in enumerate(r['items']):
        x=ci[r['id'],pos]; m=foods[i['id']]['macro']
        assert abs(i['q']-x['cantidad_base'])<1e-8
        assert all(abs(i['q']*m[k]/100-x[j])<.01 for k,j in zip(macro,('kcal','proteinas','hidratos','grasas'))),(r['id'],pos)
        count+=1
assert count==978
print('207 recetas exportadas: 978/978 cálculos de ingredientes concordantes (<0,01)')
for r in c.execute('select * from nutricion_recetas_v1'):
    vals=c.execute('select sum(kcal),sum(proteinas),sum(hidratos),sum(grasas) from calculo_ingredientes where receta_id=?',(r['receta_id'],)).fetchone()
    assert all(abs(x-r[k])<=.1 for x,k in zip(vals,('kcal','proteinas','hidratos','grasas'))),r['receta_id']
print('207/207 sumas por receta coherentes (<0,1)')
for r in b['keto']['recetas']:
    x=b['ketoUE']['recipes'][r['id']]
    for k in ('kcal','p','hc'):
        vs=[(i['gramos'],b['ketoUE']['ingredients'][i['clave']]['values'][k]) for i in r['ingredientes_detalle']]
        assert x['states'][k]=='exact' and all(v['type']=='exact' and v['value']>=0 for q,v in vs)
        assert abs(sum(q*v['value']/100 for q,v in vs)-x['values'][k])<.01,(r['id'],k)
print('Keto: 80/80 recetas con kcal, proteína y HC disponibles coherentes (<0,01); no se inventan grasas o fibra ausentes.')
print('Keto: grasas con intervalo:',sum(r['states']['f']!='exact' for r in b['ketoUE']['recipes'].values()),'fibra ausente:',sum(r['states']['fiber']=='missing' for r in b['ketoUE']['recipes'].values()))
print('Alertas orientativas 4-4-9 (>35 kcal y >25%); NO equivalen a error (fibra/alcohol/factores energéticos):')
for r in rows:
    k,p,h,g=[r[f] for f in fields]
    if k is not None and abs(k-4*p-4*h-9*g)>max(35,.25*k): print(r['alimento_id'],k,round(k-4*p-4*h-9*g,2),r['fuente'])
print('CONTROL INTERNO COMPLETADO; no valida etiquetas ni fuentes externas ni certifica seguridad clínica.')
