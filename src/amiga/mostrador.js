import * as T from 'three'
import {articulos} from './catalogo.js'
import {modelo} from './modelos.js'

const fotos=new Map()
let estudio
function foto(q){
 if(fotos.has(q.id))return fotos.get(q.id)
 estudio??=new T.WebGLRenderer({antialias:true,alpha:true})
 estudio.setSize(640,440,false)
 const escena=new T.Scene(),o=modelo(q.id),luz=new T.DirectionalLight(0xfff6ea,2.35)
 luz.position.set(-3,5,4)
 escena.add(o,luz,new T.HemisphereLight(0xfffaff,0xc5a9a9,1.93))
 o.rotation.set(q.tipo==='Camas'?.51:q.id==='lazo'?.1:q.id==='atun'?.48:.24,-.26,.025)
 const limites=new T.Box3().setFromObject(o,true),d=limites.getSize(new T.Vector3())
 o.position.sub(limites.getCenter(new T.Vector3()))
 const h=Math.max(d.y,d.x*440/640)*.56,w=h*640/440
 const cam=new T.OrthographicCamera(-w,w,h,-h,.1,220)
 cam.position.z=110
 estudio.render(escena,cam)
 const imagen=document.createElement('canvas')
 imagen.width=640;imagen.height=440
 imagen.getContext('2d').drawImage(estudio.domElement,0,0)
 fotos.set(q.id,imagen)
 return imagen
}
const pesos=n=>'$'+n.toLocaleString('es-CL')
const grupos=['Comida','Camas','Pelotas','Accesorios']
const notas=['Elige qué servir desde la rueda de Amiga. Al agotarse, volverás a las croquetas básicas.',
 'La cama se instala en un rincón libre de la florería. Elige «Ir a descansar» para llamarla.',
 'Elige «Jugar con Amiga» en la rueda. Guarda la pelota para volver al ovillo.',
 'Puedes combinar la rosita y la medallita. Guarda cada una por separado.']
export function tiendaMascotas({ctx,caja,texto,boton,b,refrescar}){
 let categoria=0,aviso=''
 const tinta='#322338',uva='#693852',rosa='#ffdfd5',papel='#fffaf4'
 function dibujar(e){
  const {uso={},stock={}}=e.mascotas||{}
  caja(0,0,1260,750,papel)
  caja(0,0,1260,115,tinta)
  texto('Bigotes',43,53,58,rosa,'bold serif')
  texto('Tienda de mascotas',273,60,27,papel)
  texto('Saldo   '+pesos(e.saldo),1215,57,31,papel,'bold',400,'right')
  grupos.forEach((tipo,i)=>boton('mascotas'+i,tipo,40+297*i,136,285,57,()=>{
   categoria=i;aviso='';refrescar()
  },categoria===i?uva:'#f1e6e4',categoria===i?papel:tinta,25))
  const lista=articulos.filter(q=>q.tipo===grupos[categoria]),w=1180/lista.length
  lista.forEach((q,i)=>{
   const x=40+i*w,c=x+w/2,n=stock[q.id]||0,activo=uso[q.slot]===q.id
   function hacer(modo){
    const r=ctx.juego.accion('mascotas',{id:q.id,modo})
    aviso=(r.ok?q.nombre+'   ·   ':'')+r.mensaje
    if(r.ok)ctx.sonido('hoja')
    refrescar()
   }
   if(i)caja(x,230,2,391,'#e3d5d1')
   b.save();b.translate(c,431);b.scale(q.tipo==='Camas'?1.45:1,.12)
   const g=b.createRadialGradient(0,0,0,0,0,100)
   g.addColorStop(0,'#491f3836');g.addColorStop(1,'#491f3800')
   caja(-100,-100,200,200,g);b.restore()
   b.drawImage(foto(q),c-166,211,332,228)
   texto(q.nombre,c,473,34,tinta,'bold serif',w-30,'center')
   texto(q.detalle,c,512,23,uva,'',w-30,'center')
   const enRuta=e.envios?.some(b=>!b.recibido&&b.items.some(p=>p.id==='mascota.'+q.id))
   const estado=enRuta?'Q-Express · Pendiente':q.unidad?n+(n===1?' porción':' porciones'):n?'En tu colección':'Disponible'
   texto((activo?'En uso   ·   ':'')+estado,c,552,23,tinta,'bold',w-25,'center')
   const compra=q.unidad||!n&&!enRuta,ancho=compra&&n?200:294
   const inicio=c-(ancho+(compra&&n?149:0))/2
   if(compra){
    if(e.restaurada&&e.saldo>=q.precio)boton('pedir'+q.id,'Comprar '+pesos(q.precio),inicio,580,ancho,60,()=>hacer('comprar'),uva,papel,22)
    else texto(e.restaurada?'Falta saldo':'Tienda cerrada',inicio+ancho/2,610,22,uva,'bold',ancho,'center')
   }
   if(n)boton('usar'+q.id,activo?'Guardar':'Usar',compra?inicio+211:inicio,580,compra?138:ancho,60,()=>hacer('usar'),rosa,tinta,23)
  })
  caja(0,668,1260,82,'#f3e7df')
  texto(!e.restaurada?'Termina la restauración de la florería para comprarle a Amiga.':aviso||notas[categoria],630,708,25,tinta,'',1170,'center')
 }
 return {dibujar,iniciar(){aviso='';categoria=0}}
}
