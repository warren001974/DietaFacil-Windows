/* Test de integración del controlador usando elementos DOM simulados.
 * No equivale a abrir la aplicación en Windows, pero comprueba navegación y bloqueo.
 */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
function makeHarness(saved){
 const storage=new Map([['dieta-facil-3-integracion-2026-v3',JSON.stringify(saved)]]);
 const elements=new Map(), listeners={};let visible=[];
 const element=(id)=>{
  if(!elements.has(id)){
   const names=new Set(),handlers={};
   elements.set(id,{id,value:'',textContent:'',srcdoc:'',style:{},handlers,focus(){},click(){this.handlers.click?.()},addEventListener(name,fn){handlers[name]=fn},classList:{add(x){names.add(x)},remove(x){names.delete(x)},contains(x){return names.has(x)}},contentWindow:{postMessage(o){visible.push(o)},focus(){},print(){}},set src(v){this._src=v},get src(){return this._src}});
  }
  return elements.get(id);
 };
 const doc={getElementById:element,addEventListener(name,fn){(listeners[name]??=[]).push(fn)}};
 const ctx={window:{DF3_DATOS:Object.fromEntries(['semana_recetas','semana_alimentos','keto'].map(k=>[k,{defaultWeek:Array.from({length:7},()=>['a','b','c']),meals:{a:{},b:{},c:{}}}])),addEventListener(name,fn){(listeners[name]??=[]).push(fn)}},document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},globalThis:null,structuredClone,console,setTimeout:()=>1,clearTimeout:()=>{},Blob,URL,Date,Math,crypto:{randomUUID:()=>`uuid-${Math.random()}`}};
 ctx.globalThis=ctx;vm.createContext(ctx);
 for(const name of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js','integridad.js','aplicacion.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
 const send=(type,data={},modal=false)=>{const source=element(modal?'modalFrame':'view').contentWindow;for(const cb of listeners.message||[])cb({source,data:{df3:true,type,...data}})};
 const state=()=>JSON.parse(storage.get('dieta-facil-3-integracion-2026-v3'));
 return {ctx,element,send,state,visible};
}
function planFor(opt,ctx){const p=ctx.window.DF3_MOTOR29.generate(opt);p.calculoFirma=ctx.window.DF3_INTEGRIDAD.fingerprint(opt);return p;}
const opt={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1850,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:3,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'economicas',fastMode:'recetas',fastTime:null,generation:1};
let passes=0;
function ok(s,fn){fn();passes++;console.log('OK:',s)}
const h=makeHarness({...opt,hasPlan:false,motorPlan:null,menus:[],weeks:{},currentWeek:'semana_recetas'});
h.send('navigate',{target:'semana_recetas'});
ok('Generación real desde el controlador',()=>{assert.equal(h.state().hasPlan,true);assert.equal(h.state().motorPlan.dias.length,5)});
h.send('print-plan',{purpose:'pdf'});
ok('PDF usa el objetivo vinculado al cálculo',()=>{assert.ok(h.element('printFrame').srcdoc.includes('Objetivo configurado: 1850 kcal/día'))});
h.send('navigate',{target:'objetivo',snapshot:{goal:{calorias:2300,objetivo:'mantener',origen:'manual'}}});
ok('Cambio de calorías invalida la dieta activa',()=>{assert.equal(h.state().hasPlan,false);assert.equal(h.state().planStale,true);assert.equal(h.state().motorPlan.objetivo.calorias,1850)});
h.element('printLayer').classList.remove('show');h.send('print-plan',{purpose:'pdf'});
ok('Se impide imprimir una dieta con objetivo modificado',()=>{assert.equal(h.element('printLayer').classList.contains('show'),false);assert.equal(h.element('askTitle').textContent,'Dieta pendiente de regeneración')});
h.send('navigate',{target:'mi_semana'});
ok('Mi semana bloquea datos no actualizados',()=>{assert.equal(h.element('askTitle').textContent,'Menú no actualizado')});
h.send('navigate',{target:'compra'});
ok('La compra bloquea datos del plan invalidado',()=>{assert.equal(h.element('askTitle').textContent,'Lista pendiente')});
h.send('navigate',{target:'desde_config'});
ok('Antes de descartar el plan invalidado solicita confirmación',()=>{assert.equal(h.element('askTitle').textContent,'Cambios sin guardar');assert.equal(h.state().motorPlan.objetivo.calorias,1850)});
h.element('askOk').onclick();
ok('Confirmación de reemplazo conserva el nuevo objetivo',()=>{assert.equal(h.state().motorPlan,null);assert.equal(h.state().goal.calorias,2300)});
h.send('navigate',{target:'semana_recetas'});
h.send('print-plan',{purpose:'pdf'});
ok('La dieta regenerada se imprime con el objetivo nuevo',()=>{assert.equal(h.state().motorPlan.objetivo.calorias,2300);assert.ok(h.element('printFrame').srcdoc.includes('Objetivo configurado: 2300 kcal/día'))});
const a=makeHarness({...opt,mode:'ayuno',fastMode:'alimentos',profile:{...opt.profile,modalidad:'ayuno'},fastTime:{start:'12:00',end:'20:00'},hasPlan:false,motorPlan:null,menus:[],weeks:{}});
const ayOpt={...opt,mode:'ayuno',fastMode:'recetas',profile:{...opt.profile,modalidad:'ayuno'},fastTime:{start:'12:00',end:'20:00'}};
const ayPlan=planFor(ayOpt,a.ctx);
const saved={id:'menu-fasting',name:'Ayuno recetas',mode:'Ayuno intermitente',weekKind:'semana_recetas',week:[],weekPlan:ayPlan,profile:ayOpt.profile,objective:ayOpt.goal,settings:ayOpt.config,fastTime:ayOpt.fastTime,fastMode:'recetas',style:'economicas'};
a.ctx.localStorage.setItem('dieta-facil-3-integracion-2026-v3',JSON.stringify({...ayOpt,mode:'ayuno',fastMode:'alimentos',menus:[saved],hasPlan:false,motorPlan:null,activeMenuId:null,weeks:{}}));
// La instancia ya se ha inicializado: recrearla con el menú para probar la apertura completa.
const b=makeHarness({...ayOpt,mode:'ayuno',fastMode:'alimentos',menus:[saved],hasPlan:false,motorPlan:null,activeMenuId:null,weeks:{}});
b.send('library-action',{operation:'open',id:'menu-fasting'});b.send('modal-open',{},true);
ok('Abrir ayuno recupera submodo recetas y plan original',()=>{assert.equal(b.state().fastMode,'recetas');assert.equal(b.state().hasPlan,true);assert.equal(b.state().planStale,false)});
const recipeOptions={...opt,style:'rapidas'};
const r=planFor(recipeOptions,b.ctx);
const savedRecipe={id:'menu-receta',name:'Recetas rápidas',mode:'Por recetas',weekKind:'semana_recetas',week:[],weekPlan:r,profile:recipeOptions.profile,objective:recipeOptions.goal,settings:recipeOptions.config,fastTime:null,fastMode:'recetas',style:'rapidas'};
const c=makeHarness({...opt,style:'tradicionales',menus:[savedRecipe],hasPlan:false,motorPlan:null,activeMenuId:null,weeks:{}});
c.send('library-action',{operation:'open',id:'menu-receta'});c.send('modal-open',{},true);
ok('Abrir recetas restaura el estilo de cálculo original',()=>{assert.equal(c.state().style,'rapidas');assert.equal(c.state().hasPlan,true)});
console.log(`\n${passes} verificaciones de navegación y persistencia superadas.`)
