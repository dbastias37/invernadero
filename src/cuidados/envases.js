import {fuenteRotulo} from '../rotulos.js'
import {cristal,liquido} from '../agua/volumen.js'
import {T,pi,sign,geom,group,box,cyl,ring,tube,ball,wood,standard,texture,green,ivory,iron} from '../art.js'

const laton=standard(0xdba559,{metalness:.28,roughness:.38})
const acero=standard(0xb0c0b9,{metalness:.34,roughness:.33})
const nogal=wood(0xaa653d),marfil=0xfff1ce
const rotulos={
 N:['N','Nitrógeno'],P:['P','Fósforo'],K:['K','Potasio'],micro:['µ','Micros'],
 acaros:['A2','Ácaros'],pulgon:['I1','Pulgón'],oidio:['F3','Oídio'],agua:['H₂O','Agua']
}

// Envases de revolución. La banda es un sector cilíndrico con la impresión
// centrada en +Z, de modo que también se lee al mirar desde un costado.
function molde(g,c,perfil){
 const forma=new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),32)
 const m=geom(g,forma,c.isMaterial?c:standard(c,{roughness:.39}))
 if(m.material.transparent)m.renderOrder=5
 return m
}
export function banda(g,k,c,radio,y,h,angulo=0){
 const [sigla,titulo]=rotulos[k],tinta='#'+new T.Color(c).getHexString()
 const mapa=texture(512,320,(b,w,h)=>{
  b.fillStyle='#fff4d9';b.fillRect(0,0,w,h)
  b.fillStyle=tinta
  if(!b.arc)return
  b.fillRect(0,10,w,7);b.fillRect(0,h-17,w,7)
  b.beginPath();b.arc(256,120,89,0,2*pi);b.fill()
  b.strokeStyle='#edbc6b';b.lineWidth=5;b.stroke()
  b.textAlign='center';b.textBaseline='middle'
  b.fillStyle='#fff6da';b.font=fuenteRotulo(130);b.fillText(sigla,256,128,135)
  b.fillStyle='#203d36';b.font=fuenteRotulo(72);b.fillText(titulo,256,262,348)
  for(const s of [-1,1]){
   b.save();b.translate(256+s*140,160);b.scale(s,1)
   b.strokeStyle='#638052';b.lineWidth=5
   b.beginPath();b.moveTo(-30,34);b.quadraticCurveTo(22,2,18,-80);b.stroke()
   for(let i=0;i<5;i++){
    b.fillStyle=i%2?'#709056':'#41664c'
    b.beginPath();b.ellipse(4*i+(i%2?20:-18),8-i*24,12,24,i%2?.95:-.75,0,2*pi);b.fill()
   }
   b.restore()
  }
 })
 const arc=2.6
 const geo=new T.CylinderGeometry(radio,radio,h,24,1,true,-arc/2,arc)
 const m=geom(g,geo,standard(0xffffff,{map:mapa,roughness:.72}),0,y,0)
 m.rotation.y=angulo;m.castShadow=false;m.name=titulo+' · etiqueta curva'
}
function tapa(g,c,y,r,h){
 cyl(g,green,0,y-h*.58,0,r*.96,h*.26)
 cyl(g,c,0,y,0,r,h,r,32)
 for(let i=0;i<22;i++){
  const t=i*pi/11
  box(g,c,Math.sin(t)*r,y,Math.cos(t)*r,.0024,h*.82,.002).rotation.y=t
 }
 ring(g,laton,0,y-h*.44,0,r,.0014,24)
 cyl(g,marfil,0,y+h*.5,0,r*.75,.001)
 cyl(g,c,0,y+h*.53,0,r*.6,.0012)
}
export function nutriente(g,k,c){
 molde(g,cristal(),[[0,-.08],[.039,-.08],[.044,-.078],[.047,-.072],[.047,.028],[.046,.038],
  [.043,.044],[.031,.053],[.023,.057],[.021,.061],[.021,.081],[0,.081]])
 for(const y of [-.071,.031])ring(g,c,0,y,0,.046,.0017)
 g.contenido=liquido(g,'nutriente',1,c)
 banda(g,k,c,.048,-.02,.065)
 ring(g,laton,0,.064,0,.021,.002)
 tapa(g,ivory,.09,.027,.031)
 cyl(g,marfil,0,.11,0,.009,.009,.013)
 cyl(g,green,0,.1146,0,.005,.001)
 const tapaAbatible=group(g,0,.107,-.023)
 tapaAbatible.name='Tapa abatible'
 cyl(tapaAbatible,c,0,.007,.023,.025,.013,.026,28)
 cyl(tapaAbatible,laton,0,0,0,.004,.02).rotation.z=pi/2
 box(tapaAbatible,c,0,.004,.049,.025,.005,.011,.002)
 // Indicador de volumen en el plástico, opuesto a la etiqueta.
 for(let i=0;i<6;i++)box(g,green,0,-.05+.012*i,-.0475,i%2?.013:.022,.0017,.0015)
}
export function pulverizador(g,k,c){
 molde(g,cristal(),[[0,-.117],[.044,-.117],[.05,-.114],[.052,-.108],[.052,-.099],
  [.048,-.091],[.048,-.024],[.047,-.016],[.043,-.007],[.023,.012],
  [.019,.023],[.019,.053],[0,.053]])
 g.contenido=liquido(g,'tratamiento',1,c)
 tube(g,marfil,[[0,.038,0],[0,-.048,0],[.016,-.109,0]],.002)
 ring(g,green,0,-.106,0,.051,.002)
 banda(g,k,c,.0486,-.057,.067)
 // Unión del depósito, pistón, gatillo curvado y boquilla concéntrica.
 tapa(g,c,.045,.023,.021)
 const cabeza=group(g,0,.078,-.012)
 box(cabeza,marfil,0,0,0,.043,.043,.119,.011)
 box(cabeza,c,0,.013,-.003,.045,.021,.112,.008)
 box(cabeza,marfil,0,-.013,.043,.04,.041,.038,.008).rotation.x=.37
 for(const [z,r,h,color] of [[-.062,.016,.017,iron],[-.076,.02,.018,laton],[-.086,.014,.004,c],[-.089,.005,.003,iron]]){
  cyl(cabeza,color,0,0,z,r,h,r,12).rotation.x=pi/2
 }
 cyl(cabeza,laton,0,-.013,-.034,.006,.047).rotation.z=pi/2
 const gatillo=group(cabeza,0,-.014,-.034)
 gatillo.name='Palanca de tratamiento'
 tube(gatillo,green,[[0,0,0],[0,-.032,-.007],[0,-.051,-.023],[0,-.052,-.029]],.008,9).scale.x=1.28
 for(const s of [-1,1])for(let i=0;i<3;i++)
  box(cabeza,green,s*.0215,-.005,.016+i*.006,.001,.01,.002).rotation.x=.32
}
export function horquilla(g){
 molde(g,nogal,[[0,-.08],[.016,-.08],[.021,-.076],[.022,-.065],
  [.018,-.04],[.019,.018],[.022,.035],[.017,.048],[0,.048]])
 cyl(g,laton,0,.047,0,.014,.026,.019)
 cyl(g,acero,0,.08,0,.006,.056,.009)
 for(const y of [-.069,.024,.04,.055])ring(g,y<.03?green:laton,0,y,0,y<.03?.021:.016,.0016,20)
 box(g,acero,0,.105,0,.09,.019,.016,.006)
 for(const x of [-.036,0,.036]){
  tube(g,acero,[[x,.106,0],[x,.127,0],[x,.15,-.005],[x,.168,-.014]],.0058,7)
  cyl(g,acero,x,.177,-.019,.001,.024,.0059,8).rotation.x=-.52
 }
 cyl(g,laton,0,-.057,0,.005,.043).rotation.x=pi/2
}
export function sonda(g,c){
 box(g,green,0,.065,0,.104,.128,.046,.015)
 box(g,c,0,.068,.006,.101,.126,.041,.013)
 box(g,iron,0,.086,.024,.087,.06,.014,.007)
 box(g,0xdbedaf,0,.086,.031,.075,.048,.004,.002)
 sign(g,0,.086,.0335,.072,.045,0,(b,w,h)=>{
  b.fillStyle='#254436';b.textAlign='center';b.font=fuenteRotulo(94)
  b.fillText('pH    •    HUM    •    NPK',w/2,114,w*.94)
  for(let i=0;i<21;i++){
   const a=(i-10)*.071
   b.save();b.translate(w/2,h*1.41);b.rotate(a)
   b.fillStyle=i<5?'#a45c34':i>15?'#337374':'#325239'
   b.fillRect(-10,-697,20,i%5?51:91)
   b.restore()
  }
  b.strokeStyle='#933a1e';b.lineWidth=20;b.beginPath()
  b.moveTo(w/2,h-40);b.lineTo(w*.64,244);b.stroke()
  b.fillStyle='#254436';b.fillRect(w/2-56,h-74,112,74)
 })
 for(const lado of [-1,1]){
  for(const y of [.014,.121]){
   cyl(g,acero,lado*.038,y,.027,.003,.002,.003,12).rotation.x=pi/2
   box(g,iron,lado*.038,y,.0285,.004,.0007,.001).rotation.z=.65
  }
  for(let i=0;i<9;i++){
   const y=-.024-i*.01
   ring(g,i%5?iron:laton,lado*.023,y,0,.0049,i%5?.00042:.0009,12)
  }
  cyl(g,green,lado*.023,-.107,0,.0054,.007)
 }
 box(g,green,0,.015,.027,.057,.014,.002,.001)
 sign(g,0,.015,.0285,.052,.012,0,(b,w,h)=>{
  b.fillStyle='#fff5da';b.textAlign='center';b.font=fuenteRotulo(174)
  b.fillText('SUELO  03',w/2,h*.78,w*.95)
 })
 for(const x of [-.023,.023]){
  cyl(g,acero,x,-.05,0,.0048,.145)
  cyl(g,laton,x,-.121,0,.005,.02,.001)
  cyl(g,iron,x,.002,0,.01,.032,.007)
  ring(g,laton,x,-.008,0,.008,.0017,16)
 }
 cyl(g,green,0,.039,.026,.015,.008).rotation.x=pi/2
 cyl(g,ivory,0,.039,.031,.011,.006).rotation.x=pi/2
 ball(g,0xf8c857,.027,.039,.027,.004)
 for(let j=0;j<4;j++)for(const s of [-1,1])
  box(g,green,s*.051,.035+j*.009,0,.005,.004,.026,.001)
}
