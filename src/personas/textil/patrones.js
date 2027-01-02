import {Vector3,Quaternion} from 'three'

const {sin,cos,PI,max,min,exp,sqrt}=Math,tau=2*PI
const medio=(a,b)=>a.clone().lerp(b,.5)
const eje=(a,b)=>b.clone().sub(a).normalize()
const campana=x=>exp(-x*x)
const limitar=t=>min(1,max(0,t))
const abajo=new Vector3(0,-1,0)
const interpolar=(a,b,t)=>a+t*(b-a)
function perfil(valores,t){
 const a=limitar(t)*(valores.length-1),i=min(valores.length-2,Math.floor(a))
 return interpolar(valores[i],valores[i+1],a-i)
}

export function cuerpo(lados,medidas){
 if(!Array.isArray(lados)||lados.length!==2)throw new TypeError('Faltan los dos lados de la pose')
 for(const lado of lados)for(const k of ['hombro','codo','muneca','cadera','rodilla','tobillo']){
  const p=lado[k]
  if(!p?.isVector3||!Number.isFinite(p.x+p.y+p.z))throw new TypeError('Articulación inválida · '+k)
 }
 const [a,b]=lados,centro=medio(a.cadera,b.cadera),hombros=medio(a.hombro,b.hombro)
 const ejeY=eje(centro,hombros),ejeX=eje(a.hombro,b.hombro)
 const ejeZ=new Vector3().crossVectors(ejeX,ejeY).normalize()
 ejeX.crossVectors(ejeY,ejeZ)
 const alto=hombros.distanceTo(centro),ancho=a.hombro.distanceTo(b.hombro)/2
 const base=eje(a.cadera,b.cadera),frente=new Vector3().crossVectors(base,ejeY).normalize()
 const largo=(a.cadera.distanceTo(a.rodilla)+a.rodilla.distanceTo(a.tobillo)+
    b.cadera.distanceTo(b.rodilla)+b.rodilla.distanceTo(b.tobillo))*.5
 if(alto<.1||ancho<.04||frente.lengthSq()<.9||ejeZ.lengthSq()<.9||largo<.1)throw new RangeError('Pose degenerada')
 // Los largos vienen de la pose. El volumen se ajusta sin mover articulaciones.
 const k=medidas?.escala??alto/.4,med={
  pecho:ancho*.955,fondo:.135*k,cadera:a.cadera.distanceTo(b.cadera)*.5+.101*k,
  brazo:.054*k,muneca:.05*k,muslo:.082*k,...medidas
 }
 for(const v of Object.values(med))if(!Number.isFinite(v)||v<=0)throw new RangeError('Medida inválida')
 return {lados,centro,hombros,ejeX,ejeY,ejeZ,base,frente,alto,largo,k,med}
}

// Una curva continua alrededor de la articulación. La sección transversal se
// transporta con el eje del miembro, sin colapsar al alinear un brazo con X.
function tramos({hombro:a,codo:b,muneca:c}){
 const d1=eje(a,b),d2=eje(b,c),doblez=1-d1.dot(d2)
 if(d1.lengthSq()<.9||d2.lengthSq()<.9)throw new RangeError('Tramo sin longitud')
 const q=new Quaternion().setFromUnitVectors(abajo,d1)
 const x=new Vector3(1,0,0).applyQuaternion(q),z=new Vector3(0,0,1).applyQuaternion(q)
 const codo=new Quaternion().setFromUnitVectors(d1,d2),giro=new Quaternion()
 function seccion(t){
  const radio=.36
  const f=limitar((t-.5+radio)/(2*radio))
  const p=t<.5?a.clone().lerp(b,2*t):b.clone().lerp(c,2*t-1)
  if(f>0&&f<1){
   const u=b.clone().lerp(a,2*radio),v=b.clone().lerp(c,2*radio)
   p.copy(u.lerp(b,f)).lerp(b.clone().lerp(v,f),f)
  }
  giro.identity().slerp(codo,f)
  return {p,X:x.clone().applyQuaternion(giro),Z:z.clone().applyQuaternion(giro)}
 }
 return {seccion,doblez}
}

