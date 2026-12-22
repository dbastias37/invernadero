import {T,group,box,cyl,batch,sign,wood,green,pine,copper,ivory,iron,pi,standard} from '../art.js'

import {inicioSala,enSala} from './recinto.js'

// Letras del rótulo en trazos, independientes de las fuentes del equipo.
function rotulo(texto){
 const letras={
  S:'M8 2 Q7 0 4 0 Q0 0 0 3 C0 7 8 5 8 9 Q8 12 4 12 Q1 12 0 10',
  O:'M0 4 Q0 0 4 0 Q8 0 8 4 V8 Q8 12 4 12 Q0 12 0 8Z',
  L:'M0 0 V12 H8',P:'M0 12 V0 H5 Q8 0 8 3 Q8 6 5 6 H0',
  E:'M8 0 H0 V12 H8 M0 6 H6',R:'M0 12 V0 H5 Q8 0 8 3 Q8 6 5 6 H0 M4 6 L8 12',
  N:'M0 12 V0 L8 12 V0',A:'M0 12 L4 0 L8 12 M2 8 H6',
  T:'M0 0 H8 M4 0 V12',I:'M4 0 V12',D:'M0 0 H3 Q8 0 8 5 V7 Q8 12 3 12 H0Z'
 }
 return (b,w,h)=>{
  const escala=Math.min(h/17,w/(12*texto.length))
  b.translate((w-(12*texto.length-4)*escala)/2,(h-12*escala)/2)
  b.scale(escala,escala);b.lineWidth=1.85;b.lineJoin=b.lineCap='round';b.strokeStyle='#203f37'
  for(const c of texto){if(letras[c])b.stroke(new Path2D(letras[c]));b.translate(12,0)}
 }
}
function puerta(padre,z,dentro){
 const g=group(padre,7.3,0,z)
 g.rotation.y=dentro?0:pi
 const roble=wood(0xb77e4b)
 box(g,green,0,1.12,0,1.16,2.24,.065)
 for(const s of [-1,1]){
  box(g,roble,.596*s,1.154,0,.083,2.31,.141,.008)
  box(g,0x528475,.49*s,1.1,.037,.021,2.11,.012)
 }
 box(g,roble,0,2.272,0,1.26,.083,.14,.009)
 for(const y of [.14,.85,2.1])box(g,pine,0,y,.04,.98,.05,.02)
 for(let j=0;j<6;j++)box(g,iron,0,.34+j*.05,.045,.64,.025,.023,.005)
 box(g,copper,.415,1.035,.055,.07,.223,.023,.01)
 cyl(g,copper,.415,1.08,.094,.03,.078).rotation.x=pi/2
 box(g,0xe5b977,.353,1.08,.139,.175,.031,.037,.012)
 box(g,ivory,0,1.73,.05,.83,.192,.026,.012)
 sign(g,0,1.73,.065,.773,.145,0,rotulo(dentro?'TIENDA':'SOLO PERSONAL'))
 if(!dentro)sign(g,0,1.396,.049,.321,.321,0,(b,w)=>{
  b.scale(w/100,w/100)
  b.fillStyle='#ffefcf';b.beginPath();b.arc(50,50,49,0,2*pi);b.fill()
  b.fillStyle='#b7412e';b.beginPath();b.arc(50,50,45,0,2*pi);b.fill()
  b.fillStyle='#fff7de'
  b.fill(new Path2D('M35 79 Q29 72 18 49 Q16 41 23 43 L33 54 V27 A4 4 0 0 1 41 27 V46 H44 V19 A4 4 0 0 1 52 19 V46 H55 V23 A4 4 0 0 1 63 23 V48 H66 V32 A4 4 0 0 1 74 32 V58 Q74 71 66 79 Z'))
 })
 return batch(g)
}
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
