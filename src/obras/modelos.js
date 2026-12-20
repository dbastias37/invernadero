// Objetos del salón. Se comparten entre los soportes y la capa de manos.
import {T,pi,group,box,cyl,ring,tube,ball,beam,contact,batch,wood,green,pine,ivory,copper,iron,clay,sign,writing,standard} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power,barGrip} from '../grip.js'

const oro=0xdba454,madera=wood(0xc48f62),nogal=wood(0x905436),turquesa=0x508c88
export const colores=[
 ['Salvia','#a8c8a3'],['Damasco','#f1ac8a'],['Cielo','#90c5da'],
 ['Crema','#ffe6b2'],['Lavanda','#c6b4df'],['Musgo','#557968']
]
export const acabados=['Mate','Satinado','Rayas','Ramas']
export const etiquetas={escoba:'Escoba',llave:'Llave',plumilla:'Plumilla',rodillo:'Rodillo',cuadro:'Cuadro',adorno:'Adorno',raices:'Raíces',drenaje:'Drenaje'}
const útiles=['escoba','llave','plumilla','rodillo']
const etiqueta=(g,x,y,z,w,texto)=>sign(g,x,y,z,w,.075,0,writing(texto,'#fff1c5','bold Arial'))
function pincel(g,tipo,color){
 const mango=tipo==='escoba'?.97:.17
 cyl(g,madera,0,.04-mango*.5,0,.016,mango+.11)
 for(const y of [.056,-.068])ring(g,copper,0,y,0,.017,.003)
 if(tipo==='escoba'){
  const b=group(g,0,-mango,0)
  box(b,green,0,0,0,.46,.058,.077,.014)
  box(b,oro,0,-.023,0,.462,.01,.078)
  cyl(b,copper,0,.045,0,.027,.069,.031)
  for(const s of [-1,1])for(const x of [-.18,.18])cyl(b,oro,x,0,s*.039,.008,.004).rotation.x=pi/2
  for(let j=0;j<23;j++){
   const a=(j-11)/11
   for(let i=-1;i<=1;i++){
    const c=[0xe4ac5c,0xd2944d,0xf2c477,0xd69a51][(j+1+i)%4]
    box(b,c,a*.224,-.084,i*.024,.021,.11+.008*Math.sin(j*4+i),.021).rotation.set(-i*.125,0,a*.156)
   }
  }
 }else if(tipo==='llave'){
  box(g,iron,0,.06,0,.04,.33,.025,.009)
  cyl(g,0x9dafaa,0,.22,0,.041,.03,.049).rotation.x=pi/2
  for(const s of [-1,1]){
   box(g,0x9dafaa,s*.031,.254,0,.028,.064,.029,.006).rotation.z=-s*.26
   box(g,copper,0,-.094,s*.014,.023,.012,.004)
  }
  box(g,clay,0,-.012,0,.043,.19,.041,.01)
  for(let j=0;j<7;j++)box(g,0x9d462e,0,-.076+j*.021,0,.045,.006,.043,.003)
  for(const s of [-1,1]){
   cyl(g,iron,0,.214,s*.016,.022,.004).rotation.x=pi/2
   cyl(g,oro,0,.214,s*.019,.016,.004,.016,6).rotation.x=pi/2
   box(g,0x71928a,0,.15,s*.013,.019,.069,.003,.001)
  }
 }else if(tipo==='rodillo'){
  cyl(g,green,0,-.003,0,.023,.205,.021)
  tube(g,iron,[[0,.091,0],[0,.193,0],[.172,.247,0],[.181,.336,0],[.154,.35,0]],.008)
  cyl(g,color,0,.35,0,.059,.347,.059,32).rotation.z=pi/2
  for(const s of [-1,1]){
   cyl(g,ivory,s*.176,.35,0,.048,.009).rotation.z=pi/2
   cyl(g,iron,s*.182,.35,0,.018,.01).rotation.z=pi/2
   ring(g,oro,s*.181,.35,0,.032,.004).rotation.z=pi/2
  }
  for(let i=0;i<27;i++)ring(g,color,(i-13)*.0126,.35,0,.056,.004,20).rotation.z=pi/2
 }else{
  cyl(g,turquesa,0,.021,0,.022,.268,.021)
  box(g,iron,0,.202,0,.384,.056,.029,.008)
  for(const s of [-1,1]){
   box(g,0x95a7a4,s*.105,.211,.016,.146,.014,.007,.003)
   for(const x of [.047,.162])cyl(g,oro,x*s,.211,.021,.004,.005).rotation.x=pi/2
  }
  box(g,0x162d34,0,.232,0,.407,.03,.018,.004)
  box(g,ivory,0,.179,-.013,.377,.044,.054,.017)
  cyl(g,oro,0,.139,0,.031,.046,.019)
  box(g,clay,0,.092,-.038,.034,.058,.012,.005).rotation.x=-.29
 }
 if(tipo!=='llave'){
  for(const y of [-.059,-.046,.037,.048])ring(g,green,0,y,0,tipo==='escoba'?.016:.022,.0019,20)
 }
 return batch(g)
}
export function bolsa(g,hojas){
 const color=hojas?0x9c8257:0x3a514c
 cyl(g,color,0,-.245,0,.162,.233,.143,9)
 cyl(g,color,0,-.089,0,.048,.091,.158,9)
 cyl(g,color,0,-.019,0,.064,.058,.043,9)
 ring(g,oro,0,-.04,0,.048,.009)
 for(let i=0;i<9;i++){
  const x=Math.cos(i*2*pi/9),z=Math.sin(i*2*pi/9)
  beam(g,hojas?0x8d7750:0x34504b,[.146*x,-.321,.146*z],[.161*x,-.135,.161*z],.013)
 }
 for(let s of [-1,1]){
  tube(g,oro,[[s*.042,-.043,0],[s*.075,.024,0],[s*.05,.048,0],[0,.048,0]],.008)
  if(!hojas)box(g,0xc67943,s*.086,-.04,0,.07,.132,.046).rotation.z=-s*.54
  else for(let i=0;i<3;i++)ball(g,i%2?0xd3a34c:0xb87a34,s*.072,-.032,i*.02,.079,.007,.018).rotation.z=s*(.34+i*.54)
 }
 return batch(g)
}
export function contenedor(padre){
 const g=group(padre,19.76,0,5.75)
 g.rotation.y=-pi/2
 box(g,pine,0,.435,0,.554,.738,.543,.04)
 box(g,iron,0,.796,0,.54,.021,.513,.018)
 box(g,green,0,.967,-.283,.599,.519,.058,.016).rotation.x=-.34
 for(const s of [-1,1]){
  cyl(g,iron,.249*s,.083,-.15,.08,.055).rotation.z=pi/2
  box(g,oro,0,.815,.258*s,.574,.027,.025)
  box(g,green,.277*s,.811,0,.038,.031,.558)
 }
 sign(g,0,.576,.276,.482,.119,0,writing('RESIDUOS','#fbe6ae','bold Arial'))
 for(let i=0;i<4;i++)box(g,green,(i-1.5)*.116,.297,.268,.033,.27,.028,.009)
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
 b.fillStyle='#265345';b.font='bold 26px Georgia';b.textAlign='center'
 b.fillText('FLORA  DE  CHILE',360,101)
 b.font='italic 48px Georgia';b.fillText('Lapageria rosea',360,h/r-86)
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
   b.fillStyle=tinta;b.font='bold 50px Georgia';b.fillText('Miga de Monte',363,123,362);b.restore()
  }
  b.fillStyle=cafe;b.font='bold 34px Georgia';b.fillText(raices?'RAÍCES EN CAPAS':'AGUA EN CAMINO',300,210)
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
   b.fillStyle=cafe;b.font='italic 24px Georgia';b.fillText(rotulos[i],x+78,620,155)
  }
  b.fillStyle=verde;b.font='italic 29px Georgia'
  b.fillText(raices?'Cada brote empieza bajo tierra.':'Deja que escurra el exceso.',300,698)
  b.font='bold 16px Arial';b.fillText('CUADERNOS DE SUELO    ·    '+(raices?'01':'02'),300,742)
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
  cyl(b,ivory,0,.092,0,.092,.181,.068)
  cyl(b,turquesa,0,.209,0,.041,.061,.092)
  for(let j=0;j<3;j++)ring(b,turquesa,0,.055+j*.015,0,.077+j*.002,.005)
  ring(b,oro,0,.246,0,.041,.006)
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
 const g=group(padre,7.3,0,9.427)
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
 sign(bastidor,0,1.588,.071,1.58,.108,0,writing('TALLER   DE   LA   FLORERÍA','#fff2be','bold Georgia'))
 for(const [i,tipo] of útiles.entries()){
  const x=-.678+i*.445
  const y=[1.259,.961,1.019,1.007][i]
  const t=pincel(new T.Group(),tipo,colores[0][1])
  colocar(tipo,t,x,y,.156,.43,i===0?1.36:.72)
  etiqueta(bastidor,x,1.447,.089,.393,etiquetas[tipo])
  box(bastidor,copper,x,1.07,.11,.055,.059,.147,.008)
 }
 box(bastidor,madera,.164,.277,.178,1.41,.043,.332,.007)
 for(let i=0;i<6;i++){
  const t=new T.Group(),x=-.414+i*.229,color=colores[i][1]
  cyl(t,ivory,0,0,0,.096,.219)
  cyl(t,color,0,.004,0,.099,.17)
  cyl(t,color,0,.11,0,.098,.012)
  for(const y of [-.11,.114])ring(t,iron,0,y,0,.097,.006)
  colocar('tinte'+i,batch(t),x,.412,.218,.226,.278)
 }
 // Las piezas se guardan de pie en el estante superior del carro.
 box(bastidor,nogal,0,1.69,.062,1.838,.042,.262,.007)
 for(const [i,tipo] of ['cuadro','adorno','raices','drenaje'].entries()){
  const x=-.672+i*.448
  const pieza=decoracion(tipo)
  pieza.scale.setScalar(.54)
  colocar(tipo,pieza,x,1.912,.083,.418,.471)
  etiqueta(bastidor,x,1.696,.202,.397,etiquetas[tipo])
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
  pincel(pieza,tipo,color)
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
