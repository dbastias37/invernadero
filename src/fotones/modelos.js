import {T,group,box,cyl,geom,ring,tube,texture,standard,pi,batch} from '../art.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Una copia de los sólidos por tipo. Las instancias comparten las mallas y
// separan sólo la aguja, los diodos y la lectura de cada temporizador.
const moldes=new Map()
const acero=0xb2babb,grafito=0x303538,negro=0x151a1d,marfil=0xf2eedf,
 laton=0xc79052,verde='#aff698'
const metal=c=>standard(c,{metalness:.38,roughness:.44})
const aluminio=metal(acero),esmalte=metal(marfil)
function fijo(tipo,nombre,p,crear){
 const key=tipo+'-'+nombre
 if(!moldes.has(key)){
  const modelo=new T.Group()
  crear(modelo)
  batch(modelo)
  modelo.traverse(o=>{if(o.isMesh)o.castShadow=false})
  moldes.set(key,modelo)
 }
 const copia=moldes.get(key).clone()
 p.add(copia)
 return copia
}
function frente(g,c,x,y,z,r,d,n=16){
 const m=cyl(g,c,x,y,z,r,d,r,n)
 m.rotation.x=pi/2
 return m
}
function tornillo(g,x,y,z){
 frente(g,aluminio,x,y,z,.005,.002,8)
 box(g,negro,x,y,z+.0013,.006,.0012,.001).rotation.z=.6
}
function ventana(g,x,y,z,w,h,map){
 const m=geom(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)
 m.castShadow=false
 return m
}
function suspender(polea,tipo){
 const y=tipo==='hps'?.068:.044
 const tensor=fijo('cable','techo',polea,a=>{
  for(const d of [-1,1])cyl(a,acero,d*.215,.5,0,.0022,1,.0022,6)
  cyl(a,negro,-.231,.5,0,.0036,1,.0036,6)
 })
 const placa=fijo('cable','riel',polea,a=>box(a,grafito,0,-.006,0,.493,.012,.042))
 fijo(tipo,'sujecion',polea,a=>{
  for(const d of [-1,1]){
   const x=d*.215
   for(const f of [-1,1]){
    const z=f*.078
    box(a,grafito,x,y,z,.03,.009,.029)
    ring(a,aluminio,x,y+.01,z,.01,.0026,10).rotation.x=0
    tube(a,acero,[[x,y+.019,z],[x,y+.07,z*.5],[x,y+.121,0]],.0019,3)
   }
   box(a,grafito,x,y+.144,0,.051,.063,.034,.008)
   for(const f of [-1,1])frente(a,laton,x,y+.144,f*.017,.017,.005)
   frente(a,negro,x,y+.144,.021,.007,.004)
  }
  cyl(a,negro,-.13,y+.012,-.038,.013,.026)
  tube(a,negro,[[-.13,y+.021,-.038],[-.132,y+.075,-.035],[-.209,y+.067,-.04],[-.231,y+.147,0]],.0036)
 })
 return (_,s)=>{tensor.position.y=y+.169;tensor.scale.y=Math.max(.005,s-tensor.position.y);placa.position.y=tensor.position.y+tensor.scale.y}
}
function reflector(g){
 box(g,esmalte,0,.063,0,.592,.011,.18,.003)
 for(const d of [-1,1]){
  const ala=group(g,0,.005,d*.126)
  ala.rotation.x=-d*.556
  box(ala,esmalte,0,0,0,.592,.138,.006)
  box(ala,aluminio,0,0,-d*.004,.589,.136,.002)
  box(g,aluminio,0,-.054,d*.162,.596,.008,.008)
  if(d>0){
   for(const x of [-.28,-.14,.06,.28])tornillo(ala,x,-.049,.004)
   for(let i=0;i<12;i++)box(ala,grafito,-.251+i*.011,.006,.0036,.005,.031,.001)
   box(ala,laton,-.014,-.022,.004,.081,.006,.002)
  }
  const perfil=new T.Shape()
  perfil.moveTo(-.161,-.054);perfil.lineTo(.161,-.054);perfil.lineTo(.089,.066);perfil.lineTo(-.089,.066);perfil.closePath()
  geom(g,new T.ExtrudeGeometry(perfil,{depth:.005,bevelEnabled:false}),esmalte,d*.296-.0025,0,0).rotation.y=pi/2
  for(const [x,r,m] of [[.303,.052,aluminio],[.31,.044,negro]]){
   cyl(g,m,x*d,0,0,r,.011).rotation.z=pi/2
  }
  for(let j=-3;j<=3;j++)box(g,grafito,d*.316,j*.011,0,.004,.004,2*Math.sqrt(.043**2-(j*.011)**2))
 }
 // Portalámparas cerámico, casquillo de latón, tubo de vidrio y dos soportes del quemador.
 cyl(g,marfil,-.248,-.025,0,.037,.091).rotation.z=pi/2
 for(let i=0;i<8;i++)cyl(g,laton,-.199+i*.006,-.025,0,.025,.004).rotation.z=pi/2
 const vidrio=standard(0xb3d6e9,{transparent:true,opacity:.19,depthWrite:false,roughness:.14,metalness:.26})
 const perfil=[[0,0],[.023,0],[.034,.027],[.034,.358],[.03,.368],[.023,.377],[0,.381]]
 geom(g,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),24),vidrio,-.153,-.025,0).rotation.z=-pi/2
 for(const d of [-1,1]){
  tube(g,acero,[[-.155,-.025,0],[-.121,-.025,d*.02],[.173,-.025,d*.02],[.191,-.025,0]],.0017,8)
  cyl(g,laton,.034+d*.137,-.025,0,.01,.018).rotation.z=pi/2
 }
 cyl(g,aluminio,.01,-.025,0,.004,.35).rotation.z=pi/2
}
// Matriz de puntos propia del equipo. Se lee igual aunque el navegador del
// launcher aún no haya cargado las fuentes del escritorio.
const caracteres={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],
 E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],
 I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
 Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
 U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],
 5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14]
}
function matriz(c,texto,x,y,w,max=3){
 const letras=texto.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const dx=Math.min(max,w/(6*letras.length)),dy=Math.min(max,3.6)
 for(let i=0;i<letras.length;i++){
  const filas=caracteres[letras[i]]
  if(!filas)continue
  for(let j=0;j<7;j++)for(let b=0;b<5;b++){
   if(filas[j]&(16>>b))c.fillRect(x+(i*6+b)*dx,y+j*dy,dx*.89,dy*.92)
  }
  if('ÁÉÍÓÚ'.includes(texto[i].toUpperCase()))c.fillRect(x+(i*6+2)*dx,y-1.6*dy,dx*2,dy)
 }
}
let caratula
function mecanico(g,reloj){
 fijo('hps','capota',g,reflector)
 const eje=group(reloj,.183,.007,.132)
 eje.rotation.x=-.556
 fijo('hps','bisel',eje,a=>{
  frente(a,grafito,0,0,0,.058,.018,48)
  ring(a,laton,0,0,.011,.054,.003,40).rotation.x=0
 })
 caratula??=texture(256,256,c=>{
  c.translate(128,128);c.fillStyle='#302e26';c.beginPath();c.arc(0,0,128,0,2*pi);c.fill()
  c.fillStyle='#fff0ca'
  for(let i=1;i<=96;i++){
   const ang=i*pi/48;c.save();c.rotate(ang);c.fillRect(-1,-126,2,i%4?6:13);c.restore()
   if(i%4===0)matriz(c,String(i/4),97*Math.sin(ang)-(i<40?5:10),-97*Math.cos(ang)-7,20,2)
  }
 })
 const dial=geom(eje,new T.CircleGeometry(.052,48),new T.MeshBasicMaterial({map:caratula}),0,0,.012)
 dial.castShadow=false
 const aguja=fijo('hps','aguja',eje,a=>{
  box(a,0xf27141,0,.019,.014,.003,.044,.002)
  frente(a,laton,0,0,.015,.009,.005)
 })
 const quemador=cyl(g,new T.MeshBasicMaterial({color:marfil}),.034,-.025,0,.013,.15)
 quemador.rotation.z=pi/2;quemador.castShadow=false
 return (f,info)=>{
  aguja.rotation.z=-pi/720*(f?info.restante:0)
  quemador.scale.set(info.sodio?.63:1,info.sodio?1.72:1,info.sodio?.63:1)
  quemador.material.color.set(f?info.tono:0xb9b7a5)
 }
}
function chasis(g,pro){
 box(g,metal(grafito),0,.001,0,.643,.068,.274,.006)
 box(g,negro,0,.036,0,.639,.007,.271,.002)
 for(let i=0;i<25;i++)box(g,grafito,-.172+i*.0143,.046,0,.006,.015,.145)
 for(const d of [-1,1]){
  box(g,pro?aluminio:negro,d*.322,0,0,.012,.076,.282)
  for(let i=0;i<13;i++)box(g,negro,d*.329,0,-.115+.019*i,.003,.034,.009)
  for(let i=0;i<7;i++){
   const x=d*(.166+i*.021)
   box(g,negro,x,0,.137,.011,.036,.003)
   for(const y of [-.018,.018])frente(g,negro,x,y,.137,.0055,.003,8)
  }
  for(const y of [-.023,.023])tornillo(g,d*.308,y,.138)
  box(g,pro?0x529f8f:laton,d*.323,.036,.095,.008,.005,.054)
 }
 if(pro)for(let j=-2;j<=2;j++)box(g,aluminio,0,-.041,j*.054,.622,.019,.043,.003)
 else box(g,aluminio,0,-.034,0,.618,.012,.253,.004)
}
function mando(reloj){
 fijo('digital','bisel',reloj,g=>{
  box(g,negro,-.033,0,.141,.228,.065,.015,.006)
  frente(g,aluminio,.113,0,.147,.027,.018,24)
  frente(g,negro,.113,0,.156,.023,.009,24)
  box(g,marfil,.119,.014,.161,.002,.011,.001).rotation.z=-.4
 })
}
// Sólo se vuelve a pintar cuando cambia un dato del visor, no cada fotograma.
function digitos(c,minutos){
 const segmento=[[4,0,36,6],[36,5,6,34],[36,43,6,34],[4,76,36,6],[0,43,6,34],[0,5,6,34],[4,38,36,6]]
 const hh=n=>String(n).padStart(2,'0')
 const texto=hh(Math.floor(minutos/60))+':'+hh(minutos%60)
 c.save();c.translate(274,22)
 for(const n of texto){
  if(n===':'){
   c.fillStyle=verde;c.fillRect(1,23,7,7);c.fillRect(1,53,7,7);c.translate(18,0)
  }else{
   const activos=['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'][+n]
   for(let i=0;i<7;i++){
    c.fillStyle=activos?.includes(i)?verde:'#21351f'
    c.fillRect(...segmento[i])
   }
   c.translate(52,0)
  }
 }
 c.restore()
}
function visor(reloj,x,y,z,w){
 const tex=texture(512,128,()=>{})
 const c=tex.image.getContext('2d')
 ventana(reloj,x,y,z,w,w*.25,tex)
 let anterior=''
 return (f,info)=>{
  const {etapa,estado,restante}=info
  const minutos=Math.max(0,Math.ceil(restante))
  const firma=etapa+estado+minutos+!!f
  if(firma===anterior)return
  anterior=firma
  const off=/apagad|off/i.test(estado)
  c.fillStyle='#07130c';c.fillRect(0,0,512,128)
  c.fillStyle=c.strokeStyle=verde;c.lineWidth=4
  c.save();c.translate(44,60)
  const ovalo=(x,y,w,h,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.stroke()}
  if(!f){
   ovalo(0,0,25,25)
   if(off)c.fillRect(-2,-31,4,24)
   else {c.fill();c.fillStyle='#07130c';ovalo(11,-8,22,22);c.fill()}
  }else if(/flor/i.test(etapa)){
   for(let i=0;i<6;i++){ovalo(0,-18,6,10);c.rotate(pi/3)}ovalo(0,0,5,5)
  }else if(/germ/i.test(etapa)){
   ovalo(-6,-11,20,11,-.5);c.beginPath();c.moveTo(-3,0)
   c.bezierCurveTo(19,3,-10,27,17,28);c.stroke()
  }else if(/tub/i.test(etapa)){
   c.fillRect(-2,-24,4,23);c.fillRect(-22,-3,42,4)
   ovalo(-17,7,9,7);ovalo(15,10,8,11);ovalo(-1,21,10,8)
  }else if(/frut/i.test(etapa)){
   ovalo(-9,8,11,15,.32);ovalo(12,5,9,13,-.3);ovalo(3,-16,13,6,-.6)
  }else{
   c.fillRect(-2,-2,4,30);ovalo(-11,-10,14,6,.7);ovalo(11,-10,14,6,-.7)
   if(!/germ|plánt/i.test(etapa))ovalo(10,9,10,5,-.6)
  }
  c.restore()
  matriz(c,etapa,84,26,170,3.5)
  c.fillStyle=/conflic|incompat/i.test(estado)?'#ff8867':/revis|ajust/i.test(estado)?'#ffcf89':verde
  matriz(c,estado,84,68,170)
  c.fillRect(86,99,157,4)
  if(off){c.fillStyle=verde;c.save();c.scale(3,3);matriz(c,'OFF',97,16,66,3.5);c.restore()}
  else digitos(c,minutos)
  tex.needsUpdate=true
 }
}
// Una superficie emisiva por equipo, incluso con 160 lentes en la placa.
// El dibujo incluye el anillo del casquillo y la lente radial de cada diodo.
const placas=new Map()
function diodos(tipo,g){
 if(!placas.has(tipo)){
  const pinza=tipo==='pinza',pro=tipo==='panel',n=pinza?13:pro?22:20
  const geometria=[]
  const agregar=(w,h,y,z,j)=>{
   const geo=new T.PlaneGeometry(w,h)
   geo.rotateX(pi/2)
   geo.translate(0,y,z)
   const uv=geo.getAttribute('uv')
   for(let i=0;i<uv.count;i++){
    uv.setX(i,uv.getX(i)*n/3+j/3)
    if(!pinza&&!pro)uv.setY(i,uv.getY(i)*8)
   }
   geometria.push(geo)
  }
  if(pinza)for(let j=-1;j<=1;j++)agregar(.27,.033,-.021,j*.069,j)
  else if(pro)for(let j=-2;j<=2;j++)agregar(.612,.035,-.051,j*.054,j)
  else agregar(.609,.246,-.041,0,0)
  const map=texture(192,64,c=>{
   c.fillStyle='#413f3a';c.fillRect(0,0,192,64)
   for(let i=0;i<3;i++){
    const x=i*64+32
    const r=c.createRadialGradient(x,32,1,x,32,33)
    r.addColorStop(0,'#ffffff');r.addColorStop(.47,pro?['#ff7265','#889aff','#ffe9b8'][i]:'#fff5d6')
    r.addColorStop(.58,'#cec9bb');r.addColorStop(.68,'#8e7352');r.addColorStop(.79,'#a7aaa6');r.addColorStop(.86,'#242b2e');r.addColorStop(1,'#413f3a')
    c.fillStyle=r;c.fillRect(i*64,0,64,64)
   }
  })
  placas.set(tipo,{map,geo:mergeGeometries(geometria)})
 }
 const {map,geo}=placas.get(tipo)
 const emisor=standard(0x969696,{map,emissiveMap:map,emissive:0x000000})
 geom(g,geo,emisor).castShadow=false
 return (f,info)=>{
  emisor.emissive.set(info.tono)
  emisor.emissiveIntensity=f*2.95
 }
}
function escritorio(g,reloj,polea){
 fijo('pinza','barras',g,a=>{
  for(let j=-1;j<=1;j++){
   const z=j*.069
   box(a,grafito,0,0,z,.292,.04,.043,.006)
   box(a,negro,-.147,0,z,.02,.04,.046,.004)
   box(a,negro,.147,0,z,.02,.04,.046,.004)
   for(let i=0;i<5;i++)box(a,negro,0,.021,z+i*.007-.014,.246,.004,.003)
  }
 })
 const soporte=group(polea)
 fijo('pinza','mordaza',soporte,a=>{
  box(a,negro,0,.015,0,.097,.026,.096,.005)
  box(a,grafito,0,-.039,.045,.097,.123,.018,.004)
  box(a,negro,0,-.095,.008,.097,.016,.084,.003)
  cyl(a,aluminio,0,-.081,-.009,.008,.116)
  cyl(a,negro,0,-.029,-.009,.028,.011)
  cyl(a,laton,0,-.117,-.009,.015,.024)
  box(a,grafito,0,-.142,-.009,.083,.013,.018,.005)
  for(let j=-1;j<=1;j++)cyl(a,laton,j*.026,.031,0,.011,.017)
 })
 const brazos=group(polea)
 soporte.rotation.y=-pi/2
 let radio
 fijo('pinza','mando',reloj,a=>box(a,negro,0,0,.024,.127,.045,.04,.005))
 const leer=visor(reloj,0,0,.045,.116)
 // La mordaza apoya en el borde izquierdo. Los cuellos cambian de longitud
 // sin alterar el radio de apoyo, los tres extremos ni el tamaño de los LED.
 return {leer,ajustar:(h,_,info)=>{
  const r=info.radio||.15,dy=h-(info.borde??.013)
  soporte.position.set(-r,-dy,0)
  if(r!==radio){
   radio=r
   const curvas=[]
   for(let i=-1;i<=1;i++){
    const curva=new T.CatmullRomCurve3([
     new T.Vector3(-r,0,i*.026),
     new T.Vector3(-r-.034,.15,i*.039),
     new T.Vector3(-.239,.38,i*.063),
     new T.Vector3(-.225,.535,i*.069),
     new T.Vector3(-.155,.55,i*.069)
    ])
    curvas.push(new T.TubeGeometry(curva,17,.007,8,false))
   }
   brazos.children[0]?.geometry.dispose()
   brazos.clear()
   geom(brazos,mergeGeometries(curvas),negro).castShadow=false
  }
  brazos.position.y=-dy+.039
  brazos.scale.y=(dy-.039)/.55
  reloj.position.set(-r,-dy+.067,.037)
 }}
}
export function aparato(padre,tipo,instalado=true){
 const g=group(padre),base=group(g),reloj=group(g),polea=group(g)
 base.userData.mando='cuerpo';reloj.userData.mando='reloj';polea.userData.mando='polea'
 let leer,ajustar,brillo
 if(tipo==='hps')leer=mecanico(base,reloj)
 else{
  if(tipo==='pinza'){
   const pinza=escritorio(base,reloj,polea)
   leer=pinza.leer;ajustar=pinza.ajustar
  }else{
   fijo(tipo,'chasis',base,a=>chasis(a,tipo==='panel'))
   mando(reloj)
   leer=visor(reloj,-.033,0,.149,.218)
  }
  brillo=diodos(tipo,base)
 }
 if(tipo!=='pinza'&&instalado)ajustar=suspender(polea,tipo)
 function estado(h,suspension,fuerza,visible,l,info={}){
  g.visible=visible
  if(!visible)return
  const datos=info.tono==null||info.etapa==null?{tono:0xffedbc,etapa:'Vegetación',estado:'Óptimo',restante:960,...info}:info
  ajustar?.(h,suspension,datos)
  leer(fuerza,datos)
  brillo?.(fuerza,datos)
 }
 if(!instalado){
  estado(.39,0,.65,true,null,{sodio:true,tono:tipo==='hps'?0xffb35b:0xfff8ee})
  if(tipo==='pinza')g.position.set(.03,.216,0)
 }
 const visorReloj=tipo==='hps'?reloj.children[0]:reloj.children.find(o=>o.material?.map)
 return {g,reloj:visorReloj,objetivos:[base,reloj,polea],estado}
}
