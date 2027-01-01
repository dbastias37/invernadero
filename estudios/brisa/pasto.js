import {Malla,v,azar,polar,y,offset,tinta} from '../../src/estudio/malla.js'

// Mata de prueba. Comparten una base compacta, pero las 48 hojas exteriores
// y las 15 varas con espiga conservan su propio nudo y longitud.
export function pasto(raiz,semilla){
 const m=new Malla(1),r=i=>azar(semilla,'pasto'+i)
 const {cos,sin,sqrt,PI}=Math
 function cinta(origen,angulo,largo,caida,ancho,color,filas){
  const d=polar(angulo),lat=polar(angulo+PI/2),e=.13+.24*r(angulo)
  m.banda(filas,3,(u,_,j)=>{
   const t=e+caida*u
   const avance=largo*(cos(e)-cos(t))/caida
   const h=largo*(sin(t)-sin(e))/caida,w=(j-1)*ancho*(1-u**1.65)
   const p=offset(origen,d,avance+w*.44*sin(3*u+angulo),lat,w+.014*u*u*cos(angulo*6),y,h-Math.abs(w)*.47)
   m.punto(p,tinta(0x3a5821,color,u**.62),j===0?.79:1)
  },false)
 }
 for(let i=0;i<48;i++){
  const a=i*2.39996,d=sqrt(r(i)),p=offset(v(),polar(a),.081*d)
  const largo=(.23+.16*r(i+90))*(1-.27*d)
  const color=tinta(0x7da63b,0xd3cb67,r(303+i))
  // Las hojas cortas protegen el corazón y comparten la flexión de su macolla.
  const desde=m.pos.length/3
  for(let j=0;j<3;j++)cinta(p,a+.39*(j-1),largo*(.46+.34*r(500+i*4+j)),.55+d*1.16,.0059,color,5)
  cinta(p,a,largo,.23+1.46*d*d,.0046,color,11)
  m.foliar(desde,'hoja'+i)
 }
 for(let i=0;i<15;i++){
  const a=i*2.39996,d=sqrt((i+.5)/15),dir=polar(a),p=offset(v(),dir,.049*d)
  const h=(.43+.1*r(900+i))*(1-.31*d),desvio=d*(.13+.071*r(950+i))
  const punto=u=>offset(p,dir,desvio*u**1.65,y,h*(u-.12*d*u*u))
  const ini=m.pos.length/3
  const tallo=Array.from({length:13},(_,j)=>punto(j/12))
  m.tallo(tallo,.00125,0x98a54a,.00055,5)
  for(let j=0;j<35;j++){
   const u=.8+.2*j/35,nudo=punto(u),vuelo=polar(a+j*2.4),f=.5+.5*sin((u-.8)*5*PI)
   const ancho=.0026*f
   const punta=offset(punto(u+.033),vuelo,.009*f)
   const color=tinta(0xc1a45e,0xfff4c8,r(j+1000+i*80))
   m.banda(2,3,(t,_,k)=>{
    const q=nudo.clone().lerp(punta,t)
    q.addScaledVector(polar(a+j*2.4+PI/2),ancho*(k-1)*sin(t*PI))
    m.punto(q,color,.75+.3*t)
   },false)
  }
  m.rama(ini,'espiga'+i,p,punto(1),.00125,.014+.021*r(1500+i))
 }
 m.montar(raiz,'Pasto ornamental')
}
