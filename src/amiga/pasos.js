import {andar} from './andar.js'
import {V} from './modelo.js'
const {PI,sin,cos,min,max}=Math, tau=PI*2
const mix=(a,b,t)=>a+(b-a)*t
const sat=x=>max(0,min(1,x))
const rampa=x=>sat(x)**2*(3-2*sat(x))
const ciclo=x=>x-Math.floor(x)

// El período en segundos varía con la velocidad tangencial, medida en m/s.
// Los apoyos sucesivos son PD, AD, PI y AI. Se emparejan las diagonales al trotar.
export const frecuencia=v=>max(.72+.65*v,100*v/28.6)
export function zancada(fase,dt,v,giro,pivot,total=fase,libre=false,olfato=0){
 const paso=sat(v/.22+.63*pivot)
 const trote=rampa((v-.96)/.56),galope=rampa((v-1.75)/.72)
 const intensidad=libre?rampa((v-.09)/.074)*(1-rampa((v-.6)/.31))*(1-rampa(pivot/.43)):0
 const largo=27.54-3.24*olfato
 const hz=mix(frecuencia(v),v*100/largo,intensidad)*(v||pivot?1:0), apoyo=mix(.656-.106*min(v,1.6),.287,galope)
 const vuelta=total+dt*hz,nueva=ciclo(vuelta)
 const estilo=intensidad>0?andar(intensidad,vuelta,largo,olfato):null
 const reune=cos(tau*(nueva-.87))*galope
 const balance=sin(tau*(nueva-.12))*paso*(1-galope)
 const vertical=mix(cos(2*tau*(nueva-.066)),1.54*cos(tau*(nueva-.344)),galope)*paso
 function extremidad(i){
  const frente=i<2,s=i%2?1:-1
  const contacto=mix((s>0?.5:0)+(frente?.254+.255*trote:0),(s>0?.093:0)+(frente?.441:0),galope)
  const u=ciclo(nueva-contacto),w=sat((u-apoyo)/(1-apoyo))
  // El pie retrocede a la misma velocidad que la raíz durante el apoyo.
  // Hermite conserva esa derivada en salida y contacto. Hay alcance antes de apoyar.
  const tramo=hz>0?(v*100-s*4.45*giro*pivot)/hz:0
  const avance=tramo*(apoyo*.5-u+rampa(w))
  const arco=sin(PI*w)**2
  const lift=paso*arco*(1+.36*sin(tau*w))
  const doblar=paso*rampa(w/.28)*(1-rampa((w-.39)/.5))
  const huella=paso*(frente?.04:-.36)
  const b={rumbo:0,hombro:0,lado:0,u,apoyo:u<apoyo||!paso,desplazamiento:avance+huella,
   alto:lift*((frente?3.26:3.72)+1.17*trote+3.19*galope),
   levantar:lift,flex:doblar,angulo:doblar*(frente?.712:.38)-.22*arco*paso*rampa((w-.38)/.35),
   escapula:paso*sin(tau*(u-.46)),separacion:s*paso*((frente?-.96:.19)+.78*arco)}
  return estilo?estilo.pisada(i,b):b
 }
 return {fase:nueva,paso,trote,galope,reune,vuelta,estilo,extremidad,
  balance:balance*(1-intensidad)+(estilo?.balance||0),
  vertical:vertical*(1-intensidad)+(estilo?.vertical||0)}
}

