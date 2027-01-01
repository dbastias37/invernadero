import {pedicelo,baya} from '../estudio/pedicelo.js'
import {Group,DynamicDrawUsage} from 'three'
import {azar,v,Malla,tinta,clamp,curva,offset} from '../estudio/malla.js'
import {trama,distancia,espesor,radioGuia} from './trama.js'
import {paneles} from './catalogo.js'
import {dano,nivelFoliar} from '../poda/estado.js'
import {perfiles,rutas,reloj,visible,nudos} from './guias.js'

const tau=Math.PI*2
// Radio y caída desde el cáliz. El marco puede pasar por detrás de la
// punta del fruto aunque el nudo esté situado frente a un listón fino.
const volumen={uva:[.029,.115],pepino:[.017,.14],vaina:[.007,.14],granadilla:[.024,.055],kiwi:[.029,.073],copihue:[.027,.073]}
function salida(red,a,b,dx,dy,tipo){
 const [radio,largo]=volumen[tipo]
 const x=b.x+dx+a.origen.x,y=b.y+dy+a.origen.y-largo/2
 const borde=red.marcos.some(l=>distancia(x,y,l)<largo/2+radio+.016)
 const z=(borde?espesor(true)/2:red.superficie)+radio+.003
 return Math.max(.014,z-Math.abs(b.z+a.origen.z))
}
function hoja(m,b,clave,semilla,i,signo,color,largo,forma){
 const r=azar(semilla,i+47),a=i*2.39996+semilla
 const ex=v(Math.cos(a),Math.sin(a)*.78-.26,signo*(.038+.12*r)).normalize()
 const ez=v(-ex.y,ex.x,0).normalize(),normal=ex.clone().cross(ez).multiplyScalar(signo)
 // La cara interior del limbo queda por fuera de los travesaños.
 const raiz=offset(b,ex,.014+.004*r,normal,.009+.002*r)
 const peciolo=[0,.33,.67,1].map(u=>b.clone().lerp(raiz,u).addScaledVector(ez,.0023*Math.sin(u*Math.PI)*Math.cos(a)))
 m.peciolo(peciolo,.0016,0x86a04c,.001,5)
 const ancho=largo*({corazon:.46,ovalo:.33,lanza:.234,lobulo:.49,redonda:.52}[forma])
 const nervio=tinta(color,0xeafa94,.22),limbo=tinta(color,0x88b836,.16*r)
 const perfil=u=>offset(raiz,ex,u*largo,normal,(.102+.034*r)*largo*Math.sin(Math.PI*u),v(0,-1,0),u*u*largo*.24)
 const secciones=forma==='lobulo'?4:3
 m.banda(9,secciones*2+1,(u,a,j)=>{
  const t=j/secciones-1,onda=Math.sin(Math.PI*u)
  const w=ancho*onda**(forma==='redonda'?.42:.68)*(forma==='corazon'?1.43-u:1)
  const lobulo=forma==='lobulo'?(.36*Math.sin(2*Math.PI*u)-.24*Math.exp(-((u-.61)**2)/.007))*t*t:0
  const q=offset(perfil(u),ez,t*w*(1+lobulo),normal,-largo*(t*t*.061+.016*Math.abs(t)*Math.sin(u*10+a))*onda)
  if(forma==='lobulo')q.addScaledVector(ex,largo*.18*t*t*onda)
  if(forma==='corazon')q.addScaledVector(ex,-largo*.22*t*t*Math.pow(1-u,4)*Math.sin(Math.PI*Math.min(1,u*4)))
  const moteada=clave==='O082'&&Math.sin(8*u+t+i)*Math.cos(9*t+i)>.42
  m.punto(q,moteada?tinta(limbo,0xf6e589,.68):j===secciones?nervio:limbo,.67+.39*u+.1*t)
 },false)
 m.limbo(semilla+'.'+i)
 m.tallo([0,.24,.5,.72,.93].map(perfil),.0009,nervio,.0002,5)
}
function flor(m,p,c,clave,signo,sem){
 const campana=clave==='O060'
 const radial=clave==='O101',n=radial?10:campana?6:5,R=radial?.053:campana?.027:.031
 for(let j=0;j<n;j++){
  const a=j*tau/n+sem
  const ex=v(Math.cos(a),Math.sin(a),0),ey=v(-Math.sin(a),Math.cos(a),0)
  m.petalo(4,4,(u,_,k)=>{
   const t=k/1.5-1,l=R*u,w=R*.46*Math.sin(Math.PI*u)**.6*t
   const q=offset(p,ex,l,ey,w,v(0,0,signo),.008*(u*u+Math.abs(t)))
   if(campana)q.set(q.x,p.y-.073*u,p.z+(q.y-p.y)*signo)
   m.punto(q,radial?0xfff6f8:c,.75+.32*u)
  },false)
 }
 if(radial)for(let j=0;j<20;j++){
  const u=j*tau/20
  m.tallo([.004,.017,.036].map((r,k)=>p.clone().add(v(Math.cos(u)*r,Math.sin(u)*r,signo*(.009+.004*k)))),.0016,c,.00068,5)
 }
 m.disco(p.clone().add(v(0,campana?-.018:0,.013*signo)),.008,.007,.009,0xffc644,9)
}
function fruto(m,p,tipo,signo,variante){
 if(tipo==='uva'){
  // Coronas escalonadas, cada baya nace de su propio rabillo.
  const eje=Array.from({length:6},(_,i)=>p.clone().add(v(.004*Math.sin(i*.6),-.018*i,.001*i*signo)))
  m.tallo(eje,.0015,0x788f36,.00075,6,'pedicelo')
  for(let i=0;i<6;i++){
   const n=[5,4,4,3,2,1][i]
   for(let j=0;j<n;j++){
    const a=i*2.4+j*tau/n,r=[.018,.0155,.015,.012,.0105,0][i]
    const q=eje[i].clone().add(v(Math.cos(a)*r,-.004,Math.sin(a)*r))
    if(n>1)pedicelo(m,eje[i],q,.00076,0x819449,.08,4)
    else m.tallo([eje[i],q],.00076,0x819449)
    baya(m,q,.0098,.0102,variante?0xb6c84c:0x563557,8)
   }
  }
 }else if(tipo==='pepino'||tipo==='vaina'){
  const radio=tipo==='pepino'?.017:.0067
  const puntos=Array.from({length:10},(_,j)=>p.clone().add(v(.022*Math.sin(j*.29),-j*(variante?.009:.014),j*signo*.002)))
  m.tallo(puntos,radio,variante&&tipo==='vaina'?0x622755:0x4d8533,radio*.73,11)
 }else{
  const r=tipo==='kiwi'?.029:.024
  baya(m,p,r,r*(tipo==='kiwi'?1.25:1.13),tipo==='kiwi'?0x987147:0xe99438)
 }
}
// Una malla por planta. Se guardan los vértices desplegados de cada órgano
// para animar solo la punta y los brotes activos, sin reconstruir el tallo.
export function enredadera(p,a,detalle=false){
 const g=new Group(),m=new Malla(1,detalle),ramas=rutas(p,a),partes=[]
 m.epidermis(p.clave,p.semillaVisual,p.edad)
 // La guía usa el espacio del cepellón, con hojas a ambos lados del panel.
 if(m.piel)m.piel.marco={z:-a.origen.z,radio:espesor(true)/2+.0017}
 const red=trama(paneles[a.panel])
 const [forma,largo,verde,c,d,tipo]=perfiles[p.clave],nivel=nivelFoliar(p)
 const semilla=p.semillaVisual,tono=p.variante?tinta(verde,0xb0c35b,.13):verde
 for(const r of ramas){
  const {puntos,dist}=r
  const yemas=nudos(p,a,r)
  function pieza(n,origen,desde,hasta,fn,etapa=0){
   const ini=m.pos.length/3
   fn()
   partes.push({rama:r.id,nudo:n,origen,desde,hasta,ini,fin:m.pos.length/3,cara:m.ind.length/3,etapa,u:1})
  }
  for(let i=1;i<puntos.length;i++){
   const b=puntos[i],q=puntos[i-1],radio=(r.id?.0028:radioGuia)*(1-.53*dist[i]/r.largo)
   pieza(i,q,dist[i-1],dist[i],()=>{
    m.tallo([q,b],radio,0x597d35,radio*.99,8)
    if(i%9===7||i%9===0)m.huevo(b,radio,radio,radio,0x65883c,6)
   })
   if(!yemas[i])continue
   const {signo,k,rand,abre,fecundada}=yemas[i],l=largo*(.75+.48*rand)
   const mal=dano(p,'guia'+k,'Hoja',nivel)
   const color=[tinta(tono,0xabc947,.19*rand),0xd4af3d,0xa2753b,0x775031][mal]
   pieza(i,b,dist[i],dist[i]+.068,()=>{
    hoja(m,b,p.clave,semilla,k,signo,color,l,forma)
    if(rand>.42)hoja(m,b,p.clave,semilla,k+77,signo,color,l*.73,forma)
    if(rand>.72){
     const camino=[b]
     for(let t=1;t<=13;t++)camino.push(b.clone().add(v(.011*Math.sin(t),t*.0037,signo*(.011-.011*Math.cos(t)))))
     m.tallo(camino,.0009,0x8cac41,.00038,5)
    }
   })
   if(abre){
    // La flor y el ovario comparten el pedicelo, incluso mientras se abren.
    const campana=p.clave==='O060',inicio=4.35+rand*.97
    const dx=.016*Math.sin(k),dy=campana?-.032:fecundada?-.024:.012
    const margen=campana||fecundada?salida(red,a,b,dx,dy,campana?'copihue':tipo):.017+.006*rand
    const punta=b.clone().add(v(dx,dy,signo*margen))
    pieza(i,b,dist[i],dist[i]+.05,()=>pedicelo(m,b,punta,fecundada?.0021:.00135,0x788e39,.19+.21*rand,6),inicio)
    const pie=partes.at(-1)
    pieza(i,punta,dist[i],dist[i]+.05,()=>flor(m,punta,p.variante?d:c,p.clave,signo,k),inicio)
    Object.assign(partes.at(-1),{pie,fecundada})
    if(fecundada){
     pieza(i,punta,dist[i],dist[i]+.05,()=>fruto(m,punta,tipo,signo,p.variante),5.65+rand*.52)
     partes.at(-1).pie=pie
    }
   }
  }
  if(!r.id){
   const base=puntos[0],cuello=puntos[1]
   pieza(1,base,0,1,()=>{
    m.tallo([base,cuello],.0024,0x87a849,.0019)
    for(const s of [-1,1])m.huevo(cuello.clone().add(v(s*.012,.003,.002)),.015,.003,.008,0x97b842,9)
   })
   partes.at(-1).brote=true
  }
 }
 const mesh=m.montar(g,'Enredadera · '+p.clave)
 const geo=mesh.geometry,attr=geo.attributes.position,completa=attr.array.slice()
 geo.computeBoundingBox();geo.computeBoundingSphere()
 attr.setUsage(DynamicDrawUsage)
 const destino=reloj(p),actual={...destino}
 function pintar(){
  const longitud=ramas.map(r=>visible(r,p,actual))
  let min=Infinity,max=0
  for(const z of partes){
   const r=ramas[z.rama],padre=r.id===0||longitud[0]>=r.nacimiento
   let u=padre?clamp((longitud[z.rama]-z.desde)/(z.hasta-z.desde)):0
   if(z.brote)u=curva(actual.guia,.71,1.08)*(1-curva(actual.guia,1.5,2.32))
   if(z.etapa){
    u*=curva(actual.edad,z.etapa,z.etapa+.58)
    if(z.fecundada)u*=1-curva(actual.edad,5.62,6.33)
   }
   const avance=z.pie?.u
   if(u===z.u&&avance===z.avance)continue
   z.u=u;z.avance=avance
   const o=z.origen
   const centro=detalle&&!u?ramas[0].puntos[0]:avance<1?z.pie.origen.clone().lerp(o,avance):o
   for(let i=z.ini*3;i<z.fin*3;i+=3){
    attr.array[i]=centro.x+(completa[i]-o.x)*u
    attr.array[i+1]=centro.y+(completa[i+1]-o.y)*u
    attr.array[i+2]=centro.z+(completa[i+2]-o.z)*u
   }
   min=Math.min(min,z.ini);max=Math.max(max,z.fin)
  }
  if(max){
   const anterior=attr.updateRanges[0]
   if(anterior){
    min=Math.min(min,anterior.start/3);max=Math.max(max,(anterior.start+anterior.count)/3)
    attr.clearUpdateRanges()
   }
   attr.addUpdateRange(min*3,(max-min)*3);attr.needsUpdate=true
  }
 }
 let tiempo=0
 function avanzar(dt){
  if(tiempo<=0)return
  const k=Math.min(1,dt/tiempo)
  for(const campo of ['edad','guia'])actual[campo]+=(destino[campo]-actual[campo])*k
  tiempo-=dt;pintar()
 }
 function actualizar(planta){
  const next=reloj(planta)
  if(next.edad===destino.edad&&next.guia===destino.guia)return
  Object.assign(destino,next)
  tiempo=1
  if(next.edad<actual.edad||next.guia-actual.guia>.45)avanzar(1)
 }
 function corte(hit){
  if(hit?.object!==mesh)return
  const z=geo.drawRange.start?partes.find(x=>x.fin>hit.face.a):partes.find(x=>x.cara>hit.faceIndex)
  if(z?.u>0&&!z.brote)return {rama:z.rama,nudo:Math.max(1,z.nudo-1)}
 }
 return {g,pintar,actualizar,avanzar,corte}
}
