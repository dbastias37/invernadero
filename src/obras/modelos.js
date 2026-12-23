import {fuenteRotulo} from '../rotulos.js'
import {modelo as objetoDetallado} from '../estudio/objetos/modelos.js'
// Objetos del salón. Se comparten entre los soportes y la capa de manos.
import {T,pi,group,box,cyl,ring,tube,ball,beam,contact,batch,wood,loza,metal,green,pine,ivory,copper,iron,clay,sign,writing,standard} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power,barGrip} from '../grip.js'

const oro=0xdba454,madera=wood(0xc48f62),nogal=wood(0x905436),turquesa=0x508c88
export const colores=[
 ['Salvia','#a8c8a3'],['Damasco','#f1ac8a'],['Cielo','#90c5da'],
 ['Crema','#ffe6b2'],['Lavanda','#c6b4df'],['Musgo','#557968'],
 ['Marfil','#f6f0dc'],['Lino','#dfcdb4'],['Arena','#cba780'],['Arcilla','#bb6249'],
 ['Canela','#914838'],['Rosa té','#e9b3b1'],['Frambuesa','#ae4862'],
 ['Merlot','#6e3047'],['Ciruela','#644667'],['Medianoche','#263751'],
 ['Añil','#485e98'],['Petróleo','#235865'],['Laguna','#40999b'],
 ['Menta','#a2ddc6'],['Arrayán','#235849'],['Oliva','#838944'],
 ['Mostaza','#d59d36'],['Miel','#efc660'],['Niebla','#a7b5b9'],['Grafito','#404348']
]
export const acabados=['Mate','Satinado','Rayas','Ramas','Azahar','Espiga','Escamas','Vichy','Celosía','Margaritas','Abanicos','Terrazo']
export const etiquetas={escoba:'Escoba',llave:'Llave',plumilla:'Plumilla',rodillo:'Rodillo',cuadro:'Cuadro',adorno:'Adorno',raices:'Raíces',drenaje:'Drenaje'}
const útiles=['escoba','llave','plumilla','rodillo']
function etiqueta(g,x,y,z,w,texto){
 box(g,0x173f36,x,y,z-.01,w,.08,.017,.005)
 for(const s of [-1,1])cyl(g,oro,x+s*(w/2-.02),y,z,.004,.004,.004,8).rotation.x=pi/2
 sign(g,x,y,z+.001,w-.069,.069,0,writing(texto,'#fff1c5'))
}
function pincel(g,tipo,color){
 const pieza=objetoDetallado(tipo,{color})
 g.add(pieza.raiz)
 return pieza.accion
}
export function bolsa(g,hojas){
 const color=hojas?0xaf8853:0x2e4643
 const perfil=[[.001,-.36],[.115,-.36],[.149,-.34],[.169,-.284],[.177,-.191],[.158,-.135],[.101,-.087],[.033,-.047],[.029,-.032],[.066,.007],[.039,.008],[.018,-.03]]
 const geo=new T.LatheGeometry(perfil.map(a=>new T.Vector2(...a)),56)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),a=Math.atan2(x,z)
  const pliegue=Math.sin(10*a+4*y)+.49*Math.sin(17*a-9*y)
  const r=1+.058*Math.sin(3*a+7*y)+(.035+.124*Math.max(0,1+8*y))*pliegue
  pos.setXYZ(i,x*r+.018*(y+.36),y+(y>0?.014*pliegue:0),z*r*.91)
 }
 geo.computeVertexNormals()
 g.add(new T.Mesh(geo,standard(color,{side:T.DoubleSide,roughness:hojas?.89:.44})))
 for(const y of [-.045,-.039,-.033])ring(g,oro,.006,y,0,.035,.004)
 for(const s of [-1,1]){
  tube(g,oro,[[.006,-.04,.035],[s*.043,-.021,.062],[s*.059,-.044,.055],[.006,-.04,.035],[s*.043,-.107,.105]],.003)
  if(hojas)for(let i=0;i<3;i++)ball(g,i%2?0xac7e34:0x72803d,s*.048,.004,i*.011,.055,.004,.017).rotation.z=s*(.45+i*.47)
  else box(g,clay,s*.028,.005,0,.043,.062,.012).rotation.z=-s*.46
 }
 return batch(g)
}
export function contenedor(padre){
 const g=group(padre,19.76,0,5.75)
 g.rotation.y=-pi/2
 box(g,pine,0,.351,0,.518,.553,.48,.036)
 box(g,iron,0,.622,0,.481,.018,.442)
 const tapa=group(g,0,.796,-.27)
 tapa.rotation.x=-1.85
 box(tapa,green,0,.014,.27,.593,.053,.555,.024)
 box(tapa,pine,0,-.014,.27,.502,.021,.471,.01)
 for(const s of [-1,1]){
  cyl(g,iron,.253*s,.084,-.15,.083,.057).rotation.z=pi/2
  cyl(g,copper,.253*s,.084,-.15,.038,.062).rotation.z=pi/2
  cyl(g,iron,s*.196,.791,-.274,.037,.12).rotation.z=pi/2
  box(g,pine,0,.698,s*.242,.54,.186,.03,.008)
  box(g,pine,s*.256,.698,0,.03,.186,.5,.008)
  box(g,green,0,.794,s*.258,.588,.053,.065,.014)
  box(g,green,s*.265,.794,0,.058,.053,.554,.014)
  box(g,iron,0,.707,s*.222,.459,.167,.018)
  box(g,iron,s*.228,.707,0,.018,.167,.456)
  for(let i=0;i<9;i++){
   const h=.066+.049*Math.sin(i*23+s)**2
   box(g,i%2?0x24302e:0x323d39,(i-4)*.061,.829-h/2,s*.258,.064,h,.069,.012)
   box(g,iron,s*.268,.787,(i-4)*.061,.067,.083,.064,.012)
  }
 }
 box(g,green,0,.523,.247,.473,.143,.027,.012)
 sign(g,0,.523,.263,.425,.098,0,writing('RESIDUOS','#fbe6ae'))
 for(let i=0;i<5;i++)box(g,green,(i-2)*.093,.278,.244,.026,.262,.022,.009)
 box(g,iron,0,.072,.267,.212,.032,.094,.009)
 for(let i=-3;i<=3;i++)box(g,0x606662,i*.026,.09,.275,.009,.005,.058)
 contact(g,0,0,0,.78,.79)
 return batch(g)
}
export function caballete(tipo){
 const g=new T.Group(),pieza=decoracion(tipo)
 g.add(pieza)
 pieza.position.y=1.04
 for(const s of [-1,1]){
  beam(g,nogal,[s*.27,.027,.114],[s*.143,1.41,-.052],.036)
  beam(g,madera,[s*.217,.016,-.249],[s*.145,1.025,-.061],.029)
 }
 box(g,nogal,0,.66,.033,.648,.042,.179,.007)
 box(g,copper,0,.691,.104,.635,.041,.019,.007)
 box(g,madera,0,1.274,-.046,.379,.064,.033)
 contact(g,0,0,0,.84,.59)
 return g
}
function ilustracion(b,w,h){
 const r=w/720
 b.scale(r,r)
 b.fillStyle='#fff0cb';b.fillRect(0,0,720,h/r)
 b.strokeStyle='#bc8b55';b.lineWidth=3;b.strokeRect(25,25,670,h/r-50)
 b.fillStyle='#265345';b.font=fuenteRotulo(26);b.textAlign='center'
 b.fillText('FLORA  DE  CHILE',360,101)
 b.font=fuenteRotulo(48,'italic');b.fillText('Lapageria rosea',360,h/r-86)
 b.fillStyle='#e6be70';b.beginPath();b.arc(442,324,123,0,2*pi);b.fill()
 b.lineWidth=12;b.beginPath();b.moveTo(116,710);b.bezierCurveTo(161,367,589,224,514,387);b.strokeStyle='#355a3b';b.stroke()
 for(const [x,y,a,s] of [[188,525,-1,.86],[321,392,.38,1],[324,400,-.37,1],[156,593,1.3,.98],[411,340,1,.66],[180,536,2,.82]]){
  b.save();b.translate(x,y);b.rotate(a);b.scale(s,s)
  b.fillStyle=a>.5?'#387458':'#2b5741';b.beginPath();b.moveTo(0,0)
  b.bezierCurveTo(-70,-85,-30,-157,0,-232);b.bezierCurveTo(56,-158,84,-99,0,0);b.fill()
  b.beginPath();b.moveTo(0,0);b.lineTo(0,-204);b.lineWidth=3;b.strokeStyle='#f6d797';b.stroke();b.restore()
 }
 b.translate(515,370);b.rotate(.185)
 for(let j=-1;j<=1;j++){
  b.save();b.rotate(-.264*j);b.fillStyle=['#b5323d','#ca3145','#ee5b55'][j+1]
  b.beginPath();b.moveTo(0,0);b.bezierCurveTo(-93,38,-37,176,-64,244)
  b.bezierCurveTo(-39,196,24,202,55,246);b.bezierCurveTo(46,137,67,60,0,0);b.fill()
  b.strokeStyle='#faced1';b.lineWidth=3;b.beginPath();b.moveTo(0,17);b.lineTo(0,183);b.stroke();b.restore()
 }
}
// Dos tintas de imprenta sobre papel hueso, con una segunda pasada desplazada.
function lamina(tipo){
 return (b,w,h)=>{
  const cafe='#653d2c',verde='#225446',papel='#ffefc6',raices=tipo==='raices'
  b.scale(w/600,h/800);b.fillStyle=papel;b.fillRect(0,0,600,800)
  b.lineWidth=3;b.strokeStyle=verde;b.strokeRect(20,20,560,760)
  b.textAlign='center'
  for(const tinta of [cafe,verde]){
   b.save()
   if(tinta===verde)b.translate(3,-3)
   b.fillStyle=tinta
   b.beginPath();b.moveTo(54,132);b.quadraticCurveTo(83,12,113,100)
   b.quadraticCurveTo(141,12,173,132);b.fill()
   b.fillStyle=papel;b.beginPath();b.ellipse(117,109,8,19,.73,0,Math.PI*2);b.fill()
   b.fillStyle=tinta;b.font=fuenteRotulo(50);b.fillText('Miga de Monte',363,123,362);b.restore()
  }
  b.fillStyle=cafe;b.font=fuenteRotulo(34);b.fillText(raices?'RAÍCES EN CAPAS':'AGUA EN CAMINO',300,210)
  const rotulos=raices?['Raíz fina','Raíz principal','Reserva']:['Entrada','Filtrado','Salida']
  for(let i=0;i<3;i++){
   const x=52+170*i
   for(const [j,c] of ['#946141','#b88454','#63412e'].entries()){
    b.fillStyle=c;b.fillRect(x,305+90*j,155,92)
    for(let k=0;k<55;k++){
     b.fillStyle=k%2?'#532c2375':'#f3bc8382'
     b.beginPath();b.arc(x+5+(k*41+j*19)%145,313+90*j+k*31%78,1+k%4,0,pi*2);b.fill()
    }
   }
   b.lineCap='round';b.strokeStyle=verde;b.lineWidth=6
   b.beginPath();b.moveTo(x+78,310);b.lineTo(x+78,263);b.stroke()
   b.fillStyle=verde
   for(const s of [-1,1]){b.beginPath();b.ellipse(x+78+s*20,271+s*8,29,12,-s*.64,0,2*pi);b.fill()}
   for(let j=-1;j<=1;j++){
    const x0=x+78+j*28
    b.strokeStyle=raices?papel:'#9ce1d7'
    b.lineWidth=raices?(j===0?6+i*5:3):5
    b.beginPath();b.moveTo(raices?x+78:x0,306)
    b.bezierCurveTo(x0,354,x0+j*27,421,x0+j*21,558)
    if(!raices){b.lineTo(x0+j*21-10,544);b.moveTo(x0+j*21,558);b.lineTo(x0+j*21+10,544)}
    b.stroke()
    if(raices){
     b.lineWidth=2
     for(let k=0;k<9;k++){
      const t=k/10,y=342+22*k,u=x+78+j*(12+38*t)
      b.beginPath();b.moveTo(u,y);b.lineTo(u+(k%2?1:-1)*13,y+22);b.stroke()
     }
    }
   }
   b.fillStyle=cafe;b.font=fuenteRotulo(24,'italic');b.fillText(rotulos[i],x+78,620,155)
  }
  b.fillStyle=verde;b.font=fuenteRotulo(29,'italic')
  b.fillText(raices?'Cada brote empieza bajo tierra.':'Deja que escurra el exceso.',300,698)
  b.font=fuenteRotulo(16);b.fillText('CUADERNOS DE SUELO    ·    '+(raices?'01':'02'),300,742)
 }
}
export function decoracion(tipo){
 const g=new T.Group()
 if(tipo==='raices'||tipo==='drenaje'){
  box(g,ivory,0,0,.008,.537,.716,.012)
  sign(g,0,0,.016,.536,.715,0,lamina(tipo))
  for(const y of [-.358,.358])box(g,nogal,0,y,.017,.554,.018,.027,.004)
  for(const s of [-1,1])beam(g,copper,[s*.19,.358,.012],[0,.423,.004],.004)
 }else if(tipo==='cuadro'){
  box(g,nogal,0,0,.025,.552,.723,.05,.012)
  box(g,oro,0,0,.054,.507,.678,.01)
  sign(g,0,0,.062,.488,.656,0,ilustracion)
 }else{
  box(g,madera,0,-.135,.135,.602,.045,.27,.01)
  for(const s of [-1,1])beam(g,copper,[.212*s,-.288,.015],[.212*s,-.149,.19],.016)
  const b=group(g,0,-.11,.128)
  const marfil=loza(ivory),barniz=loza(turquesa)
  cyl(b,marfil,0,.092,0,.092,.181,.068,44)
  cyl(b,barniz,0,.209,0,.041,.061,.092,44)
  for(let j=0;j<3;j++)ring(b,barniz,0,.055+j*.015,0,.077+j*.002,.005)
  ring(b,metal(oro),0,.246,0,.041,.006)
  for(let j=-2;j<=2;j++){
   const x=j*.057,y=.43-Math.abs(j)*.043
   beam(b,pine,[0,.219,0],[x,y,.025],.005)
   for(let k=0;k<5;k++)ball(b,j%2?clay:oro,x+.03*Math.cos(k*1.257),y+.03*Math.sin(k*1.257),.025,.026,.026,.012)
   ball(b,0x834232,x,y,.044,.021,.02,.014)
  }
 }
 return batch(g)
}
// El frente local +Z del soporte mira hacia la sala.
export function equipo(padre){
 const g=group(padre,7.3,0,12.76)
 g.rotation.y=pi
 const objetos={}
 const colocar=(id,n,x,y,z,w,h)=>{
  g.add(n);n.position.set(x,y,z)
  objetos[id]={n,x,y,z,w,h}
 }
 const bastidor=group(g)
 box(bastidor,green,0,.891,0,1.87,1.526,.082,.014)
 box(bastidor,nogal,0,.16,.083,1.87,.087,.417,.01)
 for(const s of [-1,1])for(const j of [-.035,.241]){
  cyl(bastidor,iron,s*.807,.074,j,.074,.059).rotation.z=pi/2
  cyl(bastidor,copper,s*.807,.074,j,.029,.072).rotation.z=pi/2
 }
 for(let i=0;i<9;i++)box(bastidor,pine,(i-4)*.203,.83,.044,.194,1.26,.03,.005)
 for(let s of [-1,1])box(bastidor,madera,.913*s,.819,.059,.051,1.64,.119,.005)
 for(let j of [.15,1.529])box(bastidor,madera,0,j,.056,1.85,.041,.132,.006)
 sign(bastidor,0,1.588,.071,1.58,.108,0,writing('Taller de la florería','#fff2be'))
 for(const [i,tipo] of útiles.entries()){
  const x=-.678+i*.445
  const y=[1.259,.961,1.019,1.007][i]
  const t=new T.Group()
  pincel(t,tipo,colores[0][1])
  colocar(tipo,t,x,y,.156,.43,i===0?1.36:.72)
  etiqueta(bastidor,x,1.447,.076,.393,etiquetas[tipo])
  box(bastidor,copper,x,1.07,.11,.055,.059,.147,.008)
 }
 box(bastidor,madera,.164,.277,.178,1.41,.043,.332,.007)
 box(bastidor,nogal,.164,.435,.206,1.41,.018,.257,.004)
 // Dos hileras de muestras, ordenadas por familia sin cambiar los índices guardados.
 const orden=[7,19,18,5,20,21,23,22,1,9,10,12,13,6,0,8,3,11,4,14,16,15,2,17,24,25]
 for(const [j,i] of orden.entries()){
  const t=new T.Group(),x=-.466+j%13*.105,color=colores[i][1]
  cyl(t,ivory,0,0,0,.046,.115)
  cyl(t,color,0,.002,0,.047,.096)
  cyl(t,color,0,.059,0,.043,.006)
  for(const y of [-.057,.059])ring(t,iron,0,y,0,.046,.003)
  tube(t,iron,[[-.047,.026,0],[-.037,-.014,.041],[0,-.028,.053],[.037,-.014,.041],[.047,.026,0]],.0015)
  box(t,ivory,0,0,.047,.032,.032,.002,.002).rotation.z=pi/4
  box(t,color,0,0,.049,.021,.021,.002).rotation.z=pi/4
  colocar('tinte'+i,batch(t),x,j<13?.364:.509,.272,.105,.145)
 }
 // Las piezas se guardan de pie en el estante superior del carro.
 box(bastidor,nogal,0,1.69,.062,1.838,.042,.262,.007)
 for(const [i,tipo] of ['cuadro','adorno','raices','drenaje'].entries()){
  const x=-.672+i*.448
  const pieza=decoracion(tipo)
  pieza.scale.setScalar(.54)
  colocar(tipo,pieza,x,1.912,.083,.418,.471)
  etiqueta(bastidor,x,1.694,.21,.397,etiquetas[tipo])
 }
 batch(bastidor)
 g.updateWorldMatrix(true,true)
 return {g,objetos}
}
export function herramienta(tipo,color){
 const g=new T.Group(),pieza=group(g),mano=mano20({detalle:2})
 g.add(mano.root)
 const bolsaEnMano=tipo.startsWith('bolsa')
 if(bolsaEnMano){
  bolsa(pieza,tipo!=='bolsa3')
  mano.update(barGrip());mano.root.position.y=.048
 }else{
  g.articular=pincel(pieza,tipo,color)
  mano.update(power(1.9));mano.root.rotation.y=-.22
 }
 g.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 return g
}
export function trastos(g){
 for(let i=0;i<6;i++){
  const x=.157*Math.cos(i*1.24),z=.146*Math.sin(i*1.24)
  const p=group(g,x,.028,z)
  p.rotation.y=-i*1.24
  cyl(p,i%2?clay:0x8b4b2c,0,0,0,.077,.059,.05,4).rotation.z=.45
  box(p,i%2?0xb65a3a:0xd18551,.027,.056,.024,.078,.074,.063).rotation.x=.75
 }
 box(g,nogal,0,.027,0,.544,.046,.126).rotation.y=.6
 contact(g,0,0,0,.86,.81)
 return batch(g)
}
