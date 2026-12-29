import {rotular} from '../idioma/impresion.js'
import {group,box,sign,contact,batch,copper,ivory} from '../art.js'
import {encuadernar} from '../libro/lectura.js'

// Los libros pertenecen al escritorio, incluso si se reubica el mueble.
// Las portadas quedan fuera del área del notebook, la taza y el martillo.
function ejemplar(escritorio,guia){
 const ancho=guia?.164:.273,largo=guia?.224:.346,alto=guia?.016:.046
 const color=guia?0xa35636:0x214b3c
 const tapa=group(escritorio.node,.12,escritorio.shelves[0].y,guia?-.099:-.656)
 tapa.rotation.y=Math.PI/2+(guia?-.091:.051)
 tapa.name=guia?'La primera hoja':'Lo que creció aquí'
 contact(tapa,0,0,0,ancho*1.53,largo*1.47,.82)
 for(const y of [.003,alto-.003])box(tapa,color,0,y,0,ancho,.006,largo,.003)
 box(tapa,ivory,-.003,alto/2,0,ancho-.009,alto-.007,largo-.013,.003)
 box(tapa,color,-ancho/2+.006,alto/2,0,.015,alto,largo,.005)
 if(!guia){
  for(const z of [-.123,-.105,.105,.123])box(tapa,copper,-ancho/2+.006,alto/2,z,.017,alto+.002,.006,.001)
  for(const [i,c] of [0x9f4131,0xd1a253,0x557a64].entries())box(tapa,c,.134,.025,-.115+.05*i,.027,.003,.035,.001)
  box(tapa,0xa1402b,.065,.012,.166,.019,.002,.064,.001)
 }
 batch(tapa)
 const titulo=sign(tapa,.005,alto+.00065,0,ancho-.024,largo-.019,0,(b,w,h)=>{
  const tinta='#ffe09d'
  b.strokeStyle=b.fillStyle=tinta;b.lineWidth=6
  b.strokeRect(24,24,w-48,h-48)
  b.lineWidth=2;b.strokeRect(40,40,w-80,h-80)
  b.textAlign='center';b.font='bold 56px JardinHoja,Georgia,serif'
  b.fillText(rotular(guia?'G U Í A   D E   B O L S I L L O':'H E R B A R I O'),w/2,h*.14,w*.77)
  b.font='italic bold 167px JardinHoja,Georgia,serif'
  b.fillText(rotular(guia?'La primera':'Lo que creció'),w/2,h*.334,w*.83)
  b.fillText(rotular(guia?'hoja':'aquí'),w/2,h*.445,w*.77)
  b.lineWidth=10
  b.beginPath();b.moveTo(w*.44,h*.811);b.quadraticCurveTo(w*.431,h*.647,w*.647,h*.529);b.stroke()
  for(const [x,y,r] of [[.47,.743,-.65],[.447,.786,.53],[.506,.676,.67],[.538,.626,-.42],[.64,.542,.93]]){
   b.beginPath();b.ellipse(x*w,y*h,w*.055,h*.078,r,0,Math.PI*2);b.fill()
  }
  b.font='italic 73px JardinHoja,Georgia,serif';b.fillText(rotular(guia?'de Cata':'Invernadero'),w/2,h*.919)
 })
 titulo.rotation.x=-Math.PI/2
 titulo.material.map.anisotropy=8
 return tapa
}

export function crearLibreta(ctx){
 const escritorio=ctx.objects.get('escritorio')
 const guia=ejemplar(escritorio,true),libro=ejemplar(escritorio,false)
 const lectura=encuadernar(ctx)
 let activo=false,disponible=false,fotoNueva=false
 function paso(){
  disponible=activo&&!!ctx.juego.leer()?.vivero.regalo
  guia.visible=libro.visible=disponible
 }
 function abrir(seccion){
  if(!disponible||ctx.enModal||ctx.util==='objetivo'||ctx.ctrl.turning)return
  if(seccion==='album'){lectura.abrir('album');fotoNueva=false}
  else{
   const sobre=ctx.huerto.sobreEnMano?.split('-')[0]
   const objetivo=sobre||ctx.huerto.ejemplar(ctx.hit())?.clave
   lectura.abrir(seccion,objetivo)
  }
 }
 function foco(){
  if(!disponible||ctx.ctrl.moving||ctx.util||ctx.enModal)return
  const distancia=ctx.hit()?.hit?.distance??Infinity
  for(const t of [guia,libro]){
   const h=ctx.ray.intersectObject(t,true)[0]
   if(!h||h.distance>Math.min(distancia+.025,2.4))continue
   const esGuia=t===guia
   return {id:esGuia?'primera-hoja':'herbario',prioridad:110,
    texto:'E · Leer '+t.name+' · '+(esGuia?'N Guía de bolsillo':'B Herbario'),
    usar:()=>abrir(esGuia?'guia':fotoNueva?'album':'herbario')}
  }
 }
 function escribir(k,e){
  if(!disponible||ctx.util==='objetivo'||ctx.ctrl.turning||ctx.enModal||e.repeat||!['KeyB','KeyN'].includes(k))return false
  abrir(k==='KeyN'?'guia':fotoNueva?'album':'herbario')
  return true
 }
 guia.visible=libro.visible=false
 return {abrir,iniciar(){activo=true;fotoNueva=false;paso()},paso,foco,escribir,
  foto(){fotoNueva=true},
  salir(){activo=false;paso();lectura.cerrar()},
  pausa(b){if(b)lectura.cerrar()}}
}
