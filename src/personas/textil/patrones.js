import {Vector3,Quaternion} from 'three'

const {sin,cos,PI,max,min,exp}=Math,tau=2*PI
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
function tramos(lado,brazo){
 const [a,b,c]=brazo?[lado.hombro,lado.codo,lado.muneca]:[lado.cadera,lado.rodilla,lado.tobillo]
 const d1=eje(a,b),d2=eje(b,c),doblez=1-d1.dot(d2)
 if(d1.lengthSq()<.9||d2.lengthSq()<.9)throw new RangeError('Tramo sin longitud')
 const q=new Quaternion().setFromUnitVectors(abajo,d1)
 const x=new Vector3(1,0,0).applyQuaternion(q),z=new Vector3(0,0,1).applyQuaternion(q)
 const codo=new Quaternion().setFromUnitVectors(d1,d2),giro=new Quaternion()
 function seccion(t){
  const radio=brazo?.16:.135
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

function manga(b,i,t,id){
 const k=b.k,s=tramosDe(b,i,true),{p,X,Z}=s.seccion((t-.14)/.86*.994)
 const radio=b.med.brazo
 // La copa se mete bajo el hombro. El puño termina sobre la muñeca.
 p.addScaledVector(b.ejeX,(i===0?1:-1)*k*.047*max(0,1-t*5))
 const amplitud=perfil([.04,.81,.97,1,1,1,1.025,1.04,1.05,1.03,1.06,1.02,.6,.6],t)
 const volumen=(id==='polar'?.043:id==='poleron'?.052:.058)*k
 const r=t>.91?b.med.muneca+(t===1?.003:.009)*k:(radio+volumen)*amplitud
 const axila=campana((t-.58)/.128),bolsa=campana((t-.835)/.08)
 return (punto,u)=>{
  const a=(u-.5)*tau
  const pliegue=.038*sin(6*a+3*t)+.048*bolsa*sin(8*a-2*t)+
   (.054+s.doblez*.049)*axila*sin(63*t+1.3*sin(a))
  const ancho=r*(1+(t>.91?.009*sin(12*a):pliegue))
  return punto.copy(p).addScaledVector(X,ancho*sin(a)).addScaledVector(Z,ancho*cos(a))
 }
}
function pernera(b,i,t){
 const {p,X,Z}=tramosDe(b,i,false).seccion(-.021+(b.med.bota?.875:.965)*t)
 const r=b.med.muslo
 const rodilla=campana((t-.52)/.124),tobillo=campana((t-.915)/.106)
 const extra=b.k*perfil([-.024,.017,.037,.049,.056,.06,.057,.049,.036,.016,.009],t)
 const signo=i===0?-1:1
 p.addScaledVector(b.base,signo*extra*.47)
 return (punto,u)=>{
  const a=(u-.5)*tau
  const pliegue=.044*sin(6*a+2*t)+.021*cos(9*a-4*t)+
    .059*rodilla*sin(43*t+2*cos(a))+.045*tobillo*cos(65*t+sin(2*a))
  const ancho=(r+extra)*(1+pliegue*min(1,t*5))
  const exterior=sin(a)*signo
  // El volumen adicional se reparte hacia el costado, sin ensanchar el tiro.
  return punto.copy(p).addScaledVector(X,ancho*sin(a)-signo*max(0,-exterior)**2*extra*.55)
   .addScaledVector(Z,(ancho+.021*b.k*(1-t))*cos(a))
 }
}
function tramosDe(b,i,brazo){
 const clave=(brazo?'brazo':'pierna')+i
 return b[clave]??=tramos(b.lados[i],brazo)
}

function superior(b,t,id){
 const abierto=id==='cardigan',polar=id==='polar'
 const {med,k,ejeX,ejeY,ejeZ}=b
 const cuello=med.cuello??(polar?.158:.125)*k
 const y=(b.alto+cuello)*(1-t)-(abierto?.082:-.003)*k*t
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
function bajo(b,t,falda){
 const {med,k,base,ejeY,frente}=b
 const p=b.centro.clone().addScaledVector(ejeY,.089*k-t*(falda?b.largo*1.044:.177*k))
 const f=falda?perfil([.94,1.05,1.14,1.25,1.36,1.5,1.62,1.78,1.90,2.04,2.18],t)
  :perfil([.925,.955,1.04,1.082,1.106,1.095,1.015],t)
 const r=med.cadera*f,z=(med.fondo+.012*k)*f
 return (punto,u)=>{
  const a=(u-.5)*tau
  const ch=sin(a),cv=cos(a)
  const arruga=falda?(.008+.039*t)*sin(9*a+t*.66)+(.006+.009*t)*sin(13*a-1.9*t)+.008*cos(5*a+1.3*t)
   :.004*sin(13*a+t)
  const pliegue=k*arruga*min(1,9*t)
  const h=falda?.014*k*t**3*cos(9*a+1):-.016*k*t**3*cv*cv
  return punto.copy(p).addScaledVector(ejeY,h).addScaledVector(base,(r+pliegue)*ch)
   .addScaledVector(frente,(z+pliegue)*cv)
 }
}

// n = segmentos de contorno, m = intervalos de arriba abajo.
// Las distancias máximas de desplazamiento se expresan en metros del patrón.
export function paneles(id){
 const par=[0,1]
 if(id==='falda')return [
  {nombre:'Falda',n:40,m:16,fila:(b,t)=>bajo(b,t,true),libre:t=>t<=.063?0:.009+.22*t*t,contacto:'piernas'}
 ]
 if(id==='barril')return [
  {nombre:'Pretina y tiro',pretina:true,n:24,m:6,fila:(b,t)=>bajo(b,t,false),libre:t=>t<.34?0:.008*t},
  ...par.map(i=>({nombre:'Pernera '+i,n:16,m:14,fila:(b,t)=>pernera(b,i,t),contacto:'pierna',i,
    libre:t=>t<.15?0:.015+.054*sin(t*2.58)}))
 ]
 const abierto=id==='cardigan'
 return [
  {nombre:'Cuerpo',n:32,m:16,abierto,fila:(b,t)=>superior(b,t,id),
   libre:(t,u)=>t<=.26?0:abierto?.008+.056*t*t+.036*t*max(0,1-9*min(u,1-u)):
    id==='polar'&&u===.5?.004:.008+.024*sin(t*2.9)},
  ...par.map(i=>({nombre:'Manga '+i,n:16,m:13,manga:true,fila:(b,t)=>manga(b,i,t,id),contacto:'brazo',i,
   libre:t=>t<=.235||t>=.92?0:.008+.047*sin(PI*(t-.23)/.7)}))
 ]
}
