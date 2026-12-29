/* Dieta Fácil 4.0.1: cálculo aislado del hilo de la interfaz. Sin red ni almacenamiento. */
'use strict';
self.window=self; // Los catálogos y el motor existentes publican sus API bajo window.
importScripts('motor_29_catalogos.js','catalogo_maestro_38.js','motor_29.js');
self.onmessage=({data})=>{
  try{const plan=self.DF3_MOTOR29.generate(data);self.postMessage({type:'result',plan});}
  catch(e){self.postMessage({type:'error',error:{name:e?.name||'Error',message:String(e?.message||e)}});}
};
