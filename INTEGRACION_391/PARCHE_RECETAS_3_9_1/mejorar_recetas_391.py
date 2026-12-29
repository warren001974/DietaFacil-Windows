from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text(encoding='utf-8-sig'); start=s.index('function culinaryPenalty(r)'); end=s.index('function masterWeek()',start)
s=s[:start]+'''function culinaryName(r){return r.name.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();}
function culinarySlotAllowed(r,slot){
 const n=culinaryName(r);
 if(slot==='desayuno'&&/bocadillo de (sardinas|lomo|atun|tortilla de patatas)|anchoas|queso fresco con zanahoria/.test(n))return false;
 if(slot==='comida'&&/^(tostadas?|tosta|sandwich|bocadillo) /.test(n))return false;
 return true;
}
function culinaryPenalty(r,slot,chosen){
 const n=culinaryName(r);let penalty=0;
 if(/avena|queso fresco batido|batido de|tortitas de|muesli/.test(n))penalty+=.24;
 if(r.collection==='economicas_sencillas'&&/salmon|gallo|gambas|solomillo|ternera/.test(n))penalty+=.38;
 if(['snack1','snack2'].includes(slot)&&/natillas caseras|arroz con leche casero|manzana asada|compota/.test(n))penalty+=.45;
 if(slot==='desayuno'&&/cafe con leche|tostada de mantequilla|pan con tomate|mollete con jamon|leche con cacao/.test(n))penalty-=.16;
 if(['snack1','snack2'].includes(slot)&&/yogur|macedonia|fruta|naranja|manzana/.test(n))penalty-=.12;
 const bread=/bocadillo|tostada|sandwich|mollete|^pan con|^pan de/;
 if(bread.test(n)&&chosen.some(y=>bread.test(culinaryName(y.r))))penalty+=.55;
 const protein=/\\b(lomo|pollo|pavo|atun|sardinas|bacalao|merluza|ternera|huevo|cerdo)\\b/g;
 const keys=[...n.matchAll(protein)].map(m=>m[0]);
 if(keys.some(k=>chosen.some(y=>new RegExp('\\\\b'+k+'\\\\b').test(culinaryName(y.r)))))penalty+=.32;
 return penalty;
}
''' +s[end:]
s=s.replace('permitted(r)&&r.slots.includes(slotName[slot])','permitted(r)&&culinarySlotAllowed(r,slot)&&r.slots.includes(slotName[slot])')
s=s.replace('culinaryPenalty(x.r)+.32*h.length','culinaryPenalty(x.r,slot,chosen)+.32*h.length')
# reserve room for simple fruit or yogurt alongside some main dishes, subject to exclusions and original bounds
s=s.replace('return eligible.flatMap(r=>[.8,1,1.2].map(f=>fit(r,target*f)).filter(Boolean));', '''return eligible.flatMap(r=>[.8,1,1.2].map(f=>fit(r,target*f)).filter(Boolean));''')
s=s.replace('const gap=Math.abs(total-budget)/state.target;const score=gap*12+cost*.12;', '''const gap=Math.abs(total-budget)/state.target;const score=gap*12+cost*.12;''')
p.write_text(s,encoding='utf-8')
