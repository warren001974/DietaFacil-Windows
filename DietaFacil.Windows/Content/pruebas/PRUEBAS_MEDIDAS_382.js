const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const ctx={window:{},console,structuredClone};vm.createContext(ctx);
for(const n of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js','integridad.js']){
 let src=fs.readFileSync(path.join(__dirname,'..',n),'utf8');if(n==='motor_29.js')src=src.replace('window.DF3_MOTOR29=Object.freeze({','window.testHome=masterHomeQuantity;window.DF3_MOTOR29=Object.freeze({');
 vm.runInContext(src,ctx,{filename:n});
}
const {DF38_MASTER:M,DF3_MOTOR29:E,DF3_INTEGRIDAD:I,testHome:H}=ctx.window;
let items=0,converted=0,adjusted=0;
for(const r of M.recipes){for(const i of r.items){for(const q of new Set([i.q,i.lo,i.hi])){const t=H(i,q);assert.ok(t&&typeof t==='string');assert.ok(!/NaN|undefined|≈ 0 |Infinity/.test(t),t);assert.ok(/\d+(?:,\d+)? (?:ml|g)/.test(t),t);if(q!==i.q)adjusted++;else{items++;if(/^≈ /.test(t)||/^unidad(?:es)?$/.test(i.originalUnit||''))converted++;}}}}
const base={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:2225,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:4,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'rapidas',fastMode:'recetas',fastTime:{start:'12:00',end:'20:00'},generation:1};
let meals=0,alternatives=0;
for(const style of ['rapidas','tradicionales']){const opt={...base,style};const plan=E.generate(opt);assert.equal(plan.dias.length,5);const foods=new Map(M.foods.map(f=>[f.id,f]));
 for(const d of plan.dias)for(const m of d.tomas){assert.equal(m.cantidades.length,m.ingredientes.length);assert.equal(JSON.stringify(m.cantidades),JSON.stringify(m.medidasCaseras));assert.ok(Math.abs(m.macros.kcal-m.ingredientes.reduce((s,i)=>s+i.gramos*foods.get(i.id).macro.kcal/100,0))<.6);meals++;}
 const options=E.alternatives(opt,plan,0,0);assert.ok(options.length<=3);for(const m of options){assert.equal(m.cantidades.length,m.ingredientes.length);assert.ok(E.mealRespectsExclusions(m,opt));alternatives++;}console.log(style,plan.dias[0].tomas.map(m=>({nombre:m.nombre,cantidades:m.cantidades})));}
console.log(JSON.stringify({items,converted,adjusted,meals,alternatives},null,2));
