/* Verifica que la navegación mantiene el panel anterior durante la carga,
 * no inicializa dos veces el mismo documento y evita guardados redundantes.
 * Simulación de DOM y mensajes; NO mide tiempos de renderizado de WebView2 real.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const store=new Map();
const elements=new Map();
const listeners={};
const webListeners=[];
const postedNative=[];
let shouldDefer=false, sequence=0;
function element(id){
 if(!elements.has(id)){
  const classes=new Set(),handlers={};
  const el={id,dataset:{},contentDocument:{readyState:'complete'},handlers,style:{},textContent:'',srcdoc:'',
   classList:{add(x){classes.add(x)},remove(x){classes.delete(x)},contains(x){return classes.has(x)}},
   addEventListener(name,fn){handlers[name]=fn},
   appendChild(child){(this.children??=[]).push(child)},
   focus(){},click(){this.handlers.click?.()},
   contentWindow:{messages:[],postMessage(m){this.messages.push(m)},focus(){},print(){}},
   set src(v){this._src=v;if(!shouldDefer)this.handlers.load?.()},get src(){return this._src}
  };
  elements.set(id,el);
 }
 return elements.get(id);
}
const document={getElementById:element,createElement(){return element('generated-'+(++sequence))},addEventListener(n,fn){(listeners[n]??=[]).push(fn)}};
const wb={postMessage(m){postedNative.push(m)},addEventListener(n,fn){if(n==='message')webListeners.push(fn)}};
const ctx={document,window:{chrome:{webview:wb},DF3_DATOS:Object.fromEntries(['semana_recetas','semana_alimentos','keto'].map(k=>[k,{defaultWeek:Array.from({length:7},()=>['a','b','c']),meals:{a:{},b:{},c:{}}}])),addEventListener(n,fn){(listeners[n]??=[]).push(fn)}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},globalThis:null,structuredClone,console,setTimeout:()=>1,clearTimeout(){},requestAnimationFrame:fn=>fn(),Blob,URL,Date,Math,crypto:{randomUUID:()=>`uuid-${Math.random()}`}};
ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['motor_29_catalogos.js','motor_29.js','integridad.js','aplicacion.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const emit=(source,type,data={})=>{for(const fn of listeners.message??[])fn({source:source.contentWindow,data:{df3:true,type,...data}})};
const reply=data=>{for(const fn of webListeners)fn({data})};
const active=()=>[...elements.values()].find(e=>e.classList.contains('active'));
const saves=()=>postedNative.filter(x=>x.df3Desktop==='save').length;
const messages=e=>e.contentWindow.messages.filter(x=>x.df3==='init');
let count=0;
const ok=(name,fn)=>{fn();console.log('OK:',name);count++};
ok('Primer mensaje nativo solicita biblioteca',()=>assert.equal(postedNative[0].df3Desktop,'load'));
reply({df3Desktop:'loaded',state:null});
const home=element('view');
ok('Inicio visible tras su carga',()=>assert.equal(active(),home));
const homeInitial=messages(home).length;
ok('Inicio recibe su contexto al cargar y al recuperar el estado nativo',()=>assert.ok(homeInitial>=1));
const initialSaves=saves();
shouldDefer=true;
emit(home,'navigate',{target:'objetivo'});
const goal=element('generated-1');
ok('Mientras se carga Objetivo permanece visible Inicio',()=>{assert.equal(active(),home);assert.equal(goal.src,'pantallas/objetivo.html')});
goal.handlers.load();
ok('Objetivo reemplaza Inicio solamente cuando termina su carga',()=>assert.equal(active(),goal));
const sent=messages(goal).length;
emit(goal,'ready');goal.handlers.load();
ok('Las señales ready + load no duplican el mismo renderizado',()=>assert.equal(messages(goal).length,sent));
const after=saves();
emit(goal,'navigate',{target:'inicio'});
ok('Volver a Inicio no rehidrata datos iguales',()=>assert.equal(messages(home).length,homeInitial));
ok('Navegar sin cambios no fuerza escritura de biblioteca',()=>assert.equal(saves(),after));
emit(home,'navigate',{target:'objetivo'});
ok('Objetivo cacheado tampoco vuelve a inicializarse',()=>assert.equal(messages(goal).length,sent));
emit(goal,'navigate',{target:'inicio',snapshot:{goal:{objetivo:'mantener',calorias:1850}}});
ok('Una modificación de objetivo sí escribe el estado persistente',()=>assert.ok(saves()>after));
emit(home,'navigate',{target:'objetivo'});
ok('Una modificación real sí vuelve a sincronizar Objetivo',()=>assert.equal(messages(goal).length,sent+1));
goal.contentDocument={readyState:'complete'};
goal.handlers.load();
ok('La recarga real de un documento vuelve a recibir el contexto',()=>assert.equal(messages(goal).length,sent+2));
const oldWrites=saves();
emit(goal,'navigate',{target:'inicio'});emit(home,'navigate',{target:'objetivo'});
ok('Navegación repetida no añade guardados',()=>assert.equal(saves(),oldWrites));
console.log(`\n${count} pruebas de navegación optimizada superadas.`)
