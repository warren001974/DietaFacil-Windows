const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..');
function load(motor){const ctx={window:{},console,structuredClone};vm.createContext(ctx);vm.runInContext("Math.random=()=>0.314159;Date.now=()=>1797000000000",ctx);for(const n of ['motor_29_catalogos.js','catalogo_maestro_38.js'])vm.runInContext(fs.readFileSync(path.join(root,n),'utf8'),ctx);let src=fs.readFileSync(motor,'utf8').replace('window.DF3_MOTOR29=Object.freeze({','window.testHome=masterHomeQuantity;window.testSport=dfHomeQuantity;window.DF3_MOTOR29=Object.freeze({');vm.runInContext(src,ctx);return ctx.window;}
const before=load(process.argv[2]),after=load(path.join(root,'motor_29.js'));
const opt={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:'recetas',restricciones:[]},goal:{calorias:1500,objetivo:'mantener',origen:'manual'},config:{dias:5,tomas:4,suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{},alimentacion:'mediterranea'},mode:'recetas',style:'rapidas',fastMode:'recetas',fastTime:{start:'12:00',end:'20:00'},generation:1};
let meals=0, items=0, oldConverted=0,newConverted=0;
for(const [mode,style,fastMode] of [['recetas','rapidas','recetas'],['recetas','tradicionales','recetas'],['alimentos','rapidas','alimentos'],['ayuno','rapidas','recetas'],['ayuno','rapidas','alimentos'],['keto','rapidas','recetas']]){
 const o={...opt,mode,style,fastMode};const a=before.DF3_MOTOR29.generate(o),b=after.DF3_MOTOR29.generate(o);
 const core=p=>p.dias.map(d=>({macros:d.macros,tomas:d.tomas.map(m=>({id:m.id,nombre:m.nombre,ingredientes:m.ingredientes,macros:m.macros}))}));
 assert.equal(JSON.stringify(core(a)),JSON.stringify(core(b)),mode+' changed calculated values');
 let count=0;
 for(let j=0;j<b.dias.length;j++)for(let k=0;k<b.dias[j].tomas.length;k++){const m=b.dias[j].tomas[k],prev=a.dias[j].tomas[k];assert.equal(m.cantidades.length,m.ingredientes.length);assert.equal(JSON.stringify(m.cantidades),JSON.stringify(m.medidasCaseras));for(const t of m.cantidades){assert.ok(!/NaN|undefined|Infinity|HEREDADO_PENDIENTE_REVISION|USDA_COTEJADO_CONDICIONAL|COMERCIAL_O_EDITORIAL_CONDICIONAL/.test(t),t);assert.ok(/\d+(?:,\d+)? (?:ml|g)/.test(t),t);items++;if(t.startsWith('≈ '))newConverted++;}oldConverted+=prev.cantidades.filter(t=>t.startsWith('≈ ')).length;meals++;count++;}
 console.log('OK',mode,style,fastMode,count,'tomas; composición y cantidades idénticas');console.log(b.dias[0].tomas[0].cantidades);
}
assert.equal(after.testSport('chicken_raw',180),'≈ 1 ¾ filetes medianos de pollo');assert.equal(after.testSport('rice_raw',55),'≈ ⅓ vaso de arroz en seco');assert.equal(after.testSport('walnuts',1),'');
console.log(JSON.stringify({meals,items,oldConverted,newConverted},null,2));
