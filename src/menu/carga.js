// Se incluye antes del programa comprimido. La pantalla funciona incluso
// mientras se están abriendo las fuentes y el motor 3D del propio juego.
export function crearCarga(panel){
 const buscar=s=>panel.querySelector(s)
 const titulo=buscar('strong'),mensaje=buscar('[role=status]'),barra=buscar('[role=progressbar]'),numero=buscar('.porcentaje')
 const esperar=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const cuadro=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 // Dejar que el navegador pinte el cambio antes del siguiente trabajo síncrono.
 async function pintar(){await cuadro();await cuadro()}
 // El notebook y la caja también escuchan en window durante la captura.
 // Impedir acciones bajo el velo, aun con el puntero bloqueado en el lienzo.
 const bloquear=e=>{
  if(panel.hidden||e.ctrlKey||e.metaKey||e.altKey||e.code==='F8')return
  e.stopImmediatePropagation()
  if(e.cancelable)e.preventDefault()
 }
 for(const tipo of ['keydown','keyup','pointerdown','pointerup','pointermove','click','wheel'])
  window.addEventListener(tipo,bloquear,{capture:true,passive:false})
 let desde=0
 function avance(n){
  const valor=Math.round(n)
  barra.setAttribute('aria-valuenow',valor)
  numero.textContent=valor+' %'
  panel.style.setProperty('--avance',valor/100)
 }
 function abrir(nombre,tarea){
  titulo.textContent=nombre
  mensaje.textContent=tarea
  avance(0)
  panel.classList.remove('sale')
  panel.hidden=false
  desde=performance.now()
 }
 async function lectura(){
  // El trabajo cuenta como tiempo de lectura. No se simula progreso con un reloj.
  const resto=1650-(performance.now()-desde)
  if(resto>0)await esperar(resto)
 }
 async function etapa(n,tarea){
  avance(n)
  await lectura()
  mensaje.textContent=tarea
  await pintar()
  desde=performance.now()
 }
 async function terminar(){
  avance(98)
  await lectura()
  avance(100)
  mensaje.textContent='Todo listo'
  await pintar()
  await esperar(700)
  panel.classList.add('sale')
  await esperar(370)
  panel.hidden=true
 }
 function error(e){
  console.error(e)
  panel.classList.remove('sale')
  panel.hidden=false
  const {lang}=document.documentElement,ingles=lang==='en',chino=lang==='zh-CN'
  titulo.textContent=lang==='ja'?'Invernadero を起動できません':lang==='fr'?'Impossible d’ouvrir Invernadero':chino?'无法打开 Invernadero':ingles?'Could not open Invernadero':'No se pudo abrir Invernadero'
  mensaje.textContent=lang==='ja'?'Chrome または Edge でハードウェア アクセラレーションを有効にして、ゲームを開き直してください。':lang==='fr'?'Activez l’accélération matérielle dans Chrome ou Edge, puis relancez le jeu.':chino?'请在 Chrome 或 Edge 中开启硬件加速，然后重新打开游戏。':ingles?'Reopen the game in Chrome or Edge with hardware acceleration turned on.':'Vuelve a abrir el juego en Chrome o Edge con la aceleración gráfica activa.'
  barra.hidden=true
 }
 return {abrir,etapa,avance,pintar,terminar,error,ocultar(){panel.hidden=true},get activa(){return !panel.hidden}}
}
