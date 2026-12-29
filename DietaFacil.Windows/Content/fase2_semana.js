/* Dieta Fácil 3.0 · adaptación visual de la semana (sin rediseñar los paneles aprobados). */
(()=>{
 'use strict';
 let context=null,observer=null,previousWeek='',updating=false;
 const $=id=>document.getElementById(id);
 const isKeto=Boolean($('meals')&&document.querySelector('.k-day'));
 const esc=s=>String(s||'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;'}[x]));
 const snacks={
  general:[{title:'Media mañana · Yogur y fruta',ingredients:['1 yogur natural (125 g)','1 pieza de fruta mediana (150 g, aprox.)']},{title:'Merienda · Pan integral y pavo',ingredients:['1 rebanada de pan integral (40 g, aprox.)','2 lonchas de pavo (50 g, aprox.)']}],
  keto:[{title:'Media mañana · Yogur sin azúcar',ingredients:['1 yogur griego natural sin azúcar (125 g)']},{title:'Merienda · Nueces',ingredients:['1 puñado pequeño de nueces (20 g, aprox.)']}]
 };
 function config(){const c=context?.config||{};return {days:Number(c.dias)===5?5:7,takes:Number(c.tomas)===5?5:3}}
 function sync(){
  try{
   const w=window.DF3_SOURCE?.getWeek?.();if(!w)return;
   const now=JSON.stringify(w);if(now===previousWeek)return;previousWeek=now;
   window.parent.postMessage({df3:true,type:'week-update',snapshot:{week:w}},'*');
  }catch(e){console.warn('No se pudo sincronizar la semana.',e)}
 }
 function patch(){
  if(!context||updating)return;updating=true;
  try{
   const {days,takes}=config();
   const buttons=isKeto?[...document.querySelectorAll('.k-day')]:[...document.querySelectorAll('#wk-days-list [data-day]')];
   buttons.forEach((b,i)=>{const hide=i>=days;if(b.hidden!==hide)b.hidden=hide;b.style.display=hide?'none':'';});
   if($('wk-day-count'))$('wk-day-count').textContent=`Día ${(window.DF3_SOURCE?.getActive?.()||0)+1} de ${days}`;
   if($('wk-plan'))$('wk-plan').textContent=`${days} días`;
   if($('wk-takes'))$('wk-takes').textContent=`${takes} al día`;
   if($('wk-mode'))$('wk-mode').textContent=context.mode==='ayuno'?`Ayuno intermitente · ${context.fastTime?.start||'—'}–${context.fastTime?.end||'—'} · ${context.fastMode==='alimentos'?'Por alimentos':'Por recetas'}`:isKeto?'Keto':$('wk-mode').textContent;
   if(isKeto){
    const d=$('day-note');if(d){const t=d.textContent;const next=t.replace(/Día (\d+) de \d+/,`Día $1 de ${days}`);if(t!==next)d.textContent=next;}
    const stats=[...document.querySelectorAll('.k-stat')];stats.forEach(x=>{if(x.textContent.includes('7 días')&&days===5){const n=x.querySelector('strong,b');if(n&&n.textContent==='7 días')n.textContent='5 días';else x.innerHTML=x.innerHTML.replace(/7 días/g,'5 días')}});
   }
   const list=isKeto?$('meals'):$('wk-meals');if(!list)return;
   const native=[...list.children].filter(x=>!x.hasAttribute('data-df3-snack'));
   const catalog=window.DF3_SOURCE?.catalog||{};
   const w=window.DF3_SOURCE?.getWeek?.();const day=window.DF3_SOURCE?.getActive?.()||0;
   native.forEach((el,i)=>{
    if(el.querySelector('[data-df3-ingredients]'))return;
    const rec=catalog[w?.[day]?.[i]];
    const arr=(rec?.ing||rec?.items||rec?.ingredients||[]).slice(0,2);
    const target=isKeto?el.querySelector('.k-meal-info'):el.querySelector('.wk-meal-text');
    if(target&&arr.length){const div=document.createElement('div');div.dataset.df3Ingredients='true';div.className='df3-ingredients';div.textContent=arr.join(' · ');target.appendChild(div)}
   });
   if(takes===5){
    const sample=snacks[isKeto?'keto':'general'];
    for(const [ix,after] of [[0,0],[1,1]]){
     let el=list.querySelector(`[data-df3-snack="${ix}"]`);
     if(!el){
      el=document.createElement('article');el.className=isKeto?'k-meal df3-snack':'wk-meal df3-snack';el.setAttribute('data-df3-snack',String(ix));
      el.innerHTML=`<div class="df3-snack-icon">✦</div><div class="${isKeto?'k-meal-info':'wk-meal-text'}"><div class="${isKeto?'k-meal-kind':'wk-meal-kind'}">${ix===0?'MEDIA MAÑANA':'MERIENDA'} · EJEMPLO</div><div class="${isKeto?'k-meal-name':'wk-meal-name'}"><b>${esc(sample[ix].title)}</b></div><div class="df3-ingredients">${sample[ix].ingredients.map(esc).join(' · ')}</div><small class="df3-pending">Kcal pendientes de validar con el motor nutricional</small></div>`;
     }
     const place=native[after];if(place&&place.nextElementSibling!==el)place.after(el);
    }
   }else list.querySelectorAll('[data-df3-snack]').forEach(x=>x.remove());
   if(takes===5&&$('wk-total')&&!$('wk-total').textContent.includes('sin calcular'))$('wk-total').textContent+=' + tentempiés sin calcular';
   if(!document.getElementById('df3-f2-css')){
    const st=document.createElement('style');st.id='df3-f2-css';st.textContent='.df3-ingredients{font-size:11px;color:#4c745d;line-height:1.35;margin:3px 0 0}.df3-snack{background:#fffdf7;border-color:#d6c392}.df3-snack-icon{width:45px;min-width:45px;display:grid;place-items:center;font-size:28px;color:#b99645}.df3-pending{display:block;font-size:10px;color:#7c6c48;margin-top:4px}[hidden]{display:none!important}';document.head.appendChild(st);
   }
  }finally{updating=false}
  sync();
 }
 function apply(ctx){
  context=ctx;previousWeek='';patch();
  if(!observer){observer=new MutationObserver(()=>{if(!updating)queueMicrotask(patch)});
   for(const id of [isKeto?'meals':'wk-meals',isKeto?null:'wk-days-list']){const el=id?$(id):null;if(el)observer.observe(el,{childList:true,subtree:false})}
   document.querySelectorAll(isKeto?'.k-day':'#wk-days-list').forEach(x=>x.addEventListener('click',()=>setTimeout(patch,0)));
  }
 }
 window.DF3_Fase2={apply,sync};
})();
