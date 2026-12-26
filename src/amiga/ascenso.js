// Eje Z local hacia el mesón. Esqueleto en cm, escena en metros y tiempo en s.
// Las fases sin apoyo usan la gravedad. La postura local se calcula alrededor
// del punto medio del tronco, no de los dedos que se pliegan en vuelo.
import {muestra} from './descenso.js'
const {min,max,sqrt,sin,cos,PI}=Math
const sat=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
function r(t,a=0,b=1){const f=sat((t-a)/(b-a));return f*f*(3-2*f)}
function curva(a,b,va,vb,dt,u){
 return mix(a,b,r(u))+u*(1-u)*dt*(va*(1-u)-vb*u)
}
// Cadera (z,y), hombros (z,y), elevación de la mirada. Las manos ayudan a
// levantar el pecho antes de despegar. Después se flexionan ambos carpos.
const previa=[
 [0,-12,20.3,11,20,0],
 [.18,-11.7,18.4,10.95,19.55,.47],
 [.32,-11.2,15.8,10.44,18.6,.52],
 [.51,-11.14,10.47,9.16,13.21,.56],
 [.56,-11.43,10.14,8.98,13.52,.61],
 [.604,-10.72,11.48,8.43,17.51,.65],
 [.635,-9.38,12.88,8.12,20.87,.63]
]
const despegue=.71,impulso=despegue-.15
const Z=8.25,Y=33.64,L=Math.hypot(12.5,20),angulo=Math.atan2(20,12.5)
const ult=.635
// t normalizado, z e y de la mano respecto al hombro, giro del carpo.
const manos=[
 [0,8,-12.8,1.01],[.18,10,-8.3,1.07],[.39,11.2,-7.65,.86],
 [.63,14.38,-10.23,.28],[.79,14.18,-13.1,-.08],
 [.915,12.71,-15.56,-.07],[1,11.8,-17.25,0]
]
// Corvejón y rodilla se recogen bajo el vientre antes de cruzar el canto.
const posteriores=[
 [0,-7.62,-20.835,.73],[.112,-10.41,-17.61,1.09],
 [.32,-7.4,-12.4,.95],[.56,-1.7,-10.74,.68],
 [.78,2.68,-11.47,.42],[1,5.15,-14.04,.17]
]
export function ascenso(inicio,fin,borde){
 const l=100*Math.hypot(fin.x-inicio.x,fin.z-inicio.z),h=100*(fin.y-inicio.y)
 if(h<50||h>119||borde<.158||l-100*borde<54||l<87||l>151)return null
 const g=981,altura=h+30.9,vy=sqrt(2*g*(altura-Y)),cima=despegue+vy/g
 const angFin=-.295,altoManos=18.8
 const yFin=altoManos-.5*L*sin(angFin),zFin=l+1.3-.5*L*cos(angFin)
 const contacto=cima+sqrt(2*(altura-h-yFin)/g),aire=contacto-despegue
 const vx=(zFin-Z)/aire,traseras=contacto+.106,duracion=contacto+.473
 const absorber=[
  [0,zFin-.5*L*cos(angFin),2*yFin-altoManos,l+1.3,altoManos,
   zFin-.5*L*cos(angFin)+5.15,2*yFin-altoManos-14.04],
  [.033,l-16.45,24.86,l+5.28,14.68,l-13.4,9.1],
  [.075,l-13.04,21.64,l+8.61,13.37,l-11.17,4.35],
  [.106,l-11.87,17.73,l+9.94,14.24,l-10.6,1.55],
  [.154,l-11.42,13.17,l+10.86,16.37,l-10.6,1.55],
  [.284,l-11.74,19.61,l+11.26,20.54,l-10.6,1.55],
  [.418,l-12,20.3,l+11,20,l-10.6,1.55],
  [.473,l-12,20.3,l+11,20,l-10.6,1.55]
 ]
 function paso(t){
  t=min(duracion,max(0,t))
  const w=t-despegue,k=sat(w/aire),rec=t-contacto
  let ca,cy,pe,py,alzar,manosRel,piesRel
  const carga=r(t,.18,.527)*(1-r(t,.631,.708))
  // La potencia nace arriba y termina en la extensión del tarso.
  // Duración de referencia de la fase propulsiva, Zajac et al. (1981).
  const talon=r(t,.66,.71)*(1-r(k,.06,.37))
  const punta=r(t,.67,.71)
  const plegar=r(k,.1,.46)*(1-r(k,.71,1))
  if(t<=ult){
   ;[ca,cy,pe,py,alzar]=muestra(previa,t)
  }else if(w<0){
   const dt=despegue-ult,u=(t-ult)/dt
   const ax=curva(-.63,Z,22,vx,dt,u),ay=curva(16.875,Y,83,vy,dt,u)
   const ext=curva(17.5,12.5,-43,-9,dt,u),elev=curva(7.99,20,65,5,dt,u)
   ca=ax-ext*.5;pe=2*ax-ca;cy=ay-elev*.5;py=2*ay-cy
   alzar=mix(.63,.469,r(u))
  }else if(rec<0){
   const ax=Z+vx*w,ay=Y+vy*w-.5*g*w*w
   const pitch=mix(angulo,angFin,r(k,.075,1))+.033*sin(PI*k)
   const espina=L-2.6*plegar
   ca=ax-.5*espina*cos(pitch);cy=ay-.5*espina*sin(pitch)
   pe=2*ax-ca;py=2*ay-cy
   alzar=mix(.469,-.17,r(k,.015,.94))
   manosRel=muestra(manos,k);piesRel=muestra(posteriores,k)
  }else{
   let rz,ry
   ;[ca,cy,pe,py,rz,ry]=muestra(absorber,rec)
   cy+=h;py+=h
   piesRel=[rz-ca,ry+h-cy,.17*(1-r(rec,0,.096))]
   alzar=mix(-.17,.015,r(rec,.03,.249))
  }
  const z=rec>=0?curva(zFin,l,vx,0,.133,sat(rec/.133)):
   w<0?curva(0,Z,0,vx,despegue-ult,sat((t-ult)/(despegue-ult))):Z+vx*w
  // La raíz del juego sigue el suelo hasta despegar y se estabiliza al
  // pasar el punto más alto. Tanto huesos como pies descuentan ese avance.
  const nivel=h*(1-(1-sat(w/(cima-despegue)))**2)
  const f=sat(z/l)
  const pos={x:mix(inicio.x,fin.x,f),z:mix(inicio.z,fin.z,f),y:inicio.y+nivel*.01}
  const apoyos=[],patas=[],dedos=[]
  for(let i=0;i<4;i++){
   const frente=i<2,izq=i%2
   let x,y,giro,apoyo
   if(frente){
    const sale=.612+izq*.009,entra=contacto+.014*izq
    if(w<0){
     const v=sat((t-sale)/(despegue-sale))
     x=mix(13.1,pe+8,r(v));y=1.55+r(v)*(py-14.35)
     giro=1.01*r(v,.37,1)
    }else if(rec<0){
     const [dx,dy,rot]=manosRel,arco=sin(PI*k)
     x=pe+dx-izq*1.12*arco
     y=py+dy+izq*1.85*r(k,.69,1);giro=rot
    }else{
     x=l+13.1;y=h+1.55+izq*1.85*(1-r(rec,0,.014));giro=0
    }
    apoyo=t<=sale||t>=entra
   }else{
    const u=sat((t-.064-izq*.116)/.149)
    if(w<0){
     x=mix(-10.6,-6.03,r(u))+.41*punta
     y=1.55+2.64*sin(PI*u)**2+1.255*punta
     giro=.42*sin(PI*u)**2+.73*punta
    }else{
     x=ca+piesRel[0];y=cy+piesRel[1];giro=piesRel[2]
    }
    apoyo=t<=despegue&&(u===0||u===1)||t>=traseras
   }
   patas.push([x-z,y-nivel]);apoyos.push(apoyo);dedos.push(giro)
  }
  const etapa=t<.24?'Mide la altura':t<impulso?'Flexión':t<despegue?'Impulso trasero':
   t<cima?'En el aire':t<contacto?'Extensión delantera':t<traseras?'Apoyo delantero':t<traseras+.13?'Amortiguación':'En el mesón'
  const peso=r(t,0,.121)*(1-r(rec,.327,.473))
  const id=t<despegue?'preparar':rec<0?'subir':rec<.34?'recibir':'quieta'
  return {pos,etapa,id,vel:0,ascenso:{peso,ca:ca-z,cy:cy-nivel,pe:pe-z,py:py-nivel,
   patas,apoyos,dedos,alzar,carga,talon,plegar,fase:k,rec,
   estira:r(t,.51,despegue)*(1-r(k,.25,.86)),cola:r(t,.13,.496)*(1-r(rec,.062,.459)),
   piso:-nivel}}
 }
 return {paso,duracion,impulso,despegue,cima,contacto,traseras}
}
