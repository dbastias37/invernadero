// El mismo vecino del cuaderno espera frente a la caja. El modelo vive en
// la escena, fuera del mapa de objetos que se pueden tomar y mover.
import * as T from 'three'
import {arco,bola,caja,cil,grupo,soldar} from '../estudio/taller.js'
import {footprint,touches,walls} from '../physics.js'
import {vecino} from './retratos.js'

const lados=[-1,1], tinta=0x321f29, marfil=0xffefd8, oro=0xf2b442
const {sin,cos,PI}=Math
const tono=(color,factor)=>new T.Color(color).multiplyScalar(factor)

// Anillos elípticos de altura, ancho, fondo y desplazamiento sagital.
function volumen(g,color,anillos,n=20){
 const puntos=[],indices=[]
 for(const [i,[y,w,d,z=0]] of anillos.entries())for(let j=0;j<n;j++){
  const a=2*PI*j/n
  puntos.push(w*sin(a),y,z+d*cos(a))
  if(!i)continue
  const k=(i-1)*n+j,l=(i-1)*n+(j+1)%n
  indices.push(k,l,k+n,k+n,l,l+n)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.83}))
 m.castShadow=m.receiveShadow=true;g.add(m)
 return m
}
function peinado(g,{tipo,pelo,acento}){
 const sombra=tono(pelo,.72),luz=tono(pelo,1.34)
 bola(g,sombra,0,.027,-.055,.148,.15,.108)
 for(const s of lados)bola(g,pelo,s*.128,.044,-.004,.024,.071,.085)
 if(tipo===7)return
 bola(g,pelo,0,.094,-.011,.151,.104,.148)
 if(tipo===3||tipo===6){
  const largo=tipo===3
  for(let i=-4;i<=4;i++){
   const a=i*.36,r=(largo?.058:.043)+.005*sin(i*4)
   bola(g,pelo,.14*sin(a),.043+.116*cos(a),.045+.044*cos(a),r,r,r)
   bola(g,sombra,.134*sin(a),.036+.108*cos(a),-.084,r,r,r)
  }
  if(largo)for(const s of lados)for(let i=0;i<5;i++)
   bola(g,i%2?pelo:sombra,s*(.131+.021*sin(i*3)),.01-i*.035,-.029+.034*cos(i*3),.065)
  return
 }
 if([0,2,4].includes(tipo)){
  const h=tipo===2?.127:.179
  bola(g,sombra,0,-.049,-.101,.164,h,.078)
  for(const s of lados){
   bola(g,pelo,.141*s,-.044,-.01,.044,h,.085).rotation.z=.09*s
   arco(g,luz,[[.137*s,.074,.069],[.146*s,-.034,.074],[.159*s,-h,.043]],.004)
  }
 }
 if(tipo===8){
  bola(g,acento,0,.119,-.018,.168,.117,.172)
  volumen(g,acento,[[.066,.135,.128],[.068,.163,.158],[.08,.169,.165],[.116,.166,.163],[.13,.152,.15]],32)
  for(let i=0;i<32;i++)cil(g,tono(acento,1.25),.168*cos(i*PI/16),.097,.164*sin(i*PI/16),.002,.03,.002,6)
  return
 }
 if(tipo===2){
  for(let i=-3;i<=3;i++)bola(g,pelo,i*.033,.115,.11-.0058*i*i,.041,.048,.042).rotation.z=.21
 }else{
  bola(g,pelo,-.043,.122,.097,.108,.051,.053).rotation.z=.33
  bola(g,pelo,.089,.109,.085,.047,.068,.037).rotation.z=.57
  arco(g,luz,[[-.105,.103,.128],[-.048,.122,.15],[.015,.163,.13]],.004)
 }
 if(tipo===1){
  bola(g,pelo,.055,.181,-.086,.076,.068,.078)
  arco(g,acento,[[.109,.15,-.063],[.047,.165,-.028],[-.01,.163,-.07]],.009)
 }
 if(tipo===4)arco(g,acento,Array.from({length:13},(_,i)=>[.154*cos(PI*i/12),.062+.14*sin(PI*i/12),.01]),.012)
}
function cara(cabeza,v){
 const {piel,pelo,barba,gafas,mayor}=v
 const rubor=new T.Color(piel).lerp(new T.Color(0xab4130),.37)
 const ojos=grupo(cabeza), cejas=[]
 volumen(cabeza,piel,[[-.143,.002,.002,.035],[-.138,.053,.06,.031],[-.115,.088,.092,.016],
  [-.081,.112,.108,.008],[-.041,.132,.123],[.006,.135,.125],[.065,.134,.123],
  [.106,.117,.106],[.146,.074,.069],[.17,.002,.002]],32)
 bola(cabeza,piel,0,-.038,.123,.016,.015,.016)
 for(const s of lados){
  bola(cabeza,piel,s*.133,-.024,-.002,.028,.038,.022)
  bola(cabeza,rubor,s*.142,-.024,.012,.012,.021,.008)
  if(!(v.id%2)&&v.id%8)bola(cabeza,oro,s*.145,-.054,.013,.009)
  bola(cabeza,rubor,.079*s,-.045,.099,.022,.01,.004).rotation.y=s*.61
  const ceja=grupo(cabeza,s*.055,.039,.114)
  ceja.rotation.y=s*.4
  arco(ceja,mayor?tono(pelo,.48):pelo,[[-.024,0,0],[0,.005,.003],[.023,-.001,0]],.0055,7)
  cejas.push(ceja)
  const ojo=grupo(ojos,s*.054,0,.112);ojo.rotation.y=s*.375
  bola(ojo,marfil,0,0,0,.024,.018,.009)
  bola(ojo,tinta,-.003*s,0,.007,.017,.019,.005)
  bola(ojo,v.iris??0x804d33,-.003*s,0,.01,.014,.016,.004)
  bola(ojo,tinta,-.003*s,.003,.012,.011,.013,.004)
  bola(ojo,0xffffff,-.008,.009,.016,.0047)
  arco(ojo,tinta,[[-.024,.003,.002],[0,.018,.006],[.024,.003,.002]],.0026,9)
  if(gafas){
   const montura=grupo(cabeza,s*.056,-.001,.14)
   montura.rotation.y=s*.18
   const k=gafas===1?1:.57,curva=x=>Math.sign(x)*Math.abs(x)**k
   arco(montura,0x473342,Array.from({length:25},(_,i)=>[.041*curva(cos(i*PI/12)),(gafas===1?.039:.03)*curva(sin(i*PI/12)),0]),.004,24)
   arco(cabeza,0x473342,[[s*.095,0,.133],[s*.126,.003,.115],[s*.141,.001,.008]],.0034,6)
  }
  if(barba===1)bola(cabeza,pelo,s*.022,-.062,.12,.027,.008,.008).rotation.z=-s*.26
  if(barba===2)arco(cabeza,pelo,[[s*.129,-.038,.028],[s*.099,-.093,.065],[s*.063,-.119,.083],[-s*.005,-.135,.087]],.018)
  if(barba===3)for(let i=0;i<5;i++)bola(cabeza,pelo,s*.016*(i+.4),-.122+.0018*i*i,.104-.00083*i*i,.002,.005,.002)
 }
 if(gafas)arco(cabeza,0x473342,[[-.016,0,.147],[0,.005,.149],[.016,0,.147]],.0037,6)
 if(barba===2)bola(cabeza,pelo,0,-.13,.055,.069,.03,.052)
 const boca=grupo(cabeza,0,-.08,.117)
 arco(boca,0x632e32,[[-.03,.006,-.003],[0,-.004,.001],[.03,.006,-.003]],.0034,10)
 peinado(cabeza,v)
 return {ojos,cejas,boca}
}
function vestir(g,{prenda,tela,piel,acento}){
 const sombra=tono(tela,.62),luz=tono(tela,1.4)
 volumen(g,tela,[[-.036,.001,.001],[-.035,.158,.105],[-.018,.177,.119],[.052,.177,.12],
  [.153,.158,.108],[.322,.189,.129],[.422,.194,.113],[.476,.164,.091],
  [.504,.093,.077],[.515,.064,.063],[.513,.001,.001]])
 cil(g,piel,0,.555,0,.061,.145,.065)
 volumen(g,sombra,[[.489,.102,.078],[.518,.086,.072],[.521,.06,.06]])
 volumen(g,sombra,[[-.033,.159,.106],[-.029,.175,.118],[.003,.179,.122]])
 if(prenda===2||prenda===4){
  const c=prenda===2?acento:tela
  bola(g,c,0,.502,-.022,.156,.068,.14)
  arco(g,c,[[-.142,.495,0],[-.097,.464,.087],[.061,.449,.113],[.129,.49,.028]],.043)
  if(prenda===2){
   caja(g,c,.081,.346,.138,.079,.236,.041,.018).rotation.z=.08
   for(let i=-1;i<=1;i++)caja(g,marfil,.09,.251+.008*i,.159,.076,.003,.003)
  }else for(const s of lados)arco(g,marfil,[[s*.052,.448,.139],[s*.054,.383,.131],[s*.057,.304,.13]],.003)
  return
 }
 if(prenda===5){
  for(const k of [0,1])arco(g,k?marfil:luz,Array.from({length:17},(_,i)=>{
   const a=(i-8)*.158
   return [.188*sin(a),.307+.074*(1-cos(a))+.05*k+(i%2&&!k?.024:0),.13*cos(a)]
  }),.007,32)
  return
 }
 for(const s of lados){
  const c=prenda===3?marfil:sombra
  arco(g,c,[[s*.087,.51,.042],[s*.062,.466,.1],[0,.392,.122]],.013,10)
  if(prenda===3)bola(g,marfil,s*.076,.452,.095,.029,.063,.017).rotation.z=.186*s
  if(prenda===1){
   arco(g,marfil,[[.035*s,.441,.105],[.035*s,.314,.122],[.035*s,.161,.108],[.035*s,.009,.118]],.043)
   arco(g,sombra,[[s*.116,.465,.083],[s*.091,.351,.123],[s*.082,.186,.099],[s*.081,.009,.105]],.018)
  }
 }
 if(prenda===1){
  caja(g,marfil,0,.221,.129,.121,.441,.06,.022)
  for(let i=0;i<3;i++)caja(g,acento,0,.31-.036*i,.163,.121,.012,.008,.003)
 }
 else{
  arco(g,sombra,[[0,.399,.119],[0,.324,.131],[0,.176,.109],[0,.009,.121]],.005)
  for(let i=0;i<5;i++)bola(g,marfil,0,.359-.075*i,[.133,.13,.118,.116,.125][i],.008)
 }
 if(prenda===0){
  for(let i=0;i<6;i++)bola(g,marfil,.084+.015*cos(i*PI/3),.344+.015*sin(i*PI/3),.119,.009)
  bola(g,oro,.084,.344,.125,.01)
 }
}
function brazo(g,{piel,tela},s){
 const hombro=grupo(g,.181*s,.408,0),codo=grupo(hombro,0,-.253,0)
 bola(hombro,tela,0,0,0,.069,.083,.086)
 cil(hombro,tela,0,-.128,0,.067,.256,.055,14)
 bola(codo,tela,0,0,0,.055)
 cil(codo,tela,0,-.108,0,.055,.216,.042,14)
 cil(codo,tono(tela,.69),0,-.216,0,.048,.05,.044,14)
 bola(codo,piel,0,-.268,0,.031,.064,.045)
 for(let i=0;i<4;i++){
  const z=.0175*(i-1.5)
  arco(codo,piel,[[0,-.299,z],[s*.004,-.323,z],[-s*.012,-.35+.003*(i-2)**2,z],[-s*.026,-.353+.003*(i-2)**2,z]],.0096,7)
 }
 bola(codo,piel,-s*.015,-.29,.04,.015,.034,.015).rotation.x=-.47
 return {hombro,codo,s}
}
function personificar(scene,id){
 const v=vecino(id),raiz=grupo(scene,0,0,0,v.nombre)
 const cuerpo=grupo(raiz,0,.818,0),cabeza=grupo(cuerpo,0,.689,.018)
 const {ojos,cejas,boca}=cara(cabeza,v)
 const abrigo=grupo(cuerpo);abrigo.scale.x=v.hombros
 vestir(abrigo,v)
 const brazos=lados.map(s=>brazo(abrigo,v,s))
 const jean=[0x31445b,0x323445,0x405e67,0x7d5343,0x554744][id%5]
 const zapato=id%3===2?0x483639:tono(v.acento,.6)
 bola(raiz,jean,0,.795,0,.171,.118,.106)
 for(const s of lados){
  const pie=grupo(raiz,s*.089,0,s*.019);pie.rotation.y=s*.11
  volumen(pie,jean,[[.086,.06,.069],[.133,.065,.076],[.318,.072,.082,.004],
   [.429,.069,.076,.008],[.5,.07,.086],[.676,.082,.097],[.796,.088,.094]])
  volumen(pie,tono(jean,1.4),[[.089,.062,.073],[.094,.069,.079],[.143,.07,.079],[.146,.061,.072]])
  caja(pie,marfil,0,.023,.041,.15,.045,.261,.021)
  caja(pie,zapato,0,.064,.04,.147,.086,.259,.041)
  for(let i=0;i<3;i++)caja(pie,marfil,0,.106,.078+i*.015,.082,.005,.007,.002)
 }
 // Fusionar solo piezas rígidas. Los pivotes de cuello, brazos y mirada
 // quedan independientes, también al cambiar la expresión del mismo vecino.
 soldar(raiz)
 raiz.scale.setScalar(.93+((id*17)%15)/100)
 return {raiz,cuerpo,cabeza,brazos,ojos,cejas,boca}
}
function retirar({raiz}){
 raiz.removeFromParent()
 raiz.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
}

