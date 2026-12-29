const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const ctx={window:{},console,structuredClone};vm.createContext(ctx);for(const n of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js','integridad.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',n),'utf8').replace('window.DF3_MOTOR29=Object.freeze({','window.testRecipes394=[...window.DF38_MASTER.recipes,...everyday394(window.DF38_MASTER,\"economicas_sencillas\"),...everyday394(window.DF38_MASTER,\"tradicionales\")];window.DF3_MOTOR29=Object.freeze({'),ctx,{filename:n});
const w=ctx.window,M=w.DF38_MASTER, engine=w.DF3_MOTOR29,I=w.DF3_INTEGRIDAD;
console.log('colecciones', [...new Set(M.recipes.map(r=>r.collection))]);
const opt={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:2225,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:4,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'rapidas',fastMode:'recetas',fastTime:null,generation:1};
let pass=0,fail=0; const errors=[];
function test(name,fn){try{fn();pass++;console.log('OK',name)}catch(e){fail++;errors.push(name+': '+e.message);console.log('FALLO',name,e.message)}}
for(const style of ['rapidas','tradicionales'])for(const kcal of [1500,1800,2225,2800])for(const takes of [3,4,5])test(`${style} ${kcal} kcal ${takes} tomas`,()=>{
 const o={...opt,style,goal:{...opt.goal,calorias:kcal},config:{...opt.config,tomas:takes}};const p=engine.generate(o);assert.equal(p.engine,'3.8');assert.equal(p.dias.length,5);
 const byId=new Map(w.testRecipes394.map(r=>[r.id,r]));const foods=new Map(M.foods.map(f=>[f.id,f]));const history=new Map();
 for(const [d,day] of p.dias.entries()){assert.equal(day.tomas.length,takes);assert.ok(Math.abs(day.macros.kcal-kcal)<=kcal*.05001);for(const m of day.tomas){const r=byId.get(m.id);assert.ok(r);assert.equal(r.collection,style==='rapidas'?'economicas_sencillas':'tradicionales');assert.ok(m.cantidades.length>=r.items.length&&m.cantidades.length<=r.items.length+2);const h=history.get(r.family)||[];assert.ok(h.length<2&&(!h.length||d-h.at(-1)>=3));h.push(d);history.set(r.family,h);assert.ok(Math.abs(m.macros.kcal-m.ingredientes.reduce((s,i)=>s+i.gramos*foods.get(i.id).macro.kcal/100,0))<.6);}}
 console.log('  kcal:',p.dias.map(d=>d.macros.kcal).join(', '));
 p.calculoFirma=I.fingerprint(o);assert.equal(I.planMatches(p,o),true);assert.ok(I.shopping(p,w.DF3_MOTOR29_CATALOGOS).length>0);
 const menu={name:'Prueba',mode:'Por recetas',weekKind:'semana_recetas',days:5,weekPlan:p,profile:o.profile,objective:o.goal,settings:o.config,style:o.style};I.validateImport([menu],w.DF3_MOTOR29_CATALOGOS);
});
test('Ayuno por recetas',()=>{let p=engine.generate({...opt,mode:'ayuno',fastTime:{start:'12:00',end:'20:00'}});assert.equal(p.engine,'3.8');assert.equal(p.protocoloAyuno.start,'12:00')});
test('Por alimentos',()=>{let p=engine.generate({...opt,mode:'alimentos'});assert.equal(p.dias.length,5)});
test('Ayuno por alimentos',()=>{let p=engine.generate({...opt,mode:'ayuno',fastMode:'alimentos',fastTime:{start:'12:00',end:'20:00'}});assert.equal(p.dias.length,5)});
test('Keto 1500 kcal',()=>{let p=engine.generate({...opt,mode:'keto',goal:{...opt.goal,calorias:1500}});assert.ok(p.dias.every(d=>d.macros.hidratos<=35));});
for(const style of ['rapidas','tradicionales'])test('7 días, 5 tomas, 2225 kcal, '+style,()=>{const p=engine.generate({...opt,style,config:{...opt.config,dias:7,tomas:5}});assert.equal(p.dias.length,7);assert.ok(p.dias.every(d=>d.tomas.length===5&&Math.abs(d.macros.kcal-2225)<=2225*.05001));});
test('Sin pescado',()=>{const p=engine.generate({...opt,profile:{...opt.profile,restricciones:['sin-pescado']}});const byId=new Map(w.testRecipes394.map(r=>[r.id,r]));assert.ok(p.dias.every(d=>d.tomas.every(m=>byId.get(m.id).items.every(i=>!i.flags.includes('pescado_marisco')))));});
console.log(JSON.stringify({pass,fail,errors},null,2));if(fail)process.exitCode=1;