function superior(b,t,id){
 const abierto=id==='cardigan',polar=id==='polar'
 const {med,k,ejeX,ejeY,ejeZ}=b
 const cuello=med.cuello??(polar?.158:.125)*k
 const y=(b.alto+cuello)*(1-t)-(abierto?.018:-.003)*k*t
 const p=b.centro.clone().addScaledVector(ejeY,y)
 const ancho=max(med.pecho+.044*k,med.cadera*1.04+.038*k),prof=med.fondo+.057*k
 const r=perfil([.43,.44,.87,1,1.01,1.01,1.015,1.025,1.037,1.04,1.045,1.04,1.05,1.04,1.02,.93,.925],t)
 const z=perfil([.524,.53,.69,.84,.95,1,1.014,1.01,1,1,1.02,1.03,1.04,1.06,1.01,.92,.918],t)
 const borde=max(0,t-.77)*(abierto?.84:.41)
 return (punto,u)=>{
  const abertura=.21+.24*t+.06*sin(2*PI*t)
  const a=abierto?abertura+(tau-2*abertura)*u:(u-.5)*tau
  const bajo=campana((t-.83)/.087)
  const pliegue=k*min(1,t*6)*(.004*sin(8*a-t*5)+.003*cos(13*a+t*4)+
    bajo*(.006*cos(9*a+7*t)+.004*sin(51*t+cos(3*a))))
  const tapeta=abierto&&min(u,1-u)<.044?.005*k:0
  const h=k*(-.018*campana((t-.108)/.09)*max(0,cos(a))+.004*t*sin(5*a))
  return punto.copy(p).addScaledVector(ejeY,h)
   .addScaledVector(ejeX,(ancho*(r+borde)+pliegue+tapeta)*sin(a))
   .addScaledVector(ejeZ,(prof*(z+borde)+pliegue+tapeta)*cos(a))
 }
}
export function falda(b,t){
 const {med,k,base,ejeY,frente}=b
 const p=b.centro.clone().addScaledVector(ejeY,.089*k-t*b.largo*1.044)
 const f=perfil([.94,1.05,1.14,1.25,1.36,1.5,1.62,1.78,1.90,2.04,2.18],t)
 const r=med.cadera*f,z=(med.fondo+.012*k)*f
 return (punto,u)=>{
  const a=(u-.5)*tau
  const arruga=(.008+.039*t)*sin(9*a+t*.66)+(.006+.009*t)*sin(13*a-1.9*t)+.008*cos(5*a+1.3*t)
  const pliegue=k*arruga*min(1,9*t)
  return punto.copy(p).addScaledVector(ejeY,.014*k*t**3*cos(9*a+1)).addScaledVector(base,(r+pliegue)*sin(a))
   .addScaledVector(frente,(z+pliegue)*cos(a))
 }
}

export function tronco(b,id,j,limite){
 const fila=superior(b,j/16,id),{ejeX,centro,k}=b
 return (p,u)=>{
  fila(p,u)
  const x=p.dot(ejeX)-centro.dot(ejeX)
  // Reservar el costado para la manga sin aplastar el frente del chaleco.
  const ancho=limite-(j>13?.001:.004)*k
  const curva=Math.abs(x)/ancho
  const r=curva<.74?curva:.74+.26*Math.tanh((curva-.74)/.26)
  return p.addScaledVector(ejeX,Math.sign(x)*ancho*r-x)
 }
}

export function sisa(b,id,i,limite){
 const {centro,ejeX,ejeY,ejeZ,med,k}=b,d=2*i-1
 const alto=b.alto+(med.cuello??(id==='polar'?.158:.125)*k)
 const y=alto*11/16-(id==='cardigan'?.005:0)*k
 const p=centro.clone().addScaledVector(ejeX,d*limite).addScaledVector(ejeY,y)
 return (v,u)=>{
  const a=tau*(u-.5)
  return v.copy(p).addScaledVector(ejeY,d*sin(a)*alto*.18).addScaledVector(ejeZ,cos(a)*.092*k)
 }
}

