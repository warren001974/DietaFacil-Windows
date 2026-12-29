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
const P=REC.perfiles_uso.filter(x=>x.activo&&x.nutricion&&Number.isFinite(x.nutricion.kcal)&&x.nutricion.kcal>0);
const RF=new Map(P.map(x=>[x.id,x])),FOODMAP=new Map(FOODS.map(x=>[x.id,x]));

// Funciones originales 2.9 líneas 607–665
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const SLOTS={3:[['desayuno','Desayuno',.28],['comida','Comida',.37],['cena','Cena',.35]],5:[['desayuno','Desayuno',.22],['snack1','Media mañana',.10],['comida','Comida',.30],['snack2','Merienda',.10],['cena','Cena',.28]]};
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
const LEGUMES=new Set('lentils_cooked lentils chickpeas_cooked chickpeas beans_cooked beans black_beans broad_beans peas peas_cooked hummus tofu tofu_firm textured_soy_dry soy_milk soy_yogurt'.split(' '));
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
function supplementsCountAsIntake(){return state.suppArrangement==='included'&&hasCaloricShake()}
function plannedFoodSlots(){
 const original=SLOTS[state.profile.meals];
 if(!supplementsCountAsIntake())return original;
 // One combined supplement intake replaces breakfast in the 3-intake option,
 // or mid-morning snack in the 5-intake option. Never replace both main meals.
 const removed=state.profile.meals==='3'?'desayuno':'snack1';
 const slots=original.filter(s=>s[0]!==removed),total=sum(slots.map(s=>s[2]));
 return slots.map(s=>[s[0],s[1],s[2]/total]);
}
function supplementSlot(){return state.profile.meals==='3'&&supplementsCountAsIntake()?'desayuno':'snack1'}

