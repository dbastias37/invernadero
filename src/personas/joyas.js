import {T,mesh,group,ball,ring,cord,TAU,cos,sin} from '../qx/forma.js'

const piedras=[
 ['Esmeralda','#11bb84',8,1.12],['Rubí','#e53254',10,1.32],
 ['Zafiro','#3865e2',8,1],['Amatista','#a469e9',6,1.27],['Aguamarina','#61d5e6',12,1.47]
]
const oro='#f5c574',plata='#e9ecff'
const cristal=new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.19,flatShading:true})
export function collar(torso,id,z,b,peto,abrigo){
 const [nombre,tinte,lados,alto]=piedras[id-1],metal=id>2?plata:oro
 const g=group(torso,'Collar · '+nombre)
 const y=peto?.348:.341,ext=b?.115:.107
 const base=peto?.026:abrigo?.023:.019
 const centro=z(0,y)+base
 for(const s of [-1,1]){
  const pts=[]
  for(let i=0;i<=16;i++){
   const t=i/16,x=s*ext*t,h=y+.04+.093*t**1.34
   const relieve=(peto?.033:.026)*Math.sin(Math.PI*t)
   pts.push([x,h,z(x,h)+base+relieve])
  }
  pts.push([s*.112,.512,.082],[s*.104,.516,.018],[s*.093,.513,-.048],[0,.506,-.084])
  cord(g,metal,pts,.0034,7,2)
  for(let i=2;i<=14;i+=3)ball(g,metal,...pts[i],.0046,.0046,.0046,8)
 }
 const engaste=group(g,'Engaste',0,y,centro)
 ring(engaste,metal,0,.034,0,.008,.0035,18)
 const borde=ring(engaste,metal,0,0,0,.024,.0036,lados)
 borde.scale.y=alto
 const puntos=[],colores=[]
 function punto(i,r,h){
  const a=TAU*i/lados
  return [r*sin(a),r*alto*cos(a),h]
 }
 function cara(a,b,c,k){
  puntos.push(...a,...b,...c)
  const color=new T.Color(tinte).multiplyScalar(.54+.37*cos(k*4.17))
  if(k%5===1)color.lerp(new T.Color('#fffdf0'),.45)
  for(let j=0;j<3;j++)colores.push(...color.toArray())
 }
 for(let i=0;i<lados;i++){
  const a=punto(i,.024,.002),b=punto(i+1,.024,.002)
  const c=punto(i+.5,.013,.015),d=punto(i+1.5,.013,.015)
  cara(a,c,b,i);cara(c,d,b,i+3);cara(c,[0,0,.018],d,i+8)
  if(i%2===0)ball(engaste,metal,...punto(i,.023,.006),.0034)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3))
 const gema=mesh(engaste,geo,tinte)
 geo.attributes.color.array.set(colores)
 gema.material=cristal;gema.userData.flex=true;gema.name=nombre
}
