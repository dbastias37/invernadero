import {Group,Mesh,MeshStandardMaterial} from 'three'
import {batch,box,wood} from '../art.js'
import {footprint,overlap,rect,testero} from '../physics.js'
import {troquelRepisa} from '../estudio/envoltorio.js'

export function semillero(ctx,repisa){
 const caja=new Group(),caras=[],molde=troquelRepisa()
 caja.name='Semillero · dos niveles'
 const roble=wood(0xb47c49),oscuro=wood(0x754831)
 for(const y of [0,.204]){
  box(caja,roble,0,y+.009,0,1.45,.018,.19,.004)
  box(caja,oscuro,0,y+.095,-.085,1.45,.17,.018,.003)
  box(caja,roble,0,y+.035,.084,1.45,.04,.017,.004)
  box(caja,0xd5ab69,0,y+.053,.093,1.436,.003,.003)
  for(let i=-4;i<=4;i++)box(caja,oscuro,i*.176,y+.051,0,.009,.071,.15,.002)
  for(const x of [-.7,.7])box(caja,0xeec785,x,y+.033,.094,.009,.009,.004,.002)
 }
 for(const x of [-.731,.731])box(caja,oscuro,x,.195,0,.018,.39,.19,.004)
 batch(caja)
 for(let i=0;i<16;i++){
  const hoja=new Mesh(molde,new MeshStandardMaterial({color:0xffebc5,vertexColors:true}))
  hoja.scale.setScalar(1.7);hoja.rotation.x=-.34
  hoja.name='Sobre';hoja.visible=false
  caja.add(hoja);caras.push(hoja)
 }
 function colocar(t){
  if(t){
   ctx.scene.add(caja)
   caja.position.set(t.x,t.y-.2,t.lado===1?.198:9.402)
   caja.rotation.y=t.lado===1?0:Math.PI
  }else{
   repisa.node.add(caja)
   caja.position.set(0,repisa.shelves[1].y,.112);caja.rotation.y=0
  }
  caja.updateWorldMatrix(true,true)
 }
 let previa=false
 function restaurar(){
  if(previa){colocar(ctx.datos.huerto.mural);previa=false}
 }
 function foco(){
  const {origin:o,direction:d}=ctx.ray.ray
  const lado=d.z<0?1:-1,z=lado===1?.198:9.402
  const t=(z-o.z)/d.z,x=o.x+t*d.x,y=o.y+t*d.y
  const aviso=texto=>({id:'semillero',texto,prioridad:96})
  if(!(t>.45&&t<3.65&&x>9.27&&x<testero-.88&&y>.96&&y<2.15)||
   [...ctx.objects.values()].some(a=>!a.parent&&a.node.visible&&!a.prologoInactivo&&a.h>y-.22&&overlap(footprint(a),rect(x,z,1.52,.28)))){
   restaurar()
   return aviso('Apunta a un tramo libre de pared lateral en el invernadero · Q Cancelar')
  }
  const mural={x,y,lado}
  colocar(mural);previa=true
  return {...aviso('E · Colgar semillero   Q · Cancelar'),usar(){
   ctx.datos.huerto.mural=mural;previa=false
   ctx.equipar(null);ctx.sonido('elegir');ctx.guardar()
  }}
 }
 function opciones(){
  if(!caja.parent)return []
  const lista=[['semillero','Colgar semillero','semillero',()=>ctx.equipar('semillero')]]
  if(ctx.datos.huerto.mural)lista.push(['volver-sem','Devolver semillero a la repisa','estante',()=>{
   delete ctx.datos.huerto.mural;colocar(null);ctx.guardar()
  }])
  return lista
 }
 return {caras,caja,colocar,restaurar,foco,opciones}
}
