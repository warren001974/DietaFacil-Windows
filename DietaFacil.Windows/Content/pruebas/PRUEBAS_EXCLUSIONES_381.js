const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const ctx={window:{},console,structuredClone};vm.createContext(ctx);
for(const n of ['motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',n),'utf8'),ctx,{filename:n});
const {DF38_MASTER:M,DF3_MOTOR29:E,DF3_MOTOR29_CATALOGOS:C}=ctx.window;
const flags={'sin-pescado':'pescado_marisco','sin-huevo':'huevo','sin-legumbres':'legumbres_soja','sin-carne':'carne','sin-lacteos':'lacteos','sin-frutos-secos':'frutos_secos_cacahuete'};
const names={'sin-pescado':/\b(?:pescado|salm[oó]n|merluza|bacala[od]|at[uú]n|sardin|caballa|gamba|calamar|mejill[oó]n|dorada|lubina|abadejo|bonito|anchoa)/i,'sin-huevo':/\b(?:huevo|yema|mayonesa)/i,'sin-legumbres':/\b(?:lenteja|garbanzo|alubia|jud[ií]a|guisante|soja|cacahuete|tofu|hummus)/i,'sin-carne':/\b(?:pollo|pavo|ternera|cerdo|jam[oó]n|chorizo|morcilla|panceta|conejo|bacon)/i,'sin-lacteos':/\b(?:leche|queso|yogur|cuajada|mantequilla|reques[oó]n|mozzarella|nata|ricotta|k[eé]fir)/i,'sin-frutos-secos':/\b(?:almendra|nuez|nueces|cacahuete|pi[ñn][oó]n|avellana|pecana|pistacho|anacardo)/i};
const masterMap=new Map();for(const r of [...M.recipes,...M.variants])for(const i of r.items){if(!masterMap.has(i.id))masterMap.set(i.id,new Set());for(const f of i.flags)masterMap.get(i.id).add(f);}
const base={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1800,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:4,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'rapidas',fastMode:'recetas',fastTime:{start:'12:00',end:'20:00'},generation:1};
let valid=0,blocked=0,failed=0,checks=0,alts=0;
function verifyMeal(m,o){for(const i of m.ingredientes){for(const k of o.profile.restricciones){assert.ok(!masterMap.get(i.id)?.has(flags[k]),'Etiqueta prohibida '+i.nombre+' '+k);assert.ok(!names[k].test(i.nombre),'Nombre prohibido '+i.nombre+' '+k);checks++;}}}
for(const [mode,style,fastMode] of [['recetas','rapidas','recetas'],['recetas','tradicionales','recetas'],['alimentos','rapidas','recetas'],['ayuno','rapidas','recetas'],['ayuno','rapidas','alimentos'],['keto','rapidas','recetas']])for(const k of Object.keys(flags)){
 const o={...base,mode,style,fastMode,profile:{...base.profile,modalidad:mode,restricciones:[k]},goal:{...base.goal,calorias:mode==='keto'?1500:1800}};let p;
 try{p=E.generate(o)}catch(e){if(!/No hay|No se ha encontrado|No se puede|No se genera/i.test(e.message)){failed++;console.log('ERROR',mode,style,fastMode,k,e.message)}else{blocked++;console.log('BLOQUEO',mode,style,fastMode,k,e.message)}continue;}
 try{assert.ok(E.planRespectsExclusions(p,o));for(const d of p.dias)for(const m of d.tomas)verifyMeal(m,o);valid++;console.log('OK',mode,style,fastMode,k)}catch(e){failed++;console.log('ERROR',mode,style,fastMode,k,e.message)}
}
for(const k of Object.keys(flags)){const o={...base,profile:{...base.profile,restricciones:[k]}};let p;try{p=E.generate(o)}catch{continue}for(const m of E.alternatives(o,p,0,0)){verifyMeal(m,o);assert.ok(E.mealRespectsExclusions(m,o));alts++;}}
for(const [k,id] of [['sin-lacteos','yogurt'],['sin-frutos-secos','peanuts'],['sin-legumbres','peanuts']])assert.equal(E.mealRespectsExclusions({ingredientes:[{id}]},{...base,mode:'keto',profile:{...base.profile,restricciones:[k]}}),false);
assert.throws(()=>E.generate({...base,profile:{...base.profile,restricciones:['desconocido']}}),/no reconocida/);
assert.throws(()=>E.generate({...base,profile:{...base.profile,restricciones:['sin-lacteos']},config:{...base.config,suplementos:'con',seleccion:['proteina']}}),/batidos/);
console.log(JSON.stringify({valid,blocked,failed,checks,alts,extraAssertions:5},null,2));if(failed)process.exitCode=1;
