/* Dieta Fácil 3.0 · integridad de planes y copias locales.
 * No modifica datos del catálogo, recetas ni cálculos del motor 2.9.
 */
(()=>{'use strict';
 const cleanObject=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const num=x=>x===null||x===undefined||x===''?null:Number(x);
 const validHour=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
 const modeOf=x=>({'Por recetas':'recetas','Por alimentos':'alimentos','Ayuno intermitente':'ayuno','Keto':'keto'})[x]||null;
 const round=x=>Math.round(x*10)/10;
 function fingerprint(info){
  const p=cleanObject(info.profile),g=cleanObject(info.goal),c=cleanObject(info.config);
  const selected=c.suplementos==='con'&&Array.isArray(c.seleccion)?[...new Set(c.seleccion.map(String))].sort():[];
  const products=cleanObject(c.productos);
  const supplements=Object.fromEntries(selected.filter(x=>x!=='creatina').map(k=>[k,Object.fromEntries(['kcal','proteinas','hidratos','grasas'].map(f=>[f,num(cleanObject(products[k])[f])]))]));
  for(const k of selected){const r=products[k];if(r&&(['modo','momento','cantidad'].some(x=>r[x]!=null)||k==='creatina'&&['kcal','proteinas','hidratos','grasas'].some(x=>Number(r[x])>0))){supplements[k]={...supplements[k],...Object.fromEntries(['modo','momento','cantidad'].filter(x=>r[x]!=null).map(x=>[x,String(r[x])]))};if(k==='creatina')for(const x of ['kcal','proteinas','hidratos','grasas'])supplements[k][x]=num(r[x])||0;}}
  const fasting=info.mode==='ayuno',t=cleanObject(info.fastTime);
  return JSON.stringify({
   profile:{edad:num(p.edad),peso:num(p.peso),altura:num(p.altura),sexo:String(p.sexo||''),actividad:String(p.actividad||''),restricciones:[...new Set((Array.isArray(p.restricciones)?p.restricciones:[]).map(String))].sort()},
   goal:{calorias:num(g.calorias),objetivo:String(g.objetivo||'')},
   config:{dias:num(c.dias)||7,tomas:num(c.tomas)||3,suplementos:String(c.suplementos||'sin'),alimentacion:String(c.alimentacion||'mediterranea'),contabilizacion:String(c.contabilizacion||'fuera'),seleccion:selected,productos:supplements},
   mode:String(info.mode||'recetas'),style:info.mode==='recetas'||(fasting&&info.fastMode!=='alimentos')?String(info.style||'economicas'):null,
   fastMode:fasting?String(info.fastMode||'recetas'):null,fastTime:fasting?{start:String(t.start||''),end:String(t.end||'')}:null
  });
 }
 function planMatches(plan,info){
  if(!plan||!['MOTOR_29','MOTOR_29_BASE_30','MOTOR_29_BASE_38','MOTOR_29_KETO_EXPERIMENTAL'].includes(plan.procedencia))return false;
  if(num(plan.objetivo?.calorias)!==num(info.goal?.calorias)||num(plan.configuracion?.dias)!==(num(info.config?.dias)||7)||num(plan.configuracion?.tomas)!==(num(info.config?.tomas)||3)||plan.modalidad!==info.mode)return false;
  return typeof plan.calculoFirma==='string'&&plan.calculoFirma===fingerprint(info);
 }
 // Formatos orientativos, no inventario ni precios de un supermercado. Solo identidades explícitas.
 const shopNumber=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:2});
 const shopNorm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function packChoice(required,sizes){
  // Todos los tamaños de una regla son múltiplos del menor paso común.
  // Minimizar exceso de cantidad primero, número de envases después.
  const step=sizes.reduce((a,b)=>{while(b){const t=a%b;a=b;b=t}return a});
  const target=Math.ceil(required/step-1e-9),max=target+Math.max(...sizes)/step;
  if(!Number.isFinite(max)||max>100000)return null;
  const dp=Array(max+1).fill(null);dp[0]=sizes.map(()=>0);
  for(let i=1;i<=max;i++)for(let j=0;j<sizes.length;j++){
   const prev=dp[i-sizes[j]/step];if(!prev)continue;
   const next=prev.slice();next[j]++;
   if(!dp[i]||next.reduce((a,b)=>a+b,0)<dp[i].reduce((a,b)=>a+b,0))dp[i]=next;
  }
  for(let i=target;i<=max;i++)if(dp[i])return {total:i*step,counts:dp[i]};
  return null;
 }
 function purchaseAdvice(row){
  const k=row.foodKey,q=row.grams,u=row.unit;
  let sizes=null,kind='',packUnit=u,basis='',note='',needed=q;
  if(k==='egg'&&u==='g'){sizes=[12,6];kind='egg';packUnit='ud.';needed=q/50;basis='≈ '+Math.ceil(needed-1e-9)+' huevos';note='Referencia: 50 g comestibles por huevo. Comprueba el tamaño.';}
  else if(['milk_semi','milk','milk_2pct','soy_milk'].includes(k)&&u==='ml'){sizes=[1000,500];kind='brik';}
  else if(['yogurt_plain','yogurt','greek_yogurt','yogurt_greek','goat_yogurt','soy_yogurt'].includes(k)&&u==='g'){sizes=[750,500,125];kind='yogur';note='Referencia: unidades de 125 g; comprueba el envase.';}
  else if(k==='tuna_water'&&u==='g'){sizes=[180,60];kind='lata';note='Referencia: 60 g escurridos por lata. Comprueba el peso escurrido.';}
  else if(['rice_dry','rice_raw','pasta_dry','oats_dry','oats'].includes(k)&&u==='g'){sizes=[1000,500];kind='paquete';}
  else if(['chickpeas_cooked','lentils_cooked','beans_cooked'].includes(k)&&u==='g'){sizes=[400,200];kind='bote';note='Referencia de peso cocido/escurrido. Comprueba la etiqueta; no equivale al peso en seco.';}
  else if(['potato','sweet_potato','apple','pear','banana','orange','kiwi','strawberry','peach','clementine','avocado','tomato','carrot','onion','zucchini','bell_pepper','lettuce','broccoli','green_beans','cucumber','mushrooms','spinach','pumpkin','leek','eggplant','cauliflower','chard','asparagus','chicken_raw','turkey_raw','beef','pork_loin_raw','pork_leg','pork_tenderloin','hake','pollock','blue_whiting'].includes(k)&&u==='g'){
   const step=k==='potato'?(q>=500?250:100):q>=200?50:10,total=Math.ceil(q/step-1e-9)*step;
   return {purchaseText:'≈ '+(total>=1000?shopNumber(total/1000)+' kg':shopNumber(total)+' g')+' al peso',purchaseNote:'Peso neto; añade margen si hay piel, huesos o mermas.',purchaseQuantity:total,purchaseUnit:'g',purchaseBasis:'neto orientativo'};
  }
  else if(['milk_semi','milk','milk_2pct','soy_milk'].includes(k)&&u==='g')return {purchaseText:'Según envase',purchaseNote:'Cantidad en gramos; no se convierte a ml sin densidad fiable.'};
  else if(k==='coffee')return {purchaseText:'Según preparación',purchaseNote:'Café preparado: no equivale al peso del café molido.'};
  if(!sizes)return {purchaseText:'Según cantidad neta y envase',purchaseNote:''};
  const choice=packChoice(needed,sizes);if(!choice)return {purchaseText:'Según envase',purchaseNote:'Comprueba el formato disponible.'};
  const quantity=(a,unit)=>a>=1000&&['g','ml'].includes(unit)?shopNumber(a/1000)+' '+(unit==='g'?'kg':'l'):shopNumber(a)+' '+unit;
  const text=choice.counts.map((count,i)=>{if(!count)return '';const size=sizes[i];if(kind==='egg')return count+' '+(count===1?'caja':'cajas')+' de '+size+' huevos';if(kind==='yogur'){const n=size/125;return n===1?count+' '+(count===1?'yogur':'yogures')+' de 125 g':count+' '+(count===1?'pack':'packs')+' de '+n+' yogures';}if(kind==='lata'){const n=size/60;return n===1?count+' '+(count===1?'lata':'latas')+' de 60 g esc.':count+' '+(count===1?'pack':'packs')+' de '+n+' latas (60 g esc./ud.)';}const plural={brik:'briks',paquete:'paquetes',bote:'botes'}[kind];return count+' '+(count===1?kind:plural)+' de '+quantity(size,u)}).filter(Boolean).join(' + ');
  return {purchaseText:text,purchaseNote:note||'Formato de referencia; comprueba disponibilidad y etiqueta.',purchaseQuantity:choice.total,purchaseUnit:packUnit,purchaseBasis:kind==='egg'?'unidades estimadas':k==='tuna_water'?'peso escurrido':kind==='bote'?'peso cocido/escurrido':'cantidad neta de referencia',...(basis?{consumptionApprox:basis}:{}),...(kind!=='egg'?{referenceExtra:Math.round((choice.total-q)*100)/100}:{})};
 }
 function shopping(plan,catalog){
  if(!Array.isArray(plan?.dias))return [];
  const map=new Map(),foods=new Map((catalog?.foods||[]).map(x=>[x.id,x]));
  for(const day of plan.dias)for(const meal of day.tomas||[]){
   if(meal.suplemento)continue;
   for(const ingredient of meal.ingredientes||[]){
    const grams=Number(ingredient.gramos);if(!(grams>0)||!Number.isFinite(grams))continue;
    const id=String(ingredient.id||ingredient.nombre||'');if(!id)continue;
    const f=foods.get(id),foodKey=f?.original||id,unit=ingredient.unidad==='ml'?'ml':'g';
    const raw=String(ingredient.nombre||f?.nombre||id),name=shopNorm(raw),canonical=String(f?.nombre||raw);
    // La referencia nutricional de pasta seca cubre varias formas comerciales: no confundirlas.
    let variant='',label=raw;
    if(foodKey==='pasta_dry'){
     variant=/macarron/.test(name)?'macarrones':/fideua/.test(name)?'fideos para fideuá':/fideos?/.test(name)?'fideos':/espagueti/.test(name)?'espaguetis':'pasta';
     label=variant[0].toUpperCase()+variant.slice(1)+' (en seco)';
    }else if(['rice_dry','rice_raw'].includes(foodKey))label='Arroz (en seco)';
    else if(foodKey==='rice_cooked')label='Arroz cocido';
    else if(foodKey==='pasta_cooked')label='Pasta cocida';
    else if(foodKey==='tuna_water')label='Atún al natural (escurrido)';
    else if(foodKey==='egg')label='Huevos (sin cáscara)';
    else if(foodKey==='milk_semi')label='Leche semidesnatada';
    else if(foodKey==='yogurt_plain')label='Yogur natural entero';
    else if(foodKey==='oats_dry')label='Avena seca';
    else if(foodKey==='potato')label='Patatas (crudas)';
    else if(['chickpeas_cooked','lentils_cooked','beans_cooked'].includes(foodKey))label=canonical;
    // No mezclar masas con volúmenes ni referencias de composición distintas.
    // Distinguir presentaciones explícitas de carne y aceite aunque compartan referencia.
    if(foodKey==='chicken_raw'&&/picad/.test(name)){variant='picada';label='Carne picada de pollo';}
    if(foodKey==='beef'&&/guisar/.test(name)){variant='guisar';label='Ternera para guisar';}
    if(foodKey==='olive_oil'&&/virgen extra/.test(name)){variant='virgen extra';label='Aceite de oliva virgen extra';}
    // Peso seco/cocido explícito, también para referencias CoFID sin identificador original.
    const state=String(ingredient.estadoPeso||'');
    const suffix=/^sec[oa]s?$/.test(state)?'en seco':/^cocid[oa]s?$/.test(state)?'cocido':/^escurrid[oa]s?$/.test(state)?'escurrido':/^crud[oa]s?$/.test(state)?'crudo':state==='desalado'?'desalado':'';
    if(suffix&&!new RegExp(suffix==='en seco'?'sec[oa]':suffix.slice(0,-1)).test(shopNorm(label)))label+=' ('+suffix+')';
    const key=JSON.stringify([id,unit,variant]);
    const line=map.get(key)||{id:key,foodId:id,foodKey,kind:'food',name:label,grams:0,unit};
    if(ingredient.volumenEstimado===true&&unit==='ml')line.volumenEstimado=true;
    if(suffix&&label!==raw&&line.name===raw)line.name=label;
    line.grams+=grams;map.set(key,line);
   }
  }
  const out=[...map.values()].map(x=>{const row={...x,grams:Math.round(x.grams*100)/100};const advice=purchaseAdvice(row);if(row.volumenEstimado)advice.purchaseNote=[advice.purchaseNote,'Volumen aproximado según la equivalencia del recetario (1 g ≈ 1 ml).'].filter(Boolean).join(' ');return {...row,...advice};});
  const active=plan.configuracion?.suplementos==='con'&&Array.isArray(plan.configuracion?.seleccion)?[...new Set(plan.configuracion.seleccion)]:[];
  const days=plan.dias.filter(d=>(d.tomas||[]).some(m=>m.suplemento)||d.extraSuplementos?.suplemento).length;
  const names={proteina:'Batido de proteína',hidratos:'Suplemento de hidratos',creatina:'Creatina'};
  if(days)for(const id of active)if(names[id])out.push({id:'suplemento:'+id,kind:'supplement',name:names[id],grams:null,unit:'según etiqueta',days,displayQuantity:`${plan.configuracion?.productos?.[id]?.cantidad||'Según etiqueta del producto'} · ${days} días de consumo`});
  return out.sort((a,b)=>a.kind===b.kind?a.name.localeCompare(b.name,'es'):a.kind==='food'?-1:1);
 }
 function validateImport(payload,catalog){
  if(!Array.isArray(payload)&&(!payload||typeof payload!=='object'||payload.version!==1))throw Error('Versión de copia incompatible. Se admite el respaldo JSON versión 1.');
  const source=Array.isArray(payload)?payload:payload.menus;
  if(!Array.isArray(source)||source.length>200)throw Error('La copia debe contener como máximo 200 menús.');
  const knownFoods=new Set((catalog?.foods||[]).map(x=>x.id));
  const ketoFoods=new Set(Object.keys(catalog?.ketoUE?.ingredients||{}));
  const validMacro=(x,nullable=false)=>nullable&&x===null||(typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=10000);
  const checkMacros=(x,where)=>{
   if(!x||!['kcal','proteinas','hidratos','grasas'].every(k=>validMacro(x[k],k==='grasas')))throw Error(`${where}: valores nutricionales inválidos.`);
  };
  const validated=[];
  for(let i=0;i<source.length;i++){
   const m=source[i],loc=`Menú ${i+1}`;
   if(!m||typeof m!=='object'||Array.isArray(m))throw Error(`${loc}: registro no válido.`);
   if(typeof m.name!=='string'||!m.name.trim()||m.name.trim().length>70)throw Error(`${loc}: nombre no válido (máximo 70 caracteres).`);
   const mode=modeOf(m.mode),p=m.weekPlan;
   if(!mode||!p||p.version!==3||p.source!=='DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA'||(mode==='keto'?(p.procedencia!=='MOTOR_29_KETO_EXPERIMENTAL'||p.engine!=='2.9-Keto'):!((p.procedencia==='MOTOR_29'&&p.engine==='2.9')||(p.procedencia==='MOTOR_29_BASE_30'&&['3.0-piloto','3.7'].includes(p.engine))||(p.procedencia==='MOTOR_29_BASE_38'&&p.engine==='3.8')))||p.modalidad!==mode)throw Error(`${loc}: motor o procedencia incompatible; los menús de demostración no se pueden importar como dietas calculadas.`);
   const c=cleanObject(p.configuracion),g=cleanObject(p.objetivo),profile=cleanObject(m.profile);
   const days=Number(c.dias),takes=Number(c.tomas),kcal=Number(g.calorias);
   if(![5,7].includes(days)||![3,4,5].includes(takes)||!(kcal>=1200&&kcal<=4000)||m.days!==days||!Array.isArray(p.dias)||p.dias.length!==days)throw Error(`${loc}: duración, tomas u objetivo fuera de límites.`);
   if(!['perder','mantener','ganar'].includes(String(g.objetivo))||!['recetas','alimentos','ayuno','keto'].includes(mode))throw Error(`${loc}: objetivo o modalidad no reconocido.`);
   if(!(Number(profile.edad)>=18&&Number(profile.edad)<=100)||!(Number(profile.peso)>=30&&Number(profile.peso)<=250)||!(Number(profile.altura)>=120&&Number(profile.altura)<=230)||!['hombre','mujer'].includes(profile.sexo)||!Array.isArray(profile.restricciones))throw Error(`${loc}: perfil incompleto o fuera de los límites del motor.`);
   if(!m.objective||num(m.objective.calorias)!==kcal||String(m.objective.objetivo)!==String(g.objetivo)||!m.settings||fingerprint({profile,goal:m.objective,config:m.settings,mode,style:p.estilo,fastMode:m.fastMode||((m.weekKind==='semana_alimentos')?'alimentos':'recetas'),fastTime:m.fastTime})!==fingerprint({profile,goal:g,config:c,mode,style:p.estilo,fastMode:m.fastMode||((m.weekKind==='semana_alimentos')?'alimentos':'recetas'),fastTime:m.fastTime}))throw Error(`${loc}: la configuración guardada no coincide con la usada para calcular el plan.`);
   const kind=mode==='keto'?'keto':(mode==='alimentos'||(mode==='ayuno'&&((m.fastMode||((m.weekKind==='semana_alimentos')?'alimentos':'recetas'))==='alimentos')))?'semana_alimentos':'semana_recetas';
   if(m.weekKind!==kind)throw Error(`${loc}: pantalla o submodo incoherente.`);
   const fm=mode==='ayuno'?(m.fastMode||((m.weekKind==='semana_alimentos')?'alimentos':'recetas')):'recetas';
   if(mode==='ayuno'&&(!['alimentos','recetas'].includes(fm)||!validHour(m.fastTime?.start)||!validHour(m.fastTime?.end)||m.fastTime.start===m.fastTime.end))throw Error(`${loc}: horario de ayuno incorrecto.`);
   if(mode==='ayuno'&&p.protocoloAyuno&&(p.protocoloAyuno.start!==m.fastTime?.start||p.protocoloAyuno.end!==m.fastTime?.end))throw Error(`${loc}: horario distinto del plan calculado.`);
   const pool=mode==='keto'?ketoFoods:knownFoods;
   const foodIndex=new Map((catalog?.foods||[]).map(x=>[x.id,x]));
   for(let d=0;d<days;d++){
    const day=p.dias[d];if(!day||typeof day.dia!=='string'||!Array.isArray(day.tomas)||(p.suplementacionVersion===391?day.tomas.filter(m=>m.distribucion!=='fuera').length!==takes:day.tomas.length!==takes))throw Error(`${loc}: día ${d+1} incompleto.`);
    checkMacros(day.macros,`${loc}, día ${d+1}`);
    const all=[...day.tomas,...(day.extraSuplementos?[day.extraSuplementos]:[])];const totals={kcal:0,proteinas:0,hidratos:0,grasas:0};
    for(const meal of all){
     if(!meal||typeof meal.nombre!=='string'||!meal.nombre.trim()||!Array.isArray(meal.ingredientes)||!Array.isArray(meal.cantidades)||!meal.cantidades.every(x=>typeof x==='string'&&x.length<1000))throw Error(`${loc}, día ${d+1}: comida no válida.`);
     checkMacros(meal.macros,`${loc}, día ${d+1}, comida`);
     if(meal.suplemento){if(meal.id!=='supp')throw Error(`${loc}: suplemento no reconocido.`)}
     else{
      if(!meal.ingredientes.length)throw Error(`${loc}: comida sin ingredientes.`);
      for(const ing of meal.ingredientes)if(!ing||!pool.has(ing.id)||!validMacro(ing.gramos)||ing.gramos<=0||ing.gramos>6000||typeof ing.nombre!=='string'||!ing.nombre.trim())throw Error(`${loc}: ingrediente o gramaje incorrecto.`);
      if(mode!=='keto'){
       const calories=meal.ingredientes.reduce((sum,ing)=>sum+(Number(foodIndex.get(ing.id)?.macro?.kcal)||0)*ing.gramos/100,0);
       if(Math.abs(calories-meal.macros.kcal)>2.5)throw Error(`${loc}, día ${d+1}: las calorías no concuerdan con los gramos del catálogo.`);
      }
     }
     for(const key of Object.keys(totals))totals[key]=totals[key]===null||meal.macros[key]===null?null:round(totals[key]+meal.macros[key]);
    }
    for(const key of Object.keys(totals))if(totals[key]!==null&&day.macros[key]!==null&&Math.abs(totals[key]-day.macros[key])>2)throw Error(`${loc}, día ${d+1}: suma de ${key} incoherente.`);
   }
   const expectedSig=fingerprint({profile,goal:g,config:c,mode,style:p.estilo,fastMode:fm,fastTime:m.fastTime});
   if(p.calculoFirma&&p.calculoFirma!==expectedSig)throw Error(`${loc}: el plan se generó con datos distintos a los guardados.`);
   const restored=JSON.parse(JSON.stringify(p));restored.calculoFirma=expectedSig;
   validated.push({id:null,name:m.name.trim(),mode:m.mode,goal:String(m.goal||''),days,date:typeof m.date==='string'&&/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(m.date)?m.date:'—',art:kind==='keto'?'keto':mode==='ayuno'?'fasting':kind==='semana_alimentos'?'foods':'recipes',weekKind:kind,week:[],weekPlan:restored,profile:JSON.parse(JSON.stringify(profile)),objective:JSON.parse(JSON.stringify(g)),settings:JSON.parse(JSON.stringify(c)),fastTime:mode==='ayuno'?{start:m.fastTime.start,end:m.fastTime.end}:null,fastMode:fm,style:p.estilo||'economicas'});
  }
  return validated;
 }
 window.DF3_INTEGRIDAD=Object.freeze({fingerprint,planMatches,shopping,validateImport});
})();
