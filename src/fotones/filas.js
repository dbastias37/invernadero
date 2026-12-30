import {circuito} from './ampolletas.js'
import {T,group,box,cyl,batch,ivory,iron,pi} from '../art.js'

// Los faroles de calle tienen alimentación independiente. Los cuatro circuitos
// pertenecen al edificio y se reutilizan al ampliar o cambiar de local.
const edificios=new WeakMap()
export function circuitosTecho(lamps){
 if(!edificios.has(lamps)){
  edificios.set(lamps,{tienda:[circuito(),circuito()],invernadero:[circuito(),circuito()]})
 }
 return edificios.get(lamps)
}

function placa(raiz,sala,x,z){
 const g=group(raiz,x,1.36,z),base=group(g)
 g.name='Interruptores de techo · '+sala
 g.rotation.y=pi/2
 box(base,iron,0,0,.002,.226,.148,.012,.006)
 box(base,ivory,0,0,.011,.221,.143,.018,.009)
 for(const s of [-1,1]){
  box(base,iron,s*.046,0,.021,.085,.108,.008,.004)
  cyl(base,0xb49a70,s*.098,0,.021,.0046,.003,.0046,10).rotation.x=pi/2
  box(base,iron,s*.098,0,.023,.005,.001,.001)
 }
 batch(base)
 return [-1,1].map((lado,i)=>{
  const palanca=group(g,lado*.046,0,.028)
  palanca.name='Fila '+(i?'derecha':'izquierda')
  box(palanca,0xf4eee0,0,0,0,.077,.099,.018,.006)
  box(palanca,0x526157,0,-.032,.009,.018,.002,.001)
  batch(palanca)
  const piloto=new T.MeshBasicMaterial({color:0xc9f69b})
  box(palanca,piloto,0,.031,.009,.023,.004,.002).castShadow=false
  return {palanca,piloto}
 })
}

export function crearFilas(ctx){
 const grupos=circuitosTecho(ctx.building.lamps)
 const raiz=group(ctx.scene)
 raiz.visible=false
 const placas=[
  {sala:'tienda',x:.082,z:5.92},
  {sala:'invernadero',x:8.482,z:7.77}
 ]
 for(const p of placas)p.mandos=placa(raiz,p.sala,p.x,p.z)
 let datos=null
 function presentar(restablecer,fraccion){
  for(const {sala,mandos} of placas){
   for(let i=0;i<2;i++){
    const canal=grupos[sala][i],{palanca,piloto}=mandos[i]
    const activo=restablecer||datos[sala][i]
    const valor=activo?1:0
    if(fraccion!==1&&canal.nivel===valor)continue
    canal.nivel+=(valor-canal.nivel)*fraccion
    if(Math.abs(canal.nivel-valor)<.003)canal.nivel=valor
    palanca.rotation.x=.27*(1-2*canal.nivel)
    piloto.color.set(activo?0xaff58c:0xbe8245)
   }
  }
 }
 function iniciar(){
  datos=ctx.datos.filas??={}
  for(const {sala} of placas){
   const estado=datos[sala]
   datos[sala]=[estado?.[0]!==false,estado?.[1]!==false]
  }
  raiz.visible=true
  presentar(false,1)
  raiz.updateMatrixWorld(true)
 }
 function salir(){raiz.visible=false;datos=null;presentar(true,1)}
 function paso(dt){
  if(datos)presentar(false,ctx.prefs?.quieto?1:1-Math.exp(-dt*21))
 }
 function foco(){
  if(!datos||ctx.util||ctx.ctrl.moving)return
  const {origin,direction}=ctx.ray.ray
  if(direction.x>-.12)return
  // Prueba sobre la cara de las teclas sin incluir más objetos en el
  // recorrido general de rayos ni poder activarlas a través de la pared.
  for(const {x,z,sala} of placas){
   const d=(x+.037-origin.x)/direction.x
   if(d<=0||d>2.25)continue
   const dz=origin.z+d*direction.z-z,dy=origin.y+d*direction.y-1.36
   if(Math.abs(dz)>.116||Math.abs(dy)>.08)continue
   const hit=ctx.hit()
   if(hit?.door||hit?.hit?.distance<d-.018)continue
   const i=dz>0?0:1,estado=datos[sala]
   return {id:'techo-'+sala+i,prioridad:107,
    texto:'E · '+(estado[i]?'Apagar':'Encender')+' fila '+(i?'derecha':'izquierda')+' · Techo de '+sala,
    usar(){
     estado[i]=!estado[i]
     paso(.016)
     ctx.sonido('elegir')
     ctx.guardar()
    }}
  }
 }
 return {iniciar,salir,foco,paso}
}
