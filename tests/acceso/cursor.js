import assert from 'node:assert/strict'

// Inyectar antes de navegar para poder probar clics de Playwright con y sin captura.
export function configurarCursor(){
 if(window!==top)return
 // Chromium sin pantalla genera recentrados espurios hacia (0,0).
 // Fijamos sólo los deltas, conservando la captura y los eventos nativos.
 window.addEventListener('mousemove',e=>{
  if(!document.pointerLockElement||!e.isTrusted)return
  Object.defineProperties(e,{movementX:{value:window.dx||0},movementY:{value:window.dy||0}})
 },true)
 window.addEventListener('pointermove',e=>{
  if(!document.pointerLockElement||!e.isTrusted)return
  const [dx,dy]=window.delta||[0,0]
  window.dx=dx;window.dy=dy;window.delta=null
  Object.defineProperties(e,{movementX:{value:dx},movementY:{value:dy}})
 },true)
}
export async function moverCursor(p,x,y){
 const c=await p.locator('#cursorJuego').boundingBox()
 assert.ok(c,'Falta el cursor del juego')
 await p.evaluate(delta=>window.delta=delta,[Math.round(x-c.x),Math.round(y-c.y)])
 await p.mouse.move(300,200)
 await p.waitForFunction(()=>!window.delta)
 await p.evaluate(()=>new Promise(requestAnimationFrame))
}

export async function clicar(p,x,y){
 if(!await p.evaluate(()=>!!document.pointerLockElement))return p.mouse.click(x,y)
 await moverCursor(p,x,y)
 await p.mouse.down();await p.mouse.up()
}
