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
function foodBudget(){return Math.max(0,state.target-(state.suppArrangement==='included'?supplementTotals().kcal:0))}
function hasCaloricShake(){return activeSupplements().some(s=>s.id!=='creatine'&&s.kcal>0)}
// A supplement is attached to the day, never a replacement for a food meal.
function supplementsCountAsIntake(){return false;}
function plannedFoodSlots(){return SLOTS[state.profile.meals];}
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
 if(id==='egg')return [55,165,55];
 if(['apple','banana','pear','kiwi'].includes(id)){const u=DF_EVERYDAY_UNITS[id][1];return [u,2*u,u];}
 if(id==='olive_oil')return [5,20,5];
 if(id==='whole_wheat_bread')return [35,140,35];
 if(id==='tuna_water')return [55,165,55];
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
function df3Week(){
 const history=new Map(),week=[];
 const slots=plannedFoodSlots();
 const pools=Object.fromEntries([...new Set(slots.map(([slot])=>slotCat(slot)))].map(cat=>[cat,(isRecipesPlan()?df37RecipePool(cat):df37FoodPool(cat)).filter(r=>r.base.every(([id])=>!isExcludedFood(FOODMAP.get(id))))]));
 for(let d=0;d<state.planDays;d++){
  let best=null;
  for(let attempt=0;attempt<14;attempt++){
   const meals=[],used=new Set();
   for(const [slot,,ratio] of slots){
    const cat=slotCat(slot),target=foodBudget()*ratio,pool=pools[cat];
    if(!pool.length)throw Error('No hay platos compatibles con tus restricciones para '+cat+'.');
    const ranked=pool.map(r=>({...df3Fit(r.base,target),...r})).filter(r=>sum(r.items.map(i=>i.g))<=850).map(r=>({...r,rank:r.score+r.priority+.14*(history.get(r.key)||0)+(used.has(r.key)?5:0)+.07*Math.random()})).sort((a,b)=>a.rank-b.rank);
    if(!ranked.length)throw Error('No hay raciones razonables para '+cat+'.');
    const pick=ranked[Math.min(attempt%3,ranked.length-1)];used.add(pick.key);meals.push({...pick,slot});
   }
   const gap=Math.abs(sum(meals.map(m=>m.kcal))-foodBudget());
   const score=gap/Math.max(1,foodBudget())*5+sum(meals.map(m=>m.rank));
   if(gap<=state.target*.10&&(!best||score<best.score))best={meals,score};
   if(best&&gap<=state.target*.05)break;
  }
  if(!best)throw Error('No se puede alcanzar el objetivo con raciones razonables. Revisa las restricciones, las calorías o el número de tomas.');
  for(const m of best.meals)history.set(m.key,(history.get(m.key)||0)+1);
  week.push(best.meals);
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
const DF_EVERYDAY_UNITS=Object.freeze({'egg':['huevo mediano',55],
 'egg_white':['vaso de claras',220],
 'chicken_raw':['filete mediano de pollo',110],
 'turkey_raw':['filete mediano de pavo',110],
 'pork_loin_raw':['filete fino de lomo',80],
 'hake':['filete mediano de merluza',120],
 'cod':['filete mediano de bacalao',120],
 'salmon_cooked':['lomo mediano de salmón',150],
 'salmon':['lomo mediano de salmón',150],
 'tuna_water':['lata de atún escurrida',55],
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
 const ratio=grams/hit[1];
 const nice=(Math.round(ratio*4)/4);
 if(nice<.25)return 'menos de ¼ de '+hit[0];
 let number=nice===.25?'¼':nice===.5?'½':nice===.75?'¾':String(nice).replace('.',',');
 let descriptor=hit[0];if(nice>1){
   if(id==='egg')descriptor='huevos medianos';
   else if(id==='potato')descriptor='patatas medianas';
   else if(id==='banana')descriptor='plátanos medianos';
   else if(id==='apple')descriptor='manzanas medianas';
   else if(id==='kiwi')descriptor='kiwis medianos';
   else if(id==='pear')descriptor='peras medianas';
   else if(id==='yogurt_plain'||id==='yogurt')descriptor='yogures naturales';
   else if(id==='walnuts')descriptor='nueces';
   else if(id==='olive_oil')descriptor='cucharadas de aceite';
   else if(id==='oats_dry')descriptor='cucharadas soperas de avena';
   else if(id==='tuna_water')descriptor='latas de atún escurridas';
   else if(id==='whole_wheat_bread')descriptor='rebanadas de pan integral';
   else if(id==='rice_raw'||id==='rice_dry')descriptor='vasos de arroz en seco';
 }
 return '≈ '+number+' '+descriptor;
}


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
 state.suppArrangement=conf.contabilizacion==='dentro'?'included':'extra';
 const selection=new Set(conf.suplementos==='con'&&Array.isArray(conf.seleccion)?conf.seleccion:[]);
 const keys={protein:'proteina',carbs:'hidratos',creatine:'creatina'};
 state.supplements=JSON.parse(JSON.stringify(SUP_BASE));
 for(const [id,key] of Object.entries(keys)){
  const enabled=selection.has(key);const record=conf.productos?.[key]||{};const base=state.supplements[id];base.enabled=enabled;
  if(id==='creatine')continue;
  for(const [field,source] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){
   if(!enabled)continue;const raw=record[source];if(raw===null||raw===undefined||raw==='')throw Error('Faltan valores del suplemento '+SUP_LABELS[id]);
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
 const household=ingredients.map(it=>{const h=dfHomeQuantity(it.id,it.gramos);const exact=it.gramos+' g'+(it.estado?' · '+it.estado:'');if(h)return h+' ('+exact+') · '+it.nombre;return masterHomeQuantity({name:it.nombre,original:it.estado,unit:'g'},it.gramos);});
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
 if(avoid.size&&opt.config?.suplementos==='con'&&(opt.config.seleccion||[]).some(k=>k!=='creatina'))throw Error('Los batidos no tienen composición de ingredientes verificada. Para aplicar las exclusiones, genera sin batidos.');
}

// 3.9: culinary policy applies only to recipe collections (including recipe fasting).
function culinaryAllowed(r){
 const text=[r.name,...r.items.map(i=>i.name)].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return !/\b(hummus|tofu|tempeh|quinoa|chia|cuscus|burrito|crema de cacahuete|tortilla de trigo)\b/.test(text);
}
function culinaryName(r){return r.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function culinarySlotAllowed(r,slot){
 const n=culinaryName(r);
 if(slot==='desayuno'&&/bocadillo de (sardinas|lomo|atun|tortilla de patatas)|anchoas|queso fresco con zanahoria/.test(n))return false;
 if(slot==='comida'&&/^(tostadas?|tosta|sandwich|bocadillo) /.test(n))return false;
 return true;
}
function culinaryPenalty(r,slot,chosen){
 const n=culinaryName(r);let penalty=0;
 if(/avena|queso fresco batido|batido de|tortitas de|muesli/.test(n))penalty+=.24;
 if(r.collection==='economicas_sencillas'&&/salmon|gallo|gambas|solomillo|ternera/.test(n))penalty+=.38;
 if(['snack1','snack2'].includes(slot)&&/natillas caseras|arroz con leche casero|manzana asada|compota/.test(n))penalty+=.45;
 if(slot==='desayuno'&&/cafe con leche|tostada de mantequilla|pan con tomate|mollete con jamon|leche con cacao/.test(n))penalty-=.16;
 if(['snack1','snack2'].includes(slot)&&/yogur|macedonia|fruta|naranja|manzana/.test(n))penalty-=.12;
 const bread=/bocadillo|tostada|sandwich|mollete|^pan con|^pan de/;
 if(bread.test(n)&&chosen.some(y=>bread.test(culinaryName(y.r))))penalty+=.55;
 const protein=/\b(lomo|pollo|pavo|atun|sardinas|bacalao|merluza|ternera|huevo|cerdo)\b/g;
 const keys=[...n.matchAll(protein)].map(m=>m[0]);
 if(keys.some(k=>chosen.some(y=>new RegExp('\\b'+k+'\\b').test(culinaryName(y.r)))))penalty+=.32;
 return penalty;
}
function masterWeek(){
 const master=window.DF38_MASTER;if(!master)throw Error('Falta el catálogo maestro 3.8.');
 const collection=state.collection==='tradicional_abuela'?'tradicionales':'economicas_sencillas';
 const avoid=new Set(state.profile.exclude);if(state.profile.diet!=='normal'){avoid.add('carne');avoid.add('pescado_marisco');}if(state.profile.diet==='vegan'){avoid.add('lacteos');avoid.add('huevo');avoid.add('miel');}
 const slots=plannedFoodSlots(), budget=foodBudget(), history=new Map(),groups=new Map(),week=[];
 const slotName={desayuno:'desayuno',snack1:'media_manana',snack2:'merienda',comida:'almuerzo',cena:'cena'};
 const permitted=r=>r.collection===collection&&culinaryAllowed(r)&&r.items.every(i=>masterItemAllowed(i,avoid)&&ingredientAllowed(i.id,avoid));
 let seed=(state.generation+1)*16127+Math.floor(Math.random()*1000000);const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function fit(r,target){
  const q=r.items.map(i=>i.q), energy=r.items.map(i=>FOODMAP.get(i.id).macro.kcal/100);
  let kcal=q.reduce((s,x,i)=>s+x*energy[i],0);
  const score=(k,qs)=>Math.abs(k-target)/Math.max(1,target)+.02*qs.reduce((s,x,j)=>s+Math.abs(x-r.items[j].q)/Math.max(1,r.items[j].q),0);
  for(let n=0;n<100;n++){
   let best=score(kcal,q), move=null;
   for(let j=0;j<q.length;j++){
    const i=r.items[j];if(!i.step)continue;
    for(const delta of [-i.step,i.step]){
     const next=Math.round((q[j]+delta)*1000)/1000;if(next<i.lo-1e-6||next>i.hi+1e-6)continue;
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
  const eligible=master.recipes.filter(r=>permitted(r)&&culinarySlotAllowed(r,slot)&&r.slots.includes(slotName[slot]));
  if(!eligible.length)throw Error('No hay recetas nuevas compatibles para '+HOUSE_LABELS[slot]+'. No se utilizarán recetas antiguas sin avisar.');
  const target=budget*ratio;
  return eligible.flatMap(r=>[.8,1,1.2].map(f=>fit(r,target*f)).filter(Boolean));
 });
 for(let d=0;d<state.planDays;d++){
  let best=null;
  for(let attempt=0;attempt<110;attempt++){
   const chosen=[],used=new Set();let cost=0,total=0,controlled=0;
   for(let j=0;j<slots.length;j++){
    const [slot,,ratio]=slots[j],target=budget*ratio;
    const ranked=pools[j].filter(x=>{const h=history.get(x.r.family)||[];return !used.has(x.r.family)&&h.length<2&&(!h.length||d-h[h.length-1]>=3)&&(!x.r.controlled||controlled===0);}).map(x=>{
     const h=history.get(x.r.family)||[],group=x.r.group;
     return {x,rank:Math.abs(x.kcal-target)/Math.max(1,target)+.025*(x.r.priority-1)+culinaryPenalty(x.r,slot,chosen)+.32*h.length+.035*(groups.get(group)||0)+.24*Number(chosen.some(y=>y.r.group===group&&['comida','cena'].includes(slot)))+rng()*.23};
    }).sort((a,b)=>a.rank-b.rank);
    if(!ranked.length)break;
    const pick=ranked[0];chosen.push({...pick.x,slot});used.add(pick.x.r.family);cost+=pick.rank;total+=pick.x.kcal;controlled+=Number(!!pick.x.r.controlled);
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
       if(side.original==='bread_whole'&&!['comida','cena'].includes(m.slot))continue;
       if(m.q.reduce((a,b)=>a+b,0)+(m.sides||[]).reduce((a,b)=>a+b.q,0)+side.q>850)continue;
       if((m.sides||[]).reduce((a,b)=>a+b.kcal,0)+side.kcal>275)continue;
       const after=total+side.kcal;if(Math.abs(after-budget)>=Math.abs(total-budget))continue;
       const target=budget*slots.find(s=>s[0]===m.slot)[2];
       const rank=Math.abs(after-budget)+.25*Math.abs(m.kcal+side.kcal-target)+rng()*8;
       if(!pick||rank<pick.rank)pick={m,side,rank};
      }
     }
     if(!pick)break;
     (pick.m.sides??=[]).push(pick.side);pick.m.kcal+=pick.side.kcal;total+=pick.side.kcal;usedSides.add(pick.side.original);cost+=.05;
    }
   }
   const gap=Math.abs(total-budget)/state.target;const score=gap*12+cost*.12;
   if(gap<=.10&&(!best||score<best.score))best={chosen,score,gap};
   if(best&&best.gap<=.03&&attempt>=15)break;
  }
  if(!best)throw Error('No hay combinación del recetario nuevo con raciones razonables para '+DAYS[d]+'. Ajusta las tomas, restricciones u objetivo.');
  for(const x of best.chosen){const h=history.get(x.r.family)||[];h.push(d);history.set(x.r.family,h);groups.set(x.r.group,(groups.get(x.r.group)||0)+1);}
  week.push(best.chosen);
 }
 return week;
}
// 3.8.2: presentation only. The numeric ingredient amounts and macros are unchanged.
function masterHomeQuantity(i,amount){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const name=String(i.name||''), n=norm(name), original=String(i.original||''), o=norm(original);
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
  const ratio=qty/base;let v=Math.round(ratio/step)*step;
  if(step===.25&&/vaso/.test(sg)){for(const f of [1/3,2/3])if(Math.abs(ratio-f)<Math.abs(ratio-v))v=f;}
  if(v<=0||Math.abs(v*base-qty)>Math.max(liquid?5:1,qty*tolerance))return null;
  const whole=Math.floor(v), frac=v-whole;
  const fraction=Math.abs(frac-1/3)<1e-8?'⅓':Math.abs(frac-2/3)<1e-8?'⅔':{0:'',0.25:'¼',0.5:'½',0.75:'¾'}[frac];
  const count=fraction!==undefined?(whole?String(whole)+(fraction?' '+fraction:''):fraction):num(v);
  return `≈ ${count} ${v>1?pl:sg} (${exact})`;
 }
 if(isUnit&&i.q>0){const units=amount/i.q*i.originalQty;const egg=/^huevos?$/.test(n), fruit=/^(manzana|pera|platano|naranja|kiwi)$/.test(n);const description=egg?(units===1?'huevo':'huevos'):fruit?(units===1?label:({manzana:'manzanas',pera:'peras',platano:'plátanos',naranja:'naranjas',kiwi:'kiwis'}[n])):((units===1?'unidad':'unidades')+' de '+label);return `${num(units)} ${description} (${exact})`;}
 let h=null;
 if(liquid){
  if(/vinagre/.test(n))h=home(15,'cucharada sopera de '+label,'cucharadas soperas de '+label,.5,.18)||home(5,'cucharadita de '+label,'cucharaditas de '+label,.5,.18);
  else if(/cafe/.test(n))h=home(100,'taza pequeña de café','tazas pequeñas de café',.25,.18);
  else h=home(200,'vaso de '+label,'vasos de '+label,.25,.16);
 }else if(/^aceite(?:$| de )/.test(n))h=home(10,'cucharada rasa de '+label,'cucharadas rasas de '+label,.5,.15);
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
 // No forced household equivalence where size, packing or density is unknown.
 return h||`${cap(label)}: ${exact}`;
}
function outputMaster(m){
 const {r,q,slot}=m;const totals=zero();const ingredients=r.items.map((i,j)=>{const a=foodMetrics(FOODMAP.get(i.id),q[j]);Object.assign(totals,add(totals,a));return {id:i.id,nombre:i.name,gramos:round(q[j]),unidad:i.unit};});
 const domestic=r.items.map((i,j)=>masterHomeQuantity(i,q[j]));
 for(const side of m.sides||[]){ingredients.push({id:side.id,nombre:side.name,gramos:side.q,unidad:side.unit});domestic.push(masterHomeQuantity({name:side.name,unit:side.unit},side.q)+' · acompañamiento');Object.assign(totals,add(totals,foodMetrics(FOODMAP.get(side.id),side.q)));}
 return {id:r.id,sourceId:r.id,family:r.family,slot,toma:HOUSE_LABELS[slot],nombre:r.name+((m.sides||[]).length?' + '+m.sides.map(x=>x.name).join(' y '):''),ingredientes:ingredients,medidasCaseras:domestic,cantidades:domestic,pasos:r.steps,macros:{kcal:round(totals.kcal),proteinas:round(totals.p),hidratos:round(totals.c),grasas:round(totals.f)},comprobacion:'Recetario Dieta Fácil 3.8 · estimación por ingrediente; medidas caseras orientativas. No se certifican alérgenos ni trazas.'};
}

function generateNormal(opt){
 mapInputs(opt);let week;
 const everyday=true, master=!!window.DF38_MASTER&&isRecipesPlan();
 if(opt.mode==='ayuno'&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(opt.fastTime?.start||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(opt.fastTime?.end||'')||opt.fastTime.start===opt.fastTime.end))throw Error('Configura primero una ventana de alimentación válida.');
 week=master?masterWeek():df3Week();
 const days=week.slice(0,state.planDays).map((raw,index)=>{
  const real=raw.map(x=>master?outputMaster(x):outputFood(x));
  const supp=activeSupplements().length?buildSuppMeal():null;
  // Una toma solo se sustituye si hay un batido que aporta energía.
  // La creatina sola (0 kcal) se muestra como anotación y no crea una toma adicional.
  if(supp&&state.suppArrangement==='included'&&supplementsCountAsIntake()){
   const index=state.profile.meals==='3'?0:state.profile.meals==='4'?2:1;real.splice(index,0,supp);
  }
  const extraSuplementos=supp&&(state.suppArrangement==='extra'||!supplementsCountAsIntake())?supp:null;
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
const tolerance=t=>Math.max(100,t*.10);
function validSupp(sup){
  for(const [id,s] of Object.entries(sup)){
    if(!NAMES[id]||!s||!['kcal','p','c','f'].every(k=>typeof s[k]==='number'&&Number.isFinite(s[k])&&s[k]>=0&&s[k]<=1200))throw Error('Valores de suplementos incorrectos.');
  }
}
function supplementTotals(sup){validSupp(sup);return Object.entries(sup).filter(([,s])=>s.enabled).reduce((a,[id,s])=>plus(a,id==='creatine'?z():{kcal:s.kcal,p:s.p,c:s.c,f:s.f}),z())}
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
  const slots=base.filter(s=>s[0]!==replaced);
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
  for(const slot of slots)needed[slot.category]=(needed[slot.category]||0)+7;
  const shortages=Object.entries(needed).filter(([cat,qty])=>ALL.filter(r=>r.categoria===cat&&permitted(r,config)).length<qty);
  if(shortages.length){
    const targets=shortages.map(([cat,qty])=>`${cat}: ${ALL.filter(r=>r.categoria===cat&&permitted(r,config)).length} disponibles; necesarias ${qty}`).join('; ');
    throw Error(`El recetario Keto aún no admite esta combinación de alimentación y exclusiones (${targets}). Prueba la modalidad normal o retira alguna exclusión. No se generará un menú incompleto.`);
  }
  return {sup,slots,replaced,hasShake};
}
function ketoBudgetTarget(config){return config._r3LegacyBudget===true?config.target:config.target+(config.arrangement==='extra'?supplementTotals(config.supplements).kcal:0)}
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
function generate(config,seed=20261030){
  const ctx=validateConfig(config);
  const used=new Set(),week=[],rand=rngSeed(seed);
  for(let d=0;d<7;d++){
    const answer=findDay(config,d,used,rand,ctx);
    if(!answer)throw Error(`No se ha encontrado una combinación compatible para ${DAYS[d]} con ${fmt(config.target)} kcal, ${MAX_HC} g HC y tus restricciones. No se genera una semana incompatible.`);
    for(const m of answer.meals)used.add(m.id);
    week.push({day:d,meals:answer.meals});
  }
  for(const day of week){const others=new Set(week.filter(x=>x!==day).flatMap(x=>x.meals.map(m=>m.id)));
    if(!validDay(day,config,others))throw Error('Error de integridad del menú. Semana descartada.');}
  return week;
}
function weekValidity(week,config){
  const ids=week.flatMap(day=>day.meals.map(m=>m.id));
  return week.length===7&&new Set(ids).size===ids.length&&week.every(day=>validDay(day,config,new Set()));
}
// Core público de desarrollo separado del resto de Dieta Fácil.



function homeKeto(name,grams){
 const n=String(name||'').toLocaleLowerCase('es'),g=Number(grams),approximately=x=>`≈ ${x} (${round(g)} g)`;
 if(!(g>0))return name+': '+grams+' g';
 if(/clara/.test(n))return approximately((g/220).toLocaleString('es-ES',{maximumFractionDigits:2})+' vasos de claras');
 if(/huevo/.test(n))return approximately((g/55).toLocaleString('es-ES',{maximumFractionDigits:1})+' huevos medianos sin cáscara');
 if(/aceite/.test(n))return approximately((g/10).toLocaleString('es-ES',{maximumFractionDigits:1})+' cucharadas soperas de aceite');
 if(/semilla|almendra|nuez|avellana|cacahuete/.test(n))return approximately((g/25).toLocaleString('es-ES',{maximumFractionDigits:1})+' puñados pequeños de '+name.toLowerCase());
 if(/leche|nata/.test(n))return approximately((g/200).toLocaleString('es-ES',{maximumFractionDigits:1})+' vasos de '+name.toLowerCase());
 if(/yogur/.test(n))return approximately((g/125).toLocaleString('es-ES',{maximumFractionDigits:1})+' yogures individuales');
 if(/pollo|pavo|salmón|merluza|bacalao|ternera|cerdo|pescado/.test(n))return approximately((g/150).toLocaleString('es-ES',{maximumFractionDigits:1})+' filetes medianos de '+name.toLowerCase());
 if(/espinaca|rúcula|lechuga/.test(n))return approximately((g/30).toLocaleString('es-ES',{maximumFractionDigits:1})+' puñados de '+name.toLowerCase());
 if(/tomate/.test(n))return approximately((g/120).toLocaleString('es-ES',{maximumFractionDigits:1})+' tomates medianos');
 if(/aguacate/.test(n))return approximately((g/140).toLocaleString('es-ES',{maximumFractionDigits:1})+' aguacates medianos (parte comestible)');
 if(/queso fresco batido/.test(n))return approximately((g/500).toLocaleString('es-ES',{maximumFractionDigits:2})+' tarrinas de 500 g de '+name.toLowerCase());
 if(/queso|feta/.test(n))return approximately((g/30).toLocaleString('es-ES',{maximumFractionDigits:1})+' porciones de queso');
 return masterHomeQuantity({name,unit:'g'},g);
}
function run(opt){
 const p=opt.profile||{},g=opt.goal||{},c=opt.config||{};
 const diet={mediterranea:'normal',vegetariana:'vegetarian',vegana:'vegan'}[c.alimentacion||'mediterranea'];
 if(!diet)throw Error('La variante alta en proteínas no está definida para el motor Keto 2.9.');
 const allowed={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
 const s=JSON.parse(JSON.stringify({protein:{enabled:false,kcal:126,p:24,c:3,f:2},carbs:{enabled:false,kcal:200,p:0,c:50,f:0},creatine:{enabled:false,kcal:0,p:0,c:0,f:0}}));
 for(const [id,key] of Object.entries({protein:'proteina',carbs:'hidratos',creatine:'creatina'})){if(c.suplementos!=='con'||!c.seleccion?.includes(key))continue;s[id].enabled=true;if(id!=='creatine'){
  const entry=c.productos?.[key];if(!entry)throw Error('Faltan valores del suplemento '+key);
  for(const [k,z] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){const raw=entry[z];const n=Number(raw);if(raw===null||raw===undefined||raw===''||!Number.isFinite(n)||n<0||n>1200)throw Error('Suplemento '+key+' inválido.');s[id][k]=n;}
 }}
 const cfg={target:Number(g.calorias),diet,exclude:(p.restricciones||[]).map(x=>allowed[x]).filter(Boolean),meals:String(c.tomas||'3'),arrangement:c.contabilizacion==='dentro'?'included':'extra',supplements:s};
 const week=generate(cfg,20261126+(Number(opt.generation)||0));
 const limit=Number(c.dias)===5?5:7;
 const days=week.slice(0,limit).map((day,dayIndex)=>{
  const rendered=day.meals.map(m=>{
   const recipe=BY_ID.get(m.id),side=m.side?BY_ID.get(m.side.id):null;
   const macros=tnut(recipe,m.scale),joined=side?plus(macros,tnut(side,m.side.scale)):macros;
   const details=[{r:recipe,scale:m.scale},...(side?[{r:side,scale:m.side.scale}]:[])];
   const ingredients=details.flatMap(({r,scale})=>r.ingredientes_detalle.map(it=>({id:it.clave,nombre:EU_DATA.ingredients[it.clave]?.name||it.nombre||it.clave,gramos:round((Number(it.gramos)||0)*scale),unidad:'g'})));
   // El recetario Keto 2.9 no aporta medidas caseras; se añaden conversiones aproximadas
   // explícitamente etiquetadas, conservando los gramos exactos usados por el motor.
   const domestic=ingredients.map(it=>homeKeto(it.nombre,it.gramos));
   const n=side?recipe.titulo+' con '+side.titulo:recipe.titulo;
   return {id:m.id,slot:m.slot,toma:(SLOTS[String(cfg.meals)].find(x=>x[0]===m.slot)||[])[1]||m.slot,nombre:n,
    ingredientes:ingredients,medidasCaseras:domestic,cantidades:domestic,
    pasos:details.map(({r})=>r.preparacion||'').filter(Boolean),macros:{kcal:round(joined.kcal),proteinas:round(joined.p),hidratos:round(joined.c),grasas:joined.f===null?null:round(joined.f)},
    comprobacion:'Keto 2.9: matriz europea orientativa experimental; algunos valores no están disponibles.',_source:m};
  });
  const sup=supplementList(s);let extraSuplementos=null;if(sup.length){const t=supplementTotals(s);const suppMeal={id:'supp',slot:'supp',toma:'Suplementos',nombre:'Suplementos seleccionados',ingredientes:[],medidasCaseras:sup.map(x=>x.nombre),cantidades:sup.map(x=>x.nombre+' · según etiqueta'),pasos:[],macros:{kcal:round(t.kcal),proteinas:round(t.p),hidratos:round(t.c),grasas:round(t.f)},suplemento:true};extraSuplementos=suppMeal;}
  const total=dayTotals(day,cfg);
  return {dia:DAYS[dayIndex],tomas:rendered,extraSuplementos,macros:{kcal:round(total.kcal),proteinas:round(total.p),hidratos:round(total.c),grasas:total.f===null?null:round(total.f)},_source:day};
 });
 return {version:3,engine:'2.9-Keto',source:'DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA',modalidad:'keto',estilo:opt.style,objetivo:opt.goal,configuracion:opt.config,procedencia:'MOTOR_29_KETO_EXPERIMENTAL',
  avisos:['Motor Keto 2.9 experimental no homologado. Máximo operativo del generador: 35 g de hidratos disponibles al día.','La fibra, grasas y otros datos pueden no estar cuantificados; no se garantizan alérgenos ni trazas.'],dias:days};
}
return {run,ingredientAllowed(id,avoid){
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
 const forbidden=new Set(plan.dias.flatMap(d=>d.tomas.map(m=>m.family||m.id)));
 const results=[],seen=new Set();const goal=Number(opt.goal?.calorias)+(opt.config?.contabilizacion!=='dentro'?Number(plan.dias[dayIndex].extraSuplementos?.macros?.kcal||0):0);
 if(window.DF38_MASTER&&plan.engine==='3.8'){
  const baseId=(original.sourceId||original.id).split('-ALT-')[0];
  const base=window.DF38_MASTER.recipes.find(r=>r.id===baseId);
  if(base&&original.ingredientes.length===base.items.length){
   for(const r of window.DF38_MASTER.variants.filter(r=>r.id.startsWith(baseId+'-ALT-')&&r.id!==original.id&&culinaryAllowed(r))){
    const q=r.items.map((it,j)=>it.id===base.items[j].id?original.ingredientes[j].gramos:it.q);
    // Preserve the original family and all restrictions (fish-to-fish, meat-to-meat).
    const meal=outputMaster({r,q,slot:original.slot});if(!mealRespectsExclusions(meal,opt))continue;const total=plan.dias[dayIndex].macros.kcal-original.macros.kcal+meal.macros.kcal;
    if(Math.abs(total-goal)<=goal*.10){results.push(meal);seen.add(meal.id);}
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
   if(Number.isFinite(goal)&&Math.abs(dayTotal-goal)>goal*.10)continue;
   seen.add(m.id);results.push(structuredClone(m));
  }
 }
 results.sort((a,b)=>Math.abs(a.macros.kcal-original.macros.kcal)-Math.abs(b.macros.kcal-original.macros.kcal));
 return results.slice(0,3);
}
window.DF3_MOTOR29=Object.freeze({
 generate(options){assertExclusions(options);const plan=options?.mode==='keto'?Keto.run(options):generateNormal(options);if(!planRespectsExclusions(plan,options))throw Error('No se puede confirmar un menú que respete todos los alimentos excluidos. No se ha generado ninguna dieta incompatible.');return plan;},
 planRespectsExclusions,mealRespectsExclusions,
 energyTargets,
 alternatives:alternativesFor,
 info(){return {source:'2.9',recipes:P.length,foodEntries:FOODS.length,keto:C.ketoUE.recipe_count}}
});
})();
