// Cronómetro local optativo. La entrega de fotogramas y la simulación de
// Amiga se miden por separado. Ningún dato se envía a través de la red.
export function medidor(){
 let inicio=0,frames=0,coste=0
 const panel=document.createElement('output')
 panel.style.cssText='position:fixed;top:13%;right:2%;padding:8px 13px;background:#132d24ee;border-radius:8px;color:#faf5de;font:13px monospace;z-index:75;pointer-events:none'
 panel.hidden=true;document.body.append(panel)
 function limpiar(){inicio=frames=coste=0}
 function activar(){
  panel.hidden=!panel.hidden;panel.textContent='Midiendo…';limpiar()
 }
 function registrar(ms){
  if(panel.hidden)return
  const ahora=performance.now()
  if(!inicio){inicio=ahora;return}
  frames++;coste+=ms
  if(ahora-inicio>=1600){
   panel.textContent=Math.round(1000*frames/(ahora-inicio))+' FPS · Amiga '+(coste/frames).toFixed(2)+' ms de CPU'
   limpiar()
  }
 }
 return {activar,registrar,ocultar(){panel.hidden=true;limpiar()},get activo(){return !panel.hidden}}
}
