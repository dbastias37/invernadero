// Plano de trabajo en metros, con el origen en el derrame. La vista, las manos
// y la colisión leen la misma pose de contacto, también a pocos FPS.
const paso=1/120, labio=-.55, boca=.286
const limite=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const suave=t=>t*t*(3-2*t)
const azar=semilla=>()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)

function esparcir(id,fuera){
 const r=azar([...id].reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0),fuera?331703:11449))
 const restos=[],cantidades=fuera?[66,39,68,190]:[15,21,109,256]
 const focos=[[-.15,-.13],[.13,.19],[.24,-.18],[-.21,.19],[.02,-.02]]
 for(const [tipo,n] of cantidades.entries())for(let i=0;i<n;i++){
  const [cx,cz]=focos[Math.floor(r()*focos.length)]
  let x=(r()-.5)*.79,z=(r()-.5)*.63
  if(tipo>=2&&r()<.76){
   x=cx+(r()+r()+r()-1.5)*.18
   z=cz+(r()+r()+r()-1.5)*.14
  }
  const escala=Math.max(1,Math.hypot(x/.39,z/.32)/(.84+.22*r()))
  const radio=[.022+r()*.037,.014+r()*.019,.005+r()*.009,.002+r()*.0042][tipo]
  restos.push({i:restos.length,tipo,radio,semilla:r(),giro:r()*2*Math.PI,x:x/escala,z:z/escala,
   vx:0,vz:0,salto:0,alto:0,empujado:false,dentro:false,desliz:0})
 }
 return restos
}

// La semilla reproduce tamaños, especies y tintes. Sólo cambian posición,
// giro y estado de cada pieza. Nunca se guarda una textura ni la pose del brazo.
function guardar(restos,angulo,pala){
 const bytes=new Uint8Array(5+6*restos.length),v=new DataView(bytes.buffer)
 v.setFloat32(0,angulo);v.setUint8(4,+pala)
 for(const p of restos){
  const j=5+p.i*6
  v.setInt16(j,Math.round(p.x*10000));v.setInt16(j+2,Math.round(p.z*10000))
  v.setUint8(j+4,Math.round(p.giro*128/Math.PI))
  v.setUint8(j+5,p.dentro?2:+p.empujado)
 }
 return btoa(String.fromCharCode(...bytes))
}
function cargar(restos,datos){
 if(typeof datos!=='string'||datos.length>4000)return
 let chars
 try{chars=atob(datos)}catch{return}
 if(chars.length!==5+6*restos.length)return
 const v=new DataView(Uint8Array.from(chars,c=>c.charCodeAt(0)).buffer)
 const angulo=v.getFloat32(0)
 if(!Number.isFinite(angulo)||Math.abs(angulo)>3.15)return
 for(const p of restos){
  const j=5+p.i*6
  p.x=limite(v.getInt16(j)/10000,-.72,.72)
  p.z=limite(v.getInt16(j+2)/10000,-.72,.72)
  p.giro=v.getUint8(j+4)*Math.PI/128
  p.empujado=!!v.getUint8(j+5);p.dentro=v.getUint8(j+5)===2
  p.desliz=+p.dentro
 }
 return {angulo,pala:!!v.getUint8(4)}
}