// Intensidad y posición de reposo por emoción. El reloj de la cola sigue
// avanzando mientras se detiene el cuerpo, se da un paso o cambia la mirada.
const expresiones={
 // altura, oscilación, punta, frecuencia, pupila, oreja, párpado, gancho
 calma:[.37,.26,.21,1.92,.51,0,0,.31],
 curiosa:[.91,.2,.38,2.44,.79,-.07,.018,.54],
 alegre:[1.24,.17,.27,2.86,.63,.07,.09,.75],
 alerta:[.36,.095,.15,2.64,.98,-.11,0,.21],
 molesta:[-.35,.63,.58,5.8,.91,.54,.22,.32],
 cansada:[-.68,.12,.11,1.27,.39,.15,.36,.16],
 mimosa:[1.25,.22,.21,1.64,.54,.17,.24,.92],
 hambrienta:[.94,.3,.34,3.11,.7,.09,.05,.61],
 juguetona:[.43,.42,.56,4.1,.99,-.065,0,.59]
}
export function expresion(){
 const rasgos=[],azimut=[],angulo=[]
 let reloj=0,rot=0
 function reiniciar(){
  reloj=rot=0
  rasgos.splice(0,8,...expresiones.calma);azimut.length=angulo.length=0
 }
 function sentir(dt,ctx){
  const objetivo=expresiones[ctx.emocion]||expresiones.calma
  for(let i=0;i<8;i++)rasgos[i]=mix(rasgos[i],objetivo[i],ctx.inmediato?1:1-Math.exp(-dt*5))
  reloj+=dt*rasgos[3];rot=mix(rot,ctx.giro||0,1-Math.exp(-dt*4))
  return {pupila:rasgos[4],oreja:rasgos[5],parpado:rasgos[6]}
 }
 function cola(dt,ctx,a,t,pelvis,marcha,air,giro,inclinacion){
  const [altura,amplitud,punta]=rasgos
  const curl=sat(a.sit+a.lie),saludo=sat(a.saludo+a.pedir+.4*a.caricia)
  const impulso=rampa((sin(.93*t+1.35)-.4)/.6)
  const baja=ctx.descenso,sube=ctx.ascenso,cola=baja?.cola||sube?.cola||0
  const raiz=inclinacion*(baja?.peso||sube?.peso||ctx.puerta?.alza||0)*.97
  let p=pelvis.clone().add(V(0,2.22*cos(raiz)+5.32*sin(raiz),2.22*sin(raiz)-5.32*cos(raiz)))
  for(let i=0;i<=10;i++){
   const h=i/10,onda=reloj-2.84*h,h2=h*h
   const lat=amplitud*(sin(onda)+.56*cos(reloj*.58-1.81*h))
   const latido=(punta*(.31+.94*impulso)+.64*a.punta+.25*a.acecho)*sin(2.41*reloj-h*4.2)
   const giroReposo=[.13,.51,1.03,1.52,1.87,2.21,2.67,2.95,3.11,3.26,3.49][i]
   let az=lat*(1-.94*curl)-curl*giroReposo+h2*(latido*(1-.81*curl)+.36*(ctx.gesto?.tail||0))-.29*rot*h
   let elev=altura+.52*sin(2.71*h)+.118*sin(onda*.7)-.48*marcha.paso-.53*marcha.galope
   elev=mix(elev,1.02+.58*sin(2.59*h),saludo)
   // Al sentarse, el metatarso forma un arco más ancho. La punta
   // cede hacia fuera al aproximarse al talón. El giro se distribuye
   // sobre los cuatro últimos tramos para mantener su longitud.
   if(i>=6&&a.sit>.5){
    const borde=rampa((a.sit-.5)/.47)*rampa((-p.x-9.6)/2.9)*rampa((p.z+19)/7)
    const limite=max(-.54,min(.54,(-12.52-p.x)/((11-i)*3.4)))
    const ang=-PI-Math.asin(limite)
    const d=az-ang
    az+=borde*.5*(Math.sqrt(d*d+.064**2)-d)
   }
   // La punta curva va a la zaga del arranque de la cola.
   const arriba=.62*marcha.paso*(1-marcha.galope)*sat(1-Math.abs(altura-.47))
   elev=mix(elev,.76+.65*sin(2.2*h)+.104*sin(onda),arriba)
   if(marcha.estilo){
    const e=marcha.estilo
    az+=e.cola*(.39+.54*h)+.079*e.fuerza*h*sin(tau*e.c-2.8*h)
    elev+=e.punta*(.32+.64*h)+.043*e.fuerza*sin(tau*e.c-3.1*h)
   }
   elev-=rampa((h-.68)/.32)*(rasgos[7]+.44*saludo)
   elev=mix(elev,-.08+.18*sin(onda),sat(air+.77*a.estirar+.74*a.bajar))
   elev=mix(elev,[-.37,-.74,-.76,-.55,-.34,-.19,-.08,-.04,.007,.14,.31][i]+.31*h2*latido+.05*h2*sin(t*1.8),curl)
   // El primer tramo sale de la grupa antes de dejar caer la punta.
   const limite=1-rampa(h/.44)
   elev=mix(elev,max(elev,-.28),limite*(1-curl))
   az=mix(az,max(-.38,min(.38,az)),limite*(1-curl))
   if(ctx.puerta){
    // Contrapeso lateral con la punta curvada, libre del lomo al erguirse.
    az=mix(az,-.68-1.52*h+.12*sin(onda),ctx.puerta.alza)
    elev=mix(elev,-.52+.47*h+1.96*rampa((h-.45)/.55)+.08*sin(onda),ctx.puerta.alza)
   }
   // Filtrado independiente de once tramos. Rotación explícita evita el
   // cambio de eje que ocurre al alinear dos vectores opuestos.
   const k=ctx.inmediato?1:1-Math.exp(-dt*(20-7*h))
   azimut[i]=mix(azimut[i]??az,az,k)
   if(ctx.recogerCola)elev=mix(elev,1.27+.21*h,(1-curl)*rampa((i+1)/3))
   angulo[i]=mix(angulo[i]??elev,elev,k)
   const yaw=azimut[i]*(1-.81*cola)
   // La cola desciende en el despegue, luego remonta el canto con retardo.
   const contrapeso=sube?-.21-.48*sube.estira+.208*h+.72*rampa((sube.fase-.32-.09*h)/.57)
    +.147*sin(h*5-4*sube.fase):.62+.74*(baja?.alza||0)-.59*h+.36*Math.cos(5*h+reloj*.52)
   const disponible=(p.z+(ctx.canto??100)-2.3)/((11-i)*3.4+1.1)
   const despeje=disponible<1?Math.acos(sat(disponible)):-1.57*rampa((disponible-1)*3)
   const pitch=max(despeje,mix(angulo[i],contrapeso,cola),Math.asin(max(-1,min(1,(2.17-.60*h-p.y+(sube?.piso||0))/3.4))))
   giro(23+i,V(0,22.4,-17-3.4*i),p,pitch,-yaw)
   p=V(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)).multiplyScalar(3.4).add(p)
  }
  return p
 }
 function guardar(){return {reloj,rot,rasgos:[...rasgos],azimut:[...azimut],angulo:[...angulo]}}
 function restaurar(d){
  reloj=d.reloj;rot=d.rot
  for(const [a,b] of [[rasgos,d.rasgos],[azimut,d.azimut],[angulo,d.angulo]])a.splice(0,a.length,...b)
 }
 return {reiniciar,sentir,cola,guardar,restaurar}
}

