/* Comprobaciones reproducibles de la lógica del motor 2.9 adaptado a 3.0.
 * Ejecución opcional con Node.js: node pruebas/PRUEBAS_MOTOR_29.js
 * No certifica dietas, alérgenos, navegador, impresora ni idoneidad médica.
 */
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const sandbox={window:{},console,structuredClone};
vm.createContext(sandbox);
for(const f of ['motor_29_catalogos.js','motor_29.js']){
 vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),sandbox,{filename:f});
}
const engine=sandbox.window.DF3_MOTOR29;
const catalog=sandbox.window.DF3_MOTOR29_CATALOGOS;
const foodIndex=new Map(catalog.foods.map(f=>[f.id,f]));
assert.equal(engine.info().source,'2.9');
assert.equal(engine.info().foodEntries,201);
const base={
 profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},
 goal:{calorias:1850,objetivo:'mantener'},
 config:{dias:7,tomas:3,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},
 mode:'recetas',style:'economicas',fastMode:'recetas',fastTime:{start:'12:00',end:'20:00'},generation:1,
};
const cases=[
 ['Recetas 7 días · 3 tomas',{}],
 ['Recetas 7 días · 5 tomas',{config:{tomas:5}}],
 ['Recetas 5 días · 3 tomas',{config:{dias:5}}],
 ['Recetas rápidas',{style:'rapidas'}],
 ['Recetas tradicionales',{style:'tradicionales'}],
 ['Recetas vegetarianas',{config:{alimentacion:'vegetariana'},style:'rapidas'}],
 ['Recetas con exclusiones',{profile:{restricciones:['sin-pescado','sin-huevo','sin-lacteos']}}],
 ['Alimentos 7 días · 3 tomas',{mode:'alimentos'}],
 ['Alimentos 7 días · 5 tomas',{mode:'alimentos',config:{tomas:5}}],
 ['Alimentos veganos 5 tomas',{mode:'alimentos',config:{tomas:5,alimentacion:'vegana'}}],
 ['Ayuno alimentos 5 días',{mode:'ayuno',fastMode:'alimentos',config:{dias:5}}],
 ['Ayuno recetas 7 días',{mode:'ayuno',fastMode:'recetas'}],
 ['Keto 7 días · 3 tomas',{mode:'keto'}],
 ['Keto 7 días · 5 tomas',{mode:'keto',config:{tomas:5}}],
 ['Keto 5 días · 5 tomas',{mode:'keto',config:{dias:5,tomas:5}}],
 ['Proteína fuera del objetivo',{config:{suplementos:'con',seleccion:['proteina'],productos:{proteina:{kcal:120,proteinas:24,hidratos:3,grasas:2}},contabilizacion:'fuera'}}],
 ['Proteína dentro del objetivo',{config:{suplementos:'con',seleccion:['proteina'],productos:{proteina:{kcal:120,proteinas:24,hidratos:3,grasas:2}},contabilizacion:'dentro'}}],
 ['Creatina sola 5 tomas — alimentos',{mode:'alimentos',config:{dias:5,tomas:5,suplementos:'con',seleccion:['creatina'],contabilizacion:'dentro'}}],
 ['Creatina sola 5 tomas — recetas',{mode:'recetas',config:{dias:5,tomas:5,suplementos:'con',seleccion:['creatina'],contabilizacion:'dentro'}}],
 ['Creatina sola 5 tomas — Keto',{mode:'keto',config:{dias:5,tomas:5,suplementos:'con',seleccion:['creatina'],contabilizacion:'dentro'}}],
];
let passes=0;
function make(mod){return {...base,...mod,profile:{...base.profile,...mod.profile},config:{...base.config,...mod.config}}}
function verify(label,opt,plan){
 assert.ok(String(plan.procedencia).startsWith('MOTOR_29'),label+' · procedencia');
 assert.equal(plan.dias.length,opt.config.dias,label+' · días');
 for(const day of plan.dias){
  assert.equal(day.tomas.length,opt.config.tomas,label+' · tomas');
  const sums={kcal:0,proteinas:0,hidratos:0,grasas:0};
  for(const meal of [...day.tomas,...(day.extraSuplementos?[day.extraSuplementos]:[])]){
   assert.ok(Number.isFinite(meal.macros.kcal)&&meal.macros.kcal>=0,label+' · kcal toma');
   if(!meal.suplemento){
    assert.ok(meal.ingredientes.length>0,label+' · ingredientes no vacíos');
    for(const i of meal.ingredientes){
     assert.ok(Number.isFinite(i.gramos)&&i.gramos>0,label+' · pesos numéricos');
     if(opt.mode!=='keto')assert.ok(foodIndex.has(i.id),label+' · alimento original identificado');
    }
    if(opt.mode!=='keto'){
     const kcal=meal.ingredientes.reduce((a,i)=>a+foodIndex.get(i.id).macro.kcal*i.gramos/100,0);
     assert.ok(Math.abs(kcal-meal.macros.kcal)<1.1,label+' · kcal/ingredientes '+kcal+' '+meal.macros.kcal);
    }
   }
   for(const k of Object.keys(sums))if(meal.macros[k]!==null)sums[k]+=meal.macros[k];
   else sums[k]=NaN;
  }
  for(const k of Object.keys(sums))if(Number.isFinite(sums[k])&&day.macros[k]!==null){
   assert.ok(Math.abs(day.macros[k]-sums[k])<1.6,label+' · suma '+k);
  }
  if(opt.mode==='keto')assert.ok(day.macros.hidratos<=35+0.001,label+' · límite keto experimental');
 }
}
for(const [label,mod] of cases){
 const opt=make(mod);const plan=engine.generate(opt);verify(label,opt,plan);
 console.log('OK:',label,`(${plan.dias.length} días, ${plan.dias[0].tomas.length} tomas)`);passes++;
}
const opt=make({});const plan=engine.generate(opt);
const choices=engine.alternatives(opt,plan,0,0);
assert.ok(choices.length>0&&choices.length<=3);
assert.ok(choices.every(x=>x.slot===plan.dias[0].tomas[0].slot&&x.id!==plan.dias[0].tomas[0].id));
console.log('OK: alternativas reales de la misma toma');passes++;
assert.equal(engine.alternatives(make({mode:'keto'}),engine.generate(make({mode:'keto'})),0,0).length,0);
console.log('OK: sustituciones locales Keto bloqueadas');passes++;
for(const [label,mod] of [
 ['Objetivo fuera de límites',{goal:{calorias:900}}],
 ['Alta en proteínas sin generador específico',{config:{alimentacion:'proteinas'}}],
 ['Edad fuera de límites',{profile:{edad:'15'}}]
]){
 assert.throws(()=>engine.generate(make(mod)),/./,label);console.log('OK: rechazo de',label);passes++;
}
console.log(`\n${passes} verificaciones superadas. No sustituye una validación clínica ni pruebas en Windows.`);
