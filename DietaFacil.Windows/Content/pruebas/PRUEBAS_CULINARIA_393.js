/* Prueba reproducible de calidad culinaria. No equivale a validación nutricional. */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function run(file,seed,style,kcal,tomas,mode='recetas'){
 let x=seed;const math=Object.create(Math);math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
 const c={window:{},console,structuredClone,Math:math};vm.createContext(c);
 for(const n of ['motor_29_catalogos.js','catalogo_maestro_38.js',file,'integridad.js'])vm.runInContext(fs.readFileSync(path.resolve(root,n),'utf8'),c,{filename:n});
 const opt={profile:{sexo:'mujer',actividad:'moderada',edad:'35',peso:'70',altura:'168',modalidad:mode,restricciones:[]},goal:{calorias:kcal,objetivo:'mantener',origen:'manual'},config:{dias:7,tomas,suplementos:'sin',seleccion:[],productos:{},alimentacion:'mediterranea'},mode,style,fastMode:'recetas',fastTime:{start:'12:00',end:'20:00'},generation:1};
 let p;try{p=c.window.DF3_MOTOR29.generate(opt)}catch(e){return {blocked:e.message}}
 const stats={days:0,repeatedProtein:0,repeatedPastaRice:0,cookedSnack:0,smallSandwich:0,breadDinner:0,example:p.dias[0].tomas.map(m=>m.nombre),maxGap:0};
 const tags=m=>{let protein=new Set(),starch=new Set();for(const i of m.ingredientes){const n=norm(i.nombre);if(i.gramos>=35){for(const [k,re] of [['aves',/pollo|pavo/],['cerdo',/cerdo|lomo|jamon|panceta|chorizo|costilla/],['vacuno',/ternera|vacuno/],['blanco',/bacalao|merluza|abadejo|bacaladilla|gallo|dorada|lubina/],['azul',/atun|bonito|sardina|caballa|salmon|anchoa/],['marisco',/gamba|calamar|sepia|mejillon|marisco|choco/],['huevo',/huevo/],['legumbre',/garbanzo|lenteja|alubia|judia.*cocida/]])if(re.test(n)&&(k!=='legumbre'||i.gramos>=75))protein.add(k);if(/^(pasta|macarrones|espaguetis|fideos)/.test(n))starch.add('pasta');if(/^arroz/.test(n))starch.add('arroz');}}return {protein,starch}};
 for(const d of p.dias){stats.days++;assert.equal(d.tomas.length,tomas);stats.maxGap=Math.max(stats.maxGap,Math.abs(d.macros.kcal-kcal)/kcal);assert.ok(stats.maxGap<=.05001);const a=d.tomas.find(m=>m.slot==='comida'),b=d.tomas.find(m=>m.slot==='cena');if(a&&b){const at=tags(a),bt=tags(b);if([...at.protein].some(k=>bt.protein.has(k)))stats.repeatedProtein++;if([...at.starch].some(k=>bt.starch.has(k)))stats.repeatedPastaRice++;if(/bocadillo|sandwich|tosta|mollete/.test(norm(b.nombre)))stats.breadDinner++;}for(const m of d.tomas){if(['snack1','snack2'].includes(m.slot)&&/natillas caseras|arroz con leche casero|manzana asada|compota|avena cocida|tortitas de avena|huevo revuelto|tortilla (francesa|de patatas)/.test(norm(m.nombre)))stats.cookedSnack++;if(/\b(bocadillo|sandwich|mollete)\b/.test(norm(m.nombre))&&m.ingredientes.some(i=>/^(pan|mollete)/.test(norm(i.nombre))&&i.gramos<(/^mollete/.test(norm(i.nombre))?40:50)))stats.smallSandwich++;}}
 return stats;
}
const cases=[];for(const seed of [17,93])for(const style of ['rapidas','tradicionales'])for(const [k,t] of [[1500,4],[1800,4],[2225,4],[1500,5]])cases.push([seed,style,k,t]);
const old=process.argv[2];let pass=0,blocked=0;let totals={old:{},new:{}};
function accumulate(key,x){if(x.blocked)return;for(const k of ['days','repeatedProtein','repeatedPastaRice','cookedSnack','smallSandwich','breadDinner'])totals[key][k]=(totals[key][k]||0)+x[k]}
for(const args of cases){const a=old?run(old,...args):null,b=run('motor_29.js',...args);if(b.blocked)blocked++;else{pass++;assert.equal(b.smallSandwich,0)}if(a&&!a.blocked&&!b.blocked){accumulate('old',a);accumulate('new',b)}console.log(JSON.stringify({args,old:a,new:b}));}
console.log(JSON.stringify({pass,blocked,paired:totals}));
