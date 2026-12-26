// Unidades del esqueleto en cm, escenario en metros. El eje z local apunta
// al lugar de aterrizaje. La trayectoria se comparte entre juego y estudio.
const {sin,cos,PI,max,min,sqrt}=Math
const sat=x=>max(0,min(1,x))
const mezcla=(a,b,t)=>a+(b-a)*t
function r(t,a=0,b=1){const f=sat((t-a)/(b-a));return f*f*(3-2*f)}
// Interpolación cúbica monótona. Los tramos constantes representan apoyos.
export function muestra(tabla,t){
 let i=0
 while(i<tabla.length-2&&tabla[i+1][0]<t)i++
 const a=tabla[i],b=tabla[i+1],dt=b[0]-a[0],u=sat((t-a[0])/dt)
 const prev=tabla[i-1],next=tabla[i+2]
 const pendiente=(a,b)=>a*b>0?2*a*b/(a+b):0
 return a.slice(1).map((x,k)=>{
  const j=k+1,y=b[j],m=(y-x)/dt
  const d0=prev?pendiente(m,(x-prev[j])/(a[0]-prev[0])):0
  const d1=next?pendiente(m,(next[j]-y)/(next[0]-b[0])):m
  return mezcla(x,y,r(u))+dt*u*(1-u)*(d0*(1-u)-d1*u)
 })
}

// z, altura de la cadera y el pecho respecto del borde. Las manos salen
// primero de la cubierta, con un pequeño desfase entre izquierda y derecha.
const asomar=[
 [0,-26,20.3,-3,20,0],
 [.18,-24,17.8,-1,14,.56],
 [.37,-17,15,5,10,.75],
 [.52,-8,15,12,4,.86],
 [.64,0,13,17,-3,.93],
 [.704,7,8.8,20,-10.6,.89],
 [.75,13,0,24,-21,.81]
]
const manos=[[0,-.9,1.55],[.15,-.9,1.55],[.26,5.8,4.9],[.37,10,-5],[.52,16,-14.6],[.64,20,-22],[.704,24,-29.8],[.75,28,-40.3]]
const pies=[[0,-24.6,1.55],[.16,-24.6,1.55],[.3,-14,5],[.4,-8,1.55],[.47,-8,1.55],[.58,-4,3],[.64,-3.7,1.55],[.75,-3.7,1.55]]

// Recorrido recto hasta el borde de una mesa incluso cuando se ha girado.
export function distanciaBorde(o,a,b){
 if(!o)return 0
 const {x,z}=o.node.position,c=cos(o.node.rotation.y),s=sin(o.node.rotation.y)
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
 function salida(p,v,semi){
  return Math.abs(v)<1e-7?Infinity:(Math.sign(v)*semi-p)*l/v
 }
 return max(0,min(salida((a.x-x)*c-(a.z-z)*s,dx*c-dz*s,o.w/2),
  salida((a.z-z)*c+(a.x-x)*s,dz*c+dx*s,o.d/2)))
}

