import * as T from 'three'
import {fichas} from '../estudio/fichas.js'
import {cultivos} from '../estudio/cultivos.js'
import {planta} from '../estudio/botanica.js'
import {crearRaiz} from '../estudio/herbario.js'
import {tejer} from '../estudio/plantas100.js'
import {limpiar} from '../estudio/malla.js'

const modelos=new Map([...cultivos,...fichas].map(e=>[e.id,e]))
const N=416
// Las láminas del libro y los sobres muestran el mismo hito del ciclo.
// Los esquejes de pasiflora ya florecieron y todavía no cuajaron.
function encuadre(e){
 if(e.familia===undefined)return {altura:e.clave ? .24 : [.83,.46,.38,.41,.84,.29,.34][e.i],giro:.38}
 const n=Number(e.clave.slice(1))
 const pose=[6.2,6.55,6.1,7,7,7,6.36,6.2,6.65,n>=38?4.55:6.3,
  7,n===67||n===73?5.95:n>=74?6.3:7,6.55,n>=45&&n<=48?4.55:6.34,6.5,
  [81,87,91,93].includes(n)?7:6,7][e.familia]??6.5
 const altura=[.44,.84,.5,.38,.38,.29,.42,.36,.55,.87,
  .33,n>=74 ? .43 : .35,.27,n>=45&&n<=48 ? .65 : .34,n<=60 ? .65 : .39,
  n>=89&&n<=92 ? .43 : .27,.55][e.familia]??.35
 const giro=e.clave==='O101'?-.28:e.familia>=10?-.36:.38
 return {pose,altura,giro}
}
// Reusar las mismas mallas que el estudio. En el catálogo de jardín se muestra
// el follaje con su fruto o flor y sin la parte oculta bajo el sustrato.
function ejemplar(e,pose,detalle) {
 if(detalle){
  const {corte,semillaVisual,variante}=detalle
  const fase=corte?(detalle.fase??3.19):(pose??6.89)
  if(e.clave)return crearRaiz(e,{pose:fase,modo:'ciclo',lod:1,corte,semillaVisual,variante}).raiz
  const brote=new T.Group()
  // El estudio produce hasta seis tubérculos. Esta partida cosecha tres.
  const organos=e.i===2&&corte?[3,4,5].map(i=>({id:'papa'+i,cosechado:true})):[]
  planta(brote,e,{pose:fase,lod:0,cultivar:variante,semillaVisual,corte,contexto:'libro',organos})
  return brote
 }
 const g=new T.Group()
 if(e.familia!==undefined) {
  const {m,parte}=tejer(e,pose,0,e.clave==='O101'?0:1)
  m.montar(g)
  parte.montar(g)
 } else if(e.clave) {
  g.add(crearRaiz(e,{pose:7,lod:1,corte:false}).raiz)
 } else {
  planta(g,e,{pose:6.85,lod:[0,4,6].includes(e.i)?0:1,semillaVisual:7481,contexto:'libro'})
 }
 return g
}

// Tomar una lámina con fondo transparente en el contexto del juego. No se
// conserva la malla, ni se crea otro contexto al abrir cada página.
function grabado(renderer,e,vuelta,detalle) {
 const escena=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30)
 const {pose,altura,giro}=encuadre(e)
 const g=ejemplar(e,pose,detalle)
 const luz=new T.DirectionalLight(0xfff1ce,2.23)
 luz.position.set(-3,5,4)
 const filo=new T.DirectionalLight(0xffdfae,1.2)
 filo.position.set(4,2,-3)
 escena.add(g,luz,filo,new T.HemisphereLight(0xfff9ee,0xe4d5c4,1.6))
 g.rotation.set(detalle?.corte?.116:altura,giro+vuelta*Math.PI*.5,0,'XYZ')
 const caja=new T.Box3().setFromObject(g,true)
 const medida=caja.getSize(new T.Vector3()),escala=1.91/Math.max(medida.x,medida.y,.0001)
 g.scale.setScalar(escala)
 g.position.copy(caja.getCenter(new T.Vector3())).multiplyScalar(-escala)
 cam.position.z=12
 const destino=new T.WebGLRenderTarget(N,N,{colorSpace:T.SRGBColorSpace,samples:Math.min(renderer.capabilities.maxSamples,4)})
 const anterior=renderer.getRenderTarget(),color=renderer.getClearColor(new T.Color()),alfa=renderer.getClearAlpha()
 const bytes=new Uint8Array(N*N*4)
 try {
  renderer.setRenderTarget(destino)
  renderer.setClearColor(0,0)
  renderer.clear()
  renderer.render(escena,cam)
  renderer.readRenderTargetPixels(destino,0,0,N,N,bytes)
 } finally {
  renderer.setRenderTarget(anterior)
  renderer.setClearColor(color,alfa)
  destino.dispose()
  limpiar(g)
 }
 const imagen=new ImageData(N,N)
 for(let i=0;i<N;i++)imagen.data.set(bytes.subarray(i*N*4,(i+1)*N*4),(N-i-1)*N*4)
 return imagen
}

export function ilustrador(renderer) {
 const cache=new Map()
 let raf=0
 function cancelar(){cancelAnimationFrame(raf)}
 function pintar(canvas,ficha,vuelta,detalle) {
  cancelar()
  const e=modelos.get(ficha.id)
  if(!renderer||!e)return
 const clave=[ficha.id,vuelta,detalle?.corte,detalle?.fase,detalle?.semillaVisual,detalle?.variante].join('/')
  canvas.width=canvas.height=N
  function mostrar(){
   if(!canvas.isConnected)return
   let imagen=cache.get(clave)
   if(!imagen) {
    imagen=grabado(renderer,e,vuelta,detalle)
    if(cache.size>=12)cache.delete(cache.keys().next().value)
    cache.set(clave,imagen)
   }
   canvas.getContext('2d').putImageData(imagen,0,0)
   canvas.classList.add('impresa')
  }
  if(cache.has(clave))mostrar()
  else raf=requestAnimationFrame(mostrar)
 }
 return {pintar,cancelar,destruir(){cancelar();cache.clear()}}
}
