import {T,group,box,cyl,batch,wood,green,pine,ivory,iron,pi,standard} from '../art.js'
import {inicioSala,enSala} from './recinto.js'
import {puerta} from './puerta.js'

export function servicio(mundo,taller,ctx){
 const entrada=puerta(mundo,9.46,false),sala=group(mundo,0,0,inicioSala-10)
 const salida=puerta(sala,10.08,true)
 sala.add(taller.g)
 taller.g.position.z=12.76
 const obra=group(sala),tabla=wood(0xc79160)
 for(const z of [10,12.91])box(obra,ivory,7.3,1.35,z,3.38,2.7,.12)
 for(const s of [-1,1]){
  box(obra,0xb8c8b5,7.3+s*1.63,1.35,11.46,.12,2.7,2.92)
  box(obra,green,7.3+s*1.55,.11,11.46,.05,.22,2.9)
 }
 box(obra,iron,7.3,-.055,11.46,3.36,.1,2.94)
 for(let i=0;i<8;i++)for(let j=0;j<7;j++)box(obra,(i+j)%2?0xb4aa94:0xc6bea9,5.9+i*.4,-.015,10.26+j*.4,.396,.03,.396)
 box(obra,ivory,7.3,2.72,11.46,3.38,.12,3)
 box(obra,iron,7.3,2.62,11.46,1.29,.08,.29)
 box(obra,standard(0xfff4d2,{emissive:0xffedd2}),7.3,2.57,11.46,1.23,.035,.244)
 for(const z of [10.64,12.22])for(const x of [5.81,6.18])box(obra,green,x,1,z,.04,2,.04)
 for(const y of [.17,.75,1.33,1.91]){
  box(obra,tabla,6,y,11.43,.442,.045,1.67)
  for(let i=0;i<4;i++){
   const z=10.86+i*.38
   if(y===.75||y===1.33){
    cyl(obra,i%2?pine:ivory,6,y+.186,z,.139,.32)
    for(const h of [.04,.35])cyl(obra,iron,6,y+h,z,.145,.019)
    cyl(obra,[0xca7655,0x86b2ac,0xcdaa63,0x9b8fbc][i],6,y+.19,z,.141,.121)
   }else{
    box(obra,0xb58c62,6,y+.17,z,.34,.29,.353,.009)
    box(obra,ivory,6.173,y+.17,z,.009,.07,.14)
   }
  }
 }
 for(let i=0;i<4;i++){
  const z=10.93+i*.32
  cyl(obra,tabla,8.63,.82,z,.021,1.58).rotation.z=-.12
  box(obra,green,8.54,.112,z,.145,.139,.27,.023)
  box(obra,0xc6a264,8.54,.045,z,.13,.077,.25)
 }
 batch(obra)
 const luz=new T.PointLight(0xffeac9,4.5,4)
 luz.position.set(7.3,2.44,11.34);sala.add(luz)
 const p=ctx.ctrl.player
 const dentro=()=>enSala(p.x,p.z)
 function paso(){sala.visible=dentro()}
 paso()
 function foco(){
  const salir=dentro()
  if(!salir&&(p.z<6.65||p.x<4.5||p.x>8.4))return
  const hit=ctx.ray.intersectObject(salir?salida:entrada,true)[0]
  if(!hit||hit.distance>2.8)return
  return {id:'cuarto-servicio',prioridad:115,texto:salir?'E · Volver a la tienda':'E · Solo personal · Entrar al cuarto de servicio',usar(){
   Object.assign(p,{x:7.3,z:salir?8.78:inicioSala+.73,yaw:salir?0:pi,pitch:-.14})
   paso();ctx.sonido('elegir')
  }}
 }
 return {paso,dentro,foco}
}
