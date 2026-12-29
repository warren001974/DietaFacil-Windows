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
const products={proteina:{kcal:126,proteinas:24,hidratos:3,grasas:2},hidratos:{kcal:200,proteinas:0,hidratos:50,grasas:0},creatina:{kcal:0,proteinas:0,hidratos:0,grasas:0}};
for(const [mode,style,tomas,pm,cm,ps,cs,expected] of [
 ['recetas','tradicionales',4,'fuera','fuera','snack1','snack2',6],
 ['recetas','rapidas',3,'fuera','fuera','snack1','snack2',5],
 ['recetas','rapidas',4,'dentro','dentro','desayuno','snack2',4],
 ['alimentos','rapidas',3,'dentro','fuera','desayuno','snack2',4],
 ['alimentos','rapidas',4,'fuera','fuera','snack2','snack2',5],
 ['alimentos','rapidas',4,'solo','solo','snack1','snack2',4]]){
 const o={...opt,mode,style,profile:{...opt.profile,modalidad:mode},goal:{...opt.goal,calorias:1500},config:{...opt.config,dias:7,tomas,suplementos:'con',seleccion:pm==='solo'?['creatina']:['proteina','hidratos','creatina'],productos:structuredClone(products)}};
 Object.assign(o.config.productos.proteina,{modo:pm,momento:ps});Object.assign(o.config.productos.hidratos,{modo:cm,momento:cs});
 const h=makeHarness({...o,hasPlan:false,motorPlan:null,menus:[],weeks:{}});h.send('navigate',{target:mode==='alimentos'?'semana_alimentos':'semana_recetas'});
 assert.equal(h.state().hasPlan,true,h.element('askText').textContent); const p=h.state().motorPlan;assert.equal(p.dias.length,7);for(const d of p.dias){assert.equal(d.tomas.length,expected);assert.equal(d.extraSuplementos.nombre,'Creatina');assert.ok(Math.abs(d.macros.kcal-1500)<=75.01);}
 h.send('print-plan',{purpose:'pdf'});assert.ok(h.element('printFrame').srcdoc.includes('Objetivo configurado: 1500 kcal/día'));console.log('OK',mode,style,tomas,pm,cm,expected);
}
