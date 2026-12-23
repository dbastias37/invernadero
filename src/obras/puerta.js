import {T,group,geom,box,cyl,ball,ring,tube,batch,sign,wood,pi,standard} from '../art.js'
import {lineaRotulo} from '../rotulos.js'

const roble=wood(0xb87b4a),miel=wood(0xe3ad73),nogal=wood(0x80462e)
const pino=0x245749,relieve=0x397567,filo=0x59907a,sombra=0x12362e
const laton=standard(0xe7b56c,{metalness:.36,roughness:.33})
const bronce=standard(0xac713b,{metalness:.36,roughness:.33})

// Marcos de una pieza, con ingletes continuos incluso sobre el arco.
function moldura(g,c,y,z,w,h,ancho,arco=0){
 const perfil=(p,i)=>{
  const x=w/2-i,t=h/2-i
  p.moveTo(-x,-t);p.lineTo(x,-t);p.lineTo(x,t-arco)
  if(arco)p.quadraticCurveTo(0,t+arco,-x,t-arco)
  else p.lineTo(-x,t)
  p.closePath()
  return p
 }
 const forma=perfil(new T.Shape(),0)
 forma.holes.push(perfil(new T.Path(),ancho))
 const bisel=Math.min(ancho*.28,.005)
 const geo=new T.ExtrudeGeometry(forma,{depth:.009,bevelThickness:bisel,bevelSize:bisel,bevelSegments:1,curveSegments:14})
 geom(g,geo,c,0,y,z)
}

function disco(g,c,x,y,z,r,d,n=24){
 cyl(g,c,x,y,z,r,d,r,n).rotation.x=pi/2
}
function tornillo(g,x,y,z,r=.006){
 disco(g,laton,x,y,z,r,.003,10)
 box(g,0x81532d,x,y,z+.0016,r*1.38,r*.24,.0005).rotation.z=x<0?.55:-.44
}

function carpinteria(g){
 // Cerco con rebaje oscuro, tapajuntas de roble y guardapolvos.
 box(g,0x112923,0,1.119,-.05,1.22,2.238,.121)
 for(const s of [-1,1]){
  const x=s*.614
  box(g,roble,x,1.129,-.03,2.258,.105,.199,.006).rotation.z=pi/2
  box(g,miel,x+s*.026,1.12,.07,2.24,.012,.014,.004).rotation.z=pi/2
  box(g,nogal,x-s*.041,1.118,.072,2.236,.022,.028,.005).rotation.z=pi/2
  box(g,nogal,x,.113,.006,.12,.226,.167,.006)
  box(g,roble,x,.223,.008,.126,.025,.178,.005)
 }
 box(g,roble,0,2.282,-.026,1.345,.102,.196,.008)
 box(g,nogal,0,2.241,.073,1.286,.023,.029,.005)
 box(g,miel,0,2.314,.073,1.352,.015,.023,.004)
 box(g,nogal,0,2.348,-.011,1.39,.039,.221,.008)
 box(g,bronce,0,.009,.025,1.126,.018,.175,.004)
 box(g,pino,0,1.119,.016,1.1,2.196,.054,.006)
 // Dos cuarterones perfilados. Las caras quedan hundidas entre las molduras.
 for(const [y,h,arco] of [[1.642,.984,.082],[.524,.742,0]]){
  moldura(g,sombra,y,.043,.948,h,.054,arco)
  moldura(g,relieve,y,.054,.934,h-.014,.033,arco)
  moldura(g,filo,y,.065,.923,h-.025,.009,arco)
 }
 // Celosía con lamas inclinadas sobre un fondo en sombra.
 box(g,sombra,0,.524,.047,.713,.491,.016,.007)
 for(let j=0;j<8;j++)box(g,relieve,0,.328+j*.056,.067,.694,.047,.029,.004).rotation.x=-.55
 moldura(g,pino,.524,.057,.752,.534,.032)
 box(g,bronce,0,.082,.045,.969,.072,.006,.003)
 for(const x of [-.455,0,.455])tornillo(g,x,.082,.049,.0045)
}

