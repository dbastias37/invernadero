import {rotular} from '../idioma/impresion.js'
import {T,group,cyl,box,ring,tube,sign,metal,standard,batch,pi,contact} from '../art.js'
import {nuevaRed} from './motor.js'

const goma=0x1c2429,negro=0x10171c,lacre=0xc03b26,azul=0x1466a0,marfil=0xf3efd8
const acero=metal(0xd5d6cf,.78,.27),cromo=metal(0xdce5e7,.72,.21),laton=metal(0xf7bb58,.62,.25)
const oscuro=metal(0x445352,.39,.32),verde=standard(0x35a14c,{roughness:.36}),tinta=0x164239
export const dimensiones=[[.68,.74],[1.29,.76],[.72,.57]]
const frontal=(g,c,x,y,z,r,h,n=24)=>{
 const o=cyl(g,c,x,y,z,r,h,r,n);o.rotation.x=pi/2;return o
}
function rueda(raiz,x,z,r,ancho,giratoria){
 const pivote=group(raiz,x,r,z),llanta=group(pivote)
 llanta.userData.radio=r
 const a=group(llanta);a.rotation.y=giratoria?pi/2:0
 if(!giratoria)llanta.userData.fija=true
 frontal(a,goma,0,0,0,r*.93,ancho,36)
 for(const s of [-1,1]){
  const f=group(a);f.rotation.y=s>0?0:pi
  ring(f,negro,0,0,ancho*.31,.81*r,.179*r).rotation.x=0
  frontal(f,oscuro,0,0,ancho*.44,r*.687,.014)
  ring(f,cromo,0,0,ancho*.54,r*.65,r*.023).rotation.x=0
  for(let i=0;i<8;i++){
   const radio=group(f);radio.rotation.z=pi*i/4
   box(radio,goma,0,.46*r,ancho*.54,.19*r,.29*r,.009,.003)
  }
  frontal(f,cromo,0,0,ancho*.55,r*.228,.023,12)
  frontal(f,oscuro,0,0,ancho*.55+.015,r*.122,.014,6)
 }
 if(r>.13)for(let i=0;i<36;i++){
  const d=group(a);d.rotation.z=i*pi/18
  box(d,goma,0,.962*r,0,.023,.011,ancho*.88).rotation.y=i%2?.22:-.22
 }
 if(giratoria){
  for(const k of [-1,1])box(pivote,oscuro,k*(ancho/2+.022),r*.53,0,.012,r*1.25,.043,.005)
  cyl(pivote,cromo,0,r*1.19,0,.025,.058)
 }else box(pivote,oscuro,0,.02,-Math.sign(z)*.068,.094,.076,.12)
 batch(llanta)
 if(giratoria)pivote.rotation.y=pi/2
 return {pivote,llanta}
}
function rotulo(g,x,y,z,w,h,titulo,codigo){
 sign(g,x,y,z,w,h,0,(b,W,H)=>{
  b.fillStyle='#192d2e';b.fillRect(0,0,W,H)
  b.fillStyle='#efd393';b.fillRect(36,30,9,H-60)
  b.font='bold '+H*.36+'px sans-serif';b.fillText(rotular(titulo),88,H*.48,W-185)
  b.fillStyle='#e6f0dc';b.font=H*.21+'px monospace';b.fillText(codigo,88,H*.81,W-238)
  for(let i=0;i<9;i++)b.fillRect(905+9*i,H*.6,3+i%3,H*.23)
 })
}
function grifo(g,x,y,z){
 frontal(g,laton,x,y,z-.04,.038,.081,8)
 frontal(g,oscuro,x,y,z-.018,.027,.032)
 const llave=group(g,x,y,z)
 ring(llave,lacre,0,0,0,.091,.012,40).rotation.x=0
 for(let i=0;i<3;i++)box(llave,lacre,0,0,0,.178,.015,.017,.005).rotation.z=i*pi/3
 frontal(llave,laton,0,0,.008,.02,.025,6)
 frontal(llave,marfil,0,.09,.012,.009,.007,12)
 batch(llave)
 return llave
}
function racor(g,x,y,z){
 for(const [d,r,h,c,n] of [[0,.028,.043,laton,6],[.031,.023,.033,goma,16],[.051,.021,.013,laton,16],[.065,.017,.022,negro,16]])
  frontal(g,c,x,y,z+d,r,h,n)
 return new T.Vector3(x,y,z+.076)
}
function tanque(g,raiz,ruedas){
 for(const x of [-.198,.198])for(const z of [-.18,.18])ruedas.push(rueda(raiz,x,z,.062,.042,true))
 cyl(g,oscuro,0,.174,0,.29,.046,.28,56)
 cyl(g,acero,0,.519,0,.268,.644,.268,80)
 for(const y of [.21,.832]){
  ring(g,azul,0,y,0,.27,.012,64)
  ring(g,cromo,0,y+.014,0,.268,.006,64)
 }
 for(const y of [.31,.33,.35,.44,.518,.615,.635,.655,.675])ring(g,acero,0,y,0,.267,.0047,64)
 cyl(g,acero,0,.877,0,.106,.072,.269,72)
 cyl(g,cromo,0,.926,0,.101,.029,.103,56)
 ring(g,oscuro,0,.923,0,.1,.003)
 cyl(g,acero,0,.947,0,.078,.014,.098,56)
 box(g,oscuro,0,.965,0,.078,.026,.019,.006)
 tube(g,cromo,[[-.203,.176,-.16],[-.207,.35,-.225],[-.207,.893,-.256],[-.17,.971,-.265],[.17,.971,-.265],[.207,.893,-.256],[.207,.35,-.225],[.203,.176,-.16]],.014,44)
 cyl(g,goma,0,.981,-.267,.021,.255).rotation.z=pi/2
 for(let i=0;i<4;i++)ring(g,goma,-.28-i*.017,.525,-.031,.156,.009,48).rotation.set(0,pi/2,0)
 for(const y of [.375,.675])box(g,oscuro,-.294,y,-.03,.135,.021,.039,.004)
 for(const y of [.322,.713])frontal(g,laton,.178,y,.211,.022,.069,8)
 cyl(g,goma,.178,.52,.236,.014,.39)
 cyl(g,0x65bcce,.178,.52,.242,.01,.36)
 for(let i=0;i<9;i++)box(g,marfil,.178,.36+i*.039,.255,i%2?.013:.021,.002,.002)
 box(g,cromo,0,.75,.264,.219,.093,.021,.009)
 rotulo(g,0,.75,.276,.196,.071,'GOTEO','01   /   ACERO INOX.')
 frontal(g,laton,.035,.485,.255,.035,.075)
 return racor(g,-.096,.246,.25)
}
function carro(g,raiz,ruedas){
 for(const z of [-.275,.275]){
  ruedas.push(rueda(raiz,.357,z,.194,.091,false))
  ruedas.push(rueda(raiz,-.442,z*.78,.088,.06,true))
  box(g,tinta,.004,.237,z*.82,1.102,.047,.047,.007)
  tube(g,acero,[[-.469,.236,z*.82],[-.57,.303,z*.82],[-.585,.621,z*.82],[-.566,.762,z*.82],[-.476,.786,z*.82],[-.29,.786,z*.82]],.017,22)
 }
 box(g,oscuro,.01,.263,0,1.074,.026,.475,.007)
 cyl(g,goma,-.574,.751,0,.022,.471).rotation.x=pi/2
 // Depósito moldeado, tapa estriada y guardabarros solidarios al chasis.
 box(g,verde,.262,.477,0,.674,.401,.452,.071)
 box(g,verde,.255,.617,0,.641,.318,.453,.105)
 box(g,verde,.267,.416,0,.681,.069,.491,.025)
 for(const s of [-1,1]){
  const arco=new T.Mesh(new T.TorusGeometry(.232,.021,8,42,pi),verde)
  arco.position.set(.357,.194,s*.311);arco.castShadow=true;g.add(arco)
  for(const x of [.167,.55])box(g,verde,x,.319,s*.269,.035,.029,.089,.006)
  for(const x of [.001,.502])box(g,verde,x,.566,s*.226,.034,.211,.026,.011)
 }
 cyl(g,verde,.082,.78,0,.075,.038)
 cyl(g,lacre,.082,.802,0,.081,.029,.081,40)
 for(let j=0;j<36;j++){
  const t=j*pi/18
  cyl(g,lacre,.082+.081*Math.cos(t),.802,.081*Math.sin(t),.003,.024,.003,5)
 }
 rotulo(g,.246,.617,.241,.302,.104,'PRESIÓN','02   /   LÍNEA AÉREA')
 const m=group(g,-.306,.431,.048)
 box(m,goma,0,0,0,.314,.236,.251,.033)
 box(m,negro,-.028,.139,0,.35,.115,.301,.024)
 cyl(m,goma,-.123,.202,0,.047,.019)
 for(let i=0;i<8;i++)box(m,oscuro,.146,.047-i*.014,0,.058,.006,.204)
 frontal(m,negro,0,0,.129,.126,.079,36)
 for(let i=0;i<24;i++){
  const a=group(m);a.rotation.z=i*pi/12
  box(a,oscuro,0,.085,.173,.009,.063,.014,.003).rotation.z=.24
 }
 frontal(m,oscuro,0,0,.18,.052,.02)
 frontal(m,lacre,0,0,.193,.037,.012)
 for(let j=0;j<6;j++)frontal(m,cromo,.046*Math.sin(j*pi/3),.046*Math.cos(j*pi/3),.193,.004,.01,6)
 const bobina=group(g,-.25,.69,-.139)
 frontal(bobina,oscuro,0,0,0,.075,.229)
 for(const s of [-1,1])frontal(bobina,goma,0,0,s*.094,.154,.013,40)
 for(let j=-4;j<=4;j++)ring(bobina,negro,0,0,j*.019,.13,.01,44).rotation.x=0
 box(bobina,acero,-.04,.044,.11,.024,.139,.019,.007).rotation.z=.77
 frontal(bobina,goma,-.083,.091,.135,.018,.061)
 tube(g,goma,[[-.344,.745,-.12],[-.441,.674,-.04],[-.479,.533,.114],[-.477,.358,.134],[-.165,.324,.158],[-.1,.332,.21]],.012,28)
 box(g,laton,-.102,.346,.189,.081,.096,.121,.009)
 return racor(g,-.102,.336,.259)
}
function central(g){
 box(g,oscuro,0,.051,0,.626,.083,.435,.025)
 box(g,0xcbd5c7,0,.519,-.036,.542,.902,.299,.051)
 for(const x of [-.24,.24]){
  box(g,tinta,x,.565,.108,.043,.701,.057,.012)
  for(let i=0;i<5;i++)box(g,goma,x,.222+i*.022,.139,.028,.01,.01)
 }
 box(g,tinta,0,.708,.13,.468,.265,.112,.034)
 box(g,goma,0,.71,.182,.431,.235,.048,.024)
 box(g,0x9ab9aa,0,.71,.206,.313,.196,.013,.009)
 for(let i=0;i<3;i++)frontal(g,i===1?0x69caab:oscuro,.188,.772-i*.061,.211,.018,.013)
 rotulo(g,0,.905,.114,.31,.072,'CORTINA','03   /   SENSOR   A B C D')
 const a=group(g,0,.447,.164)
 cyl(a,cromo,0,0,0,.038,.476).rotation.z=pi/2
 for(let i=0;i<4;i++){
  const x=-.174+.116*i
  cyl(a,laton,x,0,0,.033,.144,.033,8)
  cyl(a,negro,x,.073,0,.037,.055)
  cyl(a,0x53ceb0,x,.102,0,.027,.006)
  cyl(a,oscuro,x,-.085,0,.032,.052)
  tube(a,goma,[[x,-.11,0],[x,-.211,.009],[x,-.262,-.036],[x,-.262,-.08]],.014)
  for(const y of [-.077,-.089,-.103])ring(a,cromo,x,y,0,.031,.002)
 }
 for(const x of [-.142,.142]){
  cyl(g,oscuro,x,1.027,-.096,.009,.219)
  cyl(g,goma,x,1.082,-.096,.014,.137)
 }
 tube(g,acero,[[.219,.45,.165],[.283,.45,.16],[.293,.454,0],[.29,.729,-.097],[.29,.929,-.097]],.019,24)
 cyl(g,laton,.29,.921,-.097,.031,.05,.031,8)
 return new T.Vector3(.29,.946,-.097)
}
export function maquina(scene,nivel=1){
 const raiz=group(scene),g=group(raiz),ruedas=[]
 raiz.name=['Unidad de goteo','Carro de presión','Cortina inteligente'][nivel-1]
 const salida=[tanque,carro,central][nivel-1](g,raiz,ruedas)
 const punto=nivel===1?[.035,.485,.327]:nivel===2?[.046,.396,.31]:[0,.182,.189]
 const llave=grifo(raiz,...punto)
 let lcd
 if(nivel===2){
  box(g,oscuro,-.297,.633,.209,.288,.102,.083,.013)
  lcd=sign(g,-.297,.633,.252,.263,.083,0,()=>{})
 }else if(nivel===3)lcd=sign(g,0,.71,.214,.302,.184,0,()=>{})
 const piloto=frontal(raiz,new T.MeshBasicMaterial({color:0x55fbc0}),punto[0],punto[1]+.116,punto[2]-.026,.009,.012)
 frontal(g,oscuro,punto[0],punto[1]+.116,punto[2]-.041,.014,.032)
 batch(g)
 contact(raiz,0,.001,0,nivel===2?1.68:1.02,.95,.69)
 let firma
 function marcar(abierta,r=nuevaRed(nivel),cantidad=0,regando=0){
  const sello=[abierta,r.inicio,r.horas,r.caudal,r.automatico,cantidad,regando,r.patron].join()
  if(firma===sello)return
  firma=sello;llave.rotation.z=abierta?pi/2:0;piloto.visible=abierta
  if(!lcd)return
  const mapa=lcd.material.map,b=mapa.image.getContext('2d'),{width:w,height:h}=b.canvas
  b.fillStyle='#102928';b.fillRect(0,0,w,h)
  b.fillStyle=abierta?'#9aface':'#acbeb3'
  b.font='bold '+Math.floor(w*.114)+'px monospace'
  const hora=x=>String(x%24).padStart(2,'0')
  b.fillText(rotular(!abierta?'CERRADO':r.automatico?'AUTO  '+regando+'/'+cantidad:hora(r.inicio)+':00 – '+hora(r.inicio+r.horas)+':00'),.048*w,.14*w,.92*w)
  b.font=w*.076+'px monospace'
  b.fillText(rotular(r.caudal+' mL/s   '+cantidad+' salidas'),.048*w,.254*w,.915*w)
  if(nivel===3){
   b.fillStyle='#dfd69b';b.fillText(rotular(r.patron.toUpperCase()+'   /   '+regando+' ON'),.048*w,.39*w,.9*w)
   for(let i=0;i<4;i++){
    b.fillStyle=regando>i?'#63d8bb':'#4f726d'
    b.fillRect(w*(.05+.233*i),.47*w,w*.2,w*.059)
   }
  }
  mapa.needsUpdate=true
 }
 marcar(false)
 return {nivel,raiz,llave,ruedas,salida,marcar}
}
