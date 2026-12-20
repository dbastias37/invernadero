import * as T from 'three'
import {Malla,v,azar,tinta} from '../estudio/malla.js'
import {sector,alveolo} from '../huerto/medio.js'

// Una sola malla por muestra, en metros. El relieve y las inclusiones
// comparten altura para que fibras y partículas no floten al girar.
export function sustrato(g,estado,r){
 const {p,e,c,agua}=estado
 const key=p.semillaVisual??1,R=j=>azar(key,j)
 const cuadrado=sector(p.lugar)||alveolo(p.lugar)
 const {sin,cos,max,min,abs,hypot,sqrt}=Math
 const borde=a=>cuadrado?1/max(abs(cos(a)),abs(sin(a))):1
 const humedad=(agua??45)*.01,aire=(c.aire??90)*.01
 const seca=humedad<.25,compacta=aire<.5
 const matiz=tinta(0x9b6746,0x39241d,humedad)
 const mezcla=new Malla(2)
 if(e.aerea){
  const corcho=new T.Mesh(new T.DodecahedronGeometry(r*.87,2),new T.MeshStandardMaterial({color:0x99653f,flatShading:true}))
  corcho.position.y=-r*.34;corcho.scale.y=.4;corcho.userData.zona='suelo'
  g.add(corcho);return corcho
 }
 const desplazamiento=R(22)*8
 function relieve(x,z){
  const d=hypot(x,z),s=desplazamiento
  const h=sin(13*x+s)*cos(17*z-s)+.58*sin(38*x-7*z)*sin(29*z+s)+.25*cos(74*x+s)*sin(58*z)
  return r*min(1,d*7)*((compacta?.008:.021)*h-.014-.024*d**7*(cuadrado?.12:1))
 }
 const punto=(x,z,h=0)=>v(x*r,relieve(x,z)+h*r,z*r)
 mezcla.banda(32,96,(u,a,j,i)=>{
  const d=u*borde(a),x=cos(a)*d,z=sin(a)*d
  const t=R(1000+j+i*96),q=punto(x,z,u?(t-.5)*.011*min(1,u*5):0)
  const sombra=(.38+.62*min(1,u*2))*(1-.39*u**9)
  mezcla.punto(q,matiz,(.63+t*.61+q.y/r*5)*sombra)
 })
 // Terrones irregulares, pequeños fragmentos minerales y perlita.
 for(let j=0;j<810;j++){
  const a=j*2.39996,d=(.04+.91*sqrt(R(j+5)))*borde(a),x=d*cos(a),z=d*sin(a)
  const w=(.007+.043*R(j+8200)**2)*(compacta?.7:1)*min(1,d*6)
  const q=punto(x,z,-.002),s=w*r
  const color=j%19===0?0xe4d9b8:j%13===0?0x916244:j%8===0?0x49342c:matiz
  if(j%11===2){
   const dx=cos(a),dz=sin(a)
   mezcla.tallo([v(q.x-dx*s,q.y,q.z-dz*s),q.clone().add(v(0,.45*s,0)),v(q.x+dx*s*1.06,q.y,q.z+dz*s)],s*.56,j%2?0x65361f:0x845135,s*.32,8)
   continue
  }
  const b=mezcla.pos.length
  mezcla.huevo(q,s*1.17,s*(.45+.5*R(300+j)),s*.89,color)
  for(let k=b;k<mezcla.pos.length;k+=3){
   mezcla.pos[k]+=(R(k)-.5)*s*.48;mezcla.pos[k+2]+=(R(k+54)-.5)*s*.4
  }
 }
 for(let i=0;i<100;i++){
  const a=i*2.4,d=.13+.76*R(440+i),b=i*1.17,l=.018+.085*R(i)
  const fibra=[]
  for(let k=0;k<4;k++){
   const t=k/3
   fibra.push(punto(cos(a)*d+cos(b)*l*t,sin(a)*d+sin(b)*l*t+.009*sin(k*2),.003+.006*sin(t*Math.PI)))
  }
  mezcla.tallo(fibra,r*.0041,i%3?0x8b5832:0xc58d55,r*.001,5)
 }
 if(seca)for(let j=0;j<12;j++){
  let x=.54*cos(j*2.4),z=.54*sin(j*2.4)
  const grieta=[]
  for(let k=0;k<8;k++){
   x+=cos(j*2.4+R(j*8+k)-.5)*.048;z+=sin(j*2.4+R(500+k+j)-.5)*.048
   grieta.push(punto(x,z,.003))
  }
  mezcla.tallo(grieta,.009*r,0x3e2417,.001*r,5)
 }
 if(c.sales>0)for(let i=0;i<c.sales*2;i++){
  const d=.72+.2*R(i+29),a=i*2.4
  mezcla.huevo(punto(d*cos(a),d*sin(a),.006),r*.018,r*.009,r*.016,0xe7dfc8)
 }
 if(c.maleza)for(let j=0;j<7;j++){
  const o=punto(-.47,.33)
  mezcla.tallo([o,o.clone().add(v(r*.05*cos(j),r*.13,0)),o.clone().add(v(r*.16*cos(j),r*(.2+R(j)*.15),r*.09*sin(j)))],r*.022,0x79933f,r*.002,6)
 }
 const suelo=mezcla.montar(g,'Sustrato · terrones, fibras y minerales')
 suelo.userData.zona='suelo'
 // Una sección del bancal o del recipiente delimita el área examinada.
 const color=sector(p.lugar)?0x81512c:alveolo(p.lugar)?0x344740:0xb65c3d
 const marco=new Malla(1)
 const perfil=[[.994,-.09],[.996,.005],[1.016,.025],[1.083,.025],[1.1,.007],[1.1,-.076],[1.05,-.095],[.9,-.64],[.86,-.67],[0,-.67]]
 marco.banda(perfil.length-1,cuadrado?8:88,(_,a,j,i)=>{
  const [d,h]=perfil[i]
  marco.punto(v(cos(a)*d*r*borde(a),h*r,sin(a)*d*r*borde(a)),color,[.56,.7,1.1,1.1,.96,.82,.55,.74,.56,.48][i])
 })
 const bordeM=marco.montar(g,'Borde del recipiente')
 bordeM.userData.zona='suelo'
 return suelo
}
