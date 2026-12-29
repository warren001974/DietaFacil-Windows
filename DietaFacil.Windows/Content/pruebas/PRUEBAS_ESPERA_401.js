/* Test de integración del controlador usando elementos DOM simulados.
 * No equivale a abrir la aplicación en Windows, pero comprueba navegación y bloqueo.
 */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
function makeHarness(saved){
 const storage=new Map([['dieta-facil-3-integracion-2026-v3',JSON.stringify(saved)]]);
 const elements=new Map(), listeners={};let visible=[];const frames=[];
 const element=(id)=>{
  if(!elements.has(id)){
   const names=new Set(),handlers={};
   elements.set(id,{id,value:'',textContent:'',srcdoc:'',style:{},handlers,focus(){},click(){this.handlers.click?.()},addEventListener(name,fn){handlers[name]=fn},classList:{add(x){names.add(x)},remove(x){names.delete(x)},contains(x){return names.has(x)}},contentWindow:{postMessage(o){visible.push(o)},focus(){},print(){}},set src(v){this._src=v},get src(){return this._src}});
  }
  return elements.get(id);
 };
 const doc={getElementById:element,addEventListener(name,fn){(listeners[name]??=[]).push(fn)}};
 const ctx={window:{requestAnimationFrame:fn=>frames.push(fn),DF3_DATOS:Object.fromEntries(['semana_recetas','semana_alimentos','keto'].map(k=>[k,{defaultWeek:Array.from({length:7},()=>['a','b','c']),meals:{a:{},b:{},c:{}}}])),addEventListener(name,fn){(listeners[name]??=[]).push(fn)}},document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},globalThis:null,structuredClone,console,setTimeout:()=>1,clearTimeout:()=>{},Blob,URL,Date,Math,crypto:{randomUUID:()=>`uuid-${Math.random()}`}};
 ctx.globalThis=ctx;vm.createContext(ctx);
 for(const name of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js','integridad.js','aplicacion.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
 const send=(type,data={},modal=false)=>{const source=element(modal?'modalFrame':'view').contentWindow;for(const cb of listeners.message||[])cb({source,data:{df3:true,type,...data}})};
 const state=()=>JSON.parse(storage.get('dieta-facil-3-integracion-2026-v3'));
 return {ctx,element,send,state,visible,frames};
}
function planFor(opt,ctx){const p=ctx.window.DF3_MOTOR29.generate(opt);p.calculoFirma=ctx.window.DF3_INTEGRIDAD.fingerprint(opt);return p;}
const opt={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1850,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:3,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'economicas',fastMode:'recetas',fastTime:null,generation:1};


const o={...opt,mode:'alimentos',profile:{...opt.profile,modalidad:'alimentos'}};
const h=makeHarness({...o,hasPlan:false,motorPlan:null,menus:[],weeks:{}});
const original=h.ctx.window.DF3_MOTOR29;let calls=0;
h.ctx.window.DF3_MOTOR29={...original,generate(...args){calls++;assert.ok(h.element('busy').classList.contains('show'));return original.generate(...args)}};
h.send('navigate',{target:'semana_alimentos'});
assert.ok(h.element('busy').classList.contains('show'));assert.equal(calls,0);h.send('navigate',{target:'semana_alimentos'});assert.equal(h.frames.length,1);
h.frames.shift()();assert.equal(calls,0);h.frames.shift()();assert.equal(calls,1);assert.equal(h.state().hasPlan,true);assert.ok(!h.element('busy').classList.contains('show'));console.log('OK: indicador antes de calcular, dos frames, doble clic bloqueado y retirada al completar.');
const before=h.state();h.ctx.window.DF3_MOTOR29={...original,generate(){throw Error('No se ha encontrado una combinación compatible para Lunes.')}};
h.send('navigate',{target:'desde_config'});assert.ok(h.element('busy').classList.contains('show'));h.frames.shift()();h.frames.shift()();assert.ok(!h.element('busy').classList.contains('show'));assert.deepEqual(h.state().motorPlan,before.motorPlan);assert.equal(h.element('askTitle').textContent,'No se ha podido generar la dieta');console.log('OK: indicador retirado al fallar, plan anterior intacto y aviso visible.');