// En el salón hay aceleración real y virajes. Fijar cada apoyo en coordenadas
// del suelo evita arrastrar las patas al redondear las esquinas. En un giro
// cerrado se limita la corrección para conservar el alcance anatómico.
export function anclajes(){
 const patas=Array.from({length:4},()=>({x:0,z:0,dx:0,dz:0,fija:false}))
 function soltar(i){const p=patas[i];p.fija=false;p.dx=p.dz=0}
 function apoyar(i,pie,pisa,base,dt){
  const a=patas[i],c=cos(base.rumbo),s=sin(base.rumbo)
  if(pisa){
   if(!a.fija){
    a.x=base.x*100+c*pie.x+s*pie.z
    a.z=base.z*100-s*pie.x+c*pie.z
    a.fija=true
   }
   const x=a.x-base.x*100,z=a.z-base.z*100
   const dx=c*x-s*z-pie.x,dz=s*x+c*z-pie.z
   a.dx=max(-2.32,min(2.32,dx))
   a.dz=max(-3.54,min(3.54,dz))
  }else{
   a.fija=false
   const k=Math.exp(-dt*27);a.dx*=k;a.dz*=k
  }
  pie.x+=a.dx;pie.z+=a.dz
 }
 return {apoyar,soltar,reiniciar(){for(let j=0;j<4;j++)soltar(j)},
  guardar:()=>patas.map(a=>({...a})),restaurar:datos=>datos.forEach((d,i)=>Object.assign(patas[i],d))}
}