export function barrido(id,fuera,datos,barridoPrevio=0,recogidoPrevio=0){
 const restos=esparcir(id,fuera),total=restos.length
 const anterior=cargar(restos,datos)
 let angulo=anterior?.angulo||0,lista=anterior?.pala||false
 // En partidas antiguas las zonas ya barridas aportaban hojas al montón
 // central. Respetar tanto esa fracción como la parte ya recogida.
 if(!anterior&&barridoPrevio>0){
  for(const p of restos){
   if(p.semilla>=barridoPrevio)continue
   p.empujado=true;p.x*=.31;p.z*=.42
   if(p.i<Math.round(recogidoPrevio*total)){p.dentro=true;p.desliz=1}
  }
  lista=barridoPrevio>=.6
 }
 let recogidos=restos.filter(p=>p.dentro).length,movidos=restos.filter(p=>p.empujado).length
 let tiempo=0,acumulado=0,pulsado=false,pendiente=false,objetivo=0,fila=0,ajuste=0,ancla=0,retirada=0
 const q={x:.56,z:0,alto:.095,angulo:0,presion:0,vx:0,pala:0,salida:0}
 let reposo=0
 const densidad=new Float32Array(40*40)
 function volumen(dt){
  densidad.fill(0)
  for(const p of restos)if(!p.dentro){
   p.celda=Math.floor(p.x*28+20)+40*Math.floor(p.z*28+20)
   densidad[p.celda]+=[3,1.8,1,.34][p.tipo]
  }
  for(const p of restos)if(!p.dentro){
   const j=p.celda,d=densidad
   const n=d[j]+(d[j-1]+d[j+1]+d[j-40]+d[j+40])*.66+(d[j-41]+d[j+41]+d[j-39]+d[j+39])*.35
   const h=p.empujado?limite((n-5.5)*.00174,0,.064)*(.34+.66*Math.sin(p.semilla*2.95)):0
   p.alto+=(h-p.alto)*(1-Math.exp(-26*dt))
  }
 }
 volumen(1)
 // La escoba vuelve en el aire y se apoya por el lado que aún tiene restos.
 // La profundidad se puede corregir con el componente vertical del arrastre.
 function preparar(){
  let derecha=-1,cerca=0,lejos=0,primero=0
  for(const p of restos)if(!p.dentro){
   if(p.x>derecha){derecha=p.x;primero=p.z}
   cerca=Math.max(cerca,p.z);lejos=Math.min(lejos,p.z)
  }
  fila=lista?primero:cerca-lejos<.4?(cerca+lejos)/2:cerca>=-lejos?cerca-.145:lejos+.145
  ancla=limite(derecha+.154,.07,.68)
  objetivo=ancla;ajuste=0
 }
 preparar()
 function orientar(a){
  // Cambiar el sistema local sólo al cambiar de lado. Las hojas permanecen
  // en el mismo punto del piso al caminar alrededor de ellas.
  if(pendiente||pulsado||Math.abs(a-angulo)<.001)return
  const giro=angulo-a,c=Math.cos(giro),s=Math.sin(giro)
  for(const p of restos)if(!p.dentro){
   const x=p.x,z=p.z
   p.x=c*x+s*z;p.z=c*z-s*x;p.giro+=giro
   p.vx=p.vz=0
  }
  angulo=a;preparar()
 }
 function gesto(dx,dy){
  if(recogidos===total)return
  pulsado=true
  if(!dx&&!dy)return
  objetivo=limite(objetivo+dx*.0068,lista?-.568:-.335,ancla)
  ajuste=limite(ajuste+dy*.0026,-.24,.24)
  pendiente=true
 }
 function soltar(){
  pulsado=false
 }
 function parar(){
  reposo=0;pulsado=pendiente=false;q.alto=.095;q.presion=q.vx=q.pala=0
  for(const p of restos){p.vx=p.vz=p.salto=0;if(p.dentro)p.desliz=1}
  preparar()
 }
 function moverRestos(dx,dz,contacto){
  const sn=Math.sin(q.angulo),cs=Math.cos(q.angulo)
  const eje=dx*cs-dz*sn,signo=eje<0?-1:1,nx=signo*cs,nz=-signo*sn
  const dist=Math.hypot(dx,dz),velocidad=dist/paso
  let cambio=false,vivo=false
  for(const p of restos){
   if(p.dentro){
    if(p.desliz<1){p.desliz=Math.min(1,p.desliz+paso*(3.6+1.7*p.semilla));vivo=true}
    continue
   }
   const hoja=p.tipo<2,grano=p.tipo===2,r=p.radio
   let toca=false
   if(contacto){
    const x=p.x-q.x,z=p.z-q.z
    const lado=x*sn+z*cs,normal=x*nx+z*nz
    const frente=.042+r*.39+p.semilla**1.4*(hoja?.116:grano?.111:.106)+.013*(lado/.23)**2
    if(Math.abs(lado)<.236+r*.62&&normal>=-.049-dist&&normal<frente){
     const empuje=Math.min(frente-normal,(Math.abs(eje)+dist*.14)*1.46)
     const lateral=(dx*sn+dz*cs)*(.42+.37*p.semilla)-lado*empuje*(2.04+p.semilla*1.37)+(p.semilla-.5)*.037*dist
     const u=nx*empuje+sn*lateral,v=nz*empuje+cs*lateral
     const resbala=(hoja?.29:grano?.109:.162)*(.49+p.semilla*.8)*(fuera?.72:1)
     p.x+=u;p.z+=v
     p.vx=u/paso*resbala;p.vz=v/paso*resbala
     if(!p.empujado){p.empujado=true;movidos++}
     p.giro+=(p.semilla-.5)*dist*(hoja?8:5)
     p.salto=Math.max(p.salto,hoja?(.003+Math.abs(Math.sin(tiempo*13+p.i))*.015)*velocidad:.0025*velocidad*p.semilla)
     toca=cambio=true
    }
   }
   if(!toca&&(p.vx||p.vz)){
    const f=Math.exp(-paso*(fuera?1.28:1)*(hoja?8.2:grano?21:15))
    p.vx*=f;p.vz*=f
    if(Math.abs(p.vx)+Math.abs(p.vz)<.0009)p.vx=p.vz=0
    p.x+=p.vx*paso;p.z+=p.vz*paso;cambio=true
   }
   if(p.salto){p.salto=Math.max(0,p.salto-.124*paso);vivo=true}
   if(!toca&&!p.vx&&!p.vz)continue
   // El labio desvía las hojas de los extremos únicamente bajo el empuje de
   // las cerdas. Una pala que baja sobre un montón nunca se lo lleva sola.
   const abierta=q.pala>=.999
   if(abierta&&toca&&Math.abs(p.z)>=boca&&p.x<labio+.103&&dx<0){
    p.z-=Math.sign(p.z)*Math.min(-dx*1.24,(labio+.103-p.x)*.62)
   }
   if(abierta&&p.x<=labio+.003&&Math.abs(p.z)<boca&&p.vx<0){
    p.dentro=true;p.vx=p.vz=0;recogidos++;cambio=true
   }else{
    p.x=limite(p.x,abierta&&Math.abs(p.z)<boca?labio:labio+.027,.52);p.z=limite(p.z,-.395,.395)
   }
  }
  if(vivo||cambio)volumen(paso)
  return cambio
 }
 function avanzar(dt){
  let cambio=false,roce=false,dibujar=false
  const pala=q.pala,salida=q.salida
  acumulado+=Math.min(.12,dt)
  while(acumulado>=paso){
   acumulado-=paso;tiempo+=paso
   const x=q.x,z=q.z
   if(recogidos===total){
    retirada+=paso;q.salida=suave(limite((retirada-.56)/.72))
    pulsado=pendiente=false
   }
   q.pala=limite(q.pala+(lista?1:-1)*paso*2.4)
   const bajar=(pendiente||pulsado)&&q.alto<.003
   // No cortar un gesto corto recibido entre dos fotogramas. Terminar la
   // trayectoria pedida antes de levantar el cabezal, sin inventar avance.
   const tx=bajar?objetivo:ancla
   const u=suave(limite((ancla-tx)/(ancla+.38)))
   const tz=fila*(1-u*(ancla<=.071?.31:.94))+(bajar?ajuste:0)+Math.sin(Math.PI*u)*.043*Math.sign(fila)
   const distancia=Math.hypot(tx-x,tz-z)
   const k=Math.min(1-Math.exp(-paso*(bajar?24:21)),paso*(bajar?1.72:2.9)/(distancia+1e-8))
   q.x+=(tx-x)*k;q.z+=(tz-z)*k
   const apoyar=(pulsado||pendiente)&&(bajar||distancia<.009)
   q.alto=limite(q.alto+(apoyar?-.94:1.14)*paso,0,.095)
   q.presion=1-q.alto/.095
   q.angulo+=((.13*q.x-.33*fila)-q.angulo)*.14
   const dx=q.x-x,dz=q.z-z
   q.vx+=(dx/paso-q.vx)*.27
   const contacto=bajar&&pendiente&&Math.hypot(dx,dz)>.000015
   if(contacto){roce=true;reposo=1.3}
   // Los sectores quietos no recorren sus partículas ni suben matrices.
   if(reposo>0){
    if(moverRestos(dx,dz,contacto))cambio=true
    dibujar=true;reposo-=paso
   }
   if(!pulsado&&pendiente&&bajar&&distancia<.002){
    if(!lista&&movidos>0&&q.x<-.1){lista=true;cambio=true}
    pendiente=false;preparar()
   }
  }
  return {cambio,roce,dibujar:dibujar||pala!==q.pala||salida!==q.salida}
 }
 return {restos,q,orientar,gesto,soltar,parar,avanzar,
  guardar:()=>guardar(restos,angulo,lista),
  get angulo(){return angulo}, get lista(){return lista},get activo(){return pendiente||pulsado},
  get movidos(){return movidos},get recogidos(){return recogidos},get terminado(){return recogidos===total}}
}