export function descenso(inicio,fin,borde){
 const h=(inicio.y-fin.y)*100,l=Math.hypot(fin.z-inicio.z,fin.x-inicio.x)*100
 if(h<50||l-borde*100<50||borde<.13)return null
 const margen=borde*100,avance=margen-14
 const acercar=max(.18,avance/52),suelta=acercar+.75
 // Tramo balístico del centro de masa desde el último apoyo trasero.
 // A 1 m se han medido unos 60 ms entre ambas recepciones (Wu et al.,
 // BioMed Research International 2019, doi:10.1155/2019/3815612, tabla 2).
 const angulo=.79,largo=Math.hypot(11,21),alto=20.85
 const libre=h-10.5-alto-.5*largo*sin(angulo)
 const g=981,v0=214,aire=(sqrt(v0*v0+2*g*libre)-v0)/g
 const contacto=suelta+aire,retraso=mezcla(.081,.055,sat((h-65)/45))
 const vx=min(116,(l-margen-19)/aire)
 const zImpacto=18.5+vx*aire,apoyo=zImpacto+.5*largo*cos(angulo)+4
 const salida=apoyo-11,resto=l-margen-salida
 const andar=max(.29,resto/68),duracion=contacto+.235+andar
 // Durante la amortiguación las manos permanecen fijas. El tarso sigue
 // descendiendo, se pliega al recibir el peso y después se recupera.
 const freno=[
  [0,zImpacto-.5*largo*cos(angulo),alto+largo*sin(angulo),apoyo-4,alto,19.2,.156],
  [.029,salida-9,26.7,apoyo-2.8,12.8,9.7,.089],
  [retraso,salida-10.8,17.8,apoyo-1.7,10.7,1.55,.031],
  [retraso+.047,salida-12,12.6,apoyo-1.6,13.1,1.55,-.019],
  [.19,salida-12,18.9,apoyo-.7,18.45,1.55,-.03],
  [.235,salida-12,20.3,apoyo,20,1.55,0]
 ]
 function paso(t){
  const u=t-acercar,w=t-suelta,rec=t-contacto
  let z,ca,cy,pe,py,pitch,mirada,vel=0,peso=1,pa,pi
  const anda=(t,dt,d)=>{
   const q=sat(t/dt),k=.18
   // Velocidad con entrada y salida suaves y distancia integrada exacta.
   vel=max(0,d/(100*dt*(1-k)))*min(1,q/k,(1-q)/k)
   return d/(1-k)*(q<k?q*q/(2*k):q>1-k?1-k-(1-q)**2/(2*k):q-.5*k)
  }
  if(u<0){
   z=-margen+anda(t,acercar,avance)
   peso=0
  }else if(w<0){
   ;[ca,cy,pe,py,mirada]=muestra(asomar,u)
   z=(ca+pe)*.5+.5*(1-r(u,0,.2))
   peso=r(u,0,.10)
   pa=[0,1].map(i=>muestra(manos,u-(i?.039:0)*(1-r(u,.39,.65))))
   pi=[0,1].map(i=>muestra(pies,u-(i?.063:0)*(1-r(u,.35,.63))))
  }else if(rec<0){
   const k=w/aire
   z=18.5+vx*w
   const y=-10.5-v0*w-g*w*w/2
   pitch=mezcla(Math.atan2(21,11),angulo,r(k,.33,1))+.211*sin(PI*k)
   ca=z-.5*largo*cos(pitch);cy=y+.5*largo*sin(pitch)
   pe=2*z-ca;py=2*y-cy
   mirada=mezcla(.81,.156,r(k))
   const f=sin(k*PI)
   pa=[0,1].map(i=>[pe+4+(i?1.1:-1.1)*f,py-mezcla(19.3,alto-1.55,k)+f*.63])
   // Los dedos traseros remontan el canto antes de pasar por debajo.
   pi=[0,1].map(i=>[ca+mezcla(-16.7,2.7,r(k))+(i?1.1:-1.1)*f,
    cy+mezcla(1.55,19.2-(alto+largo*sin(angulo)),r(k,.36,1))+f*6.3+5.1*sin(PI*sat(k/.39))])
  }else{
   let y
   ;[ca,cy,pe,py,y,mirada]=muestra(freno,rec)
   cy-=h;py-=h
   z=mezcla(zImpacto,salida,r(rec,0,.15))
   pa=[[apoyo,1.55-h],[apoyo,1.55-h]]
   const rz=mezcla(zImpacto-.5*largo*cos(angulo)+2.7,salida-10.6,r(rec,0,retraso))
   pi=[[rz,y-h],[rz,y-h]]
   if(rec>.16)peso=1-r(rec,.16,.235)
   if(rec>.235)z=salida+anda(rec-.235,andar,resto)
  }
  const nivel=rec>=0?-h:u<0?0:min(0,py-alto)*r(u,.1,.31)
  const f=sat((z+margen)/l)
  const pos={x:mezcla(inicio.x,fin.x,f),y:inicio.y+nivel/100,z:mezcla(inicio.z,fin.z,f)}
  const etapa=u<.42?'Borde':w<0?'Extensión':rec<0?'En el aire':rec<retraso?'Patas delanteras':rec<.235?'Amortiguación':'Primeros pasos'
  const id=u<0||rec>.235?'paso':w<0?'preparar':rec<0?'bajar':'recibir'
  const canto=w>-.044?z+48*(1-r(w,-.044,.068)):undefined
  if(!peso)return {pos,vel,id,etapa,canto}
  const local=([x,y])=>[x-z,y-nivel]
  const patas=[...pa,...pi].map(local)
  const apoyos=patas.map((_,i)=>i<2?rec>=0||w<0&&pa[i][0]<0&&pa[i][1]<=1.551:rec>=retraso||w<0&&pi[i-2][1]<=1.551)
  const cola=r(u,.36,.75)*(1-r(rec,.04,.235))
  const fase=sat(w/aire)
  return {pos,vel,id,etapa,canto,descenso:{peso,ca:ca-z,cy:cy-nivel,pe:pe-z,py:py-nivel,patas,apoyos,
   mirada,cola,fase,rec,piso:-h-nivel,asoma:r(u,0,.47)*(1-r(rec,0,.175)),alza:r(w,-.03,aire)*(1-r(rec,.04,.21))}}
 }
 return {duracion,acercar,suelta,contacto,retraso,paso}
}