// Funciones originales 2.9 líneas 727–766
function foodMetrics(f,g){return metrics(f.macro,g/100)}
function foodOk(f){return f&&f.macro&&['kcal','proteinas_g','carbohidratos_g','grasas_g'].every(k=>Number.isFinite(f.macro[k])&&f.macro[k]>=0)&&f.macro.kcal>0}
function isExcludedFood(f){if(!foodOk(f)||DF_BLOCKED_UNSPECIFIED.has(f.id)||f.seleccion_nueva_laboratorio!==true)return true;const id=f.id,p=state.profile;const exclude=new Set(p.exclude);const a=f.alergenos||{};
 const present=k=>String(a[k]||'').startsWith('PRESENTE');
 const meat=MEAT.has(id),fish=FISH.has(id),dairy=DAIRY.has(id)||present('leche'),egg=EGG.has(id)||present('huevo'),nuts=NUTS.has(id)||present('frutos_cascara')||present('cacahuete'),legume=LEGUMES.has(id)||present('soja');
 if(p.diet==='vegetarian'&&(meat||fish))return true;
 if(p.diet==='vegan'&&(meat||fish||dairy||egg||id==='honey'))return true;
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
 if(FISH.has(id))out.add('pescado_marisco');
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
 'quark':['tarrina pequeña de queso fresco batido',250],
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
 const foodType={mediterranea:'normal',vegetariana:'vegetarian',vegana:'vegan'}[conf.alimentacion];
 if(!foodType)throw Error(conf.alimentacion==='proteinas'?'El motor 2.9 todavía no tiene un generador específico validado para «Alta en proteínas». Elige Mediterránea/equilibrada u otra modalidad disponible.':'Tipo de alimentación no reconocido.');
 const profile={age:String(p.edad??''),sex,weight:String(p.peso??''),height:String(p.altura??''),activity:String(activity??''),goal:'1',meals:String(conf.tomas||'3'),diet:foodType,exclude:(p.restricciones||[]).map(x=>excluded[x]).filter(Boolean)};
 if(!['3','5'].includes(profile.meals))throw Error('Selecciona 3 o 5 tomas.');
 state.profile=profile;const cal=calculated();
 if(!cal||!sex)throw Error('Los datos del perfil están fuera de los límites admitidos por el motor 2.9: edad 18–100, peso 30–250 kg y altura 120–230 cm.');
 const target=Number(goal.calorias);if(!Number.isFinite(target)||target<1200||target>4000)throw Error('El motor admite un objetivo técnico de 1.200–4.000 kcal/día. Revisa tu objetivo diario.');
 state.target=target;state.planDays=Number(conf.dias)===5?5:7;
 state.mode=opt.mode==='ayuno'?'fasting':opt.mode==='alimentos'?'foods':'recipes';
 state.fastBase=opt.fastMode==='alimentos'?'foods':'recipes';
 state.collection={economicas:'economica',rapidas:'rapida_sencilla',tradicionales:'tradicional_abuela','rapidas-sencillas':'rapida_sencilla',tradicional:'tradicional_abuela'}[opt.style]||'economica';
 state.suppArrangement=conf.contabilizacion==='dentro'?'included':'extra';
 const selection=new Set(conf.suplementos==='con'&&Array.isArray(conf.seleccion)?conf.seleccion:[]);
 const keys={protein:'proteina',carbs:'hidratos',creatine:'creatina'};
 state.supplements=JSON.parse(JSON.stringify(SUP_BASE));
 for(const [id,key] of Object.entries(keys)){
  const enabled=selection.has(key);const record=conf.productos?.[key]||{};const base=state.supplements[id];base.enabled=enabled;
  if(id==='creatine')continue;
  for(const [field,source] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){
   if(!enabled)continue;const raw=record[source];if(raw===null||raw===undefined||raw==='')throw Error('Faltan valores del suplemento '+names[id]);
   const n=Number(raw);if(!Number.isFinite(n)||n<0||n>1200)throw Error('Valor nutricional de suplemento incorrecto: '+names[id]);base[field]=n;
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
 const household=ingredients.map(it=>{const h=dfHomeQuantity(it.id,it.gramos);return (h?h+' · ':'')+it.nombre+' ('+it.gramos+' g)'});
 return {id:'food:'+m.items.map(it=>it.id+'-'+it.g).join('_'),slot:m.slot,toma:HOUSE_LABELS[m.slot],nombre:ingredients.map(x=>x.nombre.replace(/ (cruda|cocida|natural)$/i,'')).join(' + '),
  ingredientes:ingredients,medidasCaseras:household,cantidades:household,pasos:[],macros:{kcal:round(metric.kcal),proteinas:round(metric.p),hidratos:round(metric.c),grasas:round(metric.f)},
  comprobacion:'Composición por alimento del catálogo original 2.9; los alérgenos y las trazas no están certificados.', restriccionVerificada:true};
}
function buildSuppMeal(){const active=activeSupplements();const t=supplementTotals();return {id:'supp',slot:'supp',toma:'Suplementos',nombre:'Suplementos seleccionados',
  ingredientes:active.map(x=>({id:x.id,nombre:x.name,gramos:null,unidad:null})),medidasCaseras:active.map(x=>x.name+' · según etiqueta del producto'),
  cantidades:active.map(x=>x.name+' · según etiqueta del producto'),pasos:[],macros:{kcal:round(t.kcal),proteinas:round(t.p),hidratos:round(t.c),grasas:round(t.f)},
  comprobacion:'Valores aportados manualmente por el usuario; no se verifica la etiqueta ni la composición.', suplemento:true};}
function generateNormal(opt){
 mapInputs(opt);let week;
 week=isRecipesPlan()?buildRecipeWeek():buildFoodWeek();
 const days=week.slice(0,state.planDays).map((raw,index)=>{
  const real=raw.map(x=>isRecipesPlan()?outputRecipe(x):outputFood(x));
  const supp=activeSupplements().length?buildSuppMeal():null;
  // Una toma solo se sustituye si hay un batido que aporta energía.
  // La creatina sola (0 kcal) se muestra como anotación y no crea una toma adicional.
  if(supp&&state.suppArrangement==='included'&&supplementsCountAsIntake()){
   const index=state.profile.meals==='3'?0:1;real.splice(index,0,supp);
  }
  const extraSuplementos=supp&&(state.suppArrangement==='extra'||!supplementsCountAsIntake())?supp:null;
  const macros=[...real,...(extraSuplementos?[extraSuplementos]:[])].reduce((v,m)=>({kcal:v.kcal+m.macros.kcal,proteinas:v.proteinas+m.macros.proteinas,hidratos:v.hidratos+m.macros.hidratos,grasas:v.grasas+m.macros.grasas}),{kcal:0,proteinas:0,hidratos:0,grasas:0});
  return {dia:DAYS_NAME[index],tomas:real,extraSuplementos,macros:Object.fromEntries(Object.entries(macros).map(([k,v])=>[k,round(v)])),_source:raw};
 });
 return {version:3,engine:'2.9',source:'DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA',modalidad:opt.mode,estilo:opt.style,protocoloAyuno:opt.fastTime||null,
  objetivo:opt.goal,configuracion:opt.config,procedencia:'MOTOR_29',avisos:['Datos nutricionales orientativos del motor 2.9 en fase de pruebas. No constituyen una dieta clínicamente validada.', 'Restricciones culinarias aplicadas; alérgenos, trazas, equivalencias caseras y etiquetado no verificados.'],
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
  '3':[['desayuno','Desayuno',.27],['comida','Comida',.39],['cena','Cena',.34]],
  '5':[['desayuno','Desayuno',.20],['snack1','Media mañana',.10],['comida','Comida',.30],['snack2','Merienda',.10],['cena','Cena',.30]]
};
const FOOD_CLASSES = {
  meat:new Set(['chicken','turkey','beef','pork']),
  fish:new Set(['cod','salmon','shrimp','sardine','tuna']),
  dairy:new Set(['butter','chedd','cream','creamcheese','feta','goatsoft','greek','mozz','parm','ricotta','sourcream']),
  eggs:new Set(['egg','egg_b']),
  nuts:new Set(['almonds','pecans','walnuts']),
  legumes:new Set([])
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
  const replaced=config.arrangement==='included'&&hasShake?(String(config.meals)==='3'?'desayuno':'snack1'):null;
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
  const maxScale=String(config.meals)==='3'?2.25:1.85;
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
 if(/huevo/.test(n))return approximately((g/55).toLocaleString('es-ES',{maximumFractionDigits:1})+' huevos medianos sin cáscara');
 if(/aceite/.test(n))return approximately((g/10).toLocaleString('es-ES',{maximumFractionDigits:1})+' cucharadas soperas de aceite');
 if(/semilla|almendra|nuez|avellana|cacahuete/.test(n))return approximately((g/25).toLocaleString('es-ES',{maximumFractionDigits:1})+' puñados pequeños de '+name.toLowerCase());
 if(/leche|nata/.test(n))return approximately((g/200).toLocaleString('es-ES',{maximumFractionDigits:1})+' vasos de '+name.toLowerCase());
 if(/yogur/.test(n))return approximately((g/125).toLocaleString('es-ES',{maximumFractionDigits:1})+' yogures individuales');
 if(/pollo|pavo|salmón|merluza|bacalao|ternera|cerdo|pescado/.test(n))return approximately((g/150).toLocaleString('es-ES',{maximumFractionDigits:1})+' filetes medianos de '+name.toLowerCase());
 if(/espinaca|rúcula|lechuga/.test(n))return approximately((g/30).toLocaleString('es-ES',{maximumFractionDigits:1})+' puñados de '+name.toLowerCase());
 if(/tomate/.test(n))return approximately((g/120).toLocaleString('es-ES',{maximumFractionDigits:1})+' tomates medianos');
 if(/aguacate/.test(n))return approximately((g/140).toLocaleString('es-ES',{maximumFractionDigits:1})+' aguacates medianos (parte comestible)');
 if(/queso|feta/.test(n))return approximately((g/30).toLocaleString('es-ES',{maximumFractionDigits:1})+' porciones de queso');
 return `${name}: ${round(g)} g (peso comestible)`;
}
function run(opt){
 const p=opt.profile||{},g=opt.goal||{},c=opt.config||{};
 const diet={mediterranea:'normal',vegetariana:'vegetarian',vegana:'vegan'}[c.alimentacion];
 if(!diet)throw Error('La variante alta en proteínas no está definida para el motor Keto 2.9.');
 const allowed={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
 const s=JSON.parse(JSON.stringify({protein:{enabled:false,kcal:126,p:24,c:3,f:2},carbs:{enabled:false,kcal:200,p:0,c:50,f:0},creatine:{enabled:false,kcal:0,p:0,c:0,f:0}}));
 for(const [id,key] of Object.entries({protein:'proteina',carbs:'hidratos',creatine:'creatina'})){if(c.suplementos!=='con'||!c.seleccion?.includes(key))continue;s[id].enabled=true;if(id!=='creatine'){
  const entry=c.productos?.[key];if(!entry)throw Error('Faltan valores del suplemento '+key);
  for(const [k,z] of Object.entries({kcal:'kcal',p:'proteinas',c:'hidratos',f:'grasas'})){const n=Number(entry[z]);if(!Number.isFinite(n)||n<0||n>1200)throw Error('Suplemento '+key+' inválido.');s[id][k]=n;}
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
  const sup=supplementList(s);let extraSuplementos=null;if(sup.length){const t=supplementTotals(s);const suppMeal={id:'supp',slot:'supp',toma:'Suplementos',nombre:'Suplementos seleccionados',ingredientes:[],medidasCaseras:sup.map(x=>x.nombre),cantidades:sup.map(x=>x.nombre+' · según etiqueta'),pasos:[],macros:{kcal:round(t.kcal),proteinas:round(t.p),hidratos:round(t.c),grasas:round(t.f)},suplemento:true};if(cfg.arrangement==='included'&&sup.some(x=>x.id!=='creatine'&&x.kcal>0))rendered.splice(cfg.meals==='3'?0:1,0,suppMeal);else extraSuplementos=suppMeal;}
  const total=dayTotals(day,cfg);
  return {dia:DAYS[dayIndex],tomas:rendered,extraSuplementos,macros:{kcal:round(total.kcal),proteinas:round(total.p),hidratos:round(total.c),grasas:total.f===null?null:round(total.f)},_source:day};
 });
 return {version:3,engine:'2.9-Keto',source:'DIETA_FACIL_WINDOWS_2_9_MARMOL_ELEGANCE_CORREGIDA',modalidad:'keto',estilo:opt.style,objetivo:opt.goal,configuracion:opt.config,procedencia:'MOTOR_29_KETO_EXPERIMENTAL',
  avisos:['Motor Keto 2.9 experimental no homologado. Máximo operativo del generador: 35 g de hidratos disponibles al día.','La fibra, grasas y otros datos pueden no estar cuantificados; no se garantizan alérgenos ni trazas.'],dias:days};
}
return {run};
})();
// Alternativas generadas mediante el propio motor normal, con el mismo perfil y exclusiones.
// Keto no admite sustituciones locales sin revalidar los hidratos de toda la jornada.
function alternativesFor(opt,plan,dayIndex,mealIndex){
 const original=plan?.dias?.[dayIndex]?.tomas?.[mealIndex];
 if(!original||original.suplemento)throw Error('Esta toma no puede sustituirse.');
 if(plan.modalidad==='keto'||opt.mode==='keto')return [];
 const forbidden=new Set(plan.dias[dayIndex].tomas.map(m=>m.id));
 const results=[],seen=new Set();const goal=Number(opt.goal?.calorias);
 for(let k=0;k<55&&results.length<9;k++){
  let proposal;
  try{proposal=generateNormal({...opt,generation:k+1});}catch(_){continue;}
  const choices=proposal.dias.flatMap(d=>d.tomas).filter(m=>m.slot===original.slot&&!m.suplemento);
  for(const m of choices){
   if(forbidden.has(m.id)||seen.has(m.id)||!Number.isFinite(m.macros?.kcal)||!Array.isArray(m.ingredientes))continue;
   if(m.macros.kcal<original.macros.kcal*.72||m.macros.kcal>original.macros.kcal*1.28)continue;
   const dayTotal=Number(plan.dias[dayIndex].macros?.kcal)-original.macros.kcal+m.macros.kcal;
   if(Number.isFinite(goal)&&Math.abs(dayTotal-goal)>Math.max(200,goal*.17))continue;
   seen.add(m.id);results.push(structuredClone(m));
  }
 }
 results.sort((a,b)=>Math.abs(a.macros.kcal-original.macros.kcal)-Math.abs(b.macros.kcal-original.macros.kcal));
 return results.slice(0,3);
}
window.DF3_MOTOR29=Object.freeze({
 generate(options){if(options?.mode==='keto')return Keto.run(options);return generateNormal(options);},
 energyTargets,
 alternatives:alternativesFor,
 info(){return {source:'2.9',recipes:P.length,foodEntries:FOODS.length,keto:C.ketoUE.recipe_count}}
});
})();
