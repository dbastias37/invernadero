import {moverRoseta} from './roseta.js'
import {BufferAttribute,MathUtils} from 'three'
import {azar,brotes,cuadriculas,ramasBrisa,zonasPoda} from '../estudio/malla.js'

const {min,max,sqrt,sin,cos}=Math
const {clamp}=MathUtils
// Dos vec4 por articulación. El índice cero se reserva para tejido sin bisagra.
// Las copas densas priorizan ramas, después hojas grandes y por último pétalos.
export const capacidad=64
export function articulaciones(mallas,semilla){
 const pivotes=new Float32Array(4*capacidad),piezas=[],ramas=new Map(),hojas=[],petalos=[]
 let densidad=0
 function insertar(clave,x,y,z,largo,ancho,radio,carga,rama){
  if(piezas.length>=capacidad-1||largo<.004)return 0
  const indice=piezas.length+1
  const patron=azar(semilla,clave),azar2=azar(clave,semilla)
  // Aproximaciones geométricas. Una vara gruesa resiste la flexión.
  // Una lámina ancha o una flor en el extremo aumenta la inercia.
  const masa=clamp(largo*(rama?.9:1.25)+ancho*2.3+carga*6+densidad*.17,0,1)
  const grosor=rama?clamp(radio*90,0,.72):clamp(ancho*1.85,0,.48)
  const elasticidad=(.56+.55*azar2)*(1-grosor*.79)*(.32+.68*min(1,largo*7))
  const frecuencia=(rama?12:18)*(1-.49*masa)*(.84+.36*patron)
  const fase=patron*6.283+2.1*x-3.8*z
  const velocidad=(rama?1.46:2.36)*(.75+.85*azar2)*(1-.39*masa)
  const amplitud=elasticidad*(rama?.049:.063)/(1+.36*densidad)
  pivotes.set([x,y,z,1/largo],4*indice)
  piezas.push({clave,indice,rama,masa,frecuencia,fase,velocidad,amplitud,
   direccion:azar(semilla,'eje'+clave)*2-1,x:0,z:0,vx:0,vz:0})
  return indice
 }
 function marcar(datos,ini,fin,canal,id){
  for(let i=3*ini+canal;i<3*fin;i+=3)datos[i]=id
 }
 const geos=mallas.map(m=>m.geometry)
 const soloVara=geos.some(g=>g.userData.rosetaFija)
 for(const g of geos)densidad+=(zonasPoda.get(g)?.length||0)
 densidad=clamp(densidad/55,0,1)
 for(const [k,geo] of geos.entries()){
  const a=geo.attributes.position,datos=new Int8Array(3*a.count)
  geo.setAttribute('flexibilidad',new BufferAttribute(datos,3,true))
  for(const {ini,fin,id,nudo,extremo,radio,carga} of ramasBrisa.get(geo)||[]){
   if(soloVara&&id!=='vara')continue
   if(!ramas.has(id))ramas.set(id,insertar('rama/'+id,nudo.x,nudo.y,nudo.z,nudo.distanceTo(extremo),0,radio,carga,true))
   marcar(datos,ini,fin,1,ramas.get(id))
  }
  // La vara ya incluye sus flores. La madre y los hijuelos quedan sin bisagras.
  if(soloVara)continue
  // El pedicelo mueve el cáliz y todos sus pétalos desde la misma inserción.
  for(const {id,nudo,inicio,fin} of brotes.get(geo)||[]){
   if(typeof id!=='number'||fin<=inicio)continue
   let largo=0
   for(let i=inicio;i<fin;i++)largo=max(largo,(a.getX(i)-nudo.x)**2+(a.getY(i)-nudo.y)**2+(a.getZ(i)-nudo.z)**2)
   largo=sqrt(largo)
   const rama=insertar('flor/'+id,nudo.x,nudo.y,nudo.z,largo,0,.0018,.28*largo,true)
   marcar(datos,inicio,fin,1,rama)
  }
  function medir(ini,fin,id,lista){
   const x=a.getX(ini),y=a.getY(ini),z=a.getZ(ini)
   let largo2=0,punta=ini
   for(let j=ini;j<fin;j++){
    const d=(a.getX(j)-x)**2+(a.getY(j)-y)**2+(a.getZ(j)-z)**2
    if(d>largo2){largo2=d;punta=j}
   }
   if(largo2<.000016)return
   lista.push({datos,a,ini,fin,clave:k+'/'+id,x,y,z,largo:sqrt(largo2),largo2,punta})
  }
  const zonas=zonasPoda.get(geo)||[]
  if(piezas.length===capacidad-1)continue
  for(const h of zonas)if(h.tipo==='Hoja')medir(h.ini,h.fin,h.id,hojas)
  if(hojas.length+piezas.length>=capacidad-1)continue
  let j=0
  for(const {b,n,m,cerrar,ocupada} of cuadriculas.get(geo)||[]){
   if(cerrar||ocupada||n<3||m<3)continue
   while(j<zonas.length&&zonas[j].fin<=b)j++
   if(zonas[j]?.ini<=b)continue
   medir(b,b+(n+1)*m,'petalo/'+b,petalos)
  }
 }
 for(const lista of [hojas,petalos]){
  if(piezas.length===capacidad-1)break
  if(lista.length+piezas.length>=capacidad)lista.sort((a,b)=>b.largo-a.largo)
  // Sólo las láminas con articulación necesitan un segundo recorrido para
  // calcular el ancho. Se conserva la prioridad por longitud y orden de nudo.
  for(const {datos,a,ini,fin,clave,x,y,z,largo,largo2,punta} of lista){
   if(piezas.length===capacidad-1)break
   const dx=a.getX(punta)-x,dy=a.getY(punta)-y,dz=a.getZ(punta)-z
   let ancho2=0
   for(let j=ini;j<fin;j++){
    const u=a.getX(j)-x,v=a.getY(j)-y,w=a.getZ(j)-z
    const f=(u*dx+v*dy+w*dz)/largo2
    ancho2=max(ancho2,(u-f*dx)**2+(v-f*dy)**2+(w-f*dz)**2)
   }
   const ancho=min(.65*largo,sqrt(ancho2))
   const indice=insertar(clave,x,y,z,largo,ancho,0,0,false)
   if(!indice)break
   marcar(datos,ini,fin,0,indice)
  }
 }
 return {soloVara,piezas,pivotes,giros:new Float32Array(4*capacidad),residuo:0}
}

