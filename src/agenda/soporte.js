import {T,group,geom,box,cyl,ball,tube,batch,metal,standard,pi} from '../art.js'
import {texturaImpresa} from '../impresion.js'
import {shop} from '../level.js'

const ancho=1.44,alto=.96,frente=.043
const verde=0x215548,marfil=0xfff9ea

function plumon(g,x,tinta){
 // Cuerpo con tapón de color, dos bandas de tinta y clip sobre la tapa.
 const segmento=(c,dx,r,l,r2=r)=>cyl(g,c,x+dx,.011,.033,r,l,r2,14).rotation.z=-pi/2
 segmento(marfil,-.012,.010,.105)
 segmento(tinta,-.066,.009,.005,.008)
 segmento(tinta,-.051,.0103,.005)
 segmento(tinta,-.045,.0103,.002)
 segmento(tinta,.043,.011,.005)
 segmento(tinta,.059,.010,.027,.0108)
 box(g,tinta,x+.067,.022,.033,.006,.005,.005)
 box(g,tinta,x+.054,.024,.033,.032,.003,.005,.001)
}

function ramita(g,laton){
 // Sello en relieve en el reverso, legible desde el escritorio.
 const z=.020
 tube(g,laton,[[-.044,-.109,z],[-.018,-.021,z],[.037,.074,z]],.0028,10)
 for(const [x,y,a] of [[-.043,-.018,.59],[.007,-.039,-1.15],[-.012,.037,.42],[.042,.011,-1.2],[.04,.079,-.62]])
  ball(g,laton,x,y,z,.015,.041,.002,14).rotation.z=a
 for(const s of [-1,1])box(g,laton,s*.222,0,z,.183,.002,.003)
}

function bandeja(placa,laton){
 const g=group(placa,.288,-alto/2-.012,frente-.005)
 box(g,verde,0,-.004,.032,.546,.008,.068,.003)
 box(g,verde,0,.008,.001,.546,.024,.006,.002)
 box(g,laton,0,.001,.064,.546,.012,.005,.002)
 for(const s of [-1,1])box(g,verde,s*.27,.004,.031,.006,.017,.066,.002)
 plumon(g,-.176,0x962450)
 plumon(g,-.007,verde)
 // Borrador de fieltro y empuñadura de corcho.
 box(g,0x443b39,.167,.005,.033,.115,.010,.048,.004)
 box(g,0xc99463,.167,.019,.033,.114,.021,.047,.009)
 box(g,0xe0b686,.167,.029,.033,.085,.002,.023,.001)
}

export function montarPizarra(scene,canvas){
 const grupo=group(scene,shop.anchoX,1.62,2.8)
 grupo.name='Agenda de la florería'
 grupo.rotation.y=-pi/2
 grupo.visible=false
 const laton=metal(0xdfac68)
 // La cara posterior también queda a la vista desde el invernadero.
 box(grupo,verde,0,0,.025,ancho+.012,alto+.012,.009,.004)
 box(grupo,0xfaf9f4,0,0,.036,ancho+.016,alto+.016,.014,.007)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*(ancho/2-.013),y=t*(alto/2-.013)
  // Apoyos adheridos al cristal con separadores y tapas de latón.
  cyl(grupo,verde,x,y,.003,.019,.006).rotation.x=pi/2
  cyl(grupo,laton,x,y,.0135,.012,.015).rotation.x=pi/2
  cyl(grupo,laton,x,y,frente+.002,.009,.004,.011).rotation.x=pi/2
 }
 ramita(grupo,laton)
 bandeja(grupo,laton)
 batch(grupo)
 const textura=texturaImpresa(canvas)
 const esmalte=standard(0xffffff,{map:textura,roughness:.56,
  emissive:0xffffff,emissiveMap:textura,emissiveIntensity:.12})
 const cara=geom(grupo,new T.PlaneGeometry(ancho,alto),esmalte,0,0,frente+.0005)
 cara.castShadow=false

 function ubicar(sede){
  // En La Placita las repisas cubren el primer paño y queda un tramo
  // libre de 99 cm entre el puesto de fruta y el marco del segundo.
  grupo.position.z=sede==='placita'?7.10:2.80
  grupo.scale.setScalar(sede==='placita'?.59:1)
  grupo.updateWorldMatrix(true,true)
 }
 const direccion=new T.Vector3()
 function apunta(camera,limite=3.48,vector){
  // Intersección con la cara de escritura únicamente desde el salón.
  const p=camera.position,c=grupo.position,k=grupo.scale.x
  const distancia=c.x-cara.position.z*k-p.x
  if(!grupo.visible||distancia<=0||distancia>3.48)return false
  const d=vector||camera.getWorldDirection(direccion)
  if(d.x<=0)return false
  const t=distancia/d.x
  return t<=3.48&&t<=limite+.005&&Math.abs(p.z+t*d.z-c.z)<(ancho/2+.01)*k&&
   Math.abs(p.y+t*d.y-c.y)<(alto/2+.01)*k
 }
 return {grupo,textura,ubicar,apunta}
}
