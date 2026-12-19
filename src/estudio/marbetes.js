import * as T from 'three'
import atlas from './estampas.json' with {type:'json'}
const lista=new Map()
export function cargar(e,v=0){
 if(!atlas[e.clave])return Promise.resolve()
 const key=e.clave+v
 let entrada=lista.get(key)
 if(!entrada){
  const img=new Image()
  img.src=atlas[e.clave][v]
  entrada={img,p:img.decode(),lecturas:0}
  lista.set(key,entrada)
 }
 // Completar la decodificación antes de liberar la imagen. El navegador
 // puede marcar complete mientras hay miniaturas esperando para pintarla.
 entrada.lecturas++
 return entrada.p.then(()=>{
  lista.delete(key);lista.set(key,entrada)
  setTimeout(()=>{
   entrada.lecturas--
   if(lista.size>=48){
    for(const [k,o] of lista)if(!o.lecturas){lista.delete(k);if(lista.size<40)break}
   }
  },0)
 })
}
export function laminaImpresa(c,e,v,top){
 const img=lista.get(e.clave+v)?.img
 if(!img?.naturalWidth)throw Error('Sin estampa '+e.clave)
 if(top<100){
  c.drawImage(img,26,top,588,588)
  c.fillStyle='#183f34';c.fillRect(26,645,588,162)
 }else c.drawImage(img,26,top,588,616)
}
export function marbete(g,arte){
 const shape=new T.Shape()
 shape.moveTo(-.038,0);shape.lineTo(.038,0);shape.quadraticCurveTo(.04,0,.04,.002)
 shape.lineTo(.04,.102);shape.lineTo(.032,.11);shape.lineTo(-.032,.11);shape.lineTo(-.04,.102);shape.lineTo(-.04,.002);shape.quadraticCurveTo(-.04,0,-.038,0)
 const hole=new T.Path();hole.absarc(.026,.104,.0021,0,Math.PI*2);shape.holes.push(hole)
 const edge=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.00086,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xd1b998,roughness:.97}))
 edge.position.z=-.00043;g.add(edge)
 for(let rev of [false,true]){
  const geo=new T.ShapeGeometry(shape),pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,.5+pos.getX(i)/.08*(rev?-1:1),pos.getY(i)/.11)
  const map=new T.CanvasTexture(arte(rev));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const card=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.91,side:rev?T.BackSide:T.FrontSide}))
  card.position.z=rev?-.00045:.00045;card.castShadow=true;g.add(card)
 }
 const hilo=new T.CatmullRomCurve3([new T.Vector3(.026,.104,.002),new T.Vector3(.03,.115,.004),new T.Vector3(.041,.119,.002),new T.Vector3(.031,.113,-.004),new T.Vector3(.026,.104,-.002)],true)
 g.add(new T.Mesh(new T.TubeGeometry(hilo,40,.00069,8,true),new T.MeshStandardMaterial({color:0xb6844f})))
}