export function restaurarBrisa(b,anterior){
 if(b.soloVara&&!b.piezas.length)return
 for(const k of ['x','z','vx','vz','residuo'])b[k]=anterior[k]
 if(!b.soloVara&&b.piel?.hojas.length&&anterior.piel){
  const limbos=new Map(anterior.piel.hojas.map(h=>[h.clave,h.id]))
  for(const h of b.piel.hojas){
   const id=limbos.get(h.clave)
   if(id)for(let i=0;i<3;i++)b.piel.roces[3*h.id+i]=anterior.piel.roces[3*id+i]
  }
 }
 const previas=new Map(anterior.piezas.map(p=>[p.clave,p]))
 for(const p of b.piezas){
  const viejo=previas.get(p.clave)
  if(viejo)for(const k of ['x','z','vx','vz'])p[k]=viejo[k]
 }
}
export function detener(b){
 b.x=b.z=b.vx=b.vz=b.residuo=0
 b.aire.set(0,0,0,0);b.forma.w=0
 b.giros.fill(0)
 for(const p of b.piezas)p.x=p.z=p.vx=p.vz=0
}

// Impulso común y turbulencia local no periódica en la escala de un paso.
// Integración implícita del resorte. El freno depende de la carga.
export function responder(b,fx,fz,tiempo,dt,perfil,aumento,peso=1,libertad=1){
 const nivel=Math.sqrt(fx*fx+fz*fz)
 const pasos=Math.ceil(dt*60),h=dt/pasos,amplitud=6*aumento*aumento
 let residual=0
 for(const p of b.piezas){
  const t=tiempo*p.velocidad*perfil.ritmo*.57+p.fase
  const onda=sin(t+.52*sin(.46*t+p.fase)),cruce=cos(1.61*t+p.fase)
  const ganancia=(p.rama?perfil.vaiven:perfil.hoja)*p.amplitud
  const libre=libertad*(p.rama?.81:1)
  const comun=.53+libre*(.49*onda+.22*cruce)
  const lateral=libre*(.58*cruce+.23*p.direccion+.24*onda)
  const tx=(comun*fx-lateral*fz)*ganancia
  const tz=(comun*fz+lateral*fx)*ganancia
  const k=p.frecuencia/Math.sqrt(1+(peso-1)*p.masa)
  const impulso=h*k*k
  const den=1/(1+h*k*(2*perfil.rebote*(.74+.4*p.masa)+h*k))
  for(let j=0;j<pasos;j++){
   p.vx=(p.vx+impulso*(tx-p.x))*den
   p.vz=(p.vz+impulso*(tz-p.z))*den
   p.x+=h*p.vx;p.z+=h*p.vz
  }
  const i=p.indice*4,limite=aumento/Math.sqrt(1+amplitud*(p.x*p.x+p.z*p.z))
  b.giros[i]=p.z*limite
  b.giros[i+1]=(p.x*p.direccion+.42*p.z)*limite*(p.rama?.21:.68)
  b.giros[i+2]=-p.x*limite
  b.giros[i+3]=nivel*libre*ganancia*.14*cruce*aumento
  residual=max(residual,Math.abs(p.x)+Math.abs(p.z)+.1*(Math.abs(p.vx)+Math.abs(p.vz)))
 }
 b.residuo=residual
}

