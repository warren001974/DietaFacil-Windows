/* Dieta Fácil 3.0 · integración fase 3 con el motor 2.9 experimental.
 * Las estimaciones proceden del motor 2.9 y no constituyen prescripción clínica.
 */
(()=>{
 'use strict';
 const PATHS={inicio:'pantallas/inicio.html',objetivo:'pantallas/objetivo.html',configuracion:'pantallas/configuracion.html',recetas:'pantallas/recetas.html',ayuno:'pantallas/ayuno.html',keto:'pantallas/keto.html',semana_recetas:'pantallas/semana_recetas.html',semana_alimentos:'pantallas/semana_alimentos.html',compra:'pantallas/compra.html',biblioteca:'pantallas/biblioteca.html'};
 const MODALS=Object.fromEntries(['ver_receta','ver_alimentos','cambiar','guardar','renombrar','duplicar','eliminar','abrir','horarios','avisos'].map(k=>[k,`ventanas/${k}.html`]));
 const STORAGE='dieta-facil-3-integracion-2026-v3';
 const PREVIOUS_STORAGE='dieta-facil-3-integracion-2026-v2';
 const OLD_STORAGE='dieta-facil-3-integracion-2026-v1';
 const DATA=window.DF3_DATOS;
 const INTEGRITY=window.DF3_INTEGRIDAD;
 const contextInputs=()=>({profile:state.profile,goal:state.goal,config:configSafe(),mode:state.mode,style:state.style,fastMode:state.fastMode,fastTime:state.fastTime});

 const DEFAULT={profile:null,goal:null,config:null,style:'rapidas',fastMode:'recetas',fastTime:null,mode:'recetas',currentWeek:'semana_recetas',hasPlan:false,planStale:false,dirty:false,menus:[],activeMenuId:null,weeks:{},motorPlan:null,generationCounter:0};
 const $=id=>document.getElementById(id);
 const view=$('view'), panelHost=$('panelHost'), modalFrame=$('modalFrame'), modalLayer=$('modalLayer');
 let activeView=view;const panelFrames=new Map();const lastPanelUpdate=new WeakMap();let stateRevision=0;const nativeBridge=!!window.chrome?.webview?.postMessage;let nativeReady=!nativeBridge,nativeSeq=0;
 const startupMark=(stage)=>{
   if(!nativeBridge)return;
   try{window.chrome.webview.postMessage({df3Startup:stage,jsMs:Math.round(performance.now())})}catch(_){ }
 };
 // En el navegador real, no activar un iframe hasta confirmar su contexto.
 const coordinatedNavigation=typeof window.HTMLIFrameElement==='function'&&view instanceof window.HTMLIFrameElement;
 let navSerial=0,navPending=null;
 const navLabels={inicio:'Inicio y perfil',objetivo:'Objetivo diario',configuracion:'Configuración',recetas:'Tipo de recetas',ayuno:'Ayuno intermitente',semana_recetas:'Mi semana',semana_alimentos:'Mi semana',keto:'Mi semana',compra:'Lista de la compra',biblioteca:'Mis menús guardados'};
 function navCover(page){$('navigationTitle').textContent=page==='inicio'?'Dieta Fácil':navLabels[page]||'Dieta Fácil';$('navigationText').textContent=page==='inicio'&&!initialVisibleLogged?'Iniciando la aplicación…':'Preparando la pantalla…';$('navigationWait').classList.add('show');}
 function navClear(){if(navPending){clearTimeout(navPending.timer);navPending=null;}$('navigationWait').classList.remove('show');}
 function navFail(page){const frame=panelFrames.get(page);if(frame)lastPanelUpdate.delete(frame);current=activeView?.dataset?.page||'inicio';navClear();if(generationDestination===page)finishGeneration();startupMark('panel_error_'+page);ask('No se ha podido abrir la pantalla','Tus menús guardados se conservan. Vuelve a seleccionar la pantalla o reinicia Dieta Fácil.');}
 function navCommit(frame,page,token){
   if(navPending?.token!==token||current!==page)return;
   // La cubierta se mantiene durante dos fotogramas completos del destino.
   window.requestAnimationFrame(()=>{if(navPending?.token!==token)return;activatePanel(frame);window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{if(navPending?.token!==token)return;navClear();startupMark('panel_contexto_visible_'+page);}));});
 }
 let initialVisibleLogged=false;
 const firstPanelLoadLogged=new Set(),firstPanelVisibleLogged=new Set();
 const safe=(o,def)=>o&&typeof o==='object'&&!Array.isArray(o)?o:def;
 let saved=null;try{saved=JSON.parse(localStorage.getItem(STORAGE)||localStorage.getItem(PREVIOUS_STORAGE)||localStorage.getItem(OLD_STORAGE)||'null')}catch(_){ }
 const state={...DEFAULT,...safe(saved,{}),menus:Array.isArray(saved?.menus)?saved.menus:[],weeks:safe(saved?.weeks,{})};
 function migrateEnergy(){if(state.profile&&!state.goal?.origen&&!state.activeMenuId){const objetivo=state.goal?.objetivo||'perder';state.goal={objetivo,calorias:window.DF3_MOTOR29.energyTargets(state.profile)?.[objetivo]||0,origen:'automatico'};if(state.motorPlan){state.planStale=true;state.hasPlan=false;state.dirty=true;}}}
 migrateEnergy();
 startupMark('app_estado_local_recuperado');
 if(state.motorPlan?.procedencia?.startsWith('MOTOR_29')!==true){state.motorPlan=null;state.hasPlan=false;} // Nunca hacer pasar las dietas antiguas ilustrativas por dietas del motor.
 let current='inicio',activeModal=null,modalTargetId=null,modalContext=null,confirmAction=null,toastTimer=null,pendingAlternatives=null;
 // Migración de planes locales ya calculados, sin reemplazar los datos de las comidas.
 if(state.motorPlan&&state.hasPlan&&!state.planStale){
   if(canRestoreLegacy(state.motorPlan))state.motorPlan.calculoFirma=INTEGRITY.fingerprint(contextInputs());
   if(!INTEGRITY.planMatches(state.motorPlan,contextInputs())){state.planStale=true;state.hasPlan=false;}
 }
 function persist(options={}){
   if(nativeBridge&&!nativeReady){notify('La biblioteca todavía no está disponible. No se han guardado cambios.');return false;}
   stateRevision++; // Solo los cambios reales deben invalidar los contextos de los paneles.
   let json;try{json=JSON.stringify(state)}catch(_){notify('No se puede guardar: el estado contiene datos incompatibles.');return false}
   let localOK=true;
   try{localStorage.setItem(STORAGE,json)}catch(_){localOK=false}
   if(nativeBridge){
     if(nativeReady){
       try{window.chrome.webview.postMessage({df3Desktop:'save',requestId:++nativeSeq,stateJson:json,confirm:!!options.confirm,message:options.message||''});return true}
       catch(_){notify('No se puede guardar el menú en el almacenamiento de Windows.');return false}
     }
     return true; // El estado inicial nunca se escribe hasta recibir el respaldo nativo.
   }
   if(!localOK){notify('No hay espacio o permisos para guardar en el navegador. Exporta una copia de tus menús.');return false}
   if(options.confirm)notify(options.message||'Menú guardado correctamente.');
   return true;
 }
 // En Windows, el archivo de datos del usuario es la copia persistente principal.
 // Durante la primera ejecución se migra el estado anterior del perfil WebView2.
 if(nativeBridge){
   window.chrome.webview.addEventListener('message',event=>{
     const m=event.data;if(!m||typeof m!=='object')return;
     if(m.df3Desktop==='loadFailed'){
       nativeReady=false;
       showLibraryLoadError();
       return;
     }
     if(m.df3Desktop==='loaded'){
       if(nativeReady)return; // Respuesta duplicada de un reintento.
       $('ask').classList.remove('show');
       startupMark('biblioteca_estado_nativo_recibido');
       if(m.state&&typeof m.state==='object'&&!Array.isArray(m.state)){
         Object.assign(state,DEFAULT,m.state,{menus:Array.isArray(m.state.menus)?m.state.menus:[],weeks:safe(m.state.weeks,{})});
         migrateEnergy();
         if(state.motorPlan?.procedencia?.startsWith('MOTOR_29')!==true){state.motorPlan=null;state.hasPlan=false}
         if(state.motorPlan&&state.hasPlan&&!state.planStale){
           if(canRestoreLegacy(state.motorPlan))state.motorPlan.calculoFirma=INTEGRITY.fingerprint(contextInputs());
           if(!INTEGRITY.planMatches(state.motorPlan,contextInputs())){state.planStale=true;state.hasPlan=false}
         }
       }
       nativeReady=true;
       // La lectura nativa no es una modificación del menú. No volver a escribir
       // la biblioteca en cada arranque ni iniciar Inicio por segunda vez.
       startupMark('biblioteca_estado_aplicado');stateRevision++;
       if(!m.state){persist();} // Primer arranque: migración del respaldo WebView2.
       else{try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(_){}}
       if(!panelFrames.size)go('inicio');
       else if(current==='inicio'){
         const home=panelFrames.get('inicio');
         if(home?.dataset.loaded==='yes')updatePanel(home,'inicio');
       }
       return;
     }
     if(m.df3Desktop==='saved'&&m.confirm){
       notify(m.success?(m.message||'Menú guardado en tu biblioteca.'):'NO se ha guardado el menú. '+(m.error||'Comprueba los permisos del equipo.'));
       return;
     }
     if(m.df3Desktop==='error')notify('No se han guardado los cambios en Windows. Exporta una copia de tus menús antes de cerrar.');
   });
   try{window.chrome.webview.postMessage({df3Desktop:'load'});}catch(_){showLibraryLoadError();}
 }
 function notify(msg){$('notif').textContent=msg;$('notif').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notif').style.display='none',4700)}
 function ask(title,message,fn,yes='Aceptar'){
   confirmAction=fn||null;$('askTitle').textContent=title;$('askText').textContent=message;$('askOk').textContent=yes;$('askOk').style.display=fn?'inline-block':'none';$('ask').classList.add('show');$('askClose').focus();
 }
 $('askClose').onclick=()=>{$('ask').classList.remove('show');confirmAction=null;};
 $('askOk').onclick=()=>{const fn=confirmAction;$('ask').classList.remove('show');confirmAction=null;fn?.()};

 function showLibraryLoadError(){
   ask('No se ha podido abrir la biblioteca','Tus archivos no se han modificado. Puedes reintentar la lectura o abrir Archivo > Abrir carpeta de menús guardados para conservar una copia de biblioteca.json y biblioteca.anterior.json.',()=>{try{window.chrome.webview.postMessage({df3Desktop:'load'});}catch(_){showLibraryLoadError();}},'Reintentar');
 }
 function generationMessage(error){
   const msg=String(error?.message||error||'');
   if(/suplement|batido|comida ordinaria/i.test(msg)&&!/No se ha encontrado|No se puede alcanzar/i.test(msg))return 'No se ha podido combinar la dieta con los suplementos elegidos. '+msg+' Tus menús guardados se conservan.';
   if(/No se ha encontrado|No se puede alcanzar|No hay (platos|raciones|recetas|combinaciones)|No se ha podido generar una semana/i.test(msg)){
     const cfg=configSafe(), keto=state.mode==='keto', target=Number(state.goal?.calorias);
     const objective=Number.isFinite(target)?target.toLocaleString('es-ES')+' kcal al día y ':'';
     const advice=cfg.tomas===3?'Prueba con 4 o 5 tomas.':cfg.tomas===5&&target<=1500?'Prueba con 3 o 4 tomas.':'Prueba otro número de tomas.';
     return 'No encontramos una semana compatible con '+objective+cfg.tomas+' tomas'+(keto?' en Keto (máximo 35 g de hidratos disponibles)':'')+'. '+advice+' Comprueba también tus exclusiones'+(cfg.suplementos==='con'?' y la configuración de los suplementos':'')+'. No cambies las restricciones necesarias por salud. Tus ajustes y menús guardados se conservan.';
   }
   if(/^(El motor devolvió|Error de integridad|Catálogo|Perfil nutricional incompleto|Ingrediente sin procedencia|No se puede confirmar)/i.test(msg)||error?.name==='TypeError'||error?.name==='ReferenceError')return 'No se ha podido comprobar el menú completo. No se ha aplicado ningún cambio a la dieta guardada. Si se repite, conserva el diagnóstico de Archivo y contacta con soporte.';
   return (msg||'No se ha podido completar el cálculo.')+' Tus ajustes y menús guardados se conservan.';
 }
 function configSafe(){const c=state.config||{};return {dias:['5','7'].includes(String(c.dias))?Number(c.dias):7,tomas:['3','4','5'].includes(String(c.tomas))?Number(c.tomas):3,suplementos:c.suplementos||'sin',alimentacion:state.activeMenuId&&['vegetariana','vegana'].includes(c.alimentacion)?c.alimentacion:'mediterranea',contabilizacion:c.contabilizacion||'fuera',seleccion:Array.isArray(c.seleccion)?c.seleccion:[],productos:c.productos||{}}}
 function ensureWeek(page){
   const catalog=DATA[page];if(!catalog)return;
   const w=state.weeks[page];
   if(!Array.isArray(w)||w.length!==7||w.some((d)=>!Array.isArray(d)||d.length!==3||d.some(id=>!catalog.meals[id])))
     state.weeks[page]=catalog.defaultWeek.map(day=>day.slice());
 }
 // Impide que menús ilustrativos heredados se guarden o impriman como cálculos reales.
 function planSnapshot(){
   if(state.motorPlan&&String(state.motorPlan.procedencia||'').startsWith('MOTOR_29')&&Array.isArray(state.motorPlan.dias)){
     return structuredClone(state.motorPlan);
   }
   return null;
 }
 // Los planes anteriores a esta corrección se migran SOLO si el objetivo y las tomas coinciden.
 function canRestoreLegacy(plan){return !!(plan&&!plan.calculoFirma&&Number(plan.objetivo?.calorias)===Number(state.goal?.calorias)&&Number(plan.configuracion?.dias)===configSafe().dias&&Number(plan.configuracion?.tomas)===configSafe().tomas&&plan.modalidad===state.mode)}
 function verifyWeek(){return !!(state.hasPlan&&!state.planStale&&state.motorPlan?.dias?.length===configSafe().dias&&INTEGRITY.planMatches(state.motorPlan,contextInputs())&&window.DF3_MOTOR29.planRespectsExclusions(state.motorPlan,contextInputs()))}
 function invalidatePlan(){
   if(!state.motorPlan||state.planStale)return;
   state.planStale=true;state.hasPlan=false;state.dirty=true;pendingAlternatives=null;
   notify('Has cambiado los datos del cálculo. El menú anterior sigue protegido, pero debes regenerarlo o recuperar la versión guardada para comprar, guardar o imprimir.');
 }

 function hydrateContext(page){
   if(page==='inicio')return {profile:state.profile};
   if(page==='objetivo')return {goal:state.goal,targets:window.DF3_MOTOR29.energyTargets(state.profile)};
   if(page==='configuracion')return {config:state.config};
   if(page==='recetas')return {style:state.style==='tradicionales'?'tradicionales':'rapidas'};
   if(page==='ayuno')return {fastMode:state.fastMode};
   if(page==='compra')return {config:configSafe(),mode:state.mode,goal:state.motorPlan?.objetivo||state.goal,hasPlan:verifyWeek(),shopping:verifyWeek()?aggregateShopping():[]};
   if(page==='biblioteca')return {menus:state.menus.map(({id,name,mode,goal,days,date,art})=>({id,name,mode,goal,days,date,art}))};
   if(['semana_recetas','semana_alimentos','keto'].includes(page)){ensureWeek(page);return {week:state.weeks[page],config:configSafe(),mode:state.mode,fastTime:state.fastTime,fastMode:state.fastMode,goal:state.motorPlan?.objetivo||state.goal,motorPlan:verifyWeek()?window.DF3_MOTOR29.displayPlan(state.motorPlan):null};}
   return {};
 }
 // Un panel existente solo se actualiza al cambiar el estado o al cargarse un
 // documento distinto. El mismo iframe emite tanto "ready" como "load";
 // anteriormente ambas señales provocaban un renderizado completo repetido.
 function seedPanelStorage(page){
   let key=null,value=null;
   if(page==='inicio'&&state.profile){key='dieta-facil-3.0-prototipo-perfil-v1';value=JSON.stringify(state.profile)}
   else if(page==='objetivo'&&state.goal){key='dieta-facil-3.0-prototipo-objetivo-v1';value=JSON.stringify(state.goal)}
   else if(page==='configuracion'&&state.config){key='dieta-facil-3-config-prototipo';value=JSON.stringify(state.config)}
   else if(page==='recetas'&&state.style){key='dieta-facil-3-estilo-recetas';value=String(state.style)}
   else if(page==='ayuno'&&state.fastMode){key='dieta-facil-3-ayuno-organizacion';value=String(state.fastMode)}
   if(key&&value!==null){
     try{if(localStorage.getItem(key)!==value)localStorage.setItem(key,value)}
     catch(_){/* El archivo nativo seguirá siendo el respaldo principal. */}
   }
 }
 function updatePanel(frame,page){
   const doc=frame.contentDocument;
   if(!doc||doc.readyState==='loading')return;
   if(coordinatedNavigation&&(doc.readyState!=='complete'||!doc.URL?.endsWith('/'+PATHS[page])))return;
   const last=lastPanelUpdate.get(frame);
   const navToken=coordinatedNavigation&&navPending?.page===page?navPending.token:null;
   if(last?.document===doc&&last.revision===stateRevision){
     if(navToken===null||last.navToken===navToken)return;
     if(last.applied&&generationDestination!==page){navCommit(frame,page,navToken);return;}
   }
   const context=hydrateContext(page);
   lastPanelUpdate.set(frame,{document:doc,revision:stateRevision,navToken,applied:false});
   frame.contentWindow?.postMessage({df3:'init',context,navigationToken:navToken,renderToken:generationDestination===page?generationToken:null},'*');
 }
 function activatePanel(frame){
   if(activeView===frame){
     frame.inert=false;frame.classList.add('active');
     if(frame.dataset.page&&!firstPanelVisibleLogged.has(frame.dataset.page)){
       firstPanelVisibleLogged.add(frame.dataset.page);
       startupMark('primera_vez_visible_'+frame.dataset.page);
     }
     if(!initialVisibleLogged&&frame.dataset.page==='inicio'){
       initialVisibleLogged=true;startupMark('primer_panel_visible');
     }
     return;
   }
   if(activeView){activeView.inert=true;activeView.classList.remove('active');}
   activeView=frame;
   frame.inert=false;frame.classList.add('active');
   if(frame.dataset.page&&!firstPanelVisibleLogged.has(frame.dataset.page)){
     firstPanelVisibleLogged.add(frame.dataset.page);
     startupMark('primera_vez_visible_'+frame.dataset.page);
   }
   if(!initialVisibleLogged && frame.dataset.page==='inicio'){
     initialVisibleLogged=true;startupMark('primer_panel_visible');
   }
 }
 function go(page){
   if(!PATHS[page])return notify('La pantalla indicada no existe en el programa.');
   const oldWeek=state.currentWeek;
   if(['semana_recetas','semana_alimentos','keto'].includes(page)){
     if(!verifyWeek())return ask('Dieta pendiente de regeneración','Los datos actuales no coinciden con el cálculo del menú. Genera una nueva dieta o abre un menú guardado.');
     ensureWeek(page);state.currentWeek=page;
   }
   current=page;
   if(coordinatedNavigation){
     navClear();navCover(page);const token=++navSerial;
     navPending={page,token,timer:setTimeout(()=>{if(navPending?.token===token)navFail(page)},25000)};
     startupMark('panel_solicitado_'+page);
   }
   if(page==='inicio')startupMark('navegacion_inicio_solicitada');
   if(state.currentWeek!==oldWeek)persist();
   if(panelHost&&typeof document.createElement==='function'){
     let frame=panelFrames.get(page);
     if(!frame){
       frame=panelFrames.size===0?view:document.createElement('iframe');
       frame.className='panel-view';frame.title='Dieta Fácil — '+page.replaceAll('_',' ');
       frame.dataset.page=page;frame.inert=true;
       frame.addEventListener('load',()=>{
         if(coordinatedNavigation&&!frame.contentDocument?.URL?.endsWith('/'+PATHS[page]))return;
         if(!firstPanelLoadLogged.has(page)){
           firstPanelLoadLogged.add(page);
           startupMark('primer_iframe_load_'+page);
         }
         if(page==='inicio')startupMark('iframe_inicio_load');
         frame.dataset.loaded='yes';
         if(current!==page)return;
         updatePanel(frame,page);
         // Mantener la pantalla anterior hasta disponer del nuevo documento.
         if(!coordinatedNavigation)requestAnimationFrame(()=>{if(current===page&&generationDestination!==page)activatePanel(frame)});
       });
       panelFrames.set(page,frame);
       // Compartimos la configuración con el HTML ANTES de su primer parseo.
       seedPanelStorage(page);
       if(frame!==view)panelHost.appendChild(frame);
       frame.src=PATHS[page];
     }
     if(frame.dataset.loaded==='yes'){
       updatePanel(frame,page);
       if(!coordinatedNavigation&&generationDestination!==page)activatePanel(frame);
     }
     // El primer acceso se muestra al recibir "ready"/"load" en vez
     // de enseñar un iframe vacío durante la carga del HTML y sus imágenes.
   }else{
     activeView=view;view.src=PATHS[page];
   }
 }
 function showModal(kind,ctx={}){
   if(!MODALS[kind])return;
   activeModal=kind;modalContext=ctx;modalLayer.classList.add('show');modalFrame.src=MODALS[kind];
 }
 function closeModal(){activeModal=null;modalContext=null;modalTargetId=null;modalLayer.classList.remove('show');modalFrame.src='about:blank';activeView.focus()}
 function activeMenu(){return state.menus.find(x=>x.id===state.activeMenuId)||null}
 function validateName(input,except=null){
   const name=String(input||'').trim().replace(/\s+/g,' ').slice(0,70);
   if(!name)return ask('Nombre necesario','Introduce un nombre para guardar el menú.'),null;
   if(state.menus.some(m=>m.id!==except&&m.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'))){ask('Nombre duplicado',`Ya tienes un menú guardado con el nombre «${name}». Elige otro.`);return null}
   return name;
 }
 function uuid(){return globalThis.crypto?.randomUUID?.()||`df3-${Date.now()}-${Math.random().toString(36).slice(2)}`}
 function modeName(){return {recetas:'Por recetas',alimentos:'Por alimentos',keto:'Keto',ayuno:'Ayuno intermitente'}[state.mode]||'Por recetas'}
 function goalName(){return {'perder':'Perder peso','mantener':'Mantener peso','ganar':'Ganar peso'}[state.goal?.objetivo]||state.goal?.objetivo||'Sin especificar'}
 function newMenuData(name){
   const weekKey=state.currentWeek;
   return {id:uuid(),name,mode:modeName(),goal:goalName(),days:Number(state.config?.dias)||7,date:new Date().toLocaleDateString('es-ES'),art:weekKey==='keto'?'keto':state.mode==='ayuno'?'fasting':weekKey==='semana_alimentos'?'foods':'recipes',weekKind:weekKey,week:structuredClone(state.weeks[weekKey]||[]),weekPlan:planSnapshot(weekKey),profile:structuredClone(state.profile),objective:structuredClone(state.goal),settings:structuredClone(state.config),fastTime:structuredClone(state.fastTime),fastMode:state.fastMode,style:state.style};
 }
 function openSavedMenu(m){
   state.activeMenuId=m.id;state.mode=m.mode==='Ayuno intermitente'?'ayuno':m.mode==='Keto'?'keto':m.mode==='Por alimentos'?'alimentos':'recetas';
   state.profile=m.profile||state.profile;state.goal=m.objective||state.goal;state.config=m.settings||state.config;
   state.fastTime=m.fastTime??null;
   state.style=m.style||m.weekPlan?.estilo||state.style;
   state.fastMode=m.mode==='Ayuno intermitente'?(m.fastMode||((m.weekKind==='semana_alimentos')?'alimentos':'recetas')):'recetas';
   pendingAlternatives=null;state.motorPlan=(m.weekPlan?.procedencia||'').startsWith('MOTOR_29')?structuredClone(m.weekPlan):null;
   state.hasPlan=!!state.motorPlan;state.planStale=false;state.dirty=false;
   if(canRestoreLegacy(state.motorPlan))state.motorPlan.calculoFirma=INTEGRITY.fingerprint(contextInputs());
   if(state.motorPlan&&(!INTEGRITY.planMatches(state.motorPlan,contextInputs())||!window.DF3_MOTOR29.planRespectsExclusions(state.motorPlan,contextInputs()))){state.planStale=true;state.hasPlan=false;}
   if(Array.isArray(m.week))state.weeks[m.weekKind||'semana_recetas']=structuredClone(m.week);else delete state.weeks[m.weekKind||'semana_recetas'];
   persist();closeModal();go(m.weekKind||'semana_recetas');if(!state.motorPlan)ask('Menú antiguo de prueba','Este menú se creó con recetas de ejemplo; no se puede exportar. Genera una dieta nueva.');else if(state.planStale)ask('Menú incompatible','El menú guardado no coincide con los datos del cálculo. Regenera la dieta.');else notify(`Menú «${m.name}» recuperado con todas sus cantidades y cálculos.`)
 }
 function requestSave(){
   if(nativeBridge&&!nativeReady)return ask('Cargando biblioteca','Espera a que termine de cargar la biblioteca local de Windows antes de guardar.');
   if(!verifyWeek())return ask('Todavía no hay menú','Genera primero una semana de alimentación antes de guardar un menú.');
   showModal('guardar',{menu:activeMenu(),suggested:activeMenu()?.name||'Mi menú semanal'});
 }
 function processSave(name,choice){
   if(!verifyWeek())return ask('No se puede guardar','La dieta ya no coincide con los datos del cálculo; vuelve a generarla.');
   if(nativeBridge&&!nativeReady)return ask('Guardado no disponible','Todavía no se ha cargado el almacenamiento de Windows.');
   const previous=activeMenu();
   if(previous&&!['update','copy'].includes(choice))return ask('Elige cómo guardar','Selecciona «Actualizar menú existente» o «Guardar como copia nueva».');
   const nameOK=validateName(name,previous&&choice==='update'?previous.id:null);if(!nameOK)return;
   let message;
   const former=structuredClone(state.menus),formerId=state.activeMenuId,formerDirty=state.dirty;
   if(previous&&choice==='update'){
     Object.assign(previous,newMenuData(nameOK),{id:previous.id,date:new Date().toLocaleDateString('es-ES')});
     state.activeMenuId=previous.id;message='Menú existente actualizado en tu biblioteca.';
   }else{
     const m=newMenuData(nameOK);state.menus.unshift(m);state.activeMenuId=m.id;
     message=previous?'Copia nueva guardada. Se conserva el original.':'Menú guardado en tu biblioteca.';
   }
   state.dirty=false;
   if(!persist({confirm:true,message})){
     state.menus=former;state.activeMenuId=formerId;state.dirty=formerDirty;
     return ask('No se puede guardar','Ha fallado el almacenamiento. No se ha descartado ningún cambio.');
   }
   closeModal();
 }
 function libraryAction(op,id){
   const m=state.menus.find(x=>x.id===id);if(!m)return notify('No se ha encontrado el menú solicitado.');
   modalTargetId=id;
   const kind={open:'abrir',rename:'renombrar',duplicate:'duplicar',delete:'eliminar'}[op];if(kind)showModal(kind,{menu:m});
 }
 function libraryChange(kind,payload){
   const m=state.menus.find(x=>x.id===modalTargetId);if(!m)return notify('El menú no está disponible.');
   if(kind==='modal-rename'){
     const n=validateName(payload.name,m.id);if(!n)return;
     m.name=n;persist();closeModal();go('biblioteca');notify('Nombre actualizado sin cambiar el contenido.');
   }
   if(kind==='modal-duplicate'){
     const n=validateName(payload.name);if(!n)return;
     const c=structuredClone(m);c.id=uuid();c.name=n;c.date=new Date().toLocaleDateString('es-ES');state.menus.unshift(c);
     persist();closeModal();go('biblioteca');notify('Copia creada. El menú original se mantiene intacto.');
   }
   if(kind==='modal-delete'){
     state.menus=state.menus.filter(x=>x.id!==m.id);
     if(state.activeMenuId===m.id)state.activeMenuId=null;
     persist();closeModal();go('biblioteca');notify('Menú eliminado.');
   }
   if(kind==='modal-open'){
     if(state.dirty){closeModal();return ask('Cambios sin guardar',`Si abres «${m.name}», perderás los cambios no guardados del menú actual.`,()=>openSavedMenu(m),'Abrir menú')}
     openSavedMenu(m);
   }
 }
 function collect(snap){
   if(!snap||typeof snap!=='object'||Object.keys(snap).length===0)return;
   if(state.motorPlan&&Array.isArray(snap.week)&&Object.keys(snap).length===1)return;
   const before=INTEGRITY.fingerprint(contextInputs());
   let changed=false;
   const update=(key,value)=>{
     if(JSON.stringify(state[key])!==JSON.stringify(value)){state[key]=value;changed=true;}
   };
   if(snap.profile){
     const changedEnergy=['peso','altura','edad','sexo','actividad'].some(k=>String(state.profile?.[k]??'')!==String(snap.profile[k]??''));
     update('profile',snap.profile);update('mode',snap.profile.modalidad||state.mode);
     if(changedEnergy||!state.goal?.origen){const objetivo=state.goal?.objetivo||'perder';update('goal',{objetivo,calorias:window.DF3_MOTOR29.energyTargets(state.profile)?.[objetivo]||0,origen:'automatico'});}
   }
   if(snap.goal)update('goal',snap.goal);
   if(snap.config)update('config',{...snap.config,alimentacion:'mediterranea'});
   if(snap.style)update('style',snap.style);
   if(snap.fastMode)update('fastMode',snap.fastMode);
   if(state.motorPlan&&before!==INTEGRITY.fingerprint(contextInputs()))invalidatePlan();
   if(!state.motorPlan&&Array.isArray(snap.week)&&['semana_recetas','semana_alimentos','keto'].includes(current)){
     if(snap.week.length===7&&snap.week.every(d=>Array.isArray(d)&&d.length===3)){
       if(state.activeMenuId&&state.weeks[current]&&JSON.stringify(state.weeks[current])!==JSON.stringify(snap.week))state.dirty=true;
       updateWeek(current,snap.week);
     }
   }
   if(changed)persist(); // No escribir un fichero nativo por cada clic de navegación.
   function updateWeek(page,week){
     if(JSON.stringify(state.weeks[page])!==JSON.stringify(week)){
       state.weeks[page]=week;changed=true;
     }
   }
 }

 // Única fuente de verdad: semana completa devuelta por el generador original 2.9.
 let generationPending=false,generationDestination=null,generationToken=0,generationTimer=null;
 function finishGeneration(){
   if(generationTimer!==null)clearTimeout(generationTimer);
   generationTimer=null;generationDestination=null;generationPending=false;
   $('busy').classList.remove('show');
 }
 function generationOptions(){return {profile:state.profile,goal:state.goal,config:{...configSafe(),alimentacion:'mediterranea'},mode:state.mode,style:state.style,fastMode:state.fastMode,fastTime:state.fastTime,generation:(Number(state.generationCounter)||0)+1};}
 function runCalculation(page,result){
   try{calculateNutritionWeek(page,result)}catch(e){generationDestination=null;ask('No se ha podido generar la dieta',generationMessage(e));}
   finally{if(!generationDestination)finishGeneration();}
 }
 function beginCalculation(page){
   // El worker solo recibe una copia de los parámetros. Nunca modifica estado, biblioteca ni interfaz.
   if(typeof window.Worker!=='function')return runCalculation(page);
   let worker=null,watchdog=null,settled=false;
   const dispose=()=>{settled=true;if(watchdog!==null)clearTimeout(watchdog);if(worker)worker.terminate();};
   const fallback=()=>{if(settled)return;dispose();startupMark('generacion_worker_no_disponible');setTimeout(()=>runCalculation(page),50);};
   try{
     worker=new window.Worker('generacion_worker.js');
     worker.onerror=fallback;worker.onmessageerror=fallback;
     worker.onmessage=({data})=>{
       if(settled)return;
       if(data?.type!=='result'&&data?.type!=='error')return fallback();
       dispose();
       if(data.type==='error')runCalculation(page,{error:data.error});
       else runCalculation(page,{plan:data.plan});
     };
     watchdog=setTimeout(()=>{if(settled)return;dispose();finishGeneration();ask('No se ha podido generar la dieta','El cálculo ha superado el tiempo disponible. Tus menús guardados se conservan. Puedes volver a intentarlo con otra configuración.');},120000);
     startupMark('generacion_worker_inicio');worker.postMessage(generationOptions());
   }catch(_){fallback();}
 }
 function createNutritionWeek(page){
   if(generationPending)return;
   if(typeof window.requestAnimationFrame!=='function')return calculateNutritionWeek(page);
   generationPending=true;generationToken++;
   $('busyTitle').textContent='Generando dieta…';$('busyText').textContent='Estamos preparando tu menú. Tus datos se conservan.';
   $('busy').classList.add('show');
   // Ceder dos fotogramas antes de comenzar, también en la ruta de compatibilidad.
   try{window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>beginCalculation(page)));}
   catch(e){finishGeneration();throw e;}
 }
 function calculateNutritionWeek(page,result){
   if(!window.DF3_MOTOR29?.generate||!window.DF38_MASTER)return ask('Motor no disponible','Faltan los archivos del motor o catalogo_maestro_38.js. Extrae todo el ZIP antes de abrir index.html.');
   startupMark('generacion_inicio');
   let plan;const candidateGeneration=(Number(state.generationCounter)||0)+1;
   try{if(result?.error){const e=new Error(result.error.message);e.name=result.error.name||'Error';throw e;}
    plan=result?result.plan:window.DF3_MOTOR29.generate(generationOptions());
    const days=configSafe().dias,takes=configSafe().tomas;
    const cfg=configSafe(), inside=new Set(), outside=new Set();
    for(const key of ['proteina','hidratos']){
      if(cfg.suplementos!=='con'||!cfg.seleccion.includes(key))continue;
      const r=cfg.productos[key]||{}, mode=r.modo||cfg.contabilizacion||'fuera';
      const slot=r.momento||(mode==='dentro'?'desayuno':'snack2');
      (mode==='dentro'?inside:outside).add(slot);
    }
    const creatine=cfg.suplementos==='con'&&cfg.seleccion.includes('creatina');
    const invalidDay=x=>{
      if(!Array.isArray(x.tomas)||x.tomas.length!==takes+outside.size||x.tomas.some(meal=>!Array.isArray(meal.ingredientes)||!Number.isFinite(meal.macros?.kcal)))return true;
      const food=x.tomas.filter(m=>!m.suplemento), a=x.tomas.filter(m=>m.suplemento&&m.distribucion==='dentro'), b=x.tomas.filter(m=>m.suplemento&&m.distribucion==='fuera');
      return food.length!==takes-inside.size||a.length!==inside.size||b.length!==outside.size||[...inside].some(slot=>!a.some(m=>m.slot===slot))||[...outside].some(slot=>!b.some(m=>m.slot===slot))||!!x.extraSuplementos!==creatine||(creatine&&(x.extraSuplementos.distribucion!=='aparte'||!Number.isFinite(x.extraSuplementos.macros?.kcal)));
    };
    if(!Array.isArray(plan.dias)||plan.dias.length!==days||plan.dias.some(invalidDay))throw Error('El motor devolvió una semana incompleta o una distribución de suplementos incorrecta; se ha descartado.');
    plan.calculoFirma=INTEGRITY.fingerprint({...contextInputs(),config:{...configSafe(),alimentacion:'mediterranea'}});
   }catch(e){startupMark('generacion_no_completada');return ask('No se ha podido generar la dieta',generationMessage(e));}
   state.config={...state.config,alimentacion:'mediterranea'};state.generationCounter=candidateGeneration;state.motorPlan=plan;pendingAlternatives=null;state.hasPlan=true;state.planStale=false;state.currentWeek=page;state.dirty=false;state.activeMenuId=null;state.weeks={};
   startupMark('generacion_fin');persist();
   // Con un iframe real, esperar confirmación del contenido antes de retirar el aviso.
   // Los controladores antiguos de pruebas no implementan HTMLIFrameElement.
   if(generationPending&&panelHost&&typeof window.HTMLIFrameElement==='function'){
     generationDestination=page;
     $('busyTitle').textContent='Preparando tu semana…';$('busyText').textContent='El cálculo ha terminado. Estamos mostrando tu menú.';
     generationTimer=setTimeout(()=>{if(generationDestination!==page)return;const pending=panelFrames.get(page);if(pending)lastPanelUpdate.delete(pending);current=activeView?.dataset?.page||'inicio';navClear();finishGeneration();ask('Menú calculado','Tu menú se ha calculado, pero la pantalla ha tardado demasiado en responder. Pulsa Mi semana para abrirlo de nuevo.');},20000);
   }
   go(page);notify('Dieta generada · '+configSafe().dias+' días × '+plan.dias[0].tomas.length+' tomas (incluidos batidos). Revisa los avisos nutricionales.');
 }
 function aggregateShopping(){return verifyWeek()?INTEGRITY.shopping(state.motorPlan,window.DF3_MOTOR29_CATALOGOS):[];}
 function navigator(target){
   if(generationPending)return;
   if(nativeBridge&&!nativeReady)return showLibraryLoadError();
   if(target==='guardar')return showSaveOptions();
   if(target==='imprimir')return openPrintPreview('imprimir');
   if(target==='mi_semana')return verifyWeek()?go(state.currentWeek||'semana_recetas'):ask('Menú no actualizado','Para ver una dieta coherente con el objetivo actual, genera la semana de nuevo o recupera un menú guardado.');
   if(target==='regenerate')return ask('Generar otra semana','Se calculará un menú nuevo con el motor disponible. Si tienes modificaciones sin guardar, se perderán; los menús anteriores que guardaste en tu biblioteca se conservarán.',()=>createNutritionWeek(state.currentWeek||'keto'),'Generar nueva semana');
   if(target==='compra'&&!verifyWeek())return ask('Lista pendiente','Regenera la dieta o abre un menú guardado antes de calcular la lista de la compra.');
   if(target==='desde_config'){
     if(state.motorPlan&&state.dirty)return ask('Cambios sin guardar','Has modificado datos relacionados con el menú y la semana anterior ya no es válida para el nuevo objetivo. ¿Quieres continuar y generar una nueva dieta? Los menús guardados no se modificarán.',()=>startFromConfig(),'Continuar');
     return startFromConfig();
   }
   if(target==='horarios')return showModal('horarios');
   if(target==='semana_recetas'||target==='semana_alimentos'||target==='keto'){
     return createNutritionWeek(target);
   }
   go(target);
 }
 function startFromConfig(){
     if(!state.config)state.config={dias:'7',tomas:'3',suplementos:'sin',alimentacion:'mediterranea',contabilizacion:'fuera',seleccion:[],productos:{}};
     state.mode=state.profile?.modalidad||state.mode;
     // No descartar el plan actual hasta que exista una nueva semana válida.
     if(state.motorPlan&&!INTEGRITY.planMatches(state.motorPlan,contextInputs()))invalidatePlan();
     persist();
     if(state.mode==='ayuno')return go('ayuno');
     if(state.mode==='keto')return createNutritionWeek('keto');
     if(state.mode==='alimentos')return createNutritionWeek('semana_alimentos');
     return go('recetas');
 }
 window.addEventListener('message',event=>{
   const sourcePage=[...panelFrames].find(([,f])=>f.contentWindow===event.source)?.[0];
   if(event.source!==activeView.contentWindow&&event.source!==modalFrame.contentWindow&&(!sourcePage||!['ready','rendered','panel-applied'].includes(event.data?.type)))return;
   const m=event.data;if(!m?.df3||typeof m.type!=='string')return;
   if(m.type==='panel-applied'){
     if(!coordinatedNavigation||navPending?.page!==sourcePage||navPending.token!==m.navigationToken)return;
     const frame=panelFrames.get(sourcePage),last=frame&&lastPanelUpdate.get(frame);
     if(!last||last.navToken!==m.navigationToken||last.document!==frame.contentDocument)return;
     if(m.success!==true){navFail(sourcePage);return;}
     last.applied=true;startupMark('panel_contexto_recibido_'+sourcePage);
     if(generationDestination!==sourcePage)navCommit(frame,sourcePage,m.navigationToken);
     return;
   }
   if(m.type==='rendered'){
     if(!generationPending||sourcePage!==generationDestination||current!==sourcePage||m.renderToken!==generationToken)return;
     const frame=panelFrames.get(sourcePage),token=generationToken;
     if(!frame)return;
     if(m.success!==true){lastPanelUpdate.delete(frame);current=activeView?.dataset?.page||'inicio';navClear();finishGeneration();ask('Menú calculado','El menú se ha calculado, pero no se ha podido mostrar. Pulsa Mi semana para volver a abrirlo.');return;}
     window.requestAnimationFrame(()=>{
       if(generationDestination!==sourcePage||generationToken!==token)return;
       activatePanel(frame);startupMark('generacion_panel_visible');
       window.requestAnimationFrame(()=>{if(generationDestination===sourcePage&&generationToken===token){if(coordinatedNavigation){const nt=navPending?.token;window.requestAnimationFrame(()=>{if(generationDestination===sourcePage&&generationToken===token&&navPending?.token===nt){navClear();finishGeneration();}});}else finishGeneration();}});
     });return;
   }
   if(m.type==='ready'){
     const isModal=event.source===modalFrame.contentWindow;
     if(isModal){event.source.postMessage({df3:'init',context:modalContext},'*');return;}
     const frame=panelFrames.get(sourcePage);
     if(frame&&sourcePage===current){
       updatePanel(frame,sourcePage);
       // Las cargas iniciales o recargas internas se activan al estar listas;
       // la pantalla anterior sigue visible mientras tanto.
       if(!coordinatedNavigation)requestAnimationFrame(()=>{if(current===sourcePage&&generationDestination!==sourcePage)activatePanel(frame)});
     }
     return;
   }
   if(event.source===modalFrame.contentWindow){
     if(m.type==='close-modal')return closeModal();
     if(m.type==='modal-save')return processSave(m.name,m.choice);
     if(['modal-rename','modal-duplicate','modal-delete','modal-open'].includes(m.type))return libraryChange(m.type,m);
     if(m.type==='fast-time'){
       if(!/^\d{2}:\d{2}$/.test(m.start)||!/^\d{2}:\d{2}$/.test(m.end)||m.start===m.end)return ask('Horario incorrecto','Introduce horas de inicio y fin distintas, en formato HH:MM.');
       state.fastTime={start:m.start,end:m.end};if(state.motorPlan)invalidatePlan();persist();closeModal();
       return state.fastMode==='alimentos'?createNutritionWeek('semana_alimentos'):go('recetas');
     }
     return;
   }
   if(generationPending||navPending)return;
   if(m.snapshot)collect(m.snapshot);
   if(m.type==='navigate')return navigator(m.target);
   if(m.type==='week-update')return collect(m.snapshot||{});
   if(m.type==='warning')return ask('Comprueba los datos',m.message||'Comprueba los campos antes de continuar.');
   if(m.type==='save-menu')return showSaveOptions();
   if(m.type==='print-plan')return openPrintPreview(m.purpose||'imprimir');
   if(m.type==='library-action')return libraryAction(m.operation,m.id);
   if(m.type==='real-alternatives'){
     if(!verifyWeek())return ask('Dieta pendiente','Regenera la dieta antes de cambiar una comida.');
     const day=Number(m.day),index=Number(m.mealIndex);
     if(!state.motorPlan?.dias?.[day]?.tomas?.[index])return;
     let options;
     try{
       options=window.DF3_MOTOR29.alternatives({profile:state.profile,goal:state.goal,config:configSafe(),mode:state.mode,style:state.style,fastMode:state.fastMode,fastTime:state.fastTime},state.motorPlan,day,index);
     }catch(error){
       pendingAlternatives=null;
       return ask('No se pueden obtener alternativas',String(error?.message||error)+' No se ha modificado la dieta.');
     }
     pendingAlternatives={day,index,options};
     return activeView.contentWindow.postMessage({df3:'motor-alternatives',options,message:state.mode==='keto'?'Para no alterar el límite de hidratos de la dieta Keto, el motor 2.9 no permite reemplazar una comida aislada. Vuelve a generar la semana completa con tus restricciones.':'No hay tres alternativas verificables para este tipo de comida, objetivo calórico y restricciones. No se aplica ningún cambio.'},'*');
   }
   if(m.type==='real-apply'){
     if(!verifyWeek())return ask('Dieta pendiente','Regenera la dieta antes de aplicar cambios.');
     const day=Number(m.day),index=Number(m.mealIndex),choice=Number(m.choice);
     if(!state.motorPlan?.dias?.[day]?.tomas?.[index])return;
     const options=pendingAlternatives?.day===day&&pendingAlternatives?.index===index?pendingAlternatives.options:[];
     if(!Number.isInteger(choice)||choice<0||choice>=options.length)return ask('Selección no disponible','No se ha aplicado ningún cambio. Selecciona otra alternativa.');
     const original=state.motorPlan.dias[day].tomas[index],newMeal=structuredClone(options[choice]);
     if(!window.DF3_MOTOR29.mealRespectsExclusions(newMeal,contextInputs()))return ask('Cambio rechazado','La alternativa no respeta los alimentos excluidos.');
     if(original.slot!==newMeal.slot)return ask('Cambio rechazado','La toma seleccionada no coincide con la original.');
     if(state.motorPlan.suplementacionVersion===391&&Math.abs(Number(state.motorPlan.dias[day].macros.kcal)-Number(original.macros.kcal)+Number(newMeal.macros.kcal)-Number(state.motorPlan.objetivo.calorias))>Number(state.motorPlan.objetivo.calorias)*.05+.01)return ask('Cambio rechazado','La alternativa supera el margen energético diario del 5 %.');
     if(original.hora)newMeal.hora=original.hora;
     state.motorPlan.dias[day].tomas[index]=newMeal;pendingAlternatives=null;
     const allTomas=[...state.motorPlan.dias[day].tomas,...(state.motorPlan.dias[day].extraSuplementos?[state.motorPlan.dias[day].extraSuplementos]:[])];
     const totals=allTomas.reduce((out,meal)=>{for(const k of ['kcal','proteinas','hidratos','grasas'])out[k]=out[k]===null||meal.macros[k]===null?null:Math.round((out[k]+meal.macros[k])*10)/10;return out;},{kcal:0,proteinas:0,hidratos:0,grasas:0});
     state.motorPlan.dias[day].macros=totals;
     state.dirty=true;persist();activeView.contentWindow.postMessage({df3:'motor-applied',plan:state.motorPlan},'*');notify('Cambio aplicado únicamente a la comida seleccionada. Guarda el menú para conservarlo en la biblioteca.');return;
   }
 if(m.type==='import-menus')return $('importFile').click();
   if(m.type==='export-menus')return exportMenus();
 });
 $('importFile').addEventListener('change',async e=>{
   const f=e.target.files?.[0];if(!f)return;
   try{
     if(f.size>15*1024*1024)throw Error('El archivo supera el límite de seguridad de 15 MB.');
     const data=JSON.parse(await f.text());
     const incoming=INTEGRITY.validateImport(data,window.DF3_MOTOR29_CATALOGOS);
     const used=new Set(state.menus.map(x=>x.name.toLocaleLowerCase('es')));
     for(const item of incoming){
       const base=item.name;let candidate=base,k=2;
       while(used.has(candidate.toLocaleLowerCase('es'))){const suffix=` (${k++})`;candidate=base.slice(0,70-suffix.length)+suffix;}
       used.add(candidate.toLocaleLowerCase('es'));item.name=candidate;item.id=uuid();
     }
     state.menus.unshift(...incoming);persist();go('biblioteca');notify(`${incoming.length} menú(s) del motor 2.9 importado(s) y verificado(s).`)
   }catch(ex){ask('No se puede importar',`El archivo no tiene el formato de una copia compatible. ${ex.message}`)}
   e.target.value='';
 });

 const printLayer=$('printLayer'),printFrame=$('printFrame');
 function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
 function renderPrintDocument(name=''){
   const plan=window.DF3_MOTOR29.displayPlan(planSnapshot());if(!plan)return '';
   const cfg=plan.configuracion||{}, esc=escapeHtml;
   const fmt=v=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('es-ES',{maximumFractionDigits:1});
   const clean=v=>String(v??'').replace(/\s*·\s*(HEREDADO_PENDIENTE_REVISION|USDA_COTEJADO_CONDICIONAL|COMERCIAL_O_EDITORIAL_CONDICIONAL)\b/g,'');
   const modes={recetas:'Por recetas',alimentos:'Por alimentos',keto:'Keto',ayuno:'Ayuno intermitente'};
   const mode=(modes[plan.modalidad]||'Plan de alimentación')+((plan.modalidad==='recetas'||plan.modalidad==='ayuno'&&plan.engine==='3.8')?' · '+(['tradicional','tradicionales'].includes(plan.estilo)?'Caseras y tradicionales':'Sencillas y económicas'):'');
   const fasting=plan.modalidad==='ayuno'&&plan.protocoloAyuno?` · Ventana ${esc(plan.protocoloAyuno.start)}–${esc(plan.protocoloAyuno.end)}`:'';
   const metrics=['kcal','proteinas','hidratos','grasas'];
   const sum=meals=>Object.fromEntries(metrics.map(k=>[k,meals.some(m=>m.macros?.[k]==null||!Number.isFinite(Number(m.macros[k])))?null:meals.reduce((s,m)=>s+Number(m.macros[k]),0)]));
   const macro=m=>`${fmt(m?.kcal)} kcal · Proteínas ${fmt(m?.proteinas)} g · Hidratos ${fmt(m?.hidratos)} g · Grasas ${fmt(m?.grasas)} g`;
   const isSupp=m=>m.suplemento===true||m.slot==='supp';
   const mealHtml=(m,extra=false)=>{
     const supp=isSupp(m)||extra;
     const label=supp?(m.distribucion?m.toma:extra?'Suplementación aparte':'Toma de suplementación'):m.toma;
     const quantities=(m.cantidades?.length?m.cantidades:m.medidasCaseras)||[];
     return `<article class="meal${supp?' supp':''}"><div class="mealhead"><b>${esc(label)}</b><strong>${esc(clean(m.nombre||''))}</strong></div>${m.hora?`<p class="steps">Hora: ${esc(m.hora)}</p>`:''}<ul>${quantities.map(x=>`<li>${esc(clean(x))}</li>`).join('')}</ul>${m.pasos?.length?`<p class="steps"><b>Preparación:</b> ${esc(m.pasos.join(' '))}</p>`:''}<p class="steps">${macro(m.macros)}</p></article>`;
   };
   const body=plan.dias.map(day=>{
     const meals=day.tomas||[], extras=Array.isArray(day.extraSuplementos)?day.extraSuplementos:day.extraSuplementos?[day.extraSuplementos]:[];
     const food=meals.filter(m=>!isSupp(m)), supplements=[...meals.filter(isSupp),...extras];
     const a=sum(food),b=sum(supplements);
     const legacyExtra=plan.suplementacionVersion!==391&&extras.length&&cfg.contabilizacion==='fuera'&&Number(b.kcal)>0&&Math.abs(Number(day.macros?.kcal)-Number(plan.objetivo?.calorias)-Number(b.kcal))<=Number(plan.objetivo?.calorias)*.05;
     return `<section class="day"><h2>${esc(day.dia)} <span>${fmt(day.macros?.kcal)} kcal</span></h2><p class="daily">${macro(day.macros)}</p><p class="count">${food.length} ${food.length===1?'comida ordinaria':'comidas ordinarias'} · ${meals.filter(isSupp).length} ${meals.filter(isSupp).length===1?'toma':'tomas'} de suplementación en el menú${extras.length?' · suplementación aparte':''}</p>${meals.map(m=>mealHtml(m)).join('')}${extras.map(m=>mealHtml(m,true)).join('')}${supplements.length?`<div class="summary"><b>Desglose energético</b><div>Alimentación: ${fmt(a.kcal)} kcal · Suplementación: ${fmt(b.kcal)} kcal</div><div>Total diario: ${fmt(day.macros?.kcal)} kcal</div>${legacyExtra?'<div>El plan guardado suma la suplementación al objetivo de alimentación.</div>':''}</div>`:''}</section>`;
   }).join('');
   return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Dieta Fácil · Plan de alimentación</title><style>
   @page{size:A4;margin:12mm}*{box-sizing:border-box}html,body{margin:0;color:#173f32;background:white;font:10.5pt Arial,sans-serif}
   .wrap{max-width:190mm;margin:auto;padding:14px}.masthead{border-bottom:3px double #b4974b;padding-bottom:10px;margin-bottom:10px}.brand{font:bold 23pt Georgia,serif;color:#07573a}.brand em{color:#bc963e;font-style:normal}.sub{color:#567364;line-height:1.5}
   .day{border:1px solid #d6c99a;border-radius:6px;margin:12px 0;padding:9px 12px;break-inside:avoid}.day h2{font:bold 16pt Georgia,serif;color:#07583b;margin:0 0 5px;border-bottom:1px solid #e2d6b9;padding-bottom:5px}.day h2 span{float:right;font-size:13pt}.daily,.count{font-size:9pt;margin:4px 0;color:#415b4c}.meal{border-bottom:1px solid #e8e1d6;padding:6px 0;break-inside:avoid}.mealhead{display:flex;gap:9px;align-items:baseline}.mealhead b{min-width:92px;text-transform:uppercase;font-size:9pt;color:#3e7156}.mealhead strong{font-size:11pt}ul{margin:5px 0 0 20px;padding:0;columns:2;column-gap:18px}li{break-inside:avoid;margin:3px 0;color:#333}.steps{margin:4px 0 0;color:#444;font-size:9pt}.supp{background:#f8f6ed;padding:7px}.summary{font-size:9pt;background:#f2f6f1;padding:7px;margin-top:5px;break-inside:avoid}.notice{font-size:9pt;line-height:1.4;margin:10px 0;color:#526357}footer{font-size:8pt;color:#657368;text-align:center;margin-top:10px}@media print{.wrap{max-width:100%;padding:0}.day{border-radius:3px}}
   </style></head><body><div class="wrap"><header class="masthead"><div class="brand">DIETA <em>FÁCIL</em></div><div class="sub">Plan de alimentación · ${plan.dias.length} días · ${esc(cfg.tomas??'—')} tomas solicitadas/día</div><div><strong>${name?'Preparado para: '+esc(name):'Menú semanal'}</strong> · ${esc(mode)}${fasting}</div><div class="sub">Objetivo configurado: ${fmt(plan.objetivo?.calorias)} kcal/día</div></header><div class="notice">Valores nutricionales estimados y medidas caseras aproximadas. No se certifican alergias, trazas ni composición de suplementos. No constituye una prescripción personalizada.</div>${body}<footer>Dieta Fácil · Plan de alimentación</footer></div></body></html>`;
 }
 function openPrintPreview(purpose='imprimir'){
   if(!verifyWeek())return ask('Dieta pendiente de regeneración','El objetivo o los datos del perfil no coinciden con los del último cálculo. Genera una dieta nueva o abre un menú guardado.');
   $('printName').value='';$('printHelp').textContent=purpose==='pdf'?'Para guardar: pulsa «Guardar como PDF», selecciona «Guardar como PDF» como impresora, desmarca «Encabezados y pies de página» en Más opciones (si aparece) y elige nombre y carpeta.':'Revisa el menú completo antes de enviarlo a la impresora.';
   printFrame.srcdoc=renderPrintDocument();printLayer.classList.add('show');
 }
 function showSaveOptions(){
   if(!verifyWeek())return ask('Todavía no hay menú','Genera primero una semana de alimentación.');
   $('saveOptions').classList.add('show');
 }
 function closeSaveOptions(){$('saveOptions').classList.remove('show')}
 $('saveOptionsClose').onclick=closeSaveOptions;
 $('saveToLibrary').onclick=()=>{closeSaveOptions();requestSave()};
 $('saveToPDF').onclick=()=>{closeSaveOptions();openPrintPreview('pdf')};
 $('printName').addEventListener('input',()=>{printFrame.srcdoc=renderPrintDocument($('printName').value.trim())});
 $('closePrint').onclick=()=>printLayer.classList.remove('show');
 function printDocument(){if(!printFrame.contentWindow)return;printFrame.contentWindow.focus();printFrame.contentWindow.print()}
 $('printPlan').onclick=printDocument;
 $('savePdfPlan').onclick=()=>{ $('printHelp').textContent='En el diálogo selecciona «Guardar como PDF»; desmarca «Encabezados y pies de página» en Más opciones (si aparece) y elige carpeta y nombre de archivo.';printDocument()};

 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(printLayer.classList.contains('show'))printLayer.classList.remove('show');else if($('saveOptions').classList.contains('show'))closeSaveOptions();else if(activeModal)closeModal()}});
 // Acceso a un respaldo JSON local sin duplicar botones ya aprobados: Ctrl+Alt+B.
 function exportMenus(){
   if(nativeBridge&&!nativeReady)return showLibraryLoadError();
   const blob=new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),menus:state.menus},null,2)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='DIETA_FACIL_COPIA_MENUS.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);notify('Copia JSON de los menús exportada.');
 }
 document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.altKey&&e.key.toLowerCase()==='b'){e.preventDefault();exportMenus()}});
 // En Windows esperar la respuesta de biblioteca (normalmente milisegundos).
 // Si falla la lectura, no abrir un estado obsoleto que pueda sobrescribir la biblioteca.
 if(!nativeBridge)go('inicio');
 else setTimeout(()=>{if(!nativeReady)showLibraryLoadError()},8000);
 startupMark('aplicacion_script_fin');
})();
