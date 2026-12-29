/* DIETA FÁCIL 3.0 · Adaptador del motor original Windows 2.9.
   Funciones fuente: líneas 607–665, 672–697, 727–765, 971–1153,
   1263–1284, 1337–1399 del HTML original; conservadas sin cambiar
   su lógica de elegibilidad, composición, ajuste y restricciones.
   Catálogos originales en motor_29_catalogos.js (sin edición).
   No representa validación clínica, alérgenos ni valores UE homologados. */
(()=>{'use strict';
const C=window.DF3_MOTOR29_CATALOGOS;
if(!C)throw Error('No se ha cargado el catálogo original 2.9.');
const REC=C.recipes,FOODS=C.foods;
if(window.DF38_MASTER)FOODS.push(...window.DF38_MASTER.foods.filter(f=>!FOODS.some(x=>x.id===f.id)));
const P=REC.perfiles_uso.filter(x=>x.activo&&x.nutricion&&Number.isFinite(x.nutricion.kcal)&&x.nutricion.kcal>0);
const RF=new Map(P.map(x=>[x.id,x])),FOODMAP=new Map(FOODS.map(x=>[x.id,x]));

// Funciones originales 2.9 líneas 607–665
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const SLOTS={4:[['desayuno','Desayuno',.25],['comida','Comida',.35],['snack2','Merienda',.12],['cena','Cena',.28]],3:[['desayuno','Desayuno',.28],['comida','Comida',.37],['cena','Cena',.35]],5:[['desayuno','Desayuno',.22],['snack1','Media mañana',.10],['comida','Comida',.30],['snack2','Merienda',.10],['cena','Cena',.28]]};
const COLORS={desayuno:'b',snack1:'s',comida:'c',snack2:'s',cena:'d'};
const COL={economica:'ECONÓMICAS',rapida_sencilla:'RÁPIDAS Y SENCILLAS',tradicional_abuela:'TRADICIONAL'};
const EX=[['pescado_marisco','Sin pescado/marisco'],['carne','Sin carne'],['lacteos','Sin lácteos'],['huevo','Sin huevo'],['legumbres_soja','Sin legumbres/soja'],['frutos_secos_cacahuete','Sin frutos secos']];
const ROLE={
 protein:'chicken chicken_raw turkey turkey_raw turkey_sliced_hacendado_est_24g beef pork_loin_raw cooked_ham ham serrano_ham egg egg_white tofu tofu_firm textured_soy_dry tuna tuna_water hake cod white_fish white_fish_raw salmon salmon_cooked sardines smoked_salmon sea_bass ray shrimp mussels cuttlefish clams',
 starch:'rice_cooked rice_dry rice_raw pasta_cooked pasta_dry couscous_cooked quinoa_cooked quinoa_dry potato sweet_potato bread bread_whole whole_wheat_bread rye_bread baguette whole_wheat_wrap wrap corn_tortilla corn corn_cooked oats oats_dry spelt_flakes wholegrain_cereal',
 vegetable:'broccoli spinach tomato tomato_crushed tomato_sauce zucchini carrot bell_pepper pepper onion lettuce cucumber salad_mix salad mixed_veg roasted_veg green_beans pumpkin eggplant mushroom mushrooms cauliflower leek chard cabbage asparagus artichoke beet celery endive garlic spring_onion veg_soup pumpkin_cream peas peas_cooked',
 fruit:'apple banana orange pear strawberry blueberry berries kiwi peach pineapple clementine papaya mango watermelon cherry fig date grape avocado',
 dairy:'milk milk_2pct yogurt yogurt_plain greek_yogurt yogurt_greek fresh_cheese fresh_whipped cottage quark kefir goat_yogurt mozzarella feta cheese ricotta soy_milk soy_yogurt',
 fat:'olive_oil coconut_oil butter avocado olives peanut_butter almond_butter',
 legumes:'lentils_cooked lentils chickpeas_cooked chickpeas beans_cooked beans black_beans broad_beans peas_cooked hummus tofu tofu_firm',
 nuts:'almonds almond almond_butter walnuts hazelnut cashews pistachio macadamia pine_nuts peanut_butter pumpkin_seeds chia sesame'};
const GROUP_BY_ID=new Map();Object.entries(ROLE).forEach(([r,ids])=>ids.split(' ').filter(Boolean).forEach(id=>{if(!GROUP_BY_ID.has(id))GROUP_BY_ID.set(id,r)}));
const MEAT=new Set(ROLE.protein.split(' ').filter(x=>/^(chicken|turkey|beef|pork|ham|cooked_ham|serrano_ham)/.test(x)));
// P2: productos cárnicos catalogados fuera de ROLE.protein; bloquear en vegetariano/vegano.
MEAT.add('pork_lean'); MEAT.add('turkey_bacon');
const FISH=new Set('tuna tuna_water hake cod white_fish white_fish_raw salmon salmon_cooked sardines smoked_salmon sea_bass ray shrimp mussels cuttlefish clams'.split(' '));
const DAIRY=new Set('milk milk_2pct yogurt yogurt_plain greek_yogurt yogurt_greek fresh_cheese fresh_whipped cottage quark kefir goat_yogurt mozzarella feta cheese ricotta comte gruyere parmesan pecorino creme_fraiche butter'.split(' '));
const EGG=new Set(['egg','egg_white']);
const LEGUMES=new Set('green_beans lentils_cooked lentils chickpeas_cooked chickpeas beans_cooked beans black_beans broad_beans peas peas_cooked hummus tofu tofu_firm textured_soy_dry soy_milk soy_yogurt'.split(' '));
const NUTS=new Set(ROLE.nuts.split(' '));
const NUTKEY={pescado_marisco:'pescado',carne:'carne',lacteos:'leche',huevo:'huevo',legumbres_soja:'soja',frutos_secos_cacahuete:'frutos_cascara'};
const TEMPLATES={
 desayuno:[
 [['oats_dry',55],['milk_2pct',220],['banana',110]],
 [['whole_wheat_bread',70],['egg',100],['tomato',100],['olive_oil',5]],
 [['yogurt_plain',220],['oats_dry',50],['strawberry',140],['walnuts',15]],
 [['whole_wheat_bread',70],['fresh_cheese',110],['apple',130]],
 [['soy_yogurt',230],['oats_dry',60],['blueberry',100],['walnuts',12]],
 [['soy_milk',220],['oats_dry',65],['banana',115],['chia',12]]
 ],
 snack:[
 [['apple',175],['almonds',26]],
 [['yogurt_plain',155],['strawberry',150]],
 [['banana',135],['peanut_butter',15]],
 [['pear',165],['walnuts',21]],
 [['soy_yogurt',180],['kiwi',110]],
 [['whole_wheat_bread',50],['fresh_cheese',75]],
 [['orange',180],['pumpkin_seeds',20]]
 ],
 comida:[
 [['chicken_raw',175],['rice_cooked',180],['broccoli',180],['olive_oil',12]],
 [['lentils_cooked',230],['egg',110],['tomato',155],['olive_oil',11]],
 [['salmon_cooked',165],['potato',225],['green_beans',180],['olive_oil',7]],
 [['tofu_firm',210],['quinoa_cooked',185],['zucchini',180],['olive_oil',12]],
 [['pasta_cooked',200],['tuna_water',120],['tomato',150],['olive_oil',12]],
 [['turkey_raw',185],['sweet_potato',215],['salad_mix',160],['olive_oil',12]],
 [['chickpeas_cooked',200],['rice_cooked',130],['spinach',160],['olive_oil',12]]
 ],
 cena:[
 [['egg',130],['spinach',160],['whole_wheat_bread',70],['tomato',125],['olive_oil',10]],
 [['hake',195],['potato',210],['zucchini',180],['olive_oil',12]],
 [['chickpeas_cooked',185],['tomato',165],['cucumber',165],['olive_oil',13]],
 [['chicken_raw',155],['salad_mix',210],['whole_wheat_bread',80],['olive_oil',13]],
 [['tofu_firm',180],['broccoli',195],['rice_cooked',160],['olive_oil',10]],
 [['lentils_cooked',210],['roasted_veg',180],['whole_wheat_bread',50],['olive_oil',9]]
 ]};

// Funciones originales 2.9 líneas 667–667
const SUP_BASE={protein:{enabled:false,kcal:126,p:24,c:3,f:2},carbs:{enabled:false,kcal:200,p:0,c:50,f:0},creatine:{enabled:false,kcal:0,p:0,c:0,f:0}};

// Funciones originales 2.9 líneas 672–681
const fmt=n=>Math.round(n).toLocaleString('es-ES');const dec=n=>(Math.round(n*10)/10).toLocaleString('es-ES');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const sum=(list)=>list.reduce((a,x)=>a+x,0);
const targetSlot=slot=>SLOTS[state.profile.meals].find(x=>x[0]===slot);
const slotCat=slot=>slot.startsWith('snack')?'snack':slot;
const scaleCap=()=>state.profile.meals==='3'?2:1.5;
const scaleFor=(want,base)=>clamp(Math.round(want/base/0.05)*.05,.75,scaleCap());
const metrics=(m,scale=1)=>({kcal:(m?.kcal||0)*scale,p:(m?.proteinas_g||0)*scale,c:(m?.carbohidratos_g||0)*scale,f:(m?.grasas_g||0)*scale});
const add=(a,b)=>({kcal:a.kcal+b.kcal,p:a.p+b.p,c:a.c+b.c,f:a.f+b.f});
const zero=()=>({kcal:0,p:0,c:0,f:0});

// Funciones originales 2.9 líneas 682–697
const SUP_LABELS={protein:'Batido de proteína',carbs:'Batido de hidratos',creatine:'Creatina'};
function activeSupplements(){return Object.entries(state.supplements).filter(([id,s])=>s.enabled).map(([id,s])=>({id,name:SUP_LABELS[id],...s}))}
function supplementTotals(){return activeSupplements().reduce((a,s)=>add(a,{kcal:s.kcal,p:s.p,c:s.c,f:s.f}),zero())}
function foodBudget(){return Math.max(0,state.target-supplementTotals().kcal)}
function hasCaloricShake(){return activeSupplements().some(s=>s.id!=='creatine'&&s.kcal>0)}
// A supplement is attached to the day, never a replacement for a food meal.
function supplementsCountAsIntake(){return false;}
function plannedFoodSlots(){return slots391(SLOTS[state.profile.meals],state.distribution);}
const order391=['desayuno','snack1','comida','snack2','cena'];
function distribution391(opt){
 const c=opt.config||{},base=SLOTS[String(c.tomas||3)], groups=new Map();
 if(!base)throw Error('Número de tomas inválido.');
 for(const key of ['proteina','hidratos','creatina']){if(c.suplementos!=='con'||!c.seleccion?.includes(key))continue;
 const r=c.productos?.[key]||{},mode=key==='creatina'?'aparte':r.modo||c.contabilizacion||'fuera',slot=key==='creatina'?'creatina':r.momento||(mode==='dentro'?'desayuno':'snack2');
 if(!['dentro','fuera','aparte'].includes(mode)||key!=='creatina'&&(mode==='aparte'||!order391.includes(slot)))throw Error('Distribución de suplemento inválida.');
 if(mode==='dentro'&&!base.some(x=>x[0]===slot))throw Error('Selecciona una toma existente para sustituir.');
 const id=mode+':'+slot;const a=groups.get(id)||{mode,slot,items:[]};a.items.push({key,r});groups.set(id,a);
 }
 const d=[...groups.values()];if(base.length-d.filter(x=>x.mode==='dentro').length<2)throw Error('Una sola comida ordinaria requiere revisión nutricional; selecciona más tomas o añade un batido aparte.');return d;
}
function slots391(base,d=[]){const used=new Set(d.filter(x=>x.mode==='dentro').map(x=>x.slot));const a=base.filter(x=>!used.has(x[0])),sum=a.reduce((n,x)=>n+x[2],0);return a.map(x=>[x[0],x[1],x[2]/sum]);}
function render391(real,distribution,opt){
 let extraSuplementos=null;const labels={proteina:'Batido de proteína',hidratos:'Batido de hidratos',creatina:'Creatina'};
 for(const g of distribution){const macros={kcal:0,proteinas:0,hidratos:0,grasas:0};const cantidades=g.items.map(({key,r})=>{for(const k of Object.keys(macros))macros[k]+=Number(r[k]||0);return labels[key]+' · '+(String(r.cantidad||'Según etiqueta del producto'))+' · '+Number(r.kcal||0)+' kcal · P '+Number(r.proteinas||0)+' g · HC '+Number(r.hidratos||0)+' g · G '+Number(r.grasas||0)+' g';});
 const meal={id:'supp',slot:g.slot,toma:g.mode==='aparte'?'Creatina aparte':(HOUSE_LABELS[g.slot]||g.slot)+' · '+(g.mode==='dentro'?'Sustituye una toma':'Toma adicional'),nombre:g.items.map(x=>labels[x.key]).join(' + '),ingredientes:[],cantidades,medidasCaseras:cantidades,pasos:[],macros,suplemento:true,distribucion:g.mode};
 if(g.mode==='aparte')extraSuplementos=meal;else real.push(meal);
 }
 real.sort((a,b)=>order391.indexOf(a.slot)-order391.indexOf(b.slot));
 if(opt.mode==='ayuno'){const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));const start=minutes(opt.fastTime.start),end=minutes(opt.fastTime.end),span=(end-start+1440)%1440;real.forEach((m,i)=>{const t=(start+Math.round(span*(i+.5)/real.length))%1440;m.hora=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');});}
 return extraSuplementos;
}
function supplementSlot(){return 'snack1';}

// Funciones originales 2.9 líneas 727–766
function foodMetrics(f,g){return metrics(f.macro,g/100)}
function foodOk(f){return f&&f.macro&&['kcal','proteinas_g','carbohidratos_g','grasas_g'].every(k=>Number.isFinite(f.macro[k])&&f.macro[k]>=0)&&f.macro.kcal>0}
function isExcludedFood(f){if(!foodOk(f)||DF_BLOCKED_UNSPECIFIED.has(f.id)||f.seleccion_nueva_laboratorio!==true)return true;const id=f.id,p=state.profile;const exclude=new Set(p.exclude);const a=f.alergenos||{};
 const present=k=>String(a[k]||'').startsWith('PRESENTE');
 const meat=MEAT.has(id),fish=FISH.has(id),dairy=DAIRY.has(id)||present('leche'),egg=EGG.has(id)||present('huevo'),nuts=NUTS.has(id)||present('frutos_cascara')||present('cacahuete'),legume=LEGUMES.has(id)||present('soja');
 if(p.diet==='vegetarian'&&(meat||fish))return true;
 if(p.diet==='vegan'&&(meat||fish||dairy||egg||id==='honey'))return true;
 if([...dfIngredientRestrictionKeys(id)].some(k=>exclude.has(k)))return true;
 if(exclude.has('carne')&&meat||exclude.has('pescado_marisco')&&fish||exclude.has('lacteos')&&dairy||exclude.has('huevo')&&egg||exclude.has('legumbres_soja')&&legume||exclude.has('frutos_secos_cacahuete')&&nuts)return true;
 return false;
}
// Seguridad alimentaria P2: las restricciones de receta son solo una primera capa.
// La segunda capa comprueba cada ingrediente; una etiqueta de receta omitida
// nunca debe permitir entrar un alimento que el usuario haya excluido.
function dfIngredientRestrictionKeys(id){
 const f=FOODMAP.get(id), a=f?.alergenos||{};
 const present=k=>String(a[k]||'').startsWith('PRESENTE');
 const out=new Set();
 if(MEAT.has(id))out.add('carne');
 if(FISH.has(id)||present('pescado')||present('crustaceos')||present('moluscos'))out.add('pescado_marisco');
 if(DAIRY.has(id)||present('leche'))out.add('lacteos');
 if(EGG.has(id)||present('huevo'))out.add('huevo');
 if(LEGUMES.has(id)||present('soja'))out.add('legumbres_soja');
 if(NUTS.has(id)||present('frutos_cascara')||present('cacahuete'))out.add('frutos_secos_cacahuete');
 if(id==='honey')out.add('miel');
 return out;
}
function recipeOk(x){
 if(!dfQualifiedRecipe(x))return false;
 const p=state.profile,r=x.restricciones||{},avoided=new Set(p.exclude);
 if(p.diet==='vegetarian'){avoided.add('carne');avoided.add('pescado_marisco')}
 if(p.diet==='vegan'){avoided.add('carne');avoided.add('pescado_marisco');avoided.add('lacteos');avoided.add('huevo');avoided.add('miel')}
 if([...avoided].some(k=>r[k]===true))return false;
 for(const item of x.ingredientes_internos||[]){
  if(!(Number(item.gramos)>0))continue;
  if(!FOODMAP.has(item.ingrediente_id))return false;
  if([...dfIngredientRestrictionKeys(item.ingrediente_id)].some(k=>avoided.has(k)))return false;
 }
 // Las exclusiones no sirven como filtro para alergias ni trazas no evaluadas.
 return true;
}

// Funciones originales 2.9 líneas 775–776
function calculated(){const p=state.profile;const a=Number(p.age),w=Number(p.weight),h=Number(p.height),act=Number(p.activity),goal=Number(p.goal);if(!(a>=18&&a<=100&&w>=30&&w<=250&&h>=120&&h<=230&&act>=1.2&&act<=1.9))return null;
 const bmr=10*w+6.25*h-5*a+(p.sex==='m'?5:-161);const maintenance=bmr*act;const objective=Math.round(maintenance*goal/25)*25;return {bmr,maintenance,objective};}

// Objetivo energético del perfil adulto, sin sustituir el cálculo por un valor de ejemplo.
function energyTargets(p){
 const a=Number(p?.edad),w=Number(p?.peso),h=Number(p?.altura),act={sedentaria:1.2,ligera:1.375,moderada:1.55,alta:1.725,'muy-alta':1.9}[p?.actividad];
 const sex={hombre:'m',mujer:'f'}[p?.sexo];
 if(!sex||!(a>=18&&a<=100&&w>=30&&w<=250&&h>=120&&h<=230&&act>=1.2&&act<=1.9))return null;
 const maintenance=(10*w+6.25*h-5*a+(sex==='m'?5:-161))*act;
 return Object.fromEntries(Object.entries({perder:.85,mantener:1,ganar:1.10}).map(([k,f])=>[k,Math.round(maintenance*f/25)*25]));
}

// Funciones originales 2.9 líneas 971–1153
function dfBalanceRecipeDay(meals,budget){
 const maxScale=scaleCap(),step=.05;
 let total=sum(meals.map(m=>RF.get(m.id).nutricion.kcal*m.scale));
 // Ajuste discreto reversible: cada cambio reduce el error absoluto del día.
 for(let turn=0;turn<400;turn++){
  let best=null,bestError=Math.abs(budget-total);
  const dir=budget>total?1:-1;
  for(let i=0;i<meals.length;i++){
   const m=meals[i],next=Math.round((m.scale+dir*step)*100)/100;
   if(next<.75-1e-8||next>maxScale+1e-8)continue;
   const delta=(next-m.scale)*RF.get(m.id).nutricion.kcal;
   const e=Math.abs(budget-(total+delta));
   if(e<bestError-1e-7){bestError=e;best={i,next,delta};}
  }
  if(!best)break;
  meals[best.i].scale=best.next;total+=best.delta;
 }
 return meals;
}
// Auditoría nutricional: si una combinación no alcanza el presupuesto,
// buscar recetas alternativas de la misma colección y categoría, aptas para
// todas las restricciones. No elevar artificialmente los límites de ración.
function dfReplaceUnderTargetRecipes(meals,budget,history){
 const kcal=m=>RF.get(m.id).nutricion.kcal*m.scale;
 const total=xs=>sum(xs.map(kcal));
 const margin=state.target*.10;
 for(let pass=0;pass<4 && total(meals)<budget-margin;pass++){
  let winning=null,oldGap=Math.abs(budget-total(meals));
  for(let i=0;i<meals.length;i++){
   const slot=meals[i].slot, category=slotCat(slot);
   const used=new Set(meals.filter((_,j)=>j!==i).map(m=>RF.get(m.id).receta_id));
   const available=P.filter(r=>r.coleccion===state.collection&&r.categoria===category&&recipeOk(r)&&!used.has(r.receta_id))
    .sort((a,b)=>b.nutricion.kcal-a.nutricion.kcal).slice(0,8);
   for(const r of available){
    if(r.id===meals[i].id)continue;
    // Un cambio debe mejorar la desviación diaria; priorizar diversidad como desempate.
    const trial=meals.map(m=>({...m}));
    trial[i]={slot,id:r.id,scale:scaleFor(budget/trial.length,r.nutricion.kcal)};
    dfBalanceRecipeDay(trial,budget);
    const gap=Math.abs(budget-total(trial));
    const repetition=history.filter(id=>id===r.receta_id).length;
    if(gap<oldGap-0.5 && (!winning||gap+repetition*.2<winning.gap+winning.repetition*.2)){
     winning={trial,gap,repetition};
    }
   }
  }
  if(!winning)break;
  const prior=meals.map(m=>RF.get(m.id).receta_id);
  meals.splice(0,meals.length,...winning.trial);
  // history contains all meals of this day plus earlier days: replace only
  // this day's trailing entries to keep future diversity scoring consistent.
  const start=history.length-prior.length;
  if(start>=0)for(let j=0;j<meals.length;j++)history[start+j]=RF.get(meals[j].id).receta_id;
 }
 return meals;
}
function dfBuildRecipeWeekCandidate(){const week=[],history=[];for(let d=0;d<7;d++){const used=new Set(),meals=[];for(const [slot,,ratio] of plannedFoodSlots()){
 const candidates=P.filter(r=>r.coleccion===state.collection&&r.categoria===slotCat(slot)&&recipeOk(r)&&!used.has(r.receta_id));
 if(!candidates.length)throw Error(`No hay recetas aptas para ${slotCat(slot)} en esta colección y con las preferencias elegidas. No se han utilizado fichas incompletas ni ingredientes de composición indefinida. Prueba otra colección o revisa tus preferencias; no elijas alimentos incompatibles con tus necesidades.`);
 const t=foodBudget()*ratio;const scored=candidates.map(r=>{const factor=scaleFor(t,r.nutricion.kcal);let score=Math.abs(r.nutricion.kcal*factor-t)/Math.max(t,1);score+=history.filter(id=>id===r.receta_id).length*.27;return {r,factor,score:score+Math.random()*.13}}).sort((a,b)=>a.score-b.score);
 const pick=scored[Math.min(state.generation%5,scored.length-1)];meals.push({slot,id:pick.r.id,scale:pick.factor});used.add(pick.r.receta_id);history.push(pick.r.receta_id);
 }dfBalanceRecipeDay(meals,foodBudget());dfReplaceUnderTargetRecipes(meals,foodBudget(),history);week.push(meals)}return week}
// Revisión técnica opción A: evaluar varias semanas completas dentro de los límites
// de ración existentes. Solo se emplean recetas elegibles; nunca se alteran nutrientes.
// Si ninguna cumple la tolerancia energética, conservar la mejor y mostrar el aviso
// ya existente de desviación, sin presentar una aproximación como objetivo alcanzado.
function buildRecipeWeek(){
 const generation=state.generation, budget=foodBudget();
 let best=null,bestScore=Infinity;
 try{
  for(let attempt=0;attempt<18;attempt++){
   state.generation=generation+attempt;
   const candidate=dfBuildRecipeWeekCandidate();
   const deviations=candidate.map(day=>Math.abs(sum(day.map(m=>RF.get(m.id).nutricion.kcal*m.scale))-budget));
   const outside=deviations.reduce((n,d)=>n+Math.max(0,d-state.target*.10),0);
   const score=outside*1000+sum(deviations);
   if(score<bestScore){bestScore=score;best=candidate;}
   if(outside<0.001&&sum(deviations)/7<state.target*.02)break;
  }
 }finally{state.generation=generation;}
 if(!best)throw Error('No se ha podido generar una semana con perfiles nutricionales elegibles.');
 // Seguridad nutricional: no presentar como menú generado un plan cuyo día más
 // insuficiente quede más de un 10 % por debajo del objetivo, después de agotar
 // las sustituciones y los límites de ración. Para desviaciones menores permanece
 // el aviso visible del 10 %. No se inventan alimentos ni se fuerzan porciones.
 const worstShortfall=Math.max(0,...best.map(day=>budget-sum(day.map(m=>RF.get(m.id).nutricion.kcal*m.scale))));
 if(worstShortfall>state.target*.10+1e-6){
  throw Error('No se ha encontrado una semana suficientemente cercana al objetivo calórico con esta colección, estas restricciones y el número de tomas elegido. No se ha generado un plan demasiado bajo en energía. Prueba 5 tomas, otra colección o revisa los suplementos incluidos en el objetivo.');
 }
 return best;
}
// D01.7.57: ajuste fino solo del modo Por alimentos; preserva los alimentos elegidos
// y el intervalo de ración 0,55x–2,1x del generador anterior.
function dfAdjustFoodPortions(base,items,target){
 const mins=base.map(([,g],i)=>Math.min(items[i].g,Math.max(5,Math.ceil((g*.55-1e-8)/5)*5)));
 const maxs=base.map(([,g],i)=>Math.max(items[i].g,5,Math.floor((g*2.1+1e-8)/5)*5));
 const energy=items.map(x=>FOODMAP.get(x.id).macro.kcal/100);
 for(let i=0;i<items.length;i++)items[i].g=clamp(items[i].g,mins[i],maxs[i]);
 const total=()=>sum(items.map((x,i)=>x.g*energy[i]));
 let actual=total();
 // Mejora el objetivo solo cuando la siguiente variación de 5 g reduce el error.
 for(let step=0;step<450;step++){
  let chosen=-1,delta=0,best=Math.abs(target-actual);
  const direction=target>actual?5:-5;
  for(let i=0;i<items.length;i++){
   const g=items[i].g+direction;
   if(g<mins[i]||g>maxs[i])continue;
   const difference=Math.abs(target-(actual+direction*energy[i]));
   if(difference<best-1e-6){best=difference;chosen=i;delta=direction;}
  }
  if(chosen<0)break;
  items[chosen].g+=delta;actual+=delta*energy[chosen];
 }
 // Ajuste final a gramos enteros (máx. 4 g), sin sobrepasar el rango anterior.
 // Priorizamos alimentos distintos de aceites y grasas para no usar grasa como comodín.
 let candidate=null,best=Math.abs(target-actual);
 for(let i=0;i<items.length;i++){
  if(energy[i]<=0)continue;
  for(let delta=-4;delta<=4;delta++){
   if(!delta)continue;
   const g=items[i].g+delta;
   if(g<mins[i]||g>maxs[i])continue;
   const difference=Math.abs(target-(actual+delta*energy[i]));
   const fat=GROUP_BY_ID.get(items[i].id)==='fat';
   if(difference<best-1e-6||(Math.abs(difference-best)<1e-6&&candidate&&!fat&&candidate.fat)){
    best=difference;candidate={i,delta,fat};
   }
  }
 }
 if(candidate)items[candidate.i].g+=candidate.delta;
 return items;
}

// Combinaciones por alimentos inspiradas en DIETA.pdf: alimentos habituales de supermercado.
// Todos los gramajes son de la ficha correspondiente; arroz/pasta se pesan EN SECO.
// Los suplementos siguen gestionándose mediante la configuración existente.
const DF_EVERYDAY_TEMPLATES=Object.freeze({
 desayuno:[
  [['egg',110],['egg_white',100],['oats_dry',45],['apple',140]],
  [['quark',225],['oats_dry',55],['banana',120],['walnuts',15]],
  [['whole_wheat_bread',90],['egg',110],['turkey_raw',70],['tomato',110]],
  [['egg',110],['egg_white',120],['oats_dry',50],['strawberry',150]],
  [['whole_wheat_bread',80],['egg',110],['tomato',150],['olive_oil',7]],
  [['yogurt_plain',240],['oats_dry',60],['banana',110],['walnuts',16]],
  [['egg',110],['whole_wheat_bread',100],['turkey_raw',90],['tomato',95]]
 ],
 snack:[
  [['quark',225],['banana',110]],
  [['yogurt_plain',230],['apple',160]],
  [['tuna_water',90],['whole_wheat_bread',65]],
  [['yogurt_plain',200],['banana',110],['oats_dry',25]],
  [['egg',110],['whole_wheat_bread',55]],
  [['apple',160],['walnuts',25]],
  [['quark',220],['kiwi',110],['oats_dry',20]]
 ],
 comida:[
  [['chicken_raw',185],['rice_raw',65],['broccoli',200],['olive_oil',12]],
  [['turkey_raw',190],['pasta_dry',85],['tomato_crushed',140],['olive_oil',12]],
  [['chicken_raw',190],['rice_raw',65],['bell_pepper',160],['olive_oil',11]],
  [['chicken_raw',175],['lentils_cooked',235],['carrot',130],['olive_oil',10]],
  [['turkey_raw',185],['rice_raw',70],['mushrooms',175],['olive_oil',12]],
  [['beef',180],['rice_raw',65],['bell_pepper',150],['olive_oil',10]],
  [['chicken_raw',180],['potato',260],['salad_mix',165],['olive_oil',12]]
 ],
 cena:[
  [['hake',220],['potato',260],['salad_mix',160],['olive_oil',12]],
  [['salmon',175],['potato',250],['green_beans',180],['olive_oil',7]],
  [['tuna_water',120],['egg',110],['potato',230],['tomato',140]],
  [['cod',220],['sweet_potato',210],['zucchini',210],['olive_oil',13]],
  [['pork_loin_raw',195],['potato',250],['lettuce',145],['olive_oil',10]],
  [['egg',140],['egg_white',125],['spinach',150],['whole_wheat_bread',95]],
  [['hake',220],['potato',240],['broccoli',170],['olive_oil',13]]
 ]
});

// Motor cotidiano 3.0: raciones discretas y selección de platos completos.
const DF3_EXTRA={
 desayuno:[['Tostadas con tomate y huevo',[['whole_wheat_bread',80],['egg',110],['tomato',140],['olive_oil',10]]],['Avena con yogur y manzana',[['oats_dry',55],['yogurt_plain',250],['apple',160],['walnuts',15]]],['Tortitas de avena y plátano',[['egg',110],['egg_white',110],['oats_dry',50],['banana',115]]],['Tostadas de queso fresco y fruta',[['whole_wheat_bread',90],['fresh_cheese',110],['pear',160],['olive_oil',10]]]],
 snack:[['Yogur con avena y fruta',[['yogurt_plain',125],['oats_dry',25],['apple',160]]],['Tostada de tomate y queso fresco',[['whole_wheat_bread',70],['tomato',100],['fresh_cheese',80]]],['Queso fresco batido con nueces',[['quark',250],['walnuts',15],['banana',115]]]],
 comida:[['Macarrones con ternera y tomate',[['pasta_dry',85],['beef',150],['tomato_crushed',150],['olive_oil',10]]],['Garbanzos con espinacas y huevo',[['chickpeas_cooked',200],['spinach',150],['egg',110],['olive_oil',10],['whole_wheat_bread',35]]],['Lentejas con verduras y arroz',[['lentils_cooked',200],['rice_raw',45],['carrot',100],['tomato_crushed',100],['olive_oil',10]]],['Salmón con patatas y judías verdes',[['salmon',150],['potato',250],['green_beans',150],['olive_oil',10]]],['Pollo con pasta y tomate',[['chicken_raw',180],['pasta_dry',85],['tomato_crushed',150],['olive_oil',10]]]],
 cena:[['Tortilla de patatas con ensalada',[['egg',110],['potato',250],['onion',50],['salad_mix',100],['olive_oil',15]]],['Pollo con verduras y pan integral',[['chicken_raw',175],['zucchini',200],['whole_wheat_bread',70],['olive_oil',10]]],['Ensalada campera con atún y huevo',[['tuna_water',110],['egg',110],['potato',250],['tomato',140],['olive_oil',10]]],['Bacalao con patatas y pimientos',[['cod',200],['potato',250],['bell_pepper',140],['olive_oil',10]]],['Revuelto de champiñones con tostadas',[['egg',110],['egg_white',110],['mushrooms',160],['whole_wheat_bread',70],['olive_oil',10]]]]
};
function df3Limits(id,g){
 if(id==='egg')return [50,150,50];
 if(['apple','banana','pear','kiwi'].includes(id)){const u=DF_EVERYDAY_UNITS[id][1];return [u,2*u,u];}
 if(id==='olive_oil')return [5,20,5];
 if(id==='whole_wheat_bread')return [35,140,35];
 if(id==='tuna_water')return [60,180,60];
 if(id==='yogurt_plain'||id==='yogurt')return [125,250,125];
 if(id==='quark')return [125,375,125];
 if(['rice_raw','rice_dry','pasta_dry','oats_dry'].includes(id))return [20,id==='oats_dry'?90:120,5];
 if(['rice_cooked','pasta_cooked','quinoa_cooked','lentils_cooked','chickpeas_cooked'].includes(id))return [60,280,10];
 if(MEAT.has(id)||FISH.has(id))return [80,250,10];
 if(id==='egg_white')return [50,220,10];
 if(NUTS.has(id))return [5,35,5];
 if(id==='potato'||id==='sweet_potato')return [80,350,10];
 return [Math.max(10,Math.round(g*.55/10)*10),Math.max(20,Math.min(250,Math.round(g*1.35/10)*10)),10];
}
function df3Fit(base,target){
 const bounds=base.map(([id,g])=>df3Limits(id,g));
 const e=base.map(([id])=>FOODMAP.get(id).macro.kcal/100);
 const start=base.map(([id,g],i)=>{const [lo,hi,step]=bounds[i];return clamp(Math.round(g/step)*step,lo,hi)});
 const items=start.slice();const energy=()=>sum(items.map((g,i)=>g*e[i]));
 // Ajuste discreto: penaliza desviaciones de la ración de referencia.
 const score=()=>Math.abs(energy()-target)/Math.max(1,target)+.018*sum(items.map((g,i)=>Math.abs(g-start[i])/Math.max(1,start[i])));
 for(let k=0;k<200;k++){let best=score(),chosen=-1,delta=0;for(let i=0;i<items.length;i++){const [lo,hi,step]=bounds[i];for(const d of [-step,step]){if(items[i]+d<lo||items[i]+d>hi)continue;items[i]+=d;const s=score();items[i]-=d;if(s<best-1e-8){best=s;chosen=i;delta=d}}}if(chosen<0)break;items[chosen]+=delta;}
 return {items:base.map(([id],i)=>({id,g:items[i]})),kcal:energy(),score:score()};
}
// 3.7: cada modalidad usa su propio conjunto de platos, sin mezclar colecciones.
const COMMON=new Set('chicken chicken_raw turkey turkey_raw beef pork_loin_raw pork_lean cooked_ham ham serrano_ham egg egg_white tuna tuna_water hake cod white_fish white_fish_raw salmon salmon_cooked sardines shrimp rice_cooked rice_raw rice_dry pasta_cooked pasta_dry potato sweet_potato whole_wheat_bread bread bread_whole oats_dry broccoli spinach tomato tomato_crushed tomato_sauce zucchini green_beans carrot bell_pepper onion lettuce salad_mix mushrooms apple banana pear kiwi orange strawberry milk milk_2pct yogurt yogurt_plain fresh_cheese quark walnuts almonds olive_oil lentils_cooked chickpeas_cooked beans_cooked peas peas_cooked garlic'.split(' '));
function df37RecipePool(cat){
 const collection=state.collection;
 const rows=P.filter(r=>r.categoria===cat&&recipeOk(r)&&(r.coleccion===collection||r.coleccion==='economica'));
 const seen=new Set();
 return rows.sort((a,b)=>Number(b.coleccion===collection)-Number(a.coleccion===collection)).flatMap(r=>{
  if(seen.has(r.receta_id))return [];
  // Recuperar fichas económicas como reserva, sin alterar sus ingredientes.
  const map=new Map();for(const i of r.ingredientes_internos){if(Number(i.gramos)>0)map.set(i.ingrediente_id,(map.get(i.ingrediente_id)||0)+Number(i.gramos));}
  const base=[...map];if(!base.length||base.length>7||!base.every(([id])=>!isExcludedFood(FOODMAP.get(id))))return [];
  if(/quinoa|tofu|remolacha|cusc[uú]s|soja texturizada/i.test(r.nombre))return [];
  seen.add(r.receta_id);
  const uncommon=base.filter(([id])=>!COMMON.has(id)).length;
  return [{name:r.nombre,base,steps:r.preparacion||[],key:r.receta_id,priority:uncommon*.10+(r.coleccion===collection?0:.18)}];
 });
}
function df37FoodPool(cat){
 const all=[...DF_EVERYDAY_TEMPLATES[cat],...TEMPLATES[cat]];
 return all.map((base,i)=>({name:'',base,steps:[],key:base.map(([id])=>id).sort().join('+'),priority:i<DF_EVERYDAY_TEMPLATES[cat].length?0:.18}));
}
function snapFoods397(day,budget,target){
 const meals=day.map(m=>({...m,items:m.items.map(i=>({...i}))}));
 let total=sum(meals.map(m=>m.kcal));const limit=Math.max(Math.abs(total-budget),target*.035);
 const ids=new Set(['chicken_raw','turkey_raw','pork_loin_raw','hake','cod','salmon_cooked','salmon']);
 for(const m of meals)for(const [j,i] of m.items.entries()){
  if(!ids.has(i.id))continue;const step=DF_EVERYDAY_UNITS[i.id][1],bounds=df3Limits(i.id,m.base[j][1]);
  const next=nearest397(i.g,step,bounds[0],bounds[1]);if(next===null||next===i.g||Math.abs(next-i.g)>i.g*.2||sum(m.items.map(x=>x.g))+next-i.g>850)continue;
  const delta=(next-i.g)*FOODMAP.get(i.id).macro.kcal/100;
  if(Math.abs(total+delta-budget)>Math.min(limit,target*.0498))continue;
  i.g=next;m.kcal+=delta;total+=delta;
 }
 return meals;
}
function df3Week(rescue=false){
 const history=new Map(),week=[];
 const slots=plannedFoodSlots();
 const pools=Object.fromEntries([...new Set(slots.map(([slot])=>slotCat(slot)))].map(cat=>{
  const original=(isRecipesPlan()?df37RecipePool(cat):df37FoodPool(cat));
  const extra=[];
  if(rescue&&foodBudget()>=2400){
   const sides=cat==='desayuno'||cat==='snack'?[['walnuts',20],['yogurt_plain',125],['oats_dry',35],['whole_wheat_bread',35]]:[['whole_wheat_bread',70],['walnuts',20],['yogurt_plain',125],['banana',120]];
   for(const r of original)for(const side of sides){
    if(r.base.some(([id])=>id===side[0]))continue;
    // No pan adicional si ya hay cereal o patata en plato principal.
    if(side[0]==='whole_wheat_bread'&&r.base.some(([id])=>/rice|pasta|potato|bread/.test(id)))continue;
    extra.push({...r,base:[...r.base,side],priority:r.priority+.12});
   }
  }
  return [cat,[...original,...extra].filter(r=>r.base.every(([id])=>FOODMAP.has(id)&&!isExcludedFood(FOODMAP.get(id))))];
 }));
 const fitted=new Map();
 for(let d=0;d<state.planDays;d++){
  let best=null;
  for(let attempt=0;attempt<(rescue?60:14);attempt++){
   const meals=[],used=new Set();
   for(const [slot,,ratio] of slots){
    const cat=slotCat(slot),nominal=foodBudget()*ratio,pool=pools[cat];
    const j=meals.length,remaining=sum(slots.slice(j).map(x=>x[2]));
    const target=rescue?Math.round(Math.max(nominal*.65,Math.min(nominal*1.45,(foodBudget()-sum(meals.map(m=>m.kcal)))*ratio/remaining))/25)*25:nominal;
    if(!pool.length)throw Error('No hay platos compatibles con tus restricciones para '+cat+'.');
    const fitKey=cat+'|'+target;
    if(!fitted.has(fitKey))fitted.set(fitKey,pool.map(r=>({...df3Fit(r.base,target),...r})).filter(r=>sum(r.items.map(i=>i.g))<=850));
    const ranked=fitted.get(fitKey).map(r=>({...r,rank:r.score+r.priority+.14*(history.get(r.key)||0)+(used.has(r.key)?5:0)+.07*Math.random()})).sort((a,b)=>a.rank-b.rank);
    if(!ranked.length)throw Error('No hay raciones razonables para '+cat+'.');
    const pick=ranked[Math.min(attempt%(rescue?5:3),ranked.length-1)];used.add(pick.key);meals.push({...pick,slot,items:pick.items.map(i=>({...i}))});
   }
   const gap=Math.abs(sum(meals.map(m=>m.kcal))-foodBudget());
   const score=gap/Math.max(1,foodBudget())*5+sum(meals.map(m=>m.rank));
   if(gap<=state.target*.05&&(!best||score<best.score))best={meals,score};
   if(best&&gap<=state.target*.05)break;
  }
  if(!best&&!rescue)return df3Week(true);
  if(!best)throw Error('No se puede alcanzar el objetivo con raciones razonables. Revisa las restricciones, las calorías o el número de tomas.');
  for(const m of best.meals)history.set(m.key,(history.get(m.key)||0)+1);
  week.push(snapFoods397(best.meals,foodBudget(),state.target));
 }
 return week;
}

function buildFoodWeek(){const week=[];for(let d=0;d<7;d++){const meals=[];for(const [slot,,ratio] of plannedFoodSlots()){
 const key=slotCat(slot);const source=state.mode==='foods'?DF_EVERYDAY_TEMPLATES:TEMPLATES;
 let templates=source[key].filter(t=>t.every(([id])=>!isExcludedFood(FOODMAP.get(id))));
 // Reutilizar las combinaciones originales de 2.9 si el conjunto de supermercado
 // no tiene opciones para preferencias como vegetariana/vegana. No se inventan alimentos.
 if(!templates.length && source===DF_EVERYDAY_TEMPLATES){
  templates=TEMPLATES[key].filter(t=>t.every(([id])=>!isExcludedFood(FOODMAP.get(id))));
 }
 if(!templates.length)throw Error(`No hay combinaciones sencillas de alimentos suficientemente identificados para ${key} con estas preferencias. Revisa las exclusiones o el tipo de alimentación; no se ignorarán tus restricciones ni se inventarán nutrientes.`);
 const base=templates[(d+state.generation+(slot==='snack2'?3:0))%templates.length];const oldKcal=sum(base.map(([id,g])=>foodMetrics(FOODMAP.get(id),g).kcal));
 const scale=clamp(foodBudget()*ratio/oldKcal,.55,2.1);
 const items=base.map(([id,g])=>({id,g:Math.max(5,Math.round(g*scale/5)*5)}));
 meals.push({slot,items:dfAdjustFoodPortions(base,items,foodBudget()*ratio)});
 }week.push(meals)}return week}
function mealMetrics(m){if(isRecipesPlan()){const r=RF.get(m.id);return metrics(r.nutricion,m.scale)}return m.items.reduce((out,item)=>{const f=FOODMAP.get(item.id);return add(out,foodMetrics(f,item.g))},zero())}

// Funciones originales 2.9 líneas 1162–1180
function dfNiceQuantity(q){
 if(!Number.isFinite(q)||q<=0)return '';
 const n=Math.round(q*4)/4;
 const whole=Math.floor(n), frac=Math.round((n-whole)*4);
 const symbols=['','¼','½','¾'];
 if(n<0.25)return 'un poco de';
 return (whole?String(whole):'')+(frac?(whole?' ':'')+symbols[frac]:'');
}
function dfDomesticScaled(t,scale){
 const raw=String(t||'').trim();
 if(Math.abs(scale-1)<0.025)return raw;
 const fracs={'¼':.25,'½':.5,'¾':.75,'⅓':1/3,'⅔':2/3};
 const match=raw.match(/^(\d+(?:[.,]\d+)?|[¼½¾⅓⅔])\s+(.+)$/);
 if(!match)return raw+' (cantidad ajustada)';
 const base=Object.hasOwn(fracs,match[1])?fracs[match[1]]:Number(match[1].replace(',','.'));
 const q=base*scale;
 const val=dfNiceQuantity(q);
 return (val==='un poco de'?'Una cantidad pequeña de '+match[2]:val+' '+match[2]);
}

// Funciones originales 2.9 líneas 1263–1284
const DF_GENERIC_IDS=Object.freeze({
 mixed_veg:'mezcla de verduras',
 salad_mix:'mezcla de ensalada',
 cheese:'queso semicurado o cheddar',
 veg_soup:'sopa o crema de verduras',
 salad:'ensalada con ficha nutricional genérica',
 roasted_veg:'verduras asadas sin desglose',
 pumpkin_cream:'crema de calabaza sin receta base',
 pumpkin_soup:'crema de calabaza sin ficha nutricional',
 wholegrain_cereal:'cereales integrales sin especificar',
 mixed_fruit:'fruta sin variedad definida',
 mixed_nuts:'frutos secos sin identificar',
 mixed_seeds:'semillas sin identificar',
 fresh_whipped:'queso fresco batido sin referencia nutricional definida'
});
// D01.7.64: cierre conservador del riesgo de ingredientes sin identidad o composición
// suficiente. Exclusión de selección nueva, jamás mutación silenciosa de planes previos.
const DF_BLOCKED_UNSPECIFIED=new Set(Object.keys(DF_GENERIC_IDS));
function dfQualifiedRecipe(r){
 return !!(r&&r.qa_integracion_dev?.elegible_generador_qa===true&&Array.isArray(r.ingredientes_internos)
  &&!r.ingredientes_internos.some(i=>i&&Number(i.gramos)>0&&(DF_BLOCKED_UNSPECIFIED.has(i.ingrediente_id)||FOODMAP.get(i.ingrediente_id)?.seleccion_nueva_laboratorio!==true)));
}

// Funciones originales 2.9 líneas 1337–1399
const DF_EVERYDAY_UNITS=Object.freeze({'egg':['huevo mediano',50],
 'egg_white':['vaso de claras',220],
 'chicken_raw':['filete mediano de pollo',110],
 'turkey_raw':['filete mediano de pavo',110],
 'pork_loin_raw':['filete fino de lomo',80],
 'hake':['filete mediano de merluza',120],
 'cod':['filete mediano de bacalao',120],
 'salmon_cooked':['lomo mediano de salmón',150],
 'salmon':['lomo mediano de salmón',150],
 'tuna_water':['lata de atún escurrida',60],
 'rice_raw':['vaso de arroz en seco',170],
 'rice_dry':['vaso de arroz en seco',170],
 'pasta_dry':['vaso de pasta seca',100],
 'oats_dry':['cucharada sopera de avena',10],
 'potato':['patata mediana',150],
 'sweet_potato':['boniato mediano',200],
 'olive_oil':['cucharada de aceite',10],
 'yogurt_plain':['yogur natural',125],
 'yogurt':['yogur natural',125],
 'quark':['tarrina de queso quark',250],
 'banana':['plátano mediano',115],
 'apple':['manzana mediana',160],
 'kiwi':['kiwi mediano',75],
 'pear':['pera mediana',160],
 'walnuts':['nuez',5],
 'whole_wheat_bread':['rebanada de pan integral',35],
 'broccoli':['puñado grande de brócoli',130],
 'spinach':['puñado de espinacas',60],
 'green_beans':['puñado de judías verdes',120],
 'zucchini':['calabacín mediano',240],
 'chickpeas_cooked':['vaso de garbanzos cocidos',170],
 'lentils_cooked':['vaso de lentejas cocidas',170],
 'tomato':['tomate mediano',140],
 'lettuce':['puñado de lechuga',55],
 'salad_mix':['puñado grande de ensalada',85],
 'strawberry':['puñado de fresas',110],
 'carrot':['zanahoria mediana',90],
 'bell_pepper':['pimiento mediano',140],
 'mushrooms':['puñado de champiñones',100],
 'tomato_crushed':['vaso de tomate triturado',200]});
function dfHomeQuantity(id,grams){
 const hit=DF_EVERYDAY_UNITS[id];if(!hit||!Number.isFinite(grams)||grams<=0)return '';
 const [label,base]=hit;
 const ratio=grams/base;
 const values=[.25,1/3,.5,2/3,.75,1,1.25,1.5,1.75,2,2.5,3,3.5,4,4.5,5,6,7,8,9,10];
 const choices=['egg','yogurt','yogurt_plain','apple','banana','pear','kiwi','chicken_raw','turkey_raw','pork_loin_raw','hake','cod','salmon_cooked','salmon'].includes(id)?[1,2,3,4,5,6,7,8,9,10]:values;
 const v=choices.reduce((a,b)=>Math.abs(b-ratio)<Math.abs(a-ratio)?b:a);
 if(Math.abs(v*base-grams)>grams*(choices===values?.15:.05))return '';
 const plural=label.replace(/^huevo mediano$/,'huevos medianos').replace(/^filete mediano/,'filetes medianos').replace(/^filete fino/,'filetes finos').replace(/^lomo mediano/,'lomos medianos').replace(/^lata de atún escurrida/,'latas de atún escurridas').replace(/^vaso/,'vasos').replace(/^cucharada sopera/,'cucharadas soperas').replace(/^cucharada de/,'cucharadas de').replace(/^patata mediana/,'patatas medianas').replace(/^boniato mediano/,'boniatos medianos').replace(/^yogur natural/,'yogures naturales').replace(/^tarrina/,'tarrinas').replace(/^plátano mediano/,'plátanos medianos').replace(/^manzana mediana/,'manzanas medianas').replace(/^kiwi mediano/,'kiwis medianos').replace(/^pera mediana/,'peras medianas').replace(/^nuez$/,'nueces').replace(/^rebanada/,'rebanadas').replace(/^puñado grande/,'puñados grandes').replace(/^puñado\b/,'puñados').replace(/^calabacín mediano/,'calabacines medianos').replace(/^tomate mediano/,'tomates medianos').replace(/^zanahoria mediana/,'zanahorias medianas').replace(/^pimiento mediano/,'pimientos medianos');
 return '≈ '+dfFraction(v)+' '+(v>1?plural:label);
}
function dfFraction(v){const whole=Math.floor(v),f=v-whole;const fractions=[[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾']];const match=fractions.find(([a])=>Math.abs(a-f)<1e-7);return match?(whole?whole+' ':'')+match[1]:String(round(v)).replace('.',',');}
function dfFoodState(id,name){const n=String(name).toLowerCase();if(/escurrid/.test(n)||id==='tuna_water')return 'escurrido';if(/_dry$|_raw$/.test(id)&&/arroz|pasta|avena|espagueti|fideo/.test(n))return 'seco';if(/_raw$/.test(id)||/crud[oa]/.test(n))return 'crudo';if(/_cooked$/.test(id)||/cocid[oa]/.test(n))return 'cocido';return '';}

const isRecipesPlan=()=>state.mode==='recipes'||state.mode==='fasting'&&state.fastBase==='recipes';
const state={profile:{age:'35',sex:'f',weight:'70',height:'168',activity:'1.55',goal:'1',meals:'3',diet:'normal',exclude:[]},mode:'recipes',fastBase:'recipes',collection:'economica',target:1650,planDays:7,generation:0,supplements:JSON.parse(JSON.stringify(SUP_BASE)),suppArrangement:'extra'};
const DAYS_NAME=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const HOUSE_LABELS={desayuno:'Desayuno',snack1:'Media mañana',comida:'Comida',snack2:'Merienda',cena:'Cena'};
const names=Object.freeze({protein:'Batido de proteína',carbs:'Batido de hidratos',creatine:'Creatina'});
const round=n=>Math.round(n*10)/10;
function mapInputs(opt){
 if(!opt||typeof opt!=='object')throw Error('Faltan datos de configuración.');
 const p=opt.profile||{},goal=opt.goal||{},conf=opt.config||{};
 const sex={hombre:'m',mujer:'f',m:'m',f:'f'}[p.sexo];
 const activity={sedentaria:1.2,ligera:1.375,moderada:1.55,alta:1.725,'muy-alta':1.9}[p.actividad];
 const excluded={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
 const foodType={mediterranea:'normal',vegetariana:'vegetarian',vegana:'vegan'}[conf.alimentacion||'mediterranea'];
 if(!foodType)throw Error(conf.alimentacion==='proteinas'?'El motor 2.9 todavía no tiene un generador específico validado para «Alta en proteínas». Elige Mediterránea/equilibrada u otra modalidad disponible.':'Tipo de alimentación no reconocido.');
 const profile={age:String(p.edad??''),sex,weight:String(p.peso??''),height:String(p.altura??''),activity:String(activity??''),goal:'1',meals:String(conf.tomas||'3'),diet:foodType,exclude:(p.restricciones||[]).map(x=>excluded[x]).filter(Boolean)};
 if(!['3','4','5'].includes(profile.meals))throw Error('Selecciona 3, 4 o 5 tomas.');
 state.profile=profile;const cal=calculated();
 if(!cal||!sex)throw Error('Los datos del perfil están fuera de los límites admitidos por el motor 2.9: edad 18–100, peso 30–250 kg y altura 120–230 cm.');
 const target=Number(goal.calorias);if(!Number.isFinite(target)||target<1200||target>4000)throw Error('El motor admite un objetivo técnico de 1.200–4.000 kcal/día. Revisa tu objetivo diario.');
 state.target=target;state.planDays=Number(conf.dias)===5?5:7;
 state.mode=opt.mode==='ayuno'?'fasting':opt.mode==='alimentos'?'foods':'recipes';
 state.fastBase=opt.fastMode==='alimentos'?'foods':'recipes';
 state.collection={economicas:'rapida_sencilla',rapidas:'rapida_sencilla',tradicionales:'tradicional_abuela','rapidas-sencillas':'rapida_sencilla',tradicional:'tradicional_abuela'}[opt.style]||'rapida_sencilla';
 state.suppArrangement='included';state.distribution=distribution391(opt);
 const selection=new Set(conf.suplementos==='con'&&Array.isArray(conf.seleccion)?conf.seleccion:[]);
 const keys={protein:'proteina',carbs:'hidratos',creatine:'creatina'};
 state.supplements=JSON.parse(JSON.stringify(SUP_BASE));
 for(const [id,key] of Object.entries(keys)){
  const enabled=selection.has(key);const record=conf.productos?.[key]||{};const base=state.supplements[id];base.enabled=enabled;
  if(id==='creatine'&&!conf.productos?.creatina)continue;
  for(const [field,source] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){
   if(!enabled)continue;const raw=id==='creatine'&&(record[source]==null||record[source]==='')?0:record[source];if(raw===null||raw===undefined||raw==='')throw Error('Faltan valores del suplemento '+SUP_LABELS[id]);
   const n=Number(raw);if(!Number.isFinite(n)||n<0||n>1200)throw Error('Valor nutricional de suplemento incorrecto: '+SUP_LABELS[id]);base[field]=n;
  }
 }
 const totals=supplementTotals();
 if(state.suppArrangement==='included'&&totals.kcal>=target*.40)throw Error('Los suplementos incluidos ocupan el 40 % o más del objetivo; revisa la configuración.');
 if(foodBudget()<900)throw Error('El presupuesto restante para alimentos es insuficiente para generar una semana con las reglas actuales.');
 state.generation=Math.max(0,Math.trunc(Number(opt.generation)||0));
 return {calculated:cal,profile,target,conf};
}
function outputRecipe(m){
 const r=RF.get(m.id);if(!r)throw Error('Receta no localizada en el catálogo original: '+m.id);
 const scale=Number(m.scale);const domestic=(r.ingredientes_usuario||r.ingredientes_domesticos||[]).map(s=>dfDomesticScaled(s,scale));
 const ingredients=(r.ingredientes_internos||[]).filter(i=>Number(i.gramos)>0).map(i=>({id:i.ingrediente_id,nombre:i.nombre||FOODMAP.get(i.ingrediente_id)?.nombre||i.ingrediente_id,gramos:round(Number(i.gramos)*scale),estado:FOODMAP.get(i.ingrediente_id)?.estado||'',unidad:'g'}));
 const computed=metrics(r.nutricion,scale);
 return {id:m.id,sourceId:m.id,slot:m.slot,toma:HOUSE_LABELS[m.slot],nombre:r.nombre,raciones:scale,medidasCaseras:domestic,ingredientes:ingredients,
  cantidades:domestic.concat(ingredients.map(i=>i.nombre+': '+i.gramos+' g (cantidad utilizada en el cálculo)')),
  pasos:Array.isArray(r.preparacion)?r.preparacion:[],macros:{kcal:round(computed.kcal),proteinas:round(computed.p),hidratos:round(computed.c),grasas:round(computed.f)},
  comprobacion:'Cálculo procedente de ficha nutricional original 2.9; equivalencias caseras orientativas.', fuente:r.base_nutricional||'', restriccionVerificada:true};
}
function outputFood(m){
 const ingredients=m.items.map(it=>{const f=FOODMAP.get(it.id);if(!f)throw Error('Alimento inexistente: '+it.id);return {id:it.id,nombre:f.nombre,gramos:round(it.g),estado:f.estado||'',unidad:'g'};});
 const metric=ingredients.reduce((out,it)=>add(out,foodMetrics(FOODMAP.get(it.id),it.gramos)),zero());
 const household=ingredients.map(it=>{const h=dfHomeQuantity(it.id,it.gramos);const state=dfFoodState(it.id,it.nombre);const exact=String(it.gramos).replace('.',',')+' g'+(state?' · '+state:'');if(h)return h+' ('+exact+')';if(['egg','chicken_raw','turkey_raw','pork_loin_raw','hake','cod','salmon_cooked','salmon'].includes(it.id))return it.nombre+': '+exact;return masterHomeQuantity({name:it.nombre,original:state,unit:'g'},it.gramos);});
 return {id:'food:'+m.items.map(it=>it.id+'-'+it.g).join('_'),slot:m.slot,toma:HOUSE_LABELS[m.slot],nombre:m.name||ingredients.map(x=>x.nombre.replace(/ (cruda|cocida|natural)$/i,'')).join(' + '),
  ingredientes:ingredients,medidasCaseras:household,cantidades:household,pasos:m.steps||[],macros:{kcal:round(metric.kcal),proteinas:round(metric.p),hidratos:round(metric.c),grasas:round(metric.f)},
  comprobacion:'Composición por alimento del catálogo original 2.9; los alérgenos y las trazas no están certificados.', restriccionVerificada:true};
}
function buildSuppMeal(){const active=activeSupplements();const t=supplementTotals();return {id:'supp',slot:'supp',toma:'Suplementos',nombre:'Suplementos seleccionados',
  ingredientes:active.map(x=>({id:x.id,nombre:x.name,gramos:null,unidad:null})),medidasCaseras:active.map(x=>x.name+' · según etiqueta del producto'),
  cantidades:active.map(x=>x.name+' · según etiqueta del producto'),pasos:[],macros:{kcal:round(t.kcal),proteinas:round(t.p),hidratos:round(t.c),grasas:round(t.f)},
  comprobacion:'Valores aportados manualmente por el usuario; no se verifica la etiqueta ni la composición.', suplemento:true};}
// 3.8: only the 207 calculated recipes from the master SQLite export.

// 3.8.1: final check of actual ingredients, not just the recipe title.
const EXCLUSION_KEYS={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
const MASTER_ITEM_FLAGS=new Map();
for(const r of [...(window.DF38_MASTER?.recipes||[]),...(window.DF38_MASTER?.variants||[])])for(const i of r.items){
 const prev=MASTER_ITEM_FLAGS.get(i.id)||{flags:new Set(),uncertain:false,name:i.name};
 for(const f of i.flags)prev.flags.add(f);prev.uncertain||=!!i.uncertain;MASTER_ITEM_FLAGS.set(i.id,prev);
}
function requestedExclusions(opt){
 const raw=opt?.profile?.restricciones??[];
 if(!Array.isArray(raw)||raw.some(k=>!Object.prototype.hasOwnProperty.call(EXCLUSION_KEYS,k)))throw Error('Exclusión de alimentos no reconocida. Revisa el perfil.');
 const keys=new Set(raw.map(k=>EXCLUSION_KEYS[k]));
 // Legacy API remains supported for old saved data, although new UI is balanced.
 const type=opt?.config?.alimentacion;
 if(type==='vegetariana'||type==='vegana'){keys.add('carne');keys.add('pescado_marisco');}
 if(type==='vegana'){keys.add('huevo');keys.add('lacteos');keys.add('miel');}
 return keys;
}
// Uncertainty is relevant only when the unknown composition could include the
// excluded group. A plain cereal or bread is not an unidentified meat/fish dish.
function uncertainAllowed(name,avoid){
 if(!avoid.size)return true;
 if(/caldo/i.test(name))return false;
 if(/mayonesa|pisto/i.test(name))return false;
 return !['lacteos','huevo','legumbres_soja','frutos_secos_cacahuete'].some(k=>avoid.has(k));
}
function masterItemAllowed(i,avoid){return !i.flags.some(f=>avoid.has(f))&&(!i.uncertain||uncertainAllowed(i.name,avoid));}
function ingredientAllowed(id,avoid,keto=false){
 if(!avoid.size)return true;
 if(keto)return Keto.ingredientAllowed(id,avoid);
 const master=MASTER_ITEM_FLAGS.get(id);
 if(master&&((master.uncertain&&!uncertainAllowed(master.name,avoid))||[...master.flags].some(f=>avoid.has(f))))return false;
 const f=FOODMAP.get(id);if(!f)return false;
 const keys=dfIngredientRestrictionKeys(id);
 return ![...keys].some(k=>avoid.has(k));
}
function mealRespectsExclusions(meal,opt){
 const avoid=requestedExclusions(opt);if(!avoid.size)return true;
 // A supplement is not an ingredient with verified composition. Pure creatine is
 // recorded separately; shakes require a label check, not inferred ingredients.
 if(meal.suplemento)return !(opt.config?.seleccion||[]).some(k=>k!=='creatina');
 return Array.isArray(meal.ingredientes)&&meal.ingredientes.length>0&&meal.ingredientes.every(i=>ingredientAllowed(i.id,avoid,opt.mode==='keto'));
}
function planRespectsExclusions(plan,opt){
 try{return Array.isArray(plan?.dias)&&plan.dias.every(d=>Array.isArray(d.tomas)&&[...d.tomas,...(d.extraSuplementos?[d.extraSuplementos]:[])].every(m=>mealRespectsExclusions(m,opt)));}catch(_){return false;}
}
function assertExclusions(opt){
 const avoid=requestedExclusions(opt);
 if(avoid.size&&opt.config?.suplementos==='con'&&(opt.config.seleccion||[]).some(k=>k!=='creatina'||['kcal','proteinas','hidratos','grasas'].some(n=>Number(opt.config.productos?.creatina?.[n])>0)))throw Error('Los batidos no tienen composición de ingredientes verificada. Para aplicar las exclusiones, genera sin batidos.');
}

// 3.9: culinary policy applies only to recipe collections (including recipe fasting).
function culinaryAllowed(r){
 const text=[r.name,...r.items.map(i=>i.name)].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return !/\b(hummus|tofu|tempeh|quinoa|chia|cuscus|burrito|crema de cacahuete|tortillas? de trigo)\b/.test(text);
}
function culinaryName(r){return r.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function culinarySlotAllowed(r,slot){
 const n=culinaryName(r);
 if(slot==='desayuno'&&/bocadillo de (sardinas|lomo|atun|tortilla de patatas)|anchoas|queso fresco con zanahoria/.test(n))return false;
 if(slot==='comida'&&/^(tostadas?|tosta|sandwich|bocadillo) /.test(n))return false;
 return true;
}
// 3.9.3: assess the actual main ingredients, including mixed dishes.
const culinaryNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const culinaryBread=r=>/\b(bocadillo|tostadas?|tosta|sandwich|mollete)\b|^pan (con|de)/.test(culinaryName(r));
const culinarySandwich=r=>/\b(bocadillo|sandwich|mollete)\b/.test(culinaryName(r));
const culinarySnackCook=r=>/natillas caseras|arroz con leche casero|manzana asada|compota|avena cocida|tortitas de avena|huevo revuelto|tortilla (francesa|de patatas)/.test(culinaryName(r));
const culinaryMain=slot=>slot==='comida'||slot==='cena';
const culinaryTagCache=new WeakMap();
function culinaryTags(r){
 if(culinaryTagCache.has(r))return culinaryTagCache.get(r);
 const proteins=new Set(),starches=new Set();
 for(const i of r.items){
  const n=culinaryNorm(i.name),q=i.q;
  if(q>=35){
   if(/pollo|pavo/.test(n))proteins.add('aves');
   if(/cerdo|lomo|jamon|panceta|chorizo|costilla/.test(n))proteins.add('cerdo');
   if(/ternera|vacuno/.test(n))proteins.add('vacuno');
   if(/bacalao|merluza|abadejo|bacaladilla|gallo|dorada|lubina/.test(n))proteins.add('pescado_blanco');
   if(/atun|bonito|sardina|caballa|salmon|anchoa/.test(n))proteins.add('pescado_azul');
   if(/gamba|calamar|sepia|mejillon|marisco|choco/.test(n))proteins.add('marisco');
   if(/huevo/.test(n))proteins.add('huevo');
   if(/garbanzo|lenteja|alubia|judia.*cocida/.test(n)&&q>=75)proteins.add('legumbres');
  }
  if(q>=35){
   if(/^(pasta|macarrones|espaguetis|fideos)/.test(n))starches.add('pasta');
   if(/^arroz/.test(n))starches.add('arroz');
   if(/^patata/.test(n)&&q>=75)starches.add('patata');
  }
 }
 const tags={proteins,starches};culinaryTagCache.set(r,tags);return tags;
}
function culinaryPenalty(r,slot,chosen){
 const n=culinaryName(r);let penalty=0;
 if(/avena|queso fresco batido|batido de|tortitas de|muesli/.test(n))penalty+=.24;
 if(r.collection==='economicas_sencillas'&&/salmon|gallo|gambas|solomillo|ternera/.test(n))penalty+=.38;
 if(['snack1','snack2'].includes(slot)&&culinarySnackCook(r))penalty+=1.25;
 if(['snack1','snack2'].includes(slot)&&r.id.startsWith('COT394-'))penalty-=.18;
 if(['snack1','snack2'].includes(slot)&&chosen.some(y=>['snack1','snack2'].includes(y.slot)&&y.r.group===r.group))penalty+=.45;
 if(['snack1','snack2'].includes(slot)&&chosen.some(y=>['snack1','snack2'].includes(y.slot)&&r.items.some(i=>/^(manzana|pera|platano|naranja|kiwi)$/.test(culinaryNorm(i.name))&&y.r.items.some(j=>j.id===i.id))))penalty+=.35;
 if(slot==='desayuno'&&/cafe con leche|tostada de mantequilla|pan con tomate|mollete con jamon|leche con cacao/.test(n))penalty-=.24;
 if(['snack1','snack2'].includes(slot)&&/yogur|macedonia|fruta|naranja|manzana|cuajada/.test(n)&&!culinarySnackCook(r))penalty-=.22;
 if(slot==='cena'&&culinaryBread(r))penalty+=.65;
 if(culinaryBread(r)&&chosen.some(y=>culinaryBread(y.r)))penalty+=.85;
 const tags=culinaryTags(r);
 for(const y of chosen){
  const other=culinaryTags(y.r);
  if([...tags.proteins].some(k=>other.proteins.has(k)))penalty+=culinaryMain(slot)&&culinaryMain(y.slot)?1.05:.30;
  if(culinaryMain(slot)&&culinaryMain(y.slot)&&[...tags.starches].some(k=>k!=='patata'&&other.starches.has(k)))penalty+=.90;
 }
 return penalty;
}
// 3.9.4: everyday combinations derived from existing master ingredients.
// These are runtime combinations, not newly validated SQLite recipe records.
function everyday394(master,collection){
 const source=(id,index)=>{const r=master.recipes.find(r=>r.id===id);if(!r?.items[index])throw Error('Falta ingrediente de combinación cotidiana: '+id);return r.items[index];};
 const fixed=(id,index,q,label)=>{const i=source(id,index);return {...i,name:label||i.name,q,lo:q,hi:q,step:0,originalQty:i.originalQty*q/i.q};};
 const yogurt=()=>fixed('ES-010',0,125,'Yogur natural');
 const apple=()=>fixed('ES-011',1,150,'Manzana');
 const banana=()=>fixed('ES-010',2,120,'Plátano');
 const pear=()=>fixed('AMP-002',3,150,'Pera');
 const milk=()=>fixed('TR-019',0,200,'Leche semidesnatada');
 const nuts=()=>fixed('ES-011',2,15,'Nueces');
 const almond=()=>fixed('ES-021',2,15,'Almendras');
 const bread=()=>{const i=source(collection==='tradicionales'?'TR-001':'ES-001',0);return {...i,q:60,lo:40,hi:100,step:10,originalQty:i.originalQty*60/i.q};};
 const oil=()=>fixed('ES-001',2,5,'Aceite de oliva');
 const tomato=()=>fixed('ES-001',1,80,'Tomate');
 const coffee=()=>fixed('AMP-002',0,50,'Café preparado');
 const list=[];const snack=['media_manana','merienda'];const breakfast=['desayuno'];
 const add=(key,name,slots,group,items,steps)=>{const id='COT394-'+(collection==='tradicionales'?'TR':'ES')+'-'+key;list.push({id,family:id,name,collection,priority:1,controlled:0,group,slots,items,steps});};
 for(const [key,name,get] of [['M','manzana',apple],['B','plátano',banana],['P','pera',pear]]){
  add('Y-'+key,'Yogur natural y '+name,snack,'yogur_fruta',[yogurt(),get()],['Sirve el yogur y la fruta lavada o pelada.']);
  add('L-'+key,'Vaso de leche y '+name,snack,'leche_fruta',[milk(),get()],['Sirve la leche y la fruta.']);
 }
 add('F-M','Manzana y almendras',snack,'fruta_frutos_secos',[apple(),almond()],['Lava la manzana y acompaña con las almendras.']);
 add('F-P','Pera y nueces',snack,'fruta_frutos_secos',[pear(),nuts()],['Lava la pera y acompaña con las nueces.']);
 add('D-T','Café con leche y tostadas con tomate',breakfast,'pan_desayuno',[coffee(),milk(),bread(),tomato(),oil()],['Prepara el café con leche, tuesta el pan y añade tomate y aceite.']);
 add('D-Y','Leche, tostadas con aceite y fruta',breakfast,'pan_desayuno',[milk(),bread(),oil(),banana()],['Tuesta el pan, añade aceite y sirve con leche y plátano.']);
 add('D-F','Yogur natural con plátano y avena',breakfast,'yogur_fruta',[yogurt(),banana(),{...source('ES-010',1),q:35}],['Mezcla el yogur con la avena y el plátano troceado.']);
 // Tentempiés ligeros de reserva: una pieza o un yogur completo.
 for(const [key,name,get] of [['M','Manzana',apple],['B','Plátano',banana],['P','Pera',pear],['Y','Yogur natural',yogurt]]){
  add('R398-'+key,name,snack,key==='Y'?'yogur_fruta':'fruta',[get()],['Sirve una unidad.']);list.at(-1).rescue398=true;
 }
 return list;
}
// 3.9.5: reuse the same actual purchase ingredient on different days.
// A soft preference only; no substitutions, no storage/leftover assumptions.
const WEEKLY_FRESH_KEYS=new Set(['soy_milk','milk_semi','apple','pear','banana','orange','kiwi','strawberry','avocado','potato','sweet_potato','bell_pepper','lettuce','tomato','green_beans','carrot','broccoli','onion','zucchini','mushrooms','spinach','asparagus','cucumber','pumpkin','leek','chard','artichoke','eggplant','cauliflower','garlic_shoots','fresh_cheese','fresh_whipped','yogurt_plain','cottage','df_cond_cuajada','mozzarella','bread_whole','bread_sliced_whole','bread','turkey_sliced_hacendado_est_24g']);
const WEEKLY_FRUIT_KEYS=new Set(['apple','pear','banana','orange','kiwi','strawberry','avocado']);
const WEEKLY_VEG_KEYS=new Set(['bell_pepper','lettuce','tomato','green_beans','carrot','broccoli','onion','zucchini','mushrooms','spinach','asparagus','cucumber','pumpkin','leek','chard','artichoke','eggplant','cauliflower','garlic_shoots']);
function weeklyFreshGroup(id){const f=FOODMAP.get(id);return WEEKLY_FRUIT_KEYS.has(f?.original)||culinaryNorm(f?.name||f?.nombre)==='uvas'?'fruit':WEEKLY_VEG_KEYS.has(f?.original)?'veg':'other';}
const WEEKLY_FRESH_NAMES=new Set(['mollete','limon','perejil','uvas']);
function weeklyFreshKey(id){
 const f=FOODMAP.get(id);if(!f)return null;
 // Exact ID: never equate raw/cooked, fresh/canned or different products.
 return WEEKLY_FRESH_KEYS.has(f.original)||(!f.original&&WEEKLY_FRESH_NAMES.has(culinaryNorm(f.name||f.nombre)))?id:null;
}
function weeklyFreshIds(meal){return new Set([...meal.r.items,...(meal.sides||[])].map(i=>weeklyFreshKey(i.id)).filter(Boolean));}
function weeklyReuseCost(ids,seen,d,chosen=[]){
 if(!d)return 0;
 const today=new Set(chosen.flatMap(m=>[...weeklyFreshIds(m)]));let cost=0;
 const diversity={fruit:0,veg:0};for(const id of new Set([...seen.keys(),...today])){const g=weeklyFreshGroup(id);if(g!=='other')diversity[g]++;}
 for(const id of ids){
  if(today.has(id))continue;
  const days=seen.get(id)||[];
  // Prefer a second or third use on a nearby day, not the same food all week.
  const g=weeklyFreshGroup(id);
  // Leave room for different fruit and vegetables before favouring reuse.
  const needsVariety=g==='fruit'?diversity.fruit<4:g==='veg'?diversity.veg<7:false;
  if(needsVariety){if(!days.length)cost-=.025;continue;}
  if(!days.length)cost+=.025;
  else if(days.length<=2&&d-days[days.length-1]<=3)cost-=.035;
 }
 return Math.max(-.10,Math.min(.10,cost));
}
// 3.9.7: discrete domestic quantities, within the original ingredient limits.
// Amounts are still in the calculation unit (g or ml), not package weights.
function portion397(i){
 const n=culinaryNorm(i.name), liquid=i.unit==='ml';
 if(/^huevos?( enteros?)?$/.test(n))return {step:i.originalUnit&&/^unidad/.test(i.originalUnit)&&i.originalQty>0?i.q/i.originalQty:50,priority:0,sg:'huevo',pl:'huevos'};
 if(!liquid&&/^(yogur natural|yogur griego|cuajada natural)$/.test(n))return {step:125,priority:1,sg:n==='cuajada natural'?'tarrina de cuajada':i.name.toLowerCase(),pl:n==='cuajada natural'?'tarrinas de cuajada':i.name.toLowerCase().replace(/^yogur /,'yogures ')};
 if(liquid&&/^(leche|bebida de soja)/.test(n)&&i.q>=100)return {step:100,priority:2,sg:'medio vaso de '+i.name.toLowerCase(),pl:'medios vasos de '+i.name.toLowerCase()};
 if(!liquid&&/^atun al natural$/.test(n)&&/escurrid/.test(culinaryNorm(i.original)))return {step:30,priority:2,sg:'media lata de atún',pl:'medias latas de atún'};
 if(!liquid&&/^(manzana|pera|platano|naranja|kiwi)$/.test(n))return {step:i.originalUnit&&/^unidad/.test(i.originalUnit)&&i.originalQty>0?i.q/i.originalQty:{manzana:150,pera:150,platano:120,naranja:160,kiwi:75}[n],priority:2,sg:i.name.toLowerCase(),pl:{manzana:'manzanas',pera:'peras',platano:'plátanos',naranja:'naranjas',kiwi:'kiwis'}[n]};
 if(!liquid&&/^aceite(?:$| de )/.test(n))return {step:5,priority:3,sg:'cucharadita de aceite',pl:'cucharaditas de aceite'};
 if(!liquid&&/^avena$/.test(n))return {step:10,priority:3,sg:'cucharada de avena',pl:'cucharadas de avena'};
 if(!liquid&&/^(pechuga de pollo|filete de pavo|filete de ternera magra|filete de gallo|lomo de cerdo|merluza|abadejo|bacalao desalado|bacalao fresco o desalado|salmon)$/.test(n))return {step:/lomo de cerdo/.test(n)?80:/(merluza|abadejo|bacalao|salmon)/.test(n)?150:120,priority:4,sg:'ración de '+i.name.toLowerCase(),pl:'raciones de '+i.name.toLowerCase()};
 return null;
}
function nearest397(q,step,lo,hi){
 const low=Math.max(1,Math.ceil((lo-1e-7)/step)),high=Math.floor((hi+1e-7)/step);
 if(low>high)return null;return round(Math.min(high,Math.max(low,Math.round(q/step)))*step);
}
function snapMaster397(day,budget,target){
 const meals=day.map(m=>({...m,q:[...m.q]}));let total=sum(meals.map(m=>m.kcal));
 // A small energy reserve for output rounding; never turn a valid day into a blocked day.
 const limit=Math.max(Math.abs(total-budget),target*.035);
 const moves=[];
 for(const m of meals)for(const [j,i] of m.r.items.entries()){
  const spec=portion397(i);if(!spec||!i.step)continue;
  const old=m.q[j],lo=culinarySandwich(m.r)&&/^(pan|mollete)/.test(culinaryNorm(i.name))?Math.max(i.lo,Math.min(i.q,/^mollete/.test(culinaryNorm(i.name))?40:50)):i.lo;
  const next=nearest397(old,spec.step,lo,i.hi);if(next===null||next===old||Math.abs(next-old)>Math.max(5,old*.25))continue;
  moves.push({m,j,next,priority:spec.priority,delta:(next-old)*FOODMAP.get(i.id).macro.kcal/100});
 }
 moves.sort((a,b)=>a.priority-b.priority||Math.abs(a.delta)-Math.abs(b.delta));
 for(const {m,j,next,delta} of moves){
  const volume=sum(m.q)+sum((m.sides||[]).map(x=>x.q))+next-m.q[j],base=sum(m.r.items.map(i=>i.q));
  if(volume>Math.max(sum(m.q)+sum((m.sides||[]).map(x=>x.q)),Math.min(850,Math.max(base,base*1.25)))+1e-7)continue;
  if(Math.abs(total+delta-budget)>limit+1e-7||Math.abs(total+delta-budget)>target*.0498)continue;
  m.q[j]=next;m.kcal+=delta;total+=delta;
 }
 return meals;
}
function masterWeek(rescue=false){
 const master=window.DF38_MASTER;if(!master)throw Error('Falta el catálogo maestro 3.8.');
 const collection=state.collection==='tradicional_abuela'?'tradicionales':'economicas_sencillas';
 const avoid=new Set(state.profile.exclude);if(state.profile.diet!=='normal'){avoid.add('carne');avoid.add('pescado_marisco');}if(state.profile.diet==='vegan'){avoid.add('lacteos');avoid.add('huevo');avoid.add('miel');}
 const slots=plannedFoodSlots(), budget=foodBudget(), history=new Map(),groups=new Map(),freshDays=new Map(),week=[];
 const slotName={desayuno:'desayuno',snack1:'media_manana',snack2:'merienda',comida:'almuerzo',cena:'cena'};
 const recipes=[...master.recipes,...everyday394(master,collection)].filter(r=>rescue||!r.rescue398);
 const permitted=r=>r.collection===collection&&culinaryAllowed(r)&&r.items.every(i=>masterItemAllowed(i,avoid)&&ingredientAllowed(i.id,avoid));
 let seed=(state.generation+1)*16127+Math.floor(Math.random()*1000000);const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function fit(r,target){
  const lower=r.items.map(i=>culinarySandwich(r)&&/^(pan|mollete)/.test(culinaryNorm(i.name))?Math.max(i.lo,Math.min(i.q,/^mollete/.test(culinaryNorm(i.name))?40:50)):i.lo);
  const q=r.items.map((i,j)=>Math.max(i.q,lower[j])), energy=r.items.map(i=>FOODMAP.get(i.id).macro.kcal/100);
  let kcal=q.reduce((s,x,i)=>s+x*energy[i],0);
  const score=(k,qs)=>Math.abs(k-target)/Math.max(1,target)+.02*qs.reduce((s,x,j)=>s+Math.abs(x-r.items[j].q)/Math.max(1,r.items[j].q),0);
  for(let n=0;n<100;n++){
   let best=score(kcal,q), move=null;
   for(let j=0;j<q.length;j++){
    const i=r.items[j];if(!i.step)continue;
    for(const delta of [-i.step,i.step]){
     const next=Math.round((q[j]+delta)*1000)/1000;if(next<lower[j]-1e-6||next>i.hi+1e-6)continue;
     const v=kcal+(next-q[j])*energy[j], old=q[j];q[j]=next;
     const cost=score(v,q);q[j]=old;if(cost<best-1e-8){best=cost;move={j,next,v};}
    }
   }
   if(!move)break;q[move.j]=move.next;kcal=move.v;
  }
  // Limit overall growth to a modest amount, while allowing soups to retain their liquid.
  const volume=q.reduce((s,x)=>s+x,0),base=r.items.reduce((s,x)=>s+x.q,0);
  if(volume>Math.max(base,Math.min(850,base*1.25))+1e-6)return null;
  return {r,q,kcal,score:score(kcal,q)};
 }
 const pools=slots.map(([slot,,ratio])=>{
  const eligible=recipes.filter(r=>permitted(r)&&culinarySlotAllowed(r,slot)&&r.slots.includes(slotName[slot]));
  if(!eligible.length)throw Error('No hay recetas nuevas compatibles para '+HOUSE_LABELS[slot]+'. No se utilizarán recetas antiguas sin avisar.');
  const target=budget*ratio;
  return eligible.flatMap(r=>(rescue?[.45,.65,.8,1,1.2,1.45,1.7]:[.8,1,1.2]).map(f=>fit(r,target*f)).filter(Boolean));
 });
 for(let d=0;d<state.planDays;d++){
  let best=null;
  for(let attempt=0;attempt<(rescue?230:150);attempt++){
   const qualityWeight=attempt<30?1:attempt<70?.45:.12;
   const chosen=[],used=new Set();let cost=0,total=0,controlled=0;
   for(let j=0;j<slots.length;j++){
    const [slot,,ratio]=slots[j];
    // Reserva: redistribuir el presupuesto restante; no cambiar límites de ración.
    const remaining=sum(slots.slice(j).map(x=>x[2]));
    const nominal=budget*ratio;
    const target=rescue?Math.max(nominal*.55,Math.min(nominal*1.65,(budget-total)*ratio/remaining))*(attempt%4===1?.88:attempt%4===2?1.12:1):nominal;
    const ranked=pools[j].filter(x=>{const h=history.get(x.r.family)||[];return !used.has(x.r.family)&&h.length<2&&(!h.length||d-h[h.length-1]>=3)&&(!x.r.controlled||controlled===0);}).map(x=>{
     const h=history.get(x.r.family)||[],group=x.r.group;
     return {x,rank:Math.abs(x.kcal-target)/Math.max(1,target)+.025*(x.r.priority-1)+qualityWeight*culinaryPenalty(x.r,slot,chosen)+weeklyReuseCost(weeklyFreshIds(x),freshDays,d,chosen)+.32*h.length+.035*(groups.get(group)||0)+.24*Number(chosen.some(y=>y.r.group===group&&['comida','cena'].includes(slot)))+rng()*.23};
    }).sort((a,b)=>a.rank-b.rank);
    if(!ranked.length)break;
    const pick=ranked[0];chosen.push({...pick.x,slot});used.add(pick.x.r.family);cost+=pick.rank+(1-qualityWeight)*culinaryPenalty(pick.x.r,slot,chosen.slice(0,-1));total+=pick.x.kcal;controlled+=Number(!!pick.x.r.controlled);
   }
   if(chosen.length!==slots.length)continue;
   // If needed, add an ordinary bounded side or dessert, not a larger main dish.
   if(total<budget*.97){
    const sideSpecs=[['apple',150,'Manzana',[]],['pear',150,'Pera',[]],['banana',120,'Plátano',[]],['orange',160,'Naranja',[]],['yogurt_plain',125,'Yogur natural',['lacteos']],['bread_whole',40,'Pan integral',[]],['bread_whole',60,'Pan integral',[]],['walnuts',20,'Nueces',['frutos_secos_cacahuete']],['almonds',25,'Almendras',['frutos_secos_cacahuete']]];
    const sideFoods=sideSpecs.flatMap(([id,q,name,flags])=>{const f=master.foods.find(f=>f.original===id);return f&&!flags.some(k=>avoid.has(k))&&ingredientAllowed(f.id,avoid)?[{id:f.id,original:id,q,name,unit:'g',kcal:foodMetrics(f,q).kcal}]:[]});
    const usedSides=new Set();
    for(let n=0;n<slots.length*2&&total<budget*.97;n++){
     let pick=null;
     for(const m of chosen){
      if((m.sides||[]).length>=2)continue;
      for(const side of sideFoods){
       if(usedSides.has(side.original)||m.r.items.some(i=>i.id===side.id))continue;
       if(side.original==='bread_whole'&&(!culinaryMain(m.slot)||culinaryBread(m.r)||culinaryTags(m.r).starches.size))continue;
       if(m.q.reduce((a,b)=>a+b,0)+(m.sides||[]).reduce((a,b)=>a+b.q,0)+side.q>850)continue;
       if((m.sides||[]).reduce((a,b)=>a+b.kcal,0)+side.kcal>275)continue;
       const after=total+side.kcal;if(Math.abs(after-budget)>=Math.abs(total-budget))continue;
       const target=budget*slots.find(s=>s[0]===m.slot)[2];
       const sidePenalty=side.original==='bread_whole'?12:(['walnuts','almonds'].includes(side.original)&&culinaryMain(m.slot)?8:0);
       const rank=Math.abs(after-budget)+.25*Math.abs(m.kcal+side.kcal-target)+sidePenalty+35*weeklyReuseCost([weeklyFreshKey(side.id)].filter(Boolean),freshDays,d,chosen)+rng()*8;
       if(!pick||rank<pick.rank)pick={m,side,rank};
      }
     }
     if(!pick)break;
     (pick.m.sides??=[]).push(pick.side);pick.m.kcal+=pick.side.kcal;total+=pick.side.kcal;usedSides.add(pick.side.original);cost+=.05;
    }
   }
   const gap=Math.abs(total-budget)/state.target;const score=gap*8+cost*.30;
   if(gap<=.0498&&(!best||score<best.score))best={chosen,score,gap};
   if(best&&best.gap<=.03&&attempt>=20)break;
  }
  if(!best&&!rescue)return masterWeek(true);
  if(!best)throw Error('No hay combinación del recetario nuevo con raciones razonables para '+DAYS[d]+'. Ajusta las tomas, restricciones u objetivo.');
  for(const x of best.chosen){const h=history.get(x.r.family)||[];h.push(d);history.set(x.r.family,h);groups.set(x.r.group,(groups.get(x.r.group)||0)+1);}
  for(const id of new Set(best.chosen.flatMap(x=>[...weeklyFreshIds(x)]))){const days=freshDays.get(id)||[];days.push(d);freshDays.set(id,days);}
  week.push(snapMaster397(best.chosen,budget,state.target));
 }
 return week;
}
// 3.8.2: presentation only. The numeric ingredient amounts and macros are unchanged.
function masterHomeQuantity(i,amount,simple=false){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const name=String(i.name||'').replace(/\s*\(English walnuts\)|\s*\(Nuts, almonds; sin preparación especificada\)/gi,''), n=norm(name), original=String(i.original||''), o=norm(original);
 const num=v=>String(round(v)).replace('.',',');
 const isUnit=/^unidad(?:es)?$/.test(i.originalUnit||'');
 const liquid=i.originalUnit==='ml'||i.unit==='ml';
 const qty=liquid&&i.originalUnit==='ml'&&i.q>0?amount*i.originalQty/i.q:amount;
 const stateMatch=o.match(/\b(sec[oa]s?|crud[oa]s?|cocid[oa]s?|escurrid[oa]s?|desalado|comestibles?)\b/);
 const state=stateMatch&&!n.includes(stateMatch[0])?' · '+stateMatch[0]:'';
 const exact=`${num(qty)} ${liquid?'ml':i.unit||'g'}${state}`;
 const label=name.toLocaleLowerCase('es');
 const cap=s=>s.charAt(0).toLocaleUpperCase('es')+s.slice(1);
 function home(base,sg,pl,step=.25,tolerance=.16){
  const ratio=qty/base;
  if(simple&&/^(filete|lomo mediano|ración|porción|yogur|tarrina|lata)/.test(sg))step=1;
  let v=Math.round(ratio/step)*step;
  if(step===.25&&/vaso/.test(sg)){for(const f of [1/3,2/3])if(Math.abs(ratio-f)<Math.abs(ratio-v))v=f;}
  if(v<=0||Math.abs(v*base-qty)>Math.max(liquid?5:1,qty*tolerance))return null;
  const whole=Math.floor(v), frac=v-whole;
  const fraction=Math.abs(frac-1/3)<1e-8?'⅓':Math.abs(frac-2/3)<1e-8?'⅔':{0:'',0.25:'¼',0.5:'½',0.75:'¾'}[frac];
  const count=fraction!==undefined?(whole?String(whole)+(fraction?' '+fraction:''):fraction):num(v);
  return `≈ ${count} ${v>1?pl:sg} (${exact})`;
 }
 if(isUnit&&i.q>0){const units=amount/i.q*i.originalQty;const egg=/^huevos?$/.test(n), fruit=/^(manzana|pera|platano|naranja|kiwi)$/.test(n);const description=egg?(units===1?'huevo':'huevos'):fruit?(units===1?label:({manzana:'manzanas',pera:'peras',platano:'plátanos',naranja:'naranjas',kiwi:'kiwis'}[n])):((units===1?'unidad':'unidades')+' de '+label);return simple&&egg&&!Number.isInteger(units)?`${cap(label)}: ${exact}`:`${num(units)} ${description} (${exact})`;}
 const spec397=portion397(i);
 if(spec397){
  const count=amount/spec397.step;
  if(Math.abs(count-Math.round(count))<1e-7&&count>=1){
   const k=Math.round(count),n=norm(i.name);
   if(liquid&&spec397.step===100)return `≈ ${dfFraction(k/2)} ${k>2?'vasos':'vaso'} de ${label} (${exact})`;
   if(/^atun al natural$/.test(n))return `≈ ${dfFraction(k/2)} ${k>2?'latas':'lata'} de atún de 60 g escurridos (${exact})`;
   return `≈ ${k} ${k===1?spec397.sg:spec397.pl} (${exact})`;
  }
  if(spec397.priority<=2||spec397.priority===4)return `${cap(label)}: ${exact}`;
 }
 let h=null;
 if(liquid){
  if(/vinagre/.test(n))h=home(15,'cucharada sopera de '+label,'cucharadas soperas de '+label,.5,.18)||home(5,'cucharadita de '+label,'cucharaditas de '+label,.5,.18);
  else if(/cafe/.test(n))h=home(100,'taza pequeña de café','tazas pequeñas de café',.25,.18);
  else h=home(200,'vaso de '+label,'vasos de '+label,.25,.16);
 }else if(/^claras?( de huevo)?$/.test(n))h=home(220,'vaso de claras','vasos de claras');
 else if(/^huevos?( enteros?)?$/.test(n))h=home(55,'huevo mediano','huevos medianos',1,.15);
 else if(/^(mantequilla|maicena|harina( de trigo)?|azucar)$/.test(n))h=home(5,'cucharadita de '+label,'cucharaditas de '+label,.5,.18);
 else if(/^(queso fresco|requeson|queso quark|queso manchego)$/.test(n))h=home(30,'porción de '+label,'porciones de '+label,.5,.15);
 else if(/^(sardinas|atun|caballa) en (aceite|conserva)/.test(n)&&/escurrid/.test(o))h=home(55,'lata pequeña escurrida de '+label,'latas pequeñas escurridas de '+label,.5,.15);
 else if(/^(espaguetis|macarrones|pasta|fideos)( secos?)?$/.test(n)&&/sec[oa]/.test(o+' '+n))h=home(90,'vaso de '+label.replace(/ secos?$/,'')+' en seco','vasos de '+label.replace(/ secos?$/,'')+' en seco');
 else if(/^(almendras|nueces)( |$)/.test(n))h=home(25,'puñado pequeño de '+label,'puñados pequeños de '+label,.25,.18);
 else if(/^(calabaza|coliflor|acelgas|judias verdes|champi[nñ]ones)$/.test(n))h=home(120,'puñado grande de '+label,'puñados grandes de '+label,.5,.18);
 else if(/^aceite(?:$| de )/.test(n))h=home(10,'cucharada rasa de '+label,'cucharadas rasas de '+label,.5,.15)||home(5,'cucharadita de '+label,'cucharaditas de '+label,.5,.15);
 else if(/^(arroz|arroz seco|cuscus|lentejas|garbanzos)$/.test(n)&&(/sec[oa]/.test(o)||n==='arroz seco'))h=home(160,'vaso de '+label.replace(/ seco$/,'')+' en seco','vasos de '+label.replace(/ seco$/,'')+' en seco');
 else if(/^(macarrones|pasta|fideos|fideos para fideua)$/.test(n)&&/sec[oa]/.test(o))h=home(90,'vaso de '+label+' en seco','vasos de '+label+' en seco');
 else if(/^galletas de avena$/.test(n))h=home(15,'galleta de avena de tamaño medio','galletas de avena de tamaño medio',1,.20);
 else if(/^avena$/.test(n))h=home(10,'cucharada sopera de avena','cucharadas soperas de avena',.5,.16);
 else if(/^(copos de maiz|muesli)/.test(n))h=home(/muesli/.test(n)?85:30,'vaso de '+label,'vasos de '+label,.25,.20);
 else if(/^(pan integral|pan de molde integral|pan de pueblo|pan|pan del dia anterior)$/.test(n))h=home(35,'rebanada de '+label,'rebanadas de '+label,.5,.18);
 else if(/^mollete$/.test(n))h=home(80,'mollete mediano','molletes medianos',.5,.20);
 else if(/^(ajo|diente de ajo)$/.test(n))h=home(5,'diente de ajo','dientes de ajo',1,.25);
 else if(/^(queso en lonchas|pavo cocido en lonchas|jamon serrano)$/.test(n))h=home(20,'loncha de '+label,'lonchas de '+label,.5,.20);
 else if(/^(queso rallado|pan rallado|azucar)$/.test(n))h=home(10,'cucharada de '+label,'cucharadas de '+label,.5,.20);
 else if(/^(guisantes|maiz cocido)$/.test(n))h=home(150,'vaso de '+label,'vasos de '+label,.25,.20);
 else if(/^patata$/.test(n))h=home(150,'patata mediana','patatas medianas',.5,.18);
 else if(/^boniato$/.test(n))h=home(200,'boniato mediano','boniatos medianos',.5,.18);
 else if(/^(manzana|pera|platano|naranja|kiwi)$/.test(n)){
  const base={manzana:150,pera:150,platano:120,naranja:160,kiwi:75}[n];h=home(base,label+' de tamaño mediano',label+' de tamaño mediano',.5,.20);
 }else if(/^yogur natural$/.test(n))h=home(125,'yogur natural','yogures naturales',.5,.16);
 else if(/^cuajada natural$/.test(n))h=home(125,'tarrina de cuajada','tarrinas de cuajada',.5,.16);
 else if(/^queso fresco batido/.test(n))h=home(500,'tarrina de '+label,'tarrinas de '+label,.25,.16);
 else if(/^atun al natural$/.test(n))h=home(55,'lata pequeña de atún escurrida','latas pequeñas de atún escurridas',.5,.18);
 else if(/^(pechuga de pollo|filete de pavo|filete de ternera magra|filete de gallo)$/.test(n))h=home(120,'filete mediano de '+label.replace(/^filete de /,''),'filetes medianos de '+label.replace(/^filete de /,''),.5,.18);
 else if(/^carne picada de /.test(n))h=home(400,'bandeja de 400 g de '+label,'bandejas de 400 g de '+label,.25,.18);
 else if(/^lomo de cerdo$/.test(n))h=home(80,'filete fino de lomo de cerdo','filetes finos de lomo de cerdo',.5,.18);
 else if(/^(merluza|abadejo|bacalao desalado|bacalao fresco o desalado|salmon)$/.test(n))h=home(150,'ración de '+label,'raciones de '+label,.5,.18);
 else if(/^(garbanzos cocidos|lentejas cocidas|alubias.*cocidas|judias pintas cocidas)$/.test(n))h=home(170,'vaso de '+label,'vasos de '+label,.25,.16);
 else if(/^(tomate triturado|tomate entero en conserva|pisto preparado)$/.test(n))h=home(200,'vaso de '+label,'vasos de '+label,.25,.16);
 else if(/^(brocoli|judias verdes|champi[nñ]ones|fresas|verduras congeladas|mezcla de verduras congeladas)$/.test(n))h=home(120,'puñado grande de '+label,'puñados grandes de '+label,.5,.20);
 else if(/^(lechuga|espinacas)$/.test(n))h=home(55,'puñado de '+label,'puñados de '+label,.5,.20);
 else if(/^(tomate|zanahoria|cebolla|calabacin|pimiento|pepino)$/.test(n)){
  const base={tomate:140,zanahoria:90,cebolla:120,calabacin:240,pimiento:140,pepino:180}[n];h=home(base,label+' de tamaño mediano',label+' de tamaño mediano',.5,.20);
 }else if(/^(nueces|almendras|almendras crudas)$/.test(n))h=home(25,'puñado pequeño de '+label,'puñados pequeños de '+label,.5,.20);
 else if(/^(miel|mermelada|mayonesa comercial|crema de cacahuete.*)$/.test(n))h=home(15,'cucharada de '+label,'cucharadas de '+label,.5,.18)||home(5,'cucharadita de '+label,'cucharaditas de '+label,.5,.18);
 else if(/^(canela|pimenton|cacao puro)$/.test(n))h=home(2.5,'cucharadita rasa de '+label,'cucharaditas rasas de '+label,.5,.20);
 else if(/^(pollo|pavo|ternera|cerdo|salmon|merluza|bacalao)( |$)/.test(n))h=home(150,'ración de '+label,'raciones de '+label,.5,.15);
 else if(/^yogur griego$/.test(n))h=home(125,'yogur griego','yogures griegos',.5,.15);
 else if(/^queso (cheddar|feta|parmesano|de cabra|crema)/.test(n)||/^mozzarella/.test(n))h=home(30,'porción de '+label,'porciones de '+label,.5,.15);
 else if(/^pechuga de (pollo|pavo)( |$)/.test(n))h=home(120,'filete mediano de '+label,'filetes medianos de '+label,.5,.15);
 else if(/^aguacate$/.test(n))h=home(140,'aguacate mediano (parte comestible)','aguacates medianos (parte comestible)',.5,.15);
 // No forced household equivalence where size, packing or density is unknown.
 return h||`${cap(label)}: ${exact}`;
}
function outputMaster(m){
 const {r,q,slot}=m;const totals=zero();const ingredients=r.items.map((i,j)=>{const a=foodMetrics(FOODMAP.get(i.id),q[j]);Object.assign(totals,add(totals,a));// 3.9.9: conservar el peso de cálculo. Solo expresar como ml las equivalencias 1:1 ya documentadas.
 const volumenEstimado=i.unit==='g'&&i.originalUnit==='ml'&&i.q>0&&i.originalQty===i.q;
 const estadoPeso=String(i.original||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/\b(sec[oa]s?|crud[oa]s?|cocid[oa]s?|escurrid[oa]s?|desalado)\b/)?.[0];
 return {id:i.id,nombre:i.name,gramos:round(q[j]),unidad:volumenEstimado?'ml':i.unit,...(volumenEstimado?{volumenEstimado:true}:{}),...(estadoPeso?{estadoPeso}:{})};});
 const domestic=r.items.map((i,j)=>masterHomeQuantity(i,q[j],true));
 for(const side of m.sides||[]){ingredients.push({id:side.id,nombre:side.name,gramos:side.q,unidad:side.unit});domestic.push(masterHomeQuantity({name:side.name,unit:side.unit},side.q,true)+' · acompañamiento');Object.assign(totals,add(totals,foodMetrics(FOODMAP.get(side.id),side.q)));}
 return {id:r.id,sourceId:r.id,family:r.family,slot,toma:HOUSE_LABELS[slot],nombre:r.name+((m.sides||[]).length?' + '+m.sides.map(x=>x.name).join(' y '):''),ingredientes:ingredients,medidasCaseras:domestic,cantidades:domestic,pasos:r.steps,macros:{kcal:round(totals.kcal),proteinas:round(totals.p),hidratos:round(totals.c),grasas:round(totals.f)},comprobacion:'Recetario Dieta Fácil 3.8 · estimación por ingrediente; medidas caseras orientativas. No se certifican alérgenos ni trazas.'};
}

function generateNormal(opt){
 mapInputs(opt);let week;
 const everyday=true, master=!!window.DF38_MASTER&&isRecipesPlan();
 if(opt.mode==='ayuno'&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(opt.fastTime?.start||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(opt.fastTime?.end||'')||opt.fastTime.start===opt.fastTime.end))throw Error('Configura primero una ventana de alimentación válida.');
 week=master?masterWeek():df3Week();
 const days=week.slice(0,state.planDays).map((raw,index)=>{
  const real=raw.map(x=>master?outputMaster(x):outputFood(x));
  const extraSuplementos=render391(real,state.distribution,opt);
  const macros=[...real,...(extraSuplementos?[extraSuplementos]:[])].reduce((v,m)=>({kcal:v.kcal+m.macros.kcal,proteinas:v.proteinas+m.macros.proteinas,hidratos:v.hidratos+m.macros.hidratos,grasas:v.grasas+m.macros.grasas}),{kcal:0,proteinas:0,hidratos:0,grasas:0});
  return {dia:DAYS_NAME[index],tomas:real,extraSuplementos,macros:Object.fromEntries(Object.entries(macros).map(([k,v])=>[k,round(v)])),_source:raw};
 });
 return {version:3,engine:master?'3.8':'3.7',source:'DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA',modalidad:opt.mode,estilo:opt.style,protocoloAyuno:opt.fastTime||null,
  objetivo:opt.goal,configuracion:opt.config,procedencia:master?'MOTOR_29_BASE_38':'MOTOR_29_BASE_30',avisos:[master?'Recetario 3.8 con referencias nutricionales orientativas, no validado clínicamente.':'Datos nutricionales orientativos del motor anterior; no constituyen una dieta clínicamente validada.', 'Restricciones culinarias aplicadas; alérgenos, trazas, equivalencias caseras y etiquetado no verificados.'],
  dias:days};
}

// Keto original 2.9 (matriz europea experimental) en ámbito propio, mismo generador.
const Keto=(()=>{
const BASE=C.keto,EU_DATA=C.ketoUE;
if(EU_DATA.schema!=='dieta_facil_keto_ue_orientativo_v1'||EU_DATA.recipe_count!==80||EU_DATA.ingredient_count!==54||BASE.recetas.length!==80)throw Error('Catálogo Keto incompleto.');

const ALL = BASE.recetas.map(original=>{
 const m=EU_DATA.recipes[original.id];
 if(!m||!['kcal','p','hc'].every(k=>m.states[k]==='exact'&&Number.isFinite(m.values[k])&&m.values[k]>=0))throw Error('Perfil nutricional incompleto: '+original.id);
 if(!original.ingredientes_detalle.every(i=>EU_DATA.ingredients[i.clave]))throw Error('Ingrediente sin procedencia: '+original.id);
 return {...original,nutricion_USDA_historica:original.nutricion_por_racion,
  nutricion_por_racion:{kcal:m.values.kcal,p:m.values.p,hc_total:m.values.hc,
    f:m.states.f==='exact'?m.values.f:null,
    fiber:m.states.fiber==='exact'?m.values.fiber:null,
    salt:m.states.salt==='exact'?m.values.salt:null},
  estado_nutricional_UE:{states:m.states,values:m.values,issues:m.issues},
  origen_datos:'MATRIZ_UE_ORIENTATIVA_D01_7_73_NO_HOMOLOGADA'};
});
const BY_ID = new Map(ALL.map(r=>[r.id,r]));

const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const SLOTS = {
  '4':[['desayuno','Desayuno',.25],['comida','Comida',.35],['snack2','Merienda',.12],['cena','Cena',.28]],
  '3':[['desayuno','Desayuno',.27],['comida','Comida',.39],['cena','Cena',.34]],
  '5':[['desayuno','Desayuno',.20],['snack1','Media mañana',.10],['comida','Comida',.30],['snack2','Merienda',.10],['cena','Cena',.30]]
};
const FOOD_CLASSES = {
  meat:new Set(['chicken','turkey','beef','pork']),
  fish:new Set(['cod','salmon','shrimp','sardine','tuna']),
  dairy:new Set(['butter','chedd','cream','creamcheese','feta','goatsoft','greek','mozz','parm','ricotta','sourcream','yogurt']),
  eggs:new Set(['egg','egg_b']),
  nuts:new Set(['almonds','pecans','walnuts','peanuts']),
  legumes:new Set(['peanuts'])
};
const CHOICES={pescado_marisco:['fish'],carne:['meat'],lacteos:['dairy'],huevo:['eggs'],frutos_secos_cacahuete:['nuts'],legumbres_soja:['legumes']};
const NAMES={protein:'Batido de proteína',carbs:'Batido de hidratos',creatine:'Creatina'};
const MAX_HC=35;
const z=()=>({kcal:0,p:0,c:0,f:0});
const plus=(a,b)=>({kcal:a.kcal+b.kcal,p:a.p+b.p,c:a.c+b.c,f:a.f===null||b.f===null?null:a.f+b.f});
const tnut=(r,factor=1)=>({kcal:r.nutricion_por_racion.kcal*factor,p:r.nutricion_por_racion.p*factor,c:r.nutricion_por_racion.hc_total*factor,f:r.nutricion_por_racion.f===null?null:r.nutricion_por_racion.f*factor});
const fmt=x=>Number.isFinite(x)?Number(x).toLocaleString('es-ES',{maximumFractionDigits:1}):'sin dato';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>JSON.parse(JSON.stringify(x));
const tolerance=t=>t*.05;
function validSupp(sup){
  for(const [id,s] of Object.entries(sup)){
    if(!NAMES[id]||!s||!['kcal','p','c','f'].every(k=>typeof s[k]==='number'&&Number.isFinite(s[k])&&s[k]>=0&&s[k]<=1200))throw Error('Valores de suplementos incorrectos.');
  }
}
function supplementTotals(sup){validSupp(sup);return Object.entries(sup).filter(([,s])=>s.enabled).reduce((a,[id,s])=>plus(a,{kcal:s.kcal,p:s.p,c:s.c,f:s.f}),z())}
function supplementList(sup){return Object.entries(sup).filter(([,s])=>s.enabled).map(([id,s])=>({...s,id,nombre:NAMES[id]}))}
function permitted(r,config){
  const keys=r.ingredientes_detalle.map(i=>i.clave);
  const avoid=new Set(config.exclude||[]);
  if(config.diet==='vegetarian'||config.diet==='vegan'){avoid.add('carne');avoid.add('pescado_marisco')}
  if(config.diet==='vegan'){avoid.add('lacteos');avoid.add('huevo')}
  for(const group of avoid){for(const cls of CHOICES[group]||[])if(keys.some(k=>FOOD_CLASSES[cls].has(k)))return false}
  // Los filtros son elecciones culinarias. No se certifican alérgenos ni trazas.
  return true;
}
function configSlots(config){
  const base=SLOTS[String(config.meals)];if(!base)throw Error('Selecciona tres o cinco ingestas.');
  const hasShake=supplementList(config.supplements).some(s=>s.id!=='creatine'&&s.kcal>0);
  // Los suplementos sin aporte energético se registran sin crear ni reemplazar tomas.
  const replaced=null;
  const slots=slots391(base,config.distribution);
  const sum=slots.reduce((a,s)=>a+s[2],0);
  return {slots:slots.map(([id,name,ratio])=>({id,name,ratio:ratio/sum,category:id.startsWith('snack')?'tentempie':id})),replaced,hasShake};
}
function validateConfig(config){
  if(!config||!Number.isFinite(config.target)||config.target<1200||config.target>4000)throw Error('El objetivo de laboratorio debe estar entre 1.200 y 4.000 kcal.');
  if(!['normal','vegetarian','vegan'].includes(config.diet))throw Error('Tipo de alimentación desconocido.');
  if(!Array.isArray(config.exclude)||config.exclude.some(x=>!(x in CHOICES)))throw Error('Preferencias alimentarias no reconocidas.');
  if(!['included','extra'].includes(config.arrangement))throw Error('Estructura de suplementos no reconocida.');
  const sup=supplementTotals(config.supplements);
  if(sup.c>MAX_HC+1e-9)throw Error(`Los suplementos aportan ${fmt(sup.c)} g HC disponibles orientativos y superan el límite experimental de ${MAX_HC} g/día.`);
  if(sup.kcal>=config.target*.40)throw Error('Los suplementos igualan o superan el 40 % del objetivo energético de laboratorio.');
  const {slots,replaced,hasShake}=configSlots(config);
  const needed={};
  for(const slot of slots)needed[slot.category]=(needed[slot.category]||0)+(config.days===5?5:7);
  const shortages=Object.entries(needed).filter(([cat,qty])=>ALL.filter(r=>r.categoria===cat&&permitted(r,config)).length<qty);
  if(shortages.length){
    const targets=shortages.map(([cat,qty])=>`${cat}: ${ALL.filter(r=>r.categoria===cat&&permitted(r,config)).length} disponibles; necesarias ${qty}`).join('; ');
    throw Error(`El recetario Keto aún no admite esta combinación de alimentación y exclusiones (${targets}). Prueba la modalidad normal o retira alguna exclusión. No se generará un menú incompleto.`);
  }
  return {sup,slots,replaced,hasShake};
}
function ketoBudgetTarget(config){return config.target}
function dayTotals(day,config){
  const s=supplementTotals(config.supplements);
  return day.meals.reduce((out,m)=>{
    let v=tnut(BY_ID.get(m.id),m.scale);
    if(m.side)v=plus(v,tnut(BY_ID.get(m.side.id),m.side.scale));
    return plus(out,v);
  },s);
}
function validDay(day,config,used){
  const total=dayTotals(day,config);
  const identities=day.meals.map(m=>m.id);
  const noRepeat=new Set(identities).size===identities.length && !identities.some(id=>used&&used.has(id));
  return noRepeat && total.c<=MAX_HC+1e-7 && Math.abs(total.kcal-ketoBudgetTarget(config))<=tolerance(config.target)+.001;
}
// Ajuste discreto de raciones: se parte de mínimos y se aumenta respetando el cupo de HC.
// Nunca se da por válido un día que incumple límites; no rellena con valores inventados.
function adjustDay(meals,config,sup,slots){
  const maxScale=1.25; // piloto: limita el escalado integral de las recetas Keto
  for(const m of meals)m.scale=.75;
  let v=dayTotals({meals},config);
  if(v.c>MAX_HC)return null;
  const desired=slots.map((slot,i)=>(ketoBudgetTarget(config)-sup.kcal)*slot.ratio);
  for(let i=0;i<250;i++){
    if(v.kcal>=ketoBudgetTarget(config)-6)break;
    let choices=[];
    for(let j=0;j<meals.length;j++){
      const m=meals[j],r=BY_ID.get(m.id);
      if(m.scale+.05>maxScale+1e-7)continue;
      const change=tnut(r,.05);
      if(v.c+change.c>MAX_HC+1e-7)continue;
      const slotEnergy=tnut(r,m.scale).kcal+(m.side?tnut(BY_ID.get(m.side.id),m.side.scale).kcal:0);
      const gap=(desired[j]-slotEnergy)/Math.max(1,desired[j]);
      const efficiency=change.kcal/(change.c+2);
      const closePenalty=Math.max(0,change.kcal-(ketoBudgetTarget(config)-v.kcal))*0.1;
      choices.push({j,change,score:gap*4+efficiency*.022-closePenalty});
    }
    if(!choices.length)break;
    choices.sort((a,b)=>b.score-a.score);
    const c=choices[0];meals[c.j].scale=Math.round((meals[c.j].scale+.05)*100)/100;v=plus(v,c.change);
  }
  if(v.c>MAX_HC+1e-6||Math.abs(v.kcal-ketoBudgetTarget(config))>tolerance(config.target)+.001)return null;
  const ratioScore=meals.reduce((acc,m,j)=>{
    const r=BY_ID.get(m.id);
    const kcal=tnut(r,m.scale).kcal+(m.side?tnut(BY_ID.get(m.side.id),m.side.scale).kcal:0);
    return acc+Math.abs(kcal-desired[j])/Math.max(100,desired[j]);
  },0);
  return {meals:clone(meals),total:v,score:Math.abs(v.kcal-ketoBudgetTarget(config))/config.target*4+ratioScore*.025+v.c*.002};
}
function rngSeed(seed){let a=(seed>>>0)||1;return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}}
function randomItem(arr,rand){return arr[Math.floor(rand()*arr.length)]}
function findDay(config,dayIndex,used,rand,ctx){
  let best=null;
  const pools=ctx.slots.map(s=>ALL.filter(r=>r.categoria===s.category&&!used.has(r.id)&&permitted(r,config)));
  if(pools.some(p=>!p.length))return null;
  const sidePool=ALL.filter(r=>r.categoria==='guarnicion'&&permitted(r,config));
  for(let t=0;t<550;t++){
    const local=new Set();let meals=[];
    for(const [idx,slot] of ctx.slots.entries()){
      const elig=pools[idx].filter(r=>!local.has(r.id));
      if(!elig.length)break;
      const r=randomItem(elig,rand);local.add(r.id);
      const side=(['comida','cena'].includes(slot.id)&&sidePool.length&&rand()<.45)?{id:randomItem(sidePool,rand).id,scale:rand()<.28?.75:1}:null;
      meals.push({slot:slot.id,id:r.id,scale:1,side});
    }
    if(meals.length!==ctx.slots.length)continue;
    const attempt=adjustDay(meals,config,ctx.sup,ctx.slots);
    if(attempt && (!best||attempt.score<best.score))best=attempt;
    if(best && best.score<.05 && t>100)break;
  }
  return best;
}
// Reserva Keto de tres tomas: complementos ya calculados del recetario,
// dentro de la misma toma, sin elevar el máximo de escalado de las recetas.
function findDayThree399(config,used,rand,ctx,week){
  const pools=ctx.slots.map(s=>ALL.filter(r=>r.categoria===s.category&&!used.has(r.id)&&permitted(r,config)).sort((a,b)=>tnut(b).kcal-tnut(a).kcal));
  if(pools.some(p=>!p.length))return null;
  // Complementos fríos sencillos: yogur/queso/frutos secos, huevo/aguacate.
  const snackIds=new Set(['DFK26-059','DFK26-060','DFK26-065','DFK26-068','DFK26-070','DFK26-071','DFK26-058']);
  const snacks=ALL.filter(r=>snackIds.has(r.id)&&permitted(r,config));
  const sides=ALL.filter(r=>r.categoria==='guarnicion'&&permitted(r,config));
  const sidePools=ctx.slots.map(s=>(s.id==='desayuno'?snacks:[...sides,...snacks]).sort((a,b)=>tnut(b).kcal-tnut(a).kcal));
  const pick=(arr)=>arr[Math.floor(Math.pow(rand(),1.7)*arr.length)];
  const protein=r=>r.ingredientes_detalle.find(i=>FOOD_CLASSES.meat.has(i.clave)||FOOD_CLASSES.fish.has(i.clave))?.clave;
  const proteinHistory=new Map();for(const d of week)for(const m of d.meals.filter(m=>['comida','cena'].includes(m.slot))){const k=protein(BY_ID.get(m.id));if(k)proteinHistory.set(k,(proteinHistory.get(k)||0)+1);}
  let best=null;
  for(let t=0;t<650;t++){
    const meals=[],localSides=new Set();
    for(let j=0;j<ctx.slots.length;j++){
      const slot=ctx.slots[j],r=pick(pools[j]);
      const avail=sidePools[j].filter(x=>!localSides.has(x.id));
      const side=avail.length?pick(avail):null;if(side)localSides.add(side.id);
      meals.push({slot:slot.id,id:r.id,scale:1,side:side?{id:side.id,scale:1}:null});
    }
    const mainProteins=meals.filter(m=>['comida','cena'].includes(m.slot)).map(m=>protein(BY_ID.get(m.id)));
    if(mainProteins[0]&&mainProteins[0]===mainProteins[1])continue;
    const maximum=ctx.sup.kcal+meals.reduce((a,m)=>a+tnut(BY_ID.get(m.id),1.25).kcal+(m.side?tnut(BY_ID.get(m.side.id)).kcal:0),0);
    if(maximum<config.target*.95)continue;
    const candidate=adjustDay(meals,config,ctx.sup,ctx.slots);
    if(candidate){candidate.score+=mainProteins.reduce((a,k)=>a+(proteinHistory.get(k)||0)*.014,0);
      if(!best||candidate.score<best.score)best=candidate;}
    if(best&&best.score<.07&&t>=80)break;
  }
  return best;
}
// Prefer seven different recipes per slot; on failure restart the week with
// bounded reuse (max twice, first three days apart, then two). All nutrition and
// exclusion checks remain unchanged. No partial week is returned.
function generate(config,seed=20261030){
  const ctx=validateConfig(config);
  let failedDay=0;
  const days=config.days===5?5:7;
  for(let attempt=0;attempt<20;attempt++){
    const reuse=attempt>0,minGap=attempt<5?3:2,history=new Map(),week=[],rand=rngSeed(seed+attempt*7919);
    for(let d=0;d<days;d++){
      const used=new Set([...history].filter(([,h])=>!reuse||h.length>=2||d-h[h.length-1]<minGap).map(([id])=>id));
      const answer=(config.meals==='3'&&ctx.slots.length===3&&attempt>=1)?findDayThree399(config,used,rand,ctx,week):findDay(config,d,used,rand,ctx);
      if(!answer){failedDay=d;break;}
      for(const m of answer.meals){const h=history.get(m.id)||[];h.push(d);history.set(m.id,h);}
      week.push({day:d,meals:answer.meals});
    }
    if(week.length!==days)continue;
    if(!weekValidity(week,config))throw Error('Error de integridad del menú. Semana descartada.');
    return week;
  }
  throw Error(`No se ha encontrado una combinación compatible para ${DAYS[failedDay]} con ${fmt(config.target)} kcal y un máximo de ${MAX_HC} g de hidratos disponibles. Prueba otro número de tomas o revisa las exclusiones y el objetivo. No se modifican tus ajustes automáticamente.`);
}
function weekValidity(week,config){
  const history=new Map();
  return week.length===(config.days===5?5:7)&&week.every((day,d)=>validDay(day,config,new Set())&&day.meals.every(m=>{
    const r=BY_ID.get(m.id),side=m.side&&BY_ID.get(m.side.id);
    if(!r||!permitted(r,config)||m.scale<.75-1e-7||m.scale>1.25+1e-7||m.side&&(!side||!permitted(side,config)||![.75,1].includes(m.side.scale)))return false;
    const h=history.get(m.id)||[];if(h.length>=2||h.length&&d-h[h.length-1]<2)return false;
    h.push(d);history.set(m.id,h);return true;
  }));
}
// Core público de desarrollo separado del resto de Dieta Fácil.



// 4.0.1: etiquetas Keto por identificador, no por coincidencias parciales de nombre.
// Los gramos y macros originales nunca se modifican aquí.
const KETO_LABELS={almonds:'Almendras',aspara:'Espárragos',avo:'Aguacate (pulpa)',beef:'Carne picada de ternera',blueberry:'Arándanos',broc:'Brócoli',brussels:'Coles de Bruselas',butter:'Mantequilla sin sal',cabbage:'Repollo',cauli:'Coliflor',celery:'Apio',chard:'Acelgas',chedd:'Queso cheddar',chia:'Semillas de chía',chicken:'Pechuga de pollo sin piel',cod:'Bacalao fresco sin sal',cream:'Nata para montar sin azúcar',creamcheese:'Queso crema',cuc:'Pepino',egg:'Huevo crudo sin cáscara',egg_b:'Huevo cocido pelado',eggplant:'Berenjena',feta:'Queso feta',garlic:'Ajo',goatsoft:'Queso de cabra',greek:'Yogur griego natural sin azúcar',kale:'Col rizada (kale)',lemon:'Zumo de limón',lettuce:'Lechuga romana',mozz:'Mozzarella',mushroom:'Champiñones',oil:'Aceite de oliva',olives:'Aceitunas negras escurridas',onion:'Cebolla',parm:'Queso parmesano',peanuts:'Cacahuetes tostados sin sal',pecans:'Nueces pecanas',pork:'Solomillo de cerdo',pumpkinseed:'Pipas de calabaza peladas',rasp:'Frambuesas',redpepper:'Pimiento rojo',ricotta:'Ricotta',salmon:'Salmón',sardine:'Sardinas en aceite (escurridas, con espinas)',shrimp:'Gambas peladas',sourcream:'Crema agria',spinach:'Espinacas',strawberry:'Fresas',tomato:'Tomate',tuna:'Atún al natural escurrido sin sal',turkey:'Pechuga de pavo sin piel',walnuts:'Nueces',yogurt:'Yogur natural entero sin azúcar',zuc:'Calabacín'};
function homeKeto(it){
 const id=it.id,g=Number(it.gramos),source=EU_DATA.ingredients[id];
 const raw=String(it.nombre||id||'Ingrediente');
 const label=Object.prototype.hasOwnProperty.call(KETO_LABELS,id)?KETO_LABELS[id]:raw;
 const fmt=v=>String(round(v)).replace('.',',');
 if(!Number.isFinite(g)||g<=0||!source||it.unidad&&it.unidad!=='g')return `${raw}: ${it.gramos} ${it.unidad||'g'}`;
 const state=/crud[oa]/i.test(source.name)&&!['egg'].includes(id)?' · crudo':(['egg','egg_b'].includes(id)?' comestibles':'');
 const exact=`${fmt(g)} g${state}`;
 function approx(base,sg,pl,step=.5,tol=.12){
  const v=Math.round(g/base/step)*step;
  if(v<=0||Math.abs(v*base-g)>g*tol)return null;
  return `≈ ${dfFraction(v)} ${v>1?pl:sg} (${exact})`;
 }
 if(['egg','egg_b'].includes(id))return approx(50,id==='egg'?'huevo mediano sin cáscara':'huevo cocido pelado',id==='egg'?'huevos medianos sin cáscara':'huevos cocidos pelados',1,.10)||`${label}: ${exact}`;
 if(id==='oil')return approx(5,'cucharadita de aceite de oliva','cucharaditas de aceite de oliva',.5)||`${label}: ${exact}`;
 if(id==='sardine'||id==='tuna')return `${label}: ${exact}`;
 if(['chicken','turkey','cod','salmon','pork'].includes(id))return approx(150,'filete de '+label.toLowerCase(),'filetes de '+label.toLowerCase(),.5)||`${label}: ${exact}`;
 if(id==='avo')return approx(140,'aguacate mediano (pulpa)','aguacates medianos (pulpa)')||`${label}: ${exact}`;
 if(['almonds','walnuts','pecans','peanuts'].includes(id))return approx(25,'puñado pequeño de '+label.toLowerCase(),'puñados pequeños de '+label.toLowerCase())||`${label}: ${exact}`;
 if(['yogurt','greek'].includes(id))return approx(125,label.toLowerCase(),label.toLowerCase().replace(/^yogur /,'yogures '),.5)||`${label}: ${exact}`;
 return `${label}: ${exact}`;
}
function displayPlan(plan){
 if(plan?.modalidad!=='keto'||!Array.isArray(plan.dias))return plan;
 return {...plan,dias:plan.dias.map(d=>({...d,tomas:(d.tomas||[]).map(m=>{
  if(m.suplemento||m.slot==='supp'||!Array.isArray(m.ingredientes)||!m.ingredientes.length)return m;
  const labels=m.ingredientes.map(homeKeto);
  return {...m,cantidades:labels,medidasCaseras:labels};
 })}))};
}

function run(opt){
 const p=opt.profile||{},g=opt.goal||{},c=opt.config||{};
 const diet={mediterranea:'normal',vegetariana:'vegetarian',vegana:'vegan'}[c.alimentacion||'mediterranea'];
 if(!diet)throw Error('La variante alta en proteínas no está definida para el motor Keto 2.9.');
 const allowed={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
 const s=JSON.parse(JSON.stringify({protein:{enabled:false,kcal:126,p:24,c:3,f:2},carbs:{enabled:false,kcal:200,p:0,c:50,f:0},creatine:{enabled:false,kcal:0,p:0,c:0,f:0}}));
 for(const [id,key] of Object.entries({protein:'proteina',carbs:'hidratos',creatine:'creatina'})){if(c.suplementos!=='con'||!c.seleccion?.includes(key))continue;s[id].enabled=true;if(id!=='creatine'||c.productos?.creatina){
  const entry=c.productos?.[key];if(!entry)throw Error('Faltan valores del suplemento '+key);
  for(const [k,z] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){const raw=id==='creatine'&&(entry[z]==null||entry[z]==='')?0:entry[z];const n=Number(raw);if(raw===null||raw===undefined||raw===''||!Number.isFinite(n)||n<0||n>1200)throw Error('Suplemento '+key+' inválido.');s[id][k]=n;}
 }}
 const cfg={target:Number(g.calorias),days:Number(c.dias)===5?5:7,diet,exclude:(p.restricciones||[]).map(x=>allowed[x]).filter(Boolean),meals:String(c.tomas||'3'),arrangement:'included',supplements:s,distribution:distribution391(opt)};
 const week=generate(cfg,20261126+(Number(opt.generation)||0));
 const limit=Number(c.dias)===5?5:7;
 const days=week.slice(0,limit).map((day,dayIndex)=>{
  let total=dayTotals(day,cfg);
  const originalGap=Math.abs(total.kcal-cfg.target),limit397=Math.max(originalGap,cfg.target*.035);
  const rendered=day.meals.map(m=>{
   const recipe=BY_ID.get(m.id),side=m.side?BY_ID.get(m.side.id):null;
   const macros=tnut(recipe,m.scale);let joined=side?plus(macros,tnut(side,m.side.scale)):macros;
   const adjustments397=[];const details=[{r:recipe,scale:m.scale},...(side?[{r:side,scale:m.side.scale}]:[])];
   const ingredients=details.flatMap(({r,scale})=>r.ingredientes_detalle.map(it=>{
    const base=Number(it.gramos)||0,old=base*scale;let grams=round(old);
    // Egg size reference: 50 g edible. Keep original recipe bounds and the 35 g HC ceiling.
    if(['egg','egg_b'].includes(it.clave)){
     const next=nearest397(old,50,base*.75,base*1.25),v=EU_DATA.ingredients[it.clave]?.values;
     if(next!==null&&Math.abs(next-old)<=25&&['kcal','p','hc','f'].every(k=>v?.[k]?.type==='exact'&&Number.isFinite(v[k].value))){
      const factor=(next-old)/100,delta={kcal:v.kcal.value*factor,p:v.p.value*factor,c:v.hc.value*factor,f:v.f.value*factor};
      const proposed=plus(total,delta);
      if(proposed.c<=MAX_HC+1e-7&&Math.abs(proposed.kcal-cfg.target)<=Math.min(limit397,cfg.target*.0498)+1e-7){grams=next;joined=plus(joined,delta);total=proposed;if(Math.abs(next-old)>1e-7)adjustments397.push({receta:r.id,ingrediente:it.clave,antes:old,despues:next});}
     }
    }
    return {id:it.clave,nombre:EU_DATA.ingredients[it.clave]?.name||it.nombre||it.clave,gramos:grams,unidad:'g'};
   }));
   // El recetario Keto 2.9 no aporta medidas caseras; se añaden conversiones aproximadas
   // explícitamente etiquetadas, conservando los gramos exactos usados por el motor.
   const domestic=ingredients.map(homeKeto);
   const n=side?recipe.titulo+(side.categoria==='tentempie'?' + ':' con ')+side.titulo:recipe.titulo;
   return {id:m.id,slot:m.slot,toma:(SLOTS[String(cfg.meals)].find(x=>x[0]===m.slot)||[])[1]||m.slot,nombre:n,
    ingredientes:ingredients,medidasCaseras:domestic,cantidades:domestic,
    pasos:details.map(({r})=>r.preparacion||'').filter(Boolean),macros:{kcal:round(joined.kcal),proteinas:round(joined.p),hidratos:round(joined.c),grasas:joined.f===null?null:round(joined.f)},
    comprobacion:'Keto 2.9: matriz europea orientativa experimental; algunos valores no están disponibles.',_source:{...m,ajustesRacion397:adjustments397}};
  });
  const extraSuplementos=render391(rendered,cfg.distribution,opt);
  return {dia:DAYS[dayIndex],tomas:rendered,extraSuplementos,macros:{kcal:round(total.kcal),proteinas:round(total.p),hidratos:round(total.c),grasas:total.f===null?null:round(total.f)},_source:day};
 });
 return {version:3,engine:'2.9-Keto',source:'DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA',modalidad:'keto',estilo:opt.style,objetivo:opt.goal,configuracion:opt.config,procedencia:'MOTOR_29_KETO_EXPERIMENTAL',
  avisos:['Motor Keto 2.9 experimental no homologado. Máximo operativo del generador: 35 g de hidratos disponibles al día.','La fibra, grasas y otros datos pueden no estar cuantificados; no se garantizan alérgenos ni trazas.'],dias:days};
}
return {run,displayPlan,ingredientAllowed(id,avoid){
 if(!Object.prototype.hasOwnProperty.call(EU_DATA.ingredients,id))return false;
 return ![...avoid].some(group=>(CHOICES[group]||[]).some(cls=>FOOD_CLASSES[cls].has(id)));
}};
})();
// Alternativas generadas mediante el propio motor normal, con el mismo perfil y exclusiones.
// Keto no admite sustituciones locales sin revalidar los hidratos de toda la jornada.
function alternativesFor(opt,plan,dayIndex,mealIndex){
 const original=plan?.dias?.[dayIndex]?.tomas?.[mealIndex];
 if(!original||original.suplemento)throw Error('Esta toma no puede sustituirse.');
 if(plan.modalidad==='keto'||opt.mode==='keto')return [];
 if(plan.suplementacionVersion!==391&&plan.configuracion?.suplementos==='con')throw Error('Este menú usa la suplementación anterior. Se conserva sin cambios; genera un menú nuevo para aplicar las reglas actuales.');
 const forbidden=new Set(plan.dias.flatMap(d=>d.tomas.map(m=>m.family||m.id)));
 const results=[],seen=new Set();const goal=Number(opt.goal?.calorias);
 if(window.DF38_MASTER&&plan.engine==='3.8'){
  const baseId=(original.sourceId||original.id).split('-ALT-')[0];
  const base=window.DF38_MASTER.recipes.find(r=>r.id===baseId);
  if(base&&original.ingredientes.length===base.items.length){
   for(const r of window.DF38_MASTER.variants.filter(r=>r.id.startsWith(baseId+'-ALT-')&&r.id!==original.id&&culinaryAllowed(r))){
    const q=r.items.map((it,j)=>it.id===base.items[j].id?original.ingredientes[j].gramos:it.q);
    // Preserve the original family and all restrictions (fish-to-fish, meat-to-meat).
    const meal=outputMaster({r,q,slot:original.slot});if(!mealRespectsExclusions(meal,opt))continue;const total=plan.dias[dayIndex].macros.kcal-original.macros.kcal+meal.macros.kcal;
    if(Math.abs(total-goal)<=goal*.05){results.push(meal);seen.add(meal.id);}
   }
  }
  if(results.length>=3)return results.slice(0,3);
 }

 for(let k=0;k<12&&results.length<9;k++){
  let proposal;
  try{proposal=generateNormal({...opt,generation:k+1});}catch(_){continue;}
  const choices=proposal.dias.flatMap(d=>d.tomas).filter(m=>m.slot===original.slot&&!m.suplemento);
  for(const m of choices){
   if(!mealRespectsExclusions(m,opt)||forbidden.has(m.family||m.id)||seen.has(m.id)||!Number.isFinite(m.macros?.kcal)||!Array.isArray(m.ingredientes))continue;
   if(m.macros.kcal<original.macros.kcal*.72||m.macros.kcal>original.macros.kcal*1.28)continue;
   const dayTotal=Number(plan.dias[dayIndex].macros?.kcal)-original.macros.kcal+m.macros.kcal;
   if(Number.isFinite(goal)&&Math.abs(dayTotal-goal)>goal*.05)continue;
   seen.add(m.id);results.push(structuredClone(m));
  }
 }
 results.sort((a,b)=>Math.abs(a.macros.kcal-original.macros.kcal)-Math.abs(b.macros.kcal-original.macros.kcal));
 return results.slice(0,3);
}
window.DF3_MOTOR29=Object.freeze({
 generate(options){assertExclusions(options);const plan=options?.mode==='keto'?Keto.run(options):generateNormal(options);plan.suplementacionVersion=391;if(plan.dias.some(d=>Math.abs(d.macros.kcal-Number(options.goal.calorias))>Number(options.goal.calorias)*.05+.01))throw Error('No se alcanza el objetivo dentro del margen del 5 %. Revisa las tomas y cantidades.');if(!planRespectsExclusions(plan,options))throw Error('No se puede confirmar un menú que respete todos los alimentos excluidos. No se ha generado ninguna dieta incompatible.');return plan;},
 planRespectsExclusions,mealRespectsExclusions,
 displayPlan:Keto.displayPlan,
 energyTargets,
 alternatives:alternativesFor,
 info(){return {source:'2.9',recipes:P.length,foodEntries:FOODS.length,keto:C.ketoUE.recipe_count}}
});
})();