export function manga(b,i,j,id,limite,borde){
 const {k,med,centro,ejeX,ejeY}=b,d=2*i-1,t=j/12
 const brazo=b['brazo'+i]??=tramos(b.lados[i])
 const {p,X,Z}=brazo.seccion(.11+.886*t)
 const bolsa=campana((t-.82)/.09),axila=campana((t-.5)/.119)
 const volumen=(id==='polar'?.037:id==='poleron'?.047:.051)*k
 const r=j>=11?med.muneca+(j===12?.003:.009)*k:(med.brazo+volumen)*(1+.077*bolsa)
 const apoyo=new Vector3(),inclinacion=limitar(-eje(b.lados[i].hombro,b.lados[i].codo).dot(ejeY))
 return (v,u)=>{
  const a=(u-.5)*tau
  const pliegue=.035*sin(6*a+3*t)+.055*bolsa*sin(8*a-2*t)+(.034+brazo.doblez*.027)*axila*sin(58*t+sin(a))
  const ancho=r*(1+(j>=11?.009*sin(10*a):pliegue))*(1-.17*axila*min(1,brazo.doblez))
  v.copy(p).addScaledVector(X,ancho*sin(a)).addScaledVector(Z,ancho*cos(a))
  if(j<5){
   // Redondear la copa. El interior nace más abajo que el exterior.
   const f=j/5,exterior=(1+d*sin(a))*.5
   borde(apoyo,u)
   v.lerp(apoyo,(1-f)**1.35)
   v.addScaledVector(ejeX,d*k*.044*inclinacion*sin(PI*f)*exterior)
   v.addScaledVector(ejeY,k*.039*inclinacion*sin(PI*f)*exterior)
  }
  const x=d*(v.dot(ejeX)-centro.dot(ejeX)),minimo=limite+.009*k
  // Comprimir gradualmente la cara interior y conservar redondo el puño.
  const delta=x-minimo
  return v.addScaledVector(ejeX,d*(sqrt(delta*delta+.00058*k*k)-delta)*.5)
 }
}

export function cadera(b,j){
 const {k,med,base,ejeY,frente}=b,t=j/5
 const p=b.centro.clone().addScaledVector(ejeY,k*(.088-.156*t))
 const r=med.cadera*perfil([.88,.885,.92,.945,.993,1.034],t)
 const z=(med.fondo+.01*k)*perfil([.89,.9,.93,.95,.98,1],t)
 return (v,u)=>{
  const a=(u-.5)*tau,f=.002*k*sin(11*a+t)
  return v.copy(p).addScaledVector(base,(r+f)*sin(a)).addScaledVector(frente,(z+f)*cos(a))
   .addScaledVector(ejeY,-.018*k*t**3*cos(a)**2)
 }
}

export function pernera(b,i,j){
 const {med,k,base}=b,d=i*2-1,l=b.lados[i],{tobillo,bota,rodilla}=l
 const t=j/12,fin=tobillo.clone(),alto=bota?bota.altura+.004:.035*k
 const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1)
 if(bota){X.applyQuaternion(bota.q);Y.applyQuaternion(bota.q);Z.applyQuaternion(bota.q)}
 fin.addScaledVector(Y,alto)
 const centro=l.cadera.clone().addScaledVector(b.ejeY,-.079*k)
 const p=centro.clone().lerp(fin,t)
 const deriva=rodilla.clone().sub(centro.clone().lerp(fin,.59))
 // La rodilla guía el volumen en profundidad. No invertir secciones cuando
 // la caña alcanza casi la rodilla al despegar el pie del suelo.
 deriva.addScaledVector(b.ejeY,-deriva.dot(b.ejeY))
 p.addScaledVector(deriva,.74*sin(PI*t))
 if(j>=11)p.copy(fin).addScaledVector(Y,j===11?.041*k:0)
 const r=med.muslo+k*perfil([.02,.036,.047,.055,.059,.059,.057,.055,.049,.042,.028,.007,-.019],t)
 const mezcla=limitar((j-2)/9)
 X.lerp(base,1-mezcla).normalize();Z.lerp(b.frente,1-mezcla).normalize()
 const ancho=bota&&j>=11?(j===11?.087:.061):r
 const fondo=bota&&j>=11?(j===11?.079:.057):r+(.019-.013*t)*k
 const radio=fin.dot(Y)
 return (v,u)=>{
  const a=(u-.5)*tau,s=sin(a),z=cos(a)
  const onda=j>=11?0:.036*sin(6*a+2*t)+.021*cos(9*a-4*t)+.045*campana((t-.62)/.18)*sin(42*t+2*z)
  v.copy(p).addScaledVector(X,ancho*s*(1+onda)).addScaledVector(Z,fondo*z*(1+onda))
  if(j<11){
   v.addScaledVector(base,d*.023*k*sin(PI*t))
   const dist=d*(v.dot(base)-b.centro.dot(base))-.006*k
   v.addScaledVector(base,d*(sqrt(dist*dist+.00052*k*k)-dist)*.5)
   if(bota)v.addScaledVector(Y,max(0,radio+(.041+.012*(11-j))*k-v.dot(Y)))
  }
  // La presilla posterior queda detrás de la costura, fuera del tejido.
  if(bota&&j===11)v.addScaledVector(Z,.024*max(0,-z)**6)
  return v
 }
}
