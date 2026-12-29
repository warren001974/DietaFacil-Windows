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

const o={...opt,mode:'alimentos',profile:{...opt.profile,modalidad:'alimentos'}};
const h=makeHarness({...o,hasPlan:false,motorPlan:null,menus:[],weeks:{}});
h.send('navigate',{target:'semana_alimentos'});
const before=h.state();assert.equal(before.hasPlan,true,h.element('askText').textContent);
console.log('OK: generación inicial real');
let calls=0;
h.ctx.window.DF3_MOTOR29={...h.ctx.window.DF3_MOTOR29,generate(){calls++;throw Error('No se ha encontrado una combinación compatible para Lunes. Prueba otro número de tomas.');}};
h.send('navigate',{target:'desde_config'});
assert.equal(calls,1);assert.deepEqual(h.state().motorPlan,before.motorPlan);assert.equal(h.state().hasPlan,true);assert.equal(h.state().generationCounter,before.generationCounter);
assert.match(h.element('askText').textContent,/4 o 5 tomas/);assert.match(h.element('askText').textContent,/restricciones necesarias por salud/);assert.doesNotMatch(h.element('askText').textContent,/Prueba otro número de tomas/);
console.log('OK: fallo desde Configuración no borra el plan ni duplica el aviso');
h.send('navigate',{target:'desde_config',snapshot:{goal:{...o.goal,calorias:2000}}});
// La modificación del objetivo requiere confirmar; probar confirmación explícita.
if(h.element('askTitle').textContent==='Cambios sin guardar')h.element('askOk').onclick();
const after=h.state();assert.deepEqual(after.motorPlan,before.motorPlan);assert.equal(after.hasPlan,false);assert.equal(after.planStale,true);assert.equal(after.goal.calorias,2000);assert.equal(after.generationCounter,before.generationCounter);
console.log('OK: plan incompatible conservado pero no habilitado para el nuevo objetivo');
