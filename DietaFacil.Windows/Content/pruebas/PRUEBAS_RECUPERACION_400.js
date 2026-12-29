/* Dieta Fácil 3.4.2 — comprobaciones del arranque coordinado y precarga.
 * Test de JavaScript con DOM simulado: no mide velocidad ni reproduce WebView2.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
let tests=0;
function ok(description,fn){fn();tests++;console.log('OK: '+description)}
function startScenario(nativeState){
  const store=new Map(),items=new Map(),handlers={},nativeMessages=[],nativeHandlers=[];
  let sequence=0;
  const item=id=>{
    if(!items.has(id)){
      const flags=new Set(),el={id,dataset:{},style:{},handlers:{},contentDocument:{readyState:'complete'},
        textContent:'',srcdoc:'',
        classList:{add(x){flags.add(x)},remove(x){flags.delete(x)},contains(x){return flags.has(x)}},
        addEventListener(name,fn){this.handlers[name]=fn},appendChild(c){(this.children??=[]).push(c)},focus(){},click(){},
        contentWindow:{messages:[],postMessage(m){this.messages.push(m)},focus(){},print(){}},
        set src(value){this._src=value;this.storageAtLoad=new Map(store);this.handlers.load?.()},
        get src(){return this._src}
      };items.set(id,el);
    }
    return items.get(id);
  };
  const document={getElementById:item,createElement(){return item('generated-'+(++sequence))},addEventListener(n,f){(handlers[n]??=[]).push(f)}};
  const wb={postMessage(m){nativeMessages.push(m)},addEventListener(n,f){if(n==='message')nativeHandlers.push(f)}};
  const window={chrome:{webview:wb},DF3_DATOS:Object.fromEntries(['semana_recetas','semana_alimentos','keto'].map(k=>[k,{defaultWeek:Array.from({length:7},()=>['a','b','c']),meals:{a:{},b:{},c:{}}}])),addEventListener(n,f){(handlers[n]??=[]).push(f)}};
  const timers=[];
  const ctx={document,window,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},globalThis:null,structuredClone,
    console,performance:{now:()=>123},setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){},requestAnimationFrame:fn=>fn(),Blob,URL,Date,Math,crypto:{randomUUID:()=>`uuid-${Math.random()}`}};
  ctx.globalThis=ctx;vm.createContext(ctx);
  for(const name of ['motor_29_catalogos.js','motor_29.js','integridad.js','aplicacion.js'])
    vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
  const reply=message=>{for(const handler of nativeHandlers)handler({data:message})};
  const emit=(from,target)=>{for(const handler of handlers.message??[])handler({source:from.contentWindow,data:{df3:true,type:'navigate',target}})};
  return {store,items,item,wb,nativeMessages,reply,emit,timers,nativeState};
}
const profile={peso:'73',altura:'174',edad:'42',sexo:'mujer',actividad:'moderada',modalidad:'recetas',restricciones:[]};
const goal={objetivo:'mantener',calorias:2050};
const config={dias:'7',tomas:'3',suplementos:'sin',alimentacion:'mediterranea',contabilizacion:'fuera',seleccion:[],productos:{}};
const initial={profile,goal,config,style:'economicas',fastMode:'alimentos',menus:[],weeks:{}};

const s=startScenario(initial);s.reply({df3Desktop:'loadFailed'});
ok('Error nativo: no se abre una biblioteca vacía',()=>{assert.equal(s.item('view').src,undefined);assert.equal(s.nativeMessages.filter(x=>x.df3Desktop==='save').length,0);assert.match(s.item('askText').textContent,/no se han modificado/i);});
s.item('askOk').onclick();
ok('Reintento solicita nueva lectura',()=>assert.equal(s.nativeMessages.filter(x=>x.df3Desktop==='load').length,2));
s.reply({df3Desktop:'loaded',state:initial});
ok('Lectura recuperada sin sobreescribir datos',()=>{assert.equal(s.item('view').src,'pantallas/inicio.html');assert.equal(s.nativeMessages.filter(x=>x.df3Desktop==='save').length,0);});
s.reply({df3Desktop:'loaded',state:initial});
ok('Respuesta duplicada no vuelve a inicializar',()=>assert.equal(s.nativeMessages.filter(x=>x.df3Startup==='navegacion_inicio_solicitada').length,1));
const late=startScenario(initial);for(const fn of late.timers)fn();
ok('Sin respuesta nativa: no abre estado local obsoleto',()=>{assert.equal(late.item('view').src,undefined);assert.equal(late.nativeMessages.filter(x=>x.df3Desktop==='save').length,0);assert.match(late.item('askTitle').textContent,/biblioteca/);});
console.log(`${tests} pruebas de recuperación de biblioteca superadas.`);
