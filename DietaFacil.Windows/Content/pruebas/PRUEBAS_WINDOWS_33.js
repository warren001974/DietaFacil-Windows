/* Pruebas de regresión de la nueva capa de guardado y caché de paneles.
   Simula WebView2; no equivale a compilar ni ejecutar Windows. */
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
function harness(saved){
 const storage=new Map([['dieta-facil-3-integracion-2026-v3',JSON.stringify(saved)]]);
 const elements=new Map(),listener={},hostMessages=[],webListeners=[];
 const element=(id)=>{
  if(!elements.has(id)){
    const names=new Set(),handlers={},obj={id,dataset:{},value:'',textContent:'',srcdoc:'',style:{},handlers,focus(){},click(){this.handlers.click?.()},contentDocument:{readyState:'complete'},appendChild(child){(this.children??=[]).push(child)},addEventListener(name,fn){handlers[name]=fn},classList:{add(x){names.add(x)},remove(x){names.delete(x)},contains(x){return names.has(x)}},contentWindow:{postMessage(){},focus(){},print(){}},set src(v){this._src=v;this.handlers.load?.()},get src(){return this._src}};
    elements.set(id,obj);
  }
  return elements.get(id);
 };
 let frameCounter=0;
 const doc={getElementById:element,createElement(name){return element('generated-frame-'+(++frameCounter))},addEventListener(n,fn){(listener[n]??=[]).push(fn)}};
 const wb={addEventListener(n,fn){if(n==='message')webListeners.push(fn)},postMessage(m){hostMessages.push(m)}};
 const ctx={window:{chrome:{webview:wb},DF3_DATOS:Object.fromEntries(['semana_recetas','semana_alimentos','keto'].map(k=>[k,{defaultWeek:Array.from({length:7},()=>['a','b','c']),meals:{a:{},b:{},c:{}}}])),addEventListener(n,fn){(listener[n]??=[]).push(fn)}},document:doc,
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},globalThis:null,structuredClone,console,setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:fn=>fn(),Blob,URL,Date,Math,crypto:{randomUUID:()=>`uuid-${Math.random()}`}};
 ctx.globalThis=ctx;vm.createContext(ctx);
 for(const name of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js','integridad.js','aplicacion.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
 const send=(type,data={},modal=false)=>{
  const source=modal?element('modalFrame').contentWindow:[...elements.values()].find(x=>x.classList?.contains?.('active'))?.contentWindow;
  assert.ok(source,'No hay un panel activo');
  for(const cb of listener.message??[])cb({source,data:{df3:true,type,...data}});
 };
 return {ctx,element,send,storage,hostMessages,nativeReply:m=>webListeners.forEach(fn=>fn({data:m})),state:()=>JSON.parse(storage.get('dieta-facil-3-integracion-2026-v3'))};
}
const options={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1850,objetivo:'mantener'},config:{dias:5,tomas:3,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'economicas',fastMode:'recetas',fastTime:null,generation:1};
const h=harness({...options,menus:[],hasPlan:false,motorPlan:null,activeMenuId:null,weeks:{}});
let count=0;const check=(desc,fn)=>{fn();console.log('OK:',desc);count++};
check('El host solicita carga antes de guardar nada',()=>{assert.equal(h.hostMessages.length,1);assert.equal(h.hostMessages[0].df3Desktop,'load')});
h.nativeReply({df3Desktop:'loaded',state:null});
check('Se migra el estado del perfil WebView2 al archivo Windows',()=>{assert.equal(h.hostMessages.at(-1).df3Desktop,'save')});
h.send('navigate',{target:'semana_recetas'});
check('La dieta del motor se genera y se almacena',()=>{assert.equal(h.state().hasPlan,true);assert.equal(h.state().motorPlan.dias.length,5)});
h.send('save-menu');h.element('saveToLibrary').onclick();
h.send('modal-save',{name:'Mi primera dieta real',choice:null},true);
const saved=h.hostMessages.filter(x=>x.df3Desktop==='save').at(-1);
check('Guardar menú envía documento completo a Windows',()=>{assert.ok(saved.confirm);const actual=JSON.parse(saved.stateJson);assert.equal(actual.menus.length,1);assert.equal(actual.menus[0].name,'Mi primera dieta real');assert.ok(actual.menus[0].weekPlan.dias.length===5)});
h.nativeReply({df3Desktop:'saved',requestId:saved.requestId,success:true,confirm:true,message:saved.message});
check('La confirmación de guardado se muestra tras respuesta nativa',()=>{assert.match(h.element('notif').textContent,/guardado en tu biblioteca/i)});
h.send('navigate',{target:'biblioteca'});
check('Se crea una nueva pantalla una sola vez',()=>{assert.ok(h.element('generated-frame-2').classList.contains('active'))});
h.send('navigate',{target:'inicio'});h.send('navigate',{target:'biblioteca'});
check('La navegación de vuelta reutiliza el mismo iframe',()=>{assert.ok(h.element('generated-frame-2').classList.contains('active'));assert.equal(h.element('panelHost').children.length,2)});
const h2=harness({...options,menus:[],hasPlan:false,motorPlan:null,weeks:{}});
h2.nativeReply({df3Desktop:'loaded',state:JSON.parse(saved.stateJson)});
check('La apertura recupera la biblioteca persistida desde disco',()=>{assert.equal(h2.state().menus.length,1);assert.equal(h2.state().menus[0].name,'Mi primera dieta real')});
console.log(`\n${count} pruebas de guardado nativo y navegación superadas.`)
