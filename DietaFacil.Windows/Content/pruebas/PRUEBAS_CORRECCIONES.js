/* Regresión del estado, guardado de ayuno, compra y validación de copias.
 * Solo verifica lógica; no sustituye pruebas de navegador o Windows.
 */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),ctx={window:{},structuredClone};
vm.createContext(ctx);
for(const f of ['motor_29_catalogos.js','motor_29.js','integridad.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const engine=ctx.window.DF3_MOTOR29,I=ctx.window.DF3_INTEGRIDAD,catalog=ctx.window.DF3_MOTOR29_CATALOGOS;
let success=0;function check(msg,fn){fn();success++;console.log('OK:',msg)}
const base={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1850,objetivo:'mantener'},config:{dias:5,tomas:3,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'economicas',fastMode:'recetas',fastTime:null,generation:1};
function make(changes){return {...base,...changes,profile:{...base.profile,...changes.profile},goal:{...base.goal,...changes.goal},config:{...base.config,...changes.config}}}
function menu(opt){const plan=engine.generate(opt);plan.calculoFirma=I.fingerprint(opt);const kind=opt.mode==='keto'?'keto':(opt.mode==='alimentos'||(opt.mode==='ayuno'&&opt.fastMode==='alimentos'))?'semana_alimentos':'semana_recetas';return {id:'test',name:'Semana test',mode:({recetas:'Por recetas',alimentos:'Por alimentos',ayuno:'Ayuno intermitente',keto:'Keto'})[opt.mode],goal:'Mantener peso',days:opt.config.dias,date:'26/11/2026',weekKind:kind,week:[],weekPlan:plan,profile:opt.profile,objective:opt.goal,settings:opt.config,fastTime:opt.fastTime,fastMode:opt.fastMode}}
function imported(m){return I.validateImport({version:1,menus:[m]},catalog)[0]}
check('Firma original coincide con el perfil empleado',()=>{const m=menu(base);assert.ok(I.planMatches(m.weekPlan,base))});
check('Cambio de calorías detectado antes de guardar o imprimir',()=>{const m=menu(base);assert.ok(!I.planMatches(m.weekPlan,make({goal:{calorias:2300}})))});
check('Cambio de peso y restricciones detectado',()=>{const m=menu(base);assert.ok(!I.planMatches(m.weekPlan,make({profile:{peso:71}})));assert.ok(!I.planMatches(m.weekPlan,make({profile:{restricciones:['sin-huevo']}})))});
check('Cambio del número de tomas y suplementos detectado',()=>{const m=menu(base);assert.ok(!I.planMatches(m.weekPlan,make({config:{tomas:5}})));assert.ok(!I.planMatches(m.weekPlan,make({config:{suplementos:'con',seleccion:['creatina']}})))});
check('Orden equivalente de las restricciones no anula el menú',()=>{const a=make({profile:{restricciones:['sin-pescado','sin-huevo']}}),b=make({profile:{restricciones:['sin-huevo','sin-pescado']}});assert.equal(I.fingerprint(a),I.fingerprint(b))});
check('Ayuno por recetas: guarda, importa y recupera su submodo',()=>{const o=make({mode:'ayuno',fastMode:'recetas',profile:{modalidad:'ayuno'},fastTime:{start:'12:00',end:'20:00'}});const m=imported(menu(o));assert.equal(m.fastMode,'recetas');assert.ok(I.planMatches(m.weekPlan,o))});
check('Ayuno por alimentos: guarda, importa y recupera su submodo',()=>{const o=make({mode:'ayuno',fastMode:'alimentos',profile:{modalidad:'ayuno'},fastTime:{start:'12:00',end:'20:00'}});const m=imported(menu(o));assert.equal(m.fastMode,'alimentos');assert.ok(I.planMatches(m.weekPlan,o));assert.ok(!I.planMatches(m.weekPlan,{...o,fastMode:'recetas'}))});
check('Compra sin suplementos agrega todos los alimentos',()=>{const m=menu(base),r=I.shopping(m.weekPlan,catalog);assert.ok(r.length>0&&r.every(x=>x.kind==='food'&&x.grams>0));const total=r.reduce((x,a)=>x+a.grams,0);assert.ok(total>0)});
check('Compra con proteína extra incluye sección sin inventar dosis',()=>{const o=make({config:{suplementos:'con',seleccion:['proteina'],productos:{proteina:{kcal:120,proteinas:24,hidratos:3,grasas:2}}}});const m=menu(o),r=I.shopping(m.weekPlan,catalog),x=r.find(x=>x.id==='suplemento:proteina');assert.ok(x&&x.grams===null&&x.days===5&&/etiqueta/i.test(x.displayQuantity));imported(m)});
check('Creatina sola en Keto aparece sin gramos asignados',()=>{const o=make({mode:'keto',profile:{modalidad:'keto'},config:{suplementos:'con',seleccion:['creatina']}});const m=menu(o),s=I.shopping(m.weekPlan,catalog).find(x=>x.id==='suplemento:creatina');assert.ok(s&&s.grams===null&&s.days===5);imported(m)});
check('Importación válida de recetas, alimentos y Keto',()=>{for(const mode of ['recetas','alimentos','keto']){const o=make({mode,profile:{modalidad:mode}});assert.ok(imported(menu(o)).weekPlan.dias.length===5)}});
check('Importación de menú anterior sin firma se migra con las opciones guardadas',()=>{const m=menu(base);delete m.weekPlan.calculoFirma;const restored=imported(m);assert.ok(restored.weekPlan.calculoFirma);assert.ok(I.planMatches(restored.weekPlan,base))});
check('Se rechazan calorías del objetivo alteradas',()=>{const m=menu(base);m.objective.calorias=2300;assert.throws(()=>imported(m),/configuración|distintos/i)});
check('Se rechazan ingredientes inexistentes',()=>{const m=menu(base);m.weekPlan.dias[0].tomas[0].ingredientes[0].id='ingrediente_inventado';assert.throws(()=>imported(m),/ingrediente/i)});
check('Se rechazan gramos negativos o infinitos',()=>{const m=menu(base);m.weekPlan.dias[0].tomas[0].ingredientes[0].gramos=-20;assert.throws(()=>imported(m),/gramaje/i)});
check('Se rechazan totales nutricionales incoherentes',()=>{const m=menu(base);m.weekPlan.dias[0].macros.kcal+=250;assert.throws(()=>imported(m),/suma/i)});
check('Se rechazan orígenes falsificados y menús de ejemplo',()=>{const m=menu(base);m.weekPlan.procedencia='MOTOR_29_FAKE';assert.throws(()=>imported(m),/procedencia/i);delete m.weekPlan;assert.throws(()=>imported(m),/procedencia/i)});
check('Se rechazan versiones de copia incompatibles',()=>{assert.throws(()=>I.validateImport({version:900,menus:[]},catalog),/Versión/i)});
check('Se rechaza ayuno con horario inconsistente',()=>{const o=make({mode:'ayuno',profile:{modalidad:'ayuno'},fastTime:{start:'12:00',end:'20:00'}});const m=menu(o);m.fastTime={start:'12:00',end:'12:00'};assert.throws(()=>imported(m),/horario/i)});
check('Lote inválido rechazado sin devolver importación parcial',()=>{const m=menu(base),other=structuredClone(m);other.weekPlan.dias[0].tomas[0].ingredientes[0].gramos=-3;assert.throws(()=>I.validateImport({version:1,menus:[m,other]},catalog),/gramaje/i)});
console.log(`\n${success} pruebas de corrección superadas.`)