// Rotación de Cayley. Una punta describe un arco y la inserción se queda fija.
// Se dobla primero la hoja, luego su rama, también en el pase de sombras.
export const cabecera=`
 uniform vec4 aireVivero, formaBrisa;
 uniform vec4 pivotesBrisa[${capacidad}], girosBrisa[${capacidad}];
 uniform vec3 roces[${capacidad}];
 attribute vec3 flexibilidad;
 vec3 doblar(vec3 punto,int i){
  if(i==0)return punto;
  vec4 pivote=pivotesBrisa[i], giro=girosBrisa[i];
  vec3 r=punto-pivote.xyz;
  float u=clamp(length(r)*pivote.w,0.,1.);
  vec3 eje=giro.xyz*u;
  eje.y+=giro.w*u*u*u;
  vec3 tangente=cross(eje,r);
  return punto+(tangente+.5*cross(eje,tangente))/(1.+.25*dot(eje,eje));
 }
`
export const desplazar=`
 if(roces[0].x>0.){
  ${moverRoseta}
 }else if(formaBrisa.w>0.){
  int hoja=int(flexibilidad.x*127.+.5);
  int rama=int(flexibilidad.y*127.+.5);
  vec3 origenBrisa=transformed;
  transformed=doblar(doblar(transformed,hoja),rama);
  float libre=max(0.,origenBrisa.y)+formaBrisa.z*max(0.,-origenBrisa.y);
  float apoyo=libre*libre/(.24+1.6*libre);
  float lateral=dot(origenBrisa.xz,vec2(5.6,7.4));
  float faseRama=sin(lateral+aireVivero.z);
  transformed.xz+=apoyo*formaBrisa.x*(aireVivero.xy*(.0036+.0021*faseRama)
    +vec2(-aireVivero.y,aireVivero.x)*(.003*faseRama));
 }
 // El signo distingue limbos radiales. El pecíolo conserva su anclaje.
 if(abs(flexibilidad.z)>.003){
  int idRoce=int(abs(flexibilidad.z)*127.+.5);
  float uRoce=flexibilidad.z<0.?(foliar.z*255.-128.)/126.:foliar.y;
  transformed+=roces[idRoce]*max(0.,(uRoce-.012)/.988);
 }
 #include <project_vertex>
`