function herrajes(g,lado){
 for(const y of [.307,1.025,1.926]){
  const x=-.551*lado
  cyl(g,bronce,x,y,.051,.013,.156,.013,14)
  for(const k of [-1,0,1])cyl(g,laton,x,y+k*.052,.051,.014,.042,.014,14)
  for(const s of [-1,1])ball(g,laton,x,y+s*.079,.051,.013,.009,.013,10)
 }
 const x=.416*lado
 box(g,sombra,x,1.026,.047,.097,.226,.009,.004)
 box(g,bronce,x,1.026,.054,.088,.217,.012,.006)
 box(g,laton,x,1.026,.061,.077,.205,.009,.004)
 for(const s of [-1,1])tornillo(g,x,1.026+s*.09,.066,.004)
 disco(g,bronce,x,.988,.067,.019,.005)
 disco(g,0x33291e,x,.992,.07,.007,.002)
 box(g,0x33291e,x,.984,.07,.009,.016,.002)
 disco(g,bronce,x,1.065,.069,.034,.009)
 disco(g,laton,x,1.065,.078,.026,.012)
 disco(g,bronce,x,1.065,.095,.019,.026)
 const puntos=[[0,.105],[0,.129],[.019,.144],[.088,.146],[.153,.142],[.169,.125]]
 tube(g,laton,puntos.map(([dx,z])=>[x-dx*lado,1.065,z]),.015,20)
 ball(g,laton,x-.169*lado,1.065,.125,.015)
}

function placa(g,dentro){
 const y=1.777
 box(g,sombra,0,y-.007,.049,.802,.211,.012,.006)
 box(g,bronce,0,y,.058,.799,.208,.018,.009)
 box(g,laton,0,y,.068,.782,.193,.01,.005)
 box(g,0xfff0cf,0,y,.074,.76,.174,.012,.006)
 sign(g,0,y,.081,.746,.16,0,(b,w,h)=>{
  b.fillStyle='#fff0cf';b.fillRect(0,0,w,h)
  b.strokeStyle='#af8347';b.lineWidth=5
  b.beginPath();b.roundRect(5,5,w-10,h-10,16);b.stroke()
  lineaRotulo(b,dentro?'Tienda':'Solo personal',w/2,h/2,w*.84,h*.59,'#163e34')
 })
 for(const s of [-1,1])tornillo(g,s*.346,y,.081,.008)
 const cy=1.434
 disco(g,sombra,0,cy-.005,.05,.151,.014,48)
 disco(g,bronce,0,cy,.061,.149,.017,48)
 disco(g,dentro?pino:0xbc412e,0,cy,.071,.14,.009,48)
 ring(g,laton,0,cy,.073,.142,.006,48).rotation.x=0
 sign(g,0,cy,.077,.273,.273,0,(b,w)=>{
  b.scale(w/100,w/100)
  b.strokeStyle=b.fillStyle='#fff4d8';b.lineWidth=2
  b.beginPath();b.arc(50,50,47,0,2*pi);b.stroke()
  if(dentro){
   b.fill(new Path2D('M48 79 Q48 59 42 54 Q20 53 19 32 Q43 30 48 51 L51 55 Q55 23 81 22 Q80 49 56 49 Q51 58 54 79 Z'))
  }else{
   b.fill(new Path2D('M35 79 Q29 72 18 49 Q16 41 23 43 L33 54 V27 A4 4 0 0 1 41 27 V46 H44 V19 A4 4 0 0 1 52 19 V46 H55 V23 A4 4 0 0 1 63 23 V48 H66 V32 A4 4 0 0 1 74 32 V58 Q74 71 66 79 Z'))
  }
 })
}

export function puerta(padre,z,dentro){
 const g=group(padre,7.3,0,z)
 g.name=dentro?'Puerta · Tienda':'Puerta · Solo personal'
 g.rotation.y=dentro?0:pi
 carpinteria(g)
 herrajes(g,dentro?-1:1)
 placa(g,dentro)
 return batch(g)
}
