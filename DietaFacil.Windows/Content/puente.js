/* Dieta Fácil 3.0 — puente entre los HTML visuales aprobados y la navegación compartida.
   Funciona también abriendo los archivos directamente desde Windows (sin servidor). */
(()=>{
 'use strict';
 if (window.parent===window) return; // Los HTML originales también funcionan por separado.
 const page=window.DF3_PAGE||null;
 const modal=window.DF3_MODAL||null;
 const send=(type,payload={})=>window.parent.postMessage({df3:true,type,page,modal,...payload},'*');
 const byId=id=>document.getElementById(id);
 const selected=(selector,attr)=>document.querySelector(selector)?.getAttribute(attr)||null;
 function snapshot(){
  const snap={};
  try{
   if(page==='inicio'){
    const fields=['peso','altura','edad','sexo','actividad'];
    snap.profile=Object.fromEntries(fields.map(k=>[k,byId(k)?.value??'']));
    snap.profile.modalidad=selected('.mode.selected','data-mode')||'';
    snap.profile.restricciones=[...document.querySelectorAll('input[name="restriccion"]:checked')].map(e=>e.value);
   }
   if(page==='objetivo'){
    snap.goal={objetivo:selected('[data-goal].chosen','data-goal')||selected('[data-goal].selected','data-goal')||selected('[data-goal][aria-pressed="true"]','data-goal'),calorias:Number(byId('kcal-manuales')?.value)||0,origen:window.DF3_OBJECTIVE?.origin()||'automatico'};
   }
   if(page==='configuracion'){
    const c=window.DF3_CONFIG?.snapshot()||JSON.parse(localStorage.getItem('dieta-facil-3-config-prototipo')||'null');
    snap.config={...(c||{dias:'7',tomas:'3',suplementos:'sin',contabilizacion:'fuera',seleccion:[],productos:{}}),alimentacion:'mediterranea'};
   }
   if(page==='recetas')snap.style=selected('.recipe-card.selected','data-style');
   if(page==='ayuno')snap.fastMode=selected('.fast-card.selected','data-mode');
   const key=page==='semana_recetas'?'dietafacil30-semana-recetas-prototipo':page==='semana_alimentos'?'df3_prototipo_alimentos_week_v1':page==='keto'?'dieta-facil-3-keto-demo':null;
   if(key){const st=page==='keto'?localStorage:sessionStorage;const raw=st.getItem(key);if(raw){const w=JSON.parse(raw);if(Array.isArray(w))snap.week=w;}}
   if(window.DF3_SOURCE&&typeof window.DF3_SOURCE.getWeek==='function')snap.week=window.DF3_SOURCE.getWeek();
  }catch(e){/* disponibilidad parcial en modo local */}
  return snap;
 }
 function route(target,extra={}){send('navigate',{target,snapshot:snapshot(),...extra})}
 function action(type,extra={}){send(type,{snapshot:snapshot(),...extra})}
 function intercept(e){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}
 const NAV={
  'Inicio y perfil':'inicio','Objetivo diario':'objetivo','Configuración':'configuracion',
  'Mi semana':'mi_semana','Lista de la compra':'compra','Mis menús guardados':'biblioteca',
  'Guardar menú':'guardar','Imprimir menú':'imprimir',
  'inicio':'inicio','objetivo':'objetivo','configuracion':'configuracion','semana':'mi_semana',
  'compra':'compra','guardados':'biblioteca','guardar':'guardar','imprimir':'imprimir'
 };
 document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&e.key.toLowerCase()==='b'){e.preventDefault();send('export-menus')}});
 document.addEventListener('click',e=>{
  const el=e.target.closest('button,[role="button"]');if(!el)return;
  // Todas las barras laterales tienen exactamente ocho accesos.
  if(page){
   const nav=el.getAttribute('data-nav')||el.getAttribute('data-dest');
   if(nav&&NAV[nav]){intercept(e);route(NAV[nav]);return;}
   if(page==='inicio'&&el.matches('.cta.primary')){
     intercept(e);const p=snapshot().profile||{};const errors=[];
     if(!(Number(p.peso)>=20&&Number(p.peso)<=400))errors.push('peso (20–400 kg)');
     if(!(Number(p.altura)>=100&&Number(p.altura)<=250))errors.push('altura (100–250 cm)');
     if(!(Number(p.edad)>=18&&Number(p.edad)<=120))errors.push('edad (18–120 años)');
     if(!p.sexo)errors.push('sexo');if(!p.actividad)errors.push('actividad física');if(!p.modalidad)errors.push('modalidad');
     if(errors.length){action('warning',{message:'Completa o revisa los campos: '+errors.join(', ')+'.'});return;}
     route('objetivo');return;}
   
   if(page==='objetivo'&&el.id==='aplicar-objetivo'){
     const g=snapshot().goal;
     if(!g.objetivo||!Number.isFinite(g.calorias)||g.calorias<1200||g.calorias>4000){intercept(e);action('warning',{message:'Elige un objetivo válido entre 1.200 y 4.000 kcal/día (límites técnicos del motor). Revisa el perfil o consulta a un profesional si tu necesidad queda fuera.'});return;}
     intercept(e);route('configuracion');return;
   }
   if(page==='configuracion'){
    if(el.id==='generar'){
     const conf=snapshot().config||{};
     if(conf.suplementos==='con')return; // Mostrar el paso de suplementos dentro del diseño aprobado.
     intercept(e);route('desde_config');return;
    }
    if(el.id==='supp-continuar'){
     const checked=[...document.querySelectorAll('#suplementos-paso input[type="checkbox"]:checked')];
     if(!checked.length){intercept(e);action('warning',{message:'Selecciona al menos un suplemento, o vuelve y marca «Sin suplementos».'});return;}
     const inputs=[...document.querySelectorAll('.supp-macro-fields input')].filter(x=>checked.some(c=>c.id==='supp-'+x.dataset.product));
     if(inputs.some(x=>x.value.trim()===''||!x.checkValidity()||!Number.isFinite(Number(x.value)))){
      intercept(e);action('warning',{message:'Revisa las calorías y macronutrientes de los suplementos seleccionados. No pueden estar vacíos ni ser negativos.'});return;
     }
     intercept(e);route('desde_config');return;
    }
    if(el.id==='volver'){if(window.DF3_CONFIG?.inSupplements())return;intercept(e);route('objetivo');return;}
   }
   if(page==='recetas'){
    if(el.id==='next'){
     const style=snapshot().style;
     if(!style){intercept(e);action('warning',{message:'Selecciona un tipo de recetas antes de continuar.'});return;}
     intercept(e);route('semana_recetas');return;
    }
    if(el.id==='back'){intercept(e);route('configuracion');return;}
   }
   if(page==='ayuno'){
    if(el.id==='next'){
     const fast=snapshot().fastMode;
     if(!fast){intercept(e);action('warning',{message:'Selecciona Por recetas o Por alimentos antes de continuar.'});return;}
     intercept(e);route('horarios');return;
    }
    if(el.id==='back'){intercept(e);route('configuracion');return;}
   }
   if(['keto','semana_recetas','semana_alimentos'].includes(page)){
    if(['wk-save-btn','save-copy'].includes(el.id)){intercept(e);action('save-menu');return;}
    if(['print-menu'].includes(el.id)){intercept(e);action('print-plan',{purpose:'imprimir'});return;}
    if(['export-pdf'].includes(el.id)){intercept(e);action('print-plan',{purpose:'pdf'});return;}
    if(el.id==='new-week'){intercept(e);route('regenerate');return;}
    if(el.id==='restore-copy'){intercept(e);route('biblioteca');return;}
    if(el.id==='edit-profile'){intercept(e);route('inicio');return;}
   }
   if(page==='compra'&&el.id==='shop-back'){intercept(e);route('mi_semana');return;}
   if(page==='biblioteca'){
    if(el.id==='new-menu'){intercept(e);route('inicio');return;}
    if(el.id==='import-menu'){intercept(e);action('import-menus');return;}
    const menuAct=el.closest('[data-action][data-id]');
    if(menuAct){intercept(e);action('library-action',{operation:menuAct.dataset.action,id:menuAct.dataset.id});return;}
   }
   return;
  }
  // Ventanas secundarias: conservar los diseños originales, conectar acciones a la biblioteca común.
  if(modal){
   if(['closeTop','x','cancel'].includes(el.id)||((modal==='guardar')&&el.id==='cancel')){intercept(e);action('close-modal');return;}
   if(modal==='horarios'&&el.id==='cancelBtn'){intercept(e);action('close-modal');return;}
   if(modal==='horarios'&&el.id==='applyBtn'){intercept(e);action('fast-time',{start:byId('startTime')?.value,end:byId('endTime')?.value});return;}
   if(modal==='guardar'&&el.id==='saveBtn'){
    intercept(e);action('modal-save',{name:byId('menuName')?.value?.trim(),choice:document.querySelector('input[name="saveMode"]:checked')?.value||null});return;
   }
   if(modal==='renombrar'&&el.id==='saveButton'){
    intercept(e);action('modal-rename',{name:byId('newName')?.value?.trim()});return;
   }
   if(modal==='duplicar'&&el.id==='saveButton'){
    intercept(e);action('modal-duplicate',{name:byId('newName')?.value?.trim()});return;
   }
   if(modal==='eliminar'&&el.id==='delete'){intercept(e);action('modal-delete');return;}
   if(modal==='abrir'&&el.id==='open'){intercept(e);action('modal-open');return;}
  }
 },true);
 function applyContext(ctx){
  if(!ctx)return;
  try{
   if(modal==='guardar'){
    window.DietaFacilGuardarMenuDemo?.setContext?.({type:ctx.menu?'existing':'new',name:ctx.menu?.name||ctx.suggested||''});
    if(ctx.menu){if(byId('originalName'))byId('originalName').textContent=ctx.menu.name;
      if(byId('originalMode'))byId('originalMode').textContent=ctx.menu.mode||'Por recetas';
      if(byId('originalGoal'))byId('originalGoal').textContent=ctx.menu.goal||'Perder peso';
      if(byId('originalDate'))byId('originalDate').textContent=ctx.menu.date||'—';}
   }
   if(['renombrar','duplicar'].includes(modal)&&ctx.menu){
    if(byId('currentName'))byId('currentName').textContent=ctx.menu.name;
    if(byId('newName')){
     byId('newName').value=modal==='duplicar'?`${ctx.menu.name} (copia)`:ctx.menu.name;
     byId('newName').dispatchEvent(new Event('input',{bubbles:true}));
    }
   }
   if(['eliminar','abrir'].includes(modal)&&ctx.menu){
    if(byId('menuName'))byId('menuName').textContent=ctx.menu.name;
    if(byId('selectedName'))byId('selectedName').textContent=ctx.menu.name;
   }
   // Al cargar una pantalla desde otra, restaurar su estado local sin perder el diseño original.
   const stateKey=page==='inicio'?'dieta-facil-3.0-prototipo-perfil-v1':page==='objetivo'?'dieta-facil-3.0-prototipo-objetivo-v1':page==='configuracion'?'dieta-facil-3-config-prototipo':null;
   if(page==='inicio'&&window.DF3_PROFILE){window.DF3_PROFILE.apply(ctx.profile);return;}
   if(page==='recetas'&&window.DF3_STYLE){window.DF3_STYLE.apply(ctx.style);return;}
   if(page==='ayuno'&&window.DF3_FAST){window.DF3_FAST.apply(ctx.fastMode);return;}
   if(page==='objetivo'&&window.DF3_OBJECTIVE){window.DF3_OBJECTIVE.apply(ctx);return;}
   if(page==='configuracion'&&window.DF3_CONFIG){window.DF3_CONFIG.apply(ctx.config);return;}
   const source=page==='inicio'?ctx.profile:page==='objetivo'?ctx.goal:page==='configuracion'?ctx.config:null;
   if(stateKey&&source&&typeof source==='object'){
     const old=JSON.parse(localStorage.getItem(stateKey)||'null');
     if(JSON.stringify(old)!==JSON.stringify(source)){
       localStorage.setItem(stateKey,JSON.stringify(source));location.reload();return false;
     }
   }
   if(page==='recetas'&&ctx.style&&localStorage.getItem('dieta-facil-3-estilo-recetas')!==ctx.style){localStorage.setItem('dieta-facil-3-estilo-recetas',ctx.style);location.reload();return false}
   if(page==='ayuno'&&ctx.fastMode&&localStorage.getItem('dieta-facil-3-ayuno-organizacion')!==ctx.fastMode){localStorage.setItem('dieta-facil-3-ayuno-organizacion',ctx.fastMode);location.reload();return false}
   if(page==='compra'){const subtitle=document.querySelector('.shop-hero .hero-title p');if(subtitle)subtitle.textContent='Ingredientes sumados de toda la semana, con las cantidades calculadas por el motor nutricional.';const val=byId('shop-mode');if(val)val.textContent=ctx.mode==='ayuno'?'Ayuno':ctx.mode==='keto'?'Keto':ctx.mode==='alimentos'?'Por alimentos':'Por recetas';window.DF3_MotorView?.apply?.(ctx);}
   if(page==='biblioteca'&&Array.isArray(ctx.menus)){
    const key='df3_panel_10_menus_demo_v1';
    const text=JSON.stringify(ctx.menus);
    window.dfPanel10?.setMenus?.(ctx.menus);
    try{if(localStorage.getItem(key)!==text)localStorage.setItem(key,text)}catch(_){/* El archivo nativo mantiene los menús aunque se llene localStorage. */}
   }
   if(['semana_recetas','semana_alimentos','keto'].includes(page)&&Array.isArray(ctx.week)){
    const key=page==='semana_recetas'?'dietafacil30-semana-recetas-prototipo':page==='semana_alimentos'?'df3_prototipo_alimentos_week_v1':'dieta-facil-3-keto-demo';
    const st=page==='keto'?localStorage:sessionStorage;
    const t=JSON.stringify(ctx.week);
    if(st.getItem(key)!==t){st.setItem(key,t);if(!ctx.motorPlan){location.reload();return false;}}
    if(ctx.motorPlan){if(!window.DF3_MotorView?.apply)return false;window.DF3_MotorView.apply(ctx)}else{window.DF3_Fase2?.apply?.(ctx)}
   }
  }catch(e){send('bridge-error',{message:String(e)});return false}
 }
 window.addEventListener('message',e=>{if(e.source!==window.parent||e.data?.df3!=='init')return;const applied=applyContext(e.data.context);if(e.data.navigationToken!=null&&applied!==false){const success=!e.data.context?.motorPlan||!!document.querySelector('.df3-real-meal');send('panel-applied',{navigationToken:e.data.navigationToken,success});}if(e.data.renderToken!=null&&applied!==false){const success=!!(e.data.context?.motorPlan?.dias?.length&&document.querySelector('.df3-real-meal'));send('rendered',{renderToken:e.data.renderToken,success});}});
 // Cada instancia avisa cuando está lista para recibir el estado.
 window.addEventListener('DOMContentLoaded',()=>send('ready'));
 if(document.readyState!=='loading')send('ready');
})();
