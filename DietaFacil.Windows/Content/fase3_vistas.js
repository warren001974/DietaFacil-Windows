/* Dieta Fácil 3.0 · Visor de comidas calculadas por el motor 2.9.
 * Las pantallas y estilos aprobados se conservan; solo se reemplazan los datos del catálogo de muestra.
 */
(()=>{'use strict';
 if(window.parent===window)return;
 const page=window.DF3_PAGE||'';
 const weeks=['semana_recetas','semana_alimentos','keto'];
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const n=v=>v===null||v===undefined?'sin dato':Math.round(Number(v)*10)/10;
 let context=null,plan=null,observer=null,writing=false,modalMeal=null,alternatives=[],shoppingRows=[],shoppingKey="";
 const send=(type,payload={})=>window.parent.postMessage({df3:true,type,...payload},'*');
 const dayIndex=()=>Math.max(0,Math.min(plan?.dias?.length-1||0,Number(window.DF3_SOURCE?.getActive?.()||0)));
 function supportCss(){
  if($('df3-motor-style'))return;
  const st=document.createElement('style');st.id='df3-motor-style';st.textContent=`
  .df3-real-meal{min-height:100px}.df3-meal-art{display:flex;align-items:center;justify-content:center;border-radius:16px;color:#0c6547;background:linear-gradient(135deg,#f4edda,#d5e8dc);font-size:35px;min-width:95px;min-height:84px}
  .df3-real-meal .wk-meal-text{min-width:0}.df3-real-meal .wk-meal-name{font-weight:750}.df3-measures{font-size:12px;color:#536d5b;line-height:1.4;margin-top:4px;max-width:530px}
  .df3-motor-warning{font-size:12px!important;line-height:1.45;color:#7d622c!important}.df3-real-meal .k-meal-art{font-size:38px;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#f0e6c7,#d5eadf)}
  #df3-screen-dialog{position:fixed;inset:0;background:#001f18bb;z-index:5000;display:none;align-items:center;justify-content:center;padding:12px}#df3-screen-dialog.open{display:flex}
  #df3-screen-dialog .df3-popup{border:2px solid #cfaa50;border-radius:22px;background:#fffdf5;max-width:690px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 25px 60px #071e1855;padding:22px 25px;color:#18402f}
  #df3-screen-dialog h2{font:700 26px Georgia,serif;color:#00573a;margin:0 0 6px}#df3-screen-dialog h3{font:700 18px Georgia,serif;color:#075a3e;margin:10px 0 6px}#df3-screen-dialog p{line-height:1.5;margin:6px 0}
  #df3-screen-dialog ul{padding-left:22px}#df3-screen-dialog li{margin:4px 0;font-size:14px}
  #df3-screen-dialog .df3-popup-actions{display:flex;flex-wrap:wrap;gap:9px;justify-content:flex-end;margin-top:17px}
  #df3-screen-dialog button{cursor:pointer;padding:10px 17px;background:#f8f0dc;border:1px solid #c5a25c;border-radius:22px;color:#135338;font-weight:700}
  #df3-screen-dialog button.df3-primary{background:#086444;color:#fff}#df3-screen-dialog .df3-choice{border:1px solid #ddd0aa;border-radius:12px;padding:12px;display:block;margin:10px 0;cursor:pointer}
  #df3-screen-dialog .df3-choice:has(input:checked){border-color:#08734a;background:#edf7ed}
  #df3-screen-dialog .df3-hint{font-size:12px;color:#75643a}
  .df3-shop-product{padding:9px 11px;border:1px solid #e0d7bc;background:#fffdf9;border-radius:12px;display:flex;align-items:center;gap:9px;margin:4px 0}
  .df3-shop-product label{display:flex;align-items:center;gap:9px;cursor:pointer;flex:1}.df3-shop-product small{color:#59715c}
  .df3-live-shop-header{padding:11px 15px;border-radius:12px;background:#e7f5eb;border:1px solid #b2d4bd;margin-bottom:14px;font-size:13px;color:#125738}
  `;document.head.appendChild(st);
 }
 function dialogRoot(){supportCss();let el=$('df3-screen-dialog');if(!el){el=document.createElement('div');el.id='df3-screen-dialog';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-df3-close]'))closePopup()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('open'))closePopup()});}return el}
 function closePopup(){const el=$('df3-screen-dialog');if(el){el.classList.remove('open');el.innerHTML=''}modalMeal=null;alternatives=[];}
 function openPopup(html){const root=dialogRoot();root.innerHTML=`<div class="df3-popup">${html}</div>`;root.classList.add('open');root.querySelector('button')?.focus()}
 function showDetail(day,i){const meal=plan?.dias[day]?.tomas[i];if(!meal)return;
  modalMeal={day,i};openPopup(`<h2>Ver comida · ${esc(meal.toma)}</h2><p><b>${esc(meal.nombre)}</b></p>
   <p class="df3-hint">${esc(meal.comprobacion||'Estimación de composición del motor 2.9.')}</p>
   <h3>Ingredientes y cantidades</h3><ul>${(meal.cantidades||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>Valores nutricionales orientativos</h3><p>${n(meal.macros?.kcal)} kcal · P ${n(meal.macros?.proteinas)} g · HC ${n(meal.macros?.hidratos)} g · G ${n(meal.macros?.grasas)} g</p>
   ${meal.pasos?.length?`<h3>Preparación</h3><ol>${meal.pasos.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
   <p class="df3-hint">Los pesos son los usados en el cálculo. Las medidas caseras, etiquetas y alérgenos deben comprobarse.</p>
   <div class="df3-popup-actions"><button data-df3-close>Cerrar</button></div>`);
 }
 function requestAlternatives(day,i){const meal=plan?.dias[day]?.tomas[i];if(!meal||meal.suplemento)return;
  modalMeal={day,i};alternatives=[];
  openPopup(`<h2>Cambiar comida o receta</h2><p>Buscando tres alternativas compatibles con la dieta seleccionada, sin aplicar ningún cambio todavía.</p><div class="df3-popup-actions"><button data-df3-close>Cancelar</button></div>`);
  send('real-alternatives',{day,mealIndex:i});
 }
 function showAlternatives(items,message){if(!modalMeal)return;alternatives=Array.isArray(items)?items:[];
  const title=esc(plan?.dias[modalMeal.day]?.tomas[modalMeal.i]?.nombre||'comida');
  if(!alternatives.length){openPopup(`<h2>Cambiar comida o receta</h2><p>Actualmente: <strong>${title}</strong></p><p>${esc(message||'El motor no ha encontrado tres alternativas que cumplan las restricciones. No se cambiará esta comida.')}</p><div class="df3-popup-actions"><button data-df3-close>Volver</button></div>`);return;}
  openPopup(`<h2>Cambiar comida o receta</h2><p>Comida actual: <b>${title}</b></p><p class="df3-hint">Selecciona una alternativa. El menú no cambiará hasta pulsar «Aplicar cambio».</p>
  ${alternatives.map((a,j)=>`<label class="df3-choice"><input type="radio" name="df3-choice" value="${j}"> <b>${esc(a.nombre)}</b> · ${n(a.macros?.kcal)} kcal<br><small>${esc((a.medidasCaseras||[]).slice(0,2).join(' · '))}</small></label>`).join('')}
  <div class="df3-popup-actions"><button data-df3-close>Cancelar</button><button class="df3-primary" id="df3-apply-choice">Aplicar cambio</button></div>`);
  $('df3-apply-choice').onclick=()=>{const selected=document.querySelector('input[name="df3-choice"]:checked');if(!selected)return alert('Elige una alternativa para aplicar.');send('real-apply',{day:modalMeal.day,mealIndex:modalMeal.i,choice:Number(selected.value)});};
 }
 function weekCards(){if(!plan)return;
  const day=dayIndex(),items=plan.dias[day]?.tomas||[],isKeto=page==='keto',container=$(isKeto?'meals':'wk-meals');if(!container)return;
  const cur=container.firstElementChild;
  const signature=JSON.stringify({day,extra:plan.dias[day]?.extraSuplementos,items:items.map(x=>[x.id,x.macros?.kcal,x.toma,x.hora,x.cantidades]),length:plan.dias.length});
  if(cur?.getAttribute('data-df3-signature')===signature)return;
  writing=true;
  const mealIcon=m=>m.suplemento?'🥤':m.slot==='desayuno'?'🥣':m.slot==='comida'?'🍲':m.slot==='cena'?'🥗':'🍎';
  const inner=items.map((m,i)=>{
    const calories=`${n(m.macros?.kcal)} kcal`,teaser=(m.medidasCaseras||m.cantidades||[]).slice(0,2).join(' · ');
    if(isKeto)return `<article class="k-meal df3-real-meal"><div class="k-meal-art symbol" aria-hidden="true">${mealIcon(m)}</div><div class="k-meal-info"><span class="k-meal-kind">${esc(m.toma)}${m.hora?' · '+esc(m.hora):''}</span><div class="k-meal-name">${esc(m.nombre)}</div><div class="df3-measures">${esc(teaser)}</div><div class="k-macros"><span class="k-macro">${calories}</span><span class="k-macro">HC ${n(m.macros?.hidratos)} g</span><span class="k-macro">P ${n(m.macros?.proteinas)} g</span><span class="k-macro">G ${n(m.macros?.grasas)} g</span></div></div><div class="k-meal-actions"><button type="button" class="k-small green" data-df3-view="${i}">Ver</button>${m.suplemento?'':`<button type="button" class="k-small" data-df3-change="${i}">Cambiar</button>`}</div></article>`;
    return `<article class="wk-meal df3-real-meal"><div class="wk-photo df3-meal-art" aria-hidden="true">${mealIcon(m)}</div><div class="wk-meal-text"><div class="wk-meal-kind">${esc(m.toma.toUpperCase())}${m.hora?' · '+esc(m.hora):''}</div><div class="wk-meal-name">${esc(m.nombre)}</div><div class="df3-measures">${esc(teaser)}</div></div><span class="wk-kcal">${esc(calories)}</span><div class="wk-buttons"><button type="button" class="wk-small" data-df3-view="${i}">Ver</button>${m.suplemento?'':`<button type="button" class="wk-small swap" data-df3-change="${i}">Cambiar</button>`}</div></article>`;
  }).join('');
  const extra=plan.dias[day]?.extraSuplementos;
  const suppNote=extra?`<div class="df3-supp-note" style="padding:10px 15px;border:1px solid #dec88a;border-radius:12px;background:#fffaf0;color:#22553b;font-size:13px"><b>${extra.distribucion==='aparte'?'Creatina independiente:':'Suplementos registrados por separado:'}</b> ${esc(extra.cantidades.join(' · '))} · ${n(extra.macros?.kcal)} kcal incluidas en el total mostrado, sin sustituir comidas.</div>`:'';
  container.innerHTML=`<div class="df3-real-wrapper" data-df3-signature='${esc(signature)}' style="display:contents">${inner}${suppNote}</div>`;
  if(isKeto){
   const stats=[...document.querySelectorAll('.k-stats .k-stat')];
   const summary=plan.dias[day].macros||{};
   const pairs=[['Objetivo diario',String(plan.objetivo?.calorias??'—')+' kcal'],['HC estimados',n(summary.hidratos)+' g'],['Proteínas del día',n(summary.proteinas)+' g'],['Grasas del día',n(summary.grasas)+' g'],['Plan',plan.dias.length+' días']];
   stats.forEach((box,j)=>{if(!pairs[j])return;const label=box.querySelector('span'),value=box.querySelector('strong');if(label)label.textContent=pairs[j][0];if(value)value.textContent=pairs[j][1]});
   const band=document.querySelector('.k-banner');if(band)band.textContent='Keto orientativo · motor 2.9 no validado clínicamente · HC experimentales';
  }
  if($('wk-total'))$('wk-total').textContent=n(plan.dias[day].macros?.kcal)+' kcal';
  if($('wk-plan'))$('wk-plan').textContent=String(plan.dias.length)+' días';
  if($('wk-takes'))$('wk-takes').textContent=String(plan.suplementacionVersion===391?items.length:plan.configuracion?.tomas||items.length)+' al día';
  if($('wk-mode'))$('wk-mode').textContent=plan.modalidad==='ayuno'?'Ayuno intermitente · '+(plan.protocoloAyuno?.start||'—')+'–'+(plan.protocoloAyuno?.end||'—'):plan.modalidad==='keto'?'Keto · motor 2.9':plan.modalidad==='alimentos'?'Por alimentos · motor '+plan.engine:'Por recetas · motor '+plan.engine;
  if($('current-day'))$('current-day').textContent=plan.dias[day]?.dia;
  if($('day-note'))$('day-note').textContent=`Día ${day+1} de ${plan.dias.length}`;
  if($('wk-day-count'))$('wk-day-count').textContent=`Día ${day+1} de ${plan.dias.length}`;
  const btns=[...document.querySelectorAll(isKeto?'.k-day':'#wk-days-list [data-day]')];btns.forEach((b,j)=>{b.style.display=j>=plan.dias.length?'none':'';const old=b.querySelector('.wk-day-cal');if(old&&plan.dias[j])old.textContent=n(plan.dias[j].macros?.kcal)+' kcal';});
  const info=document.querySelector('.wk-info-body p');if(info)info.textContent='Los valores se calculan con el catálogo original 2.9. Son estimaciones nutricionales experimentales; las alergias, las trazas y las equivalencias caseras no están verificadas. No es una prescripción.';
  const note=document.querySelector('.wk-note');if(note){note.textContent='Motor 2.9 conectado · cantidades y macronutrientes del catálogo original · uso en pruebas, sin validación clínica.';note.classList.add('df3-motor-warning')}
  writing=false;
 }
 function category(row){const n=String(row.name||'').toLocaleLowerCase('es');
  if(/sardina|atún|caballa|anchoa/.test(n))return 2;
  if(/aceite|mantequilla|salsa|sal\b|azúcar|vinagre|pimienta|especi|cacao|café|miel|stevia|almendra|nueces|avellana|cacahuete|semilla|oliva/.test(n))return 3;
  if(/yogur|leche|queso|huevo|pollo|pavo|ternera|cerdo|jamón|salmón|atún|merluza|bacalao|gamba|pescado|marisco|tofu|seitán|proteína|carne|pescados/.test(n))return 2;
  if(/arroz|pan\b|harina|avena|cuscús|cuscus|lenteja|garbanzo|alubia|pasta|quinoa|trigo|cereal|maíz|fideos|espagueti|macarron|tortilla de trigo/.test(n))return 3;
  if(/manzana|plátano|pera\b|naranja|kiwi|fresa|fruta|arándano|frambuesa|melocotón|piña|mandarina|uva\b|sandía|melón|limón/.test(n))return 1;
  return 0;
 }
 function buyChecks(){return [...document.querySelectorAll('[data-df3-buy]')]}
 function chosen(){return buyChecks().filter(x=>x.checked)}
 function refreshShopping(){const selected=chosen().length,total=shoppingRows.length;
  if($('shop-selected'))$('shop-selected').textContent=String(selected);
  if($('shop-tally'))$('shop-tally').textContent=`${selected} de ${total} productos seleccionados para comprar.`;
  const all=total>0&&selected===total;
  if($('shop-select-all-label'))$('shop-select-all-label').textContent=all?'Desmarcar todo':'Marcar todo';
  if($('shop-select-all')){$('shop-select-all').disabled=total===0;$('shop-select-all').setAttribute('aria-label',all?'Desmarcar todos los productos':'Marcar todos los productos');$('shop-select-all').setAttribute('aria-pressed',String(all));}
  try{localStorage.setItem(shoppingKey,JSON.stringify(chosen().map(x=>x.dataset.df3Buy)))}catch(_){}
 }
 const shopQty=r=>shopNumber(r.grams)+' '+(r.unit||'g')+(r.consumptionApprox?' · '+r.consumptionApprox:'');
 const shopNumber=v=>Number(v).toLocaleString('es-ES',{maximumFractionDigits:2});
 function printShopping(pdf){const selected=chosen();if(!selected.length){alert('Selecciona al menos un producto para imprimir.');return;}
  const ids=new Set(selected.map(x=>x.dataset.df3Buy));const buckets=[[],[],[],[]],supplements=[];
  shoppingRows.forEach((row,i)=>{if(ids.has(String(i))){if(row.kind==='supplement')supplements.push(row);else buckets[category(row)].push(row)}});
  const names=['Verduras y hortalizas','Frutas','Carnes, pescados, huevos y lácteos','Cereales, legumbres y otros'];
  const foods=buckets.map((arr,i)=>arr.length?`<h2>${names[i]}</h2><ul>${arr.map(r=>`<li class="df3-print-food"><span>□ <b>${esc(r.name)}</b><small>Necesario: ${esc(shopQty(r))}</small><small>Compra orientativa: ${esc(r.purchaseText||"Según envase")}</small>${r.purchaseNote?`<small class="df3-print-note">${esc(r.purchaseNote)}</small>`:""}</span></li>`).join('')}</ul>`:'').join('');
  const supp=supplements.length?`<h2>Suplementos configurados</h2><ul>${supplements.map(r=>`<li><span>□ ${esc(r.name)}</span><b>${esc(r.displayQuantity)}</b></li>`).join('')}</ul>`:'';
  const body=foods+supp;
  if($('print-view'))$('print-view').innerHTML=`<h1>Dieta Fácil · Lista de la compra</h1><p class="print-meta">Lista calculada a partir de la dieta completa · ${selected.length} productos · ${context?.config?.dias||7} días</p>${body}<p class="print-hint">Necesario = cantidad neta de la dieta. Compra = propuesta de formato, no una ración adicional. No se descuentan existencias. Los envases son orientativos, no verificados por supermercado. Comprueba peso escurrido, tamaño, mermas y alérgenos. Los suplementos se muestran según configuración o etiqueta. En «Guardar como PDF» podrás elegir carpeta y nombre.</p>`;
  if(pdf&&$('shop-toast')){const e=$('shop-toast');e.textContent='En el diálogo de impresión selecciona «Guardar como PDF».';e.classList.add('show');setTimeout(()=>e.classList.remove('show'),3000)}
  setTimeout(()=>window.print(),0);
 }
 function renderShopping(rows){const host=document.querySelector('.shop-categories');if(!host)return;
  shoppingRows=Array.isArray(rows)?rows:[];supportCss();
  shoppingKey='df3-shopping-396-'+JSON.stringify(shoppingRows.map(x=>[x.id,x.grams??x.days,x.unit]));let selected=[];
  try{selected=JSON.parse(localStorage.getItem(shoppingKey)||'[]')}catch(_){}
  const cards=[...host.querySelectorAll('.shop-cat')];if(cards.length!==4)return;
  const names=['Verduras y hortalizas','Frutas','Proteínas y lácteos','Cereales, legumbres y otros'];
  const groups=[[],[],[],[]],supplements=[];
  shoppingRows.forEach((row,i)=>{if(row.kind==='supplement')supplements.push({row,i});else groups[category(row)].push({row,i})});
  cards.forEach((card,group)=>{const title=card.querySelector('.shop-cat-heading h2');if(title)title.textContent=names[group];
   const count=card.querySelector('.shop-category-count');if(count)count.textContent=groups[group].length+' productos';
   const entries=card.querySelector('.shop-cat-items');if(!entries)return;
   entries.innerHTML=groups[group].map(({row,i})=>`<label class="shop-item"><input type="checkbox" data-df3-buy="${i}" ${selected.includes(String(i))?'checked':''}><span class="shop-item-name">${esc(row.name)}<small class="df3-shop-required">Necesario: ${esc(shopQty(row))}</small><small class="df3-shop-buy">Compra: ${esc(row.purchaseText||"Según envase")}</small>${row.purchaseNote?`<small class="df3-shop-note">${esc(row.purchaseNote)}</small>`:""}</span></label>`).join('')||'<div style="padding:12px;color:#56705d;font-size:13px">Sin ingredientes de este grupo</div>';
  });
  // Sección añadida sin alterar ninguna de las cuatro tarjetas del diseño aprobado.
  let suppBox=$('df3-supplements-shopping');
  if(!suppBox){suppBox=document.createElement('section');suppBox.id='df3-supplements-shopping';suppBox.className='df3-shop-supplements';host.insertAdjacentElement('afterend',suppBox);}
  suppBox.style.display=supplements.length?'block':'none';
  suppBox.innerHTML=supplements.length?`<div class="df3-live-shop-header"><b>Suplementos configurados (${supplements.length})</b><div>Cantidades según configuración o etiqueta del producto.</div></div>${supplements.map(({row,i})=>`<label class="df3-shop-product"><input type="checkbox" data-df3-buy="${i}" ${selected.includes(String(i))?'checked':''}><span style="flex:1"><b>${esc(row.name)}</b><br><small>${esc(row.displayQuantity)}</small></span></label>`).join('')}`:'';
  if($('shop-total'))$('shop-total').textContent=String(shoppingRows.length);
  if($('shop-goal'))$('shop-goal').textContent=(context?.goal?.calorias||'—')+' kcal/día';
  if($('shop-mode'))$('shop-mode').textContent=({keto:'Keto',alimentos:'Por alimentos',ayuno:'Ayuno intermitente',recetas:'Por recetas'})[context?.mode]||'Por recetas';
  const mini=document.querySelector('.shop-mini');if(mini)mini.textContent='Necesario = cantidad neta de la dieta. Compra = formato orientativo, sin descontar existencias. Comprueba etiquetas y mermas.';
  refreshShopping();
 }
 function apply(ctx){context=ctx;
  if(page==='compra'){renderShopping(ctx.shopping);return}
  if(!weeks.includes(page))return;
  plan=ctx.motorPlan;
  if(!plan?.dias)return;
  supportCss();const box=$(page==='keto'?'meals':'wk-meals');if(!box)return;
  if(observer)observer.disconnect();observer=new MutationObserver(()=>{if(!writing)queueMicrotask(weekCards)});
  observer.observe(box,{childList:true});
  const daybar=$(page==='keto'?'':'wk-days-list');if(daybar)observer.observe(daybar,{childList:true});
  weekCards();
 }
 document.addEventListener('click',e=>{
  const v=e.target.closest('[data-df3-view]');const c=e.target.closest('[data-df3-change]');
  if(v||c){e.preventDefault();e.stopImmediatePropagation();const i=Number((v||c).getAttribute(v?'data-df3-view':'data-df3-change'));const day=dayIndex();if(v)showDetail(day,i);else requestAlternatives(day,i);return;}
  const dayButton=e.target.closest('[data-day]');if(dayButton&&plan){setTimeout(weekCards,0);}
  if(e.target.matches('[data-df3-buy]')){e.stopImmediatePropagation();refreshShopping();return;}
  if(page==='compra'&&e.target.closest('#shop-select-all')){e.preventDefault();e.stopImmediatePropagation();const checks=buyChecks(),mark=checks.some(x=>!x.checked);checks.forEach(x=>x.checked=mark);refreshShopping();return;}
  if(page==='compra'&&e.target.closest('#shop-clear,#shop-pdf,#shop-print')){e.preventDefault();e.stopImmediatePropagation();if(e.target.closest('#shop-clear')){if(confirm('¿Quieres borrar las marcas de todos los ingredientes?')){document.querySelectorAll('[data-df3-buy]').forEach(x=>x.checked=false);refreshShopping();}}else printShopping(!!e.target.closest('#shop-pdf'));return;}
 },true);
 window.addEventListener('message',ev=>{if(ev.data?.df3==='motor-plan')apply({...context,motorPlan:ev.data.plan});if(ev.data?.df3==='motor-alternatives')showAlternatives(ev.data.options,ev.data.message);if(ev.data?.df3==='motor-applied'){closePopup();apply({...context,motorPlan:ev.data.plan})}});
 window.DF3_MotorView={apply};
})();
