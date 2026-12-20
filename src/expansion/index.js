import {group} from '../art.js'
import {testero} from '../physics.js'
import {house} from '../level.js'
import {recuperar,cotizar,acabados,sombra,pesos,medida} from './presupuesto.js'
import {proyecto,mando} from './taller.js'

const acotar=v=>Math.max(0,Math.min(1,v))
const alto=1.635,fondo=8.34
export function crearExpansion(ctx){
 const {galeria}=ctx.building
 const raiz=group(ctx.scene),mandos=[]
 raiz.name='Taller del invernadero';raiz.visible=false
 let d,plano,presupuesto,confirmar=false,avance=0,bloqueado=false,revisar=0
 function actualizar(){
  presupuesto=cotizar(d,ctx.hitos())
  plano.actualizar(presupuesto,confirmar,avance)
 }
 function aplicar(){
  galeria.aplicar(d)
  while(mandos.length<d.modulos)mandos.push(mando(raiz,mandos.length))
  for(const [i,m] of mandos.entries()){
   m.g.visible=i<d.modulos
   if(m.g.visible)m.actualizar(d.vidrios[i],d.sombras[i])
  }
  plano.g.position.x=testero-.119
  actualizar()
  raiz.updateWorldMatrix(true,true)
 }
 function iniciar(){
  d=ctx.datos.expansion=recuperar(ctx.datos.expansion)
  plano??=proyecto(raiz)
  confirmar=bloqueado=false;avance=revisar=0
  aplicar()
  raiz.visible=true
 }
 function salir(){
  raiz.visible=false;d=null
  galeria.aplicar()
 }
 function paso(dt){
  if(!d)return
  const {x,z}=ctx.ctrl.player
  if(x<testero-3.4||z<5.5){
   if(confirmar){confirmar=false;avance=0;actualizar()}
   return
  }
  if((revisar-=dt)<=0){revisar=.4;actualizar()}
 }
 // La geometría, la navegación y el saldo se publican en la misma acción.
 // Si falla el montaje o se rechaza el cobro se repone todo el tramo.
 function contratar(nuevo,sku,precio,mensaje){
  const anterior=d
  let resultado
  try{
   d=ctx.datos.expansion=nuevo
   aplicar()
   resultado=ctx.comprar(sku,precio)
  }catch{
   resultado={ok:false,mensaje:'No se pudo montar la obra. Volvimos al plano anterior.'}
  }
  if(!resultado.ok){
   d=ctx.datos.expansion=anterior
   aplicar()
   ctx.sonido('error');ctx.avisar(resultado.mensaje||'Faltan fondos para esta obra.')
   return
  }
  ctx.sonido('monedas');ctx.avisar(mensaje)
 }
 function soltar(){
  avance=0;bloqueado=false
  if(d)plano.actualizar(presupuesto,confirmar,0)
 }
 function obra(){
  const p=presupuesto
  const f={id:'obra-testero',prioridad:80}
  if(p.fin)return {...f,texto:'Superficie máxima disponible · '+medida(p.area)+' m² de invernadero · '+medida(p.total)+' m² en total'}
  const precio='Obra '+p.numero+' · +'+medida(p.extra)+' m² · '+pesos(p.precio)
  if(p.faltas.length)return {...f,texto:precio+' · '+p.faltas.join(' · ')}
  return {...f,fijar:true,progreso:avance,soltar,
   texto:precio+(confirmar?' · Clic y arrastra ↓ para contratar o ↑ para guardar la cinta':' · Clic y arrastra → para medir'),
   gesto:({dx,dy})=>{
    if(bloqueado)return
    if(confirmar&&dy<0&&avance===0){
     confirmar=false;bloqueado=true;actualizar();return
    }
    avance=acotar(avance+(confirmar?dy:dx)/142)
    plano.actualizar(p,confirmar,avance)
    if(avance<1)return
    bloqueado=true;avance=0
    const actual=cotizar(d,ctx.hitos())
    if(actual.fin||actual.numero!==p.numero||actual.faltas.length){confirmar=false;actualizar();return}
    if(!confirmar){confirmar=true;actualizar();ctx.sonido('hoja');return}
    confirmar=false
    contratar(recuperar({...d,modulos:d.modulos+1}),p.sku,p.precio,
     'Invernadero ampliado · '+medida(p.area)+' m² de cultivo y servicio')
   }}
 }
 function techo(i,j){
  const a=acabados[j+1],t=d.vidrios[i],s=d.sombras[i]
  const f={id:'techo-'+i+'-'+j,prioridad:80}
  const titulo='Tramo '+(i+1)+' · '+Math.round(t*100)+' % de luz · '
  const actualizar=(valor=s,indice=-1)=>mandos[i].actualizar(d.vidrios[i],valor,indice,avance)
  if(a&&t>=a.t)return {...f,texto:titulo+(t===a.t?a.nombre+' instalado':'Ya tienes vidrio de alta transmisión')}
  if(!a&&s!=null)return {...f,fijar:true,
   texto:'Sombra '+Math.round(s*100)+' % · Clic y arrastra ↓ para extender o ↑ para recoger',
   gesto:({dy})=>{
    if(!dy||bloqueado)return
    const valor=Math.round(40*acotar(d.sombras[i]/sombra.maxima+dy/190))/100
    d.sombras[i]=valor
    galeria.modulos[i].tensar(valor);actualizar(valor)
   },soltar(){soltar();ctx.guardar()}}
  const material=a||sombra
  return {...f,fijar:true,progreso:avance,
   texto:titulo+(a?a.nombre+' '+Math.round(a.t*100)+' %':'Sombra retráctil')+
    ' · '+pesos(material.precio)+' · Clic y arrastra '+(a?'↑':'↓')+' para instalar',
   gesto:({dy})=>{
    if(bloqueado)return
    avance=acotar(avance+(a?-dy:dy)/164)
    if(a)actualizar(s,j)
    else mandos[i].actualizar(t,undefined,j,avance)
    if(avance<1)return
    bloqueado=true
    const nuevo=recuperar(d)
    if(a)nuevo.vidrios[i]=a.t
    else nuevo.sombras[i]=sombra.maxima
    contratar(nuevo,material.sku+'.'+(i+1),material.precio,
     (a?'Techo de vidrio · '+Math.round(a.t*100)+' % de luz':'Sombra instalada · Tira de la cuerda para regularla')+' · Tramo '+(i+1))
   },soltar(){soltar();if(d)actualizar(d.sombras[i])}}
 }
 function foco(){
  if(!d||ctx.ctrl.moving||ctx.util||ctx.enModal)return
  const {origin:o,direction:u}=ctx.ray.ray
  if(o.x<house.x)return
  // Los controles se leen en el plano físico del mando, comprobando
  // primero que la puerta, un mueble o una maceta no tapen la mano.
  const visible=r=>{
   const h=ctx.hit()
   return !h?.door&&(!h?.hit||h.hit.distance>r-.045)
  }
  if(u.x>.01){
   const r=(testero-.159-o.x)/u.x
   if(r>0&&r<2.62&&Math.abs(o.z+r*u.z-fondo)<.73&&Math.abs(o.y+r*u.y-1.51)<.6&&visible(r))return obra()
  }
  if(u.z>.01){
   const r=(9.45-o.z)/u.z
   if(r<=0||r>2.18||Math.abs(o.y+r*u.y-alto)>.277)return
   const x=o.x+r*u.x-house.x,i=Math.floor(x/house.largoModuloX),local=(i+.5)*house.largoModuloX-x
   if(i>=0&&i<d.modulos&&Math.abs(local)<.464&&visible(r))return techo(i,local<-.143?0:local>.143?2:1)
  }
 }
 function objetivo(){
  if(confirmar)return 'Ampliación medida · Baja la palanca del plano para contratar'
  if(d&&ctx.ctrl.player.x>testero-2.7&&ctx.ctrl.player.z>7.8&&!presupuesto.fin)return 'Plano al fondo · Muestras de vidrio y sombra en el costado'
 }
 return {iniciar,paso,foco,objetivo,salir}
}