export function instalarVisitante(scene,objects,ctrl){
 const caja=objects.get('mostrador')
 let actual=null,modelo,t=0
 return (id,emocion='neutral',delta=0)=>{
  if(id!==actual){
   if(modelo)retirar(modelo)
   modelo=null;actual=id;t=(id??0)*.71
  }
  if(id==null||!caja)return
  if(!modelo)modelo=personificar(scene,id)
  const {raiz,cuerpo,cabeza,brazos,ojos,cejas,boca}=modelo
  const {player,moving}=ctrl
  const m=footprint(caja),frente=m.w*.5+.46
  const x=m.x-frente*m.cos+.076*m.sin,z=m.z+frente*m.sin+.076*m.cos
  const dx=player.x-x,dz=player.z-z,dist=Math.hypot(dx,dz)
  // No estorbar el traslado de muebles ni la inspección a corta distancia.
  raiz.visible=false
  if(moving===caja||dist<.56||x<.43||x>7.97||z<.44||z>9.16||
     (x<1.64&&z>3.42&&z<6.18)||(x>7.1&&z>7.47)||
     walls.some(b=>touches(b,x,z,.37)))return
  for(const o of objects.values()){
   if(o!==caja&&!o.parent&&touches(footprint(o),x,z,.38))return
  }
  raiz.visible=true;raiz.position.set(x,0,z);raiz.rotation.y=m.a+PI/2
  const paso=Math.min(.1,Math.max(0,delta))
  t+=paso
  const feliz=emocion==='feliz',duda=emocion==='duda'
  const lateral=-dx*m.sin-dz*m.cos,adelante=dx*m.cos-dz*m.sin
  const giro=adelante>0&&dist<3?T.MathUtils.clamp(Math.atan2(lateral,adelante),-.7,.7):-.18+.12*sin(.8*t)
  const aire=sin(2.09*t),parpadeo=(t%(3.1+.14*(id%7)))
  cuerpo.rotation.z=.022*sin(t)
  cuerpo.scale.y=1+.007*aire
  cabeza.rotation.y=T.MathUtils.damp(cabeza.rotation.y,giro,7,paso)
  const mirada=adelante>0&&dist<3?Math.atan2(1.51*raiz.scale.y-1.62,dist):.092
  cabeza.rotation.x=T.MathUtils.damp(cabeza.rotation.x,mirada+.026*aire+(feliz?.038*sin(4*t):0),6,paso)
  cabeza.rotation.z=(duda?.149:0)+.036*sin(1.2*t)
  ojos.scale.y=Math.min(1,.08+Math.abs(parpadeo-.096)*12)*(feliz?.65:1)
  boca.scale.set(feliz?1.23:duda?.71:1,duda?-.62:feliz?1.53:1,1)
  for(const [i,b] of cejas.entries())b.rotation.z=duda?(i?-.25:.23):.12*lados[i]
  for(const {hombro,codo,s} of brazos){
   hombro.rotation.z=.134*s
   hombro.rotation.x=.103+.033*aire*s
   codo.rotation.x=-.33+.06*sin(1.07*t+s)-(feliz&&s>0?.35:0)
  }
  // Comentar solo frente al mostrador y cuando esté dentro del campo de visión.
  return dist<2.6&&Math.abs(player.pitch)<.55&&(dx*sin(player.yaw)+dz*cos(player.yaw))>dist*.78

 }
}
