import {T,ball,beam,box,cyl,geom,group,tube,ring,wood,metal,standard,batch,pi,iron} from '../art.js'

const lados=[-1,1],carbon=0x1c2726,oliva=0x40594a,menta=0x73e9a2
function eje(g,c,x,y,z,r,h){
 const o=cyl(g,c,x,y,z,r,h,r,12)
 o.rotation.x=pi/2
 return o
}
function asa(g,c,y,z,w){
 tube(g,c,[[-w,y,z],[-w*.9,y,z+.037],[0,y,z+.041],[w*.9,y,z+.037],[w,y,z]],.011,12)
}
function manivela(padre,g,y,z,mango){
 const bronce=metal(0xc89256,.42)
 eje(g,carbon,0,y,z,.052,.018)
 eje(g,bronce,0,y,z+.013,.043,.018)
 const giro=group(padre,0,y,z+.022)
 eje(giro,iron,0,0,.01,.022,.035)
 box(giro,bronce,.055,0,.037,.149,.034,.021,.01)
 eje(giro,iron,0,0,.051,.011,.012)
 eje(giro,mango,.112,0,.084,.021,.081)
 eje(giro,bronce,.112,0,.125,.013,.006)
 return batch(giro)
}
// El brote queda en relieve junto al visor. La barra crece desde la izquierda.
function indicador(g,y,z,ancho,digital=false){
 const luz=new T.MeshBasicMaterial({color:menta})
 box(g,digital?0x132326:0x314538,0,y,z,ancho+.083,.065,.015,.007)
 const x=-ancho/2-.015
 for(const l of lados)ball(g,luz,x+l*.009,y+l*.004,z+.009,.011,.005,.002,8).rotation.z=l*.59
 box(g,luz,x,y-.009,z+.009,.003,.016,.002)
 box(g,0x0e1b19,.018,y,z+.009,ancho+.007,.025,.005,.002)
 const barra=box(g,luz,0,y,z+.013,ancho,.016,.003)
 barra.castShadow=false
 return valor=>{
  barra.visible=valor>0
  barra.scale.x=Math.max(.0001,valor)
  barra.position.x=.018-ancho*(1-valor)/2
 }
}
function madera(g,cuerpo,puerta){
 const pino=[0xf4bc7c,0xe5aa68,0xeeb373,0xffcc89].map(c=>wood(c))
 const base=wood(0x99623c),laton=metal(0xdbb575,.38)
 for(const l of lados){
  box(cuerpo,base,l*.213,.038,0,.073,.076,.499,.006)
  for(const j of lados)box(cuerpo,base,l*.228,.49,j*.222,.047,.838,.047,.005)
  for(let n=0;n<9;n++){
   const y=.13+n*.091
   box(cuerpo,pino[(n+1)%4],l*.267,y,0,.032,.084,.51,.004)
   if(l===1&&n<3)continue
   box(cuerpo,pino[n%4],0,y,l*.268,.566,.084,.033,.004)
   for(const x of lados)eje(cuerpo,iron,.229*x,y,l*.285,.0048,.004)
  }
 }
 box(cuerpo,base,0,.081,0,.57,.033,.574,.005)
 box(cuerpo,0x39271d,0,.213,.241,.556,.248,.04)
 for(let i=0;i<3;i++)box(puerta,pino[i%2],0,.135+.087*i,.272,.55,.084,.035,.003)
 for(const l of lados){
  box(puerta,laton,l*.194,.322,.294,.032,.079,.006,.002)
  for(const h of [.3,.34])eje(puerta,iron,l*.194,h,.298,.004,.005)
  cyl(puerta,laton,l*.194,.354,.296,.009,.064).rotation.z=pi/2
 }
 asa(puerta,iron,.209,.289,.08)
 const tapa=group(g,0,.91,-.281)
 for(let i=0;i<6;i++)box(tapa,pino[(i+2)%4],0,.018,.033+.1*i,.602,.033,.099,.004)
 for(const l of lados)box(tapa,base,.199*l,-.012,.278,.042,.027,.472,.005)
 tube(tapa,iron,[[-.075,.034,.477],[-.065,.077,.477],[.065,.077,.477],[.075,.034,.477]],.009,12)
 const giro=manivela(g,cuerpo,.677,.29,base)
 return {tapa,giro,altura:.91,visor:indicador(cuerpo,.495,.295,.208)}
}
function plastico(g,cuerpo,puerta){
 const bosque=standard(0x304739,{roughness:.57}),verde=standard(0x356650,{roughness:.48})
 box(cuerpo,carbon,0,.024,0,.595,.048,.593,.019)
 // Paneles termoformados, nervios de refuerzo y ranuras bajo el reborde.
 for(let i=0;i<4;i++){
  const panel=group(cuerpo);panel.rotation.y=i*pi/2
  box(panel,bosque,0,.409,.256,.532,.756,.037,.012)
  for(let n=i?0:4;n<10;n++){
   const y=.082+n*.067
   box(panel,oliva,0,y,.273,.484,.046,.035,.016)
  }
  for(let n=-2;n<=2;n++)box(panel,0x14201c,n*.091,.748,.277,.056,.013,.007,.003)
  box(panel,bosque,.255,.407,.255,.078,.766,.078,.018)
  for(let n=0;n<4;n++)box(panel,carbon,.255,.124+.196*n,.295,.013,.044,.006,.003)
  box(panel,oliva,0,.782,.267,.592,.044,.061,.011)
 }
 box(cuerpo,carbon,0,.179,.282,.452,.29,.022,.011)
 box(puerta,verde,0,.178,.299,.431,.265,.029,.014)
 for(let i=0;i<3;i++)box(puerta,0x42755c,0,.095+.048*i,.315,.364,.026,.021,.01)
 box(puerta,0x1d382d,0,.254,.314,.265,.051,.012,.006)
 box(puerta,verde,0,.277,.331,.286,.026,.062,.011)
 for(const l of lados)box(cuerpo,oliva,l*.225,.159,.294,.024,.224,.038,.009)
 const tapa=group(g,0,.804,-.286)
 box(tapa,bosque,0,.022,.286,.608,.044,.606,.019)
 box(tapa,oliva,0,.044,.286,.536,.026,.535,.013)
 for(const l of lados){
  beam(tapa,oliva,[l*.23,-.006,.056],[-l*.23,-.006,.516],.019,.024)
  for(let i=0;i<5;i++)box(tapa,oliva,0,-.005,.286+l*(.069+i*.036),.084+i*.086,.014,.012)
 }
 box(tapa,verde,0,.028,.579,.214,.046,.066,.019)
 const giro=manivela(g,cuerpo,.592,.294,verde)
 return {tapa,giro,altura:.804,visor:indicador(cuerpo,.417,.299,.212)}
}
function carcasa(g,material,y,alto,w,d,r){
 // Una abertura real deja ver la cuba desde arriba y el perfil del borde al agacharse.
 const marco=new T.Shape()
 marco.moveTo(-w+r,-d)
 marco.lineTo(w-r,-d);marco.absarc(w-r,-d+r,r,-pi/2,0)
 marco.lineTo(w,d-r);marco.absarc(w-r,d-r,r,0,pi/2)
 marco.lineTo(-w+r,d);marco.absarc(-w+r,d-r,r,pi/2,pi)
 marco.lineTo(-w,-d+r);marco.absarc(-w+r,-d+r,r,pi,pi*1.5)
 const boca=new T.Path()
 boca.absarc(0,0,.196,0,2*pi,true);marco.holes.push(boca)
 const geo=new T.ExtrudeGeometry(marco,{depth:alto,curveSegments:12,bevelSegments:2,bevelThickness:.004,bevelSize:.004})
 geom(g,geo,material,0,y,0).rotation.x=-pi/2
}
function electronica(g,cuerpo,puerta){
 const inox=metal(0x999f9e,.43,.28),grafito=metal(0x555c60,.36,.36)
 const borde=standard(0x24292d,{roughness:.39})
 for(const l of lados){
  for(const j of lados)cyl(cuerpo,carbon,l*.19,.018,j*.18,.032,.036)
  box(cuerpo,borde,l*.264,.43,-.02,.016,.077,.195,.008)
  box(cuerpo,0x111616,l*.273,.429,-.02,.005,.052,.153,.002)
  box(cuerpo,grafito,l*.274,.457,-.02,.012,.012,.159,.004)
  for(let i=0;i<9;i++)box(cuerpo,carbon,l*.267,.144,.04-.029*i,.006,.087,.011,.003)
 }
 box(cuerpo,borde,0,.056,0,.517,.081,.503,.035)
 carcasa(cuerpo,grafito,.076,.482,.262,.257,.043)
 carcasa(cuerpo,borde,.566,.021,.259,.253,.035)
 for(const l of lados)box(cuerpo,borde,l*.17,.589,-.24,.083,.054,.038,.009)
 // Boca circular, junta y rotor dentro de una cuba de acero.
 cyl(cuerpo,0x313637,0,.444,0,.195,.021,undefined,48)
 const pared=new T.CylinderGeometry(.19,.182,.14,48,1,true)
 const acero=metal(0x9da2a3,.33,.46);acero.side=T.DoubleSide
 geom(cuerpo,pared,acero,0,.521,0)
 ring(cuerpo,inox,0,.592,0,.192,.009,48)
 cyl(cuerpo,inox,0,.463,0,.029,.028)
 for(const l of lados)box(cuerpo,inox,l*.076,.462,0,.129,.009,.032,.004).rotation.x=l*.35
 const tapa=group(g,0,.595,-.255)
 box(tapa,borde,0,.04,.255,.533,.064,.52,.031)
 box(tapa,grafito,0,.068,.255,.504,.023,.489,.012)
 box(tapa,inox,0,.064,.496,.209,.014,.052,.007)
 cyl(tapa,carbon,0,.005,.255,.216,.012,undefined,48)
 ring(tapa,inox,0,-.004,.255,.172,.012,48)
 cyl(tapa,grafito,0,-.003,.255,.156,.008,undefined,48)
 for(let j=0;j<9;j++)cyl(tapa,carbon,.072*Math.sin(j*2*pi/9),-.009,.255+.072*Math.cos(j*2*pi/9),.008,.006,undefined,8)
 box(cuerpo,borde,0,.171,.261,.41,.168,.02,.01)
 box(puerta,grafito,0,.171,.272,.394,.154,.012,.006)
 box(puerta,carbon,0,.207,.28,.19,.028,.009,.004)
 box(puerta,inox,0,.222,.288,.204,.011,.031,.004)
 box(cuerpo,borde,0,.436,.256,.335,.124,.027,.013)
 const visor=indicador(cuerpo,.436,.271,.195,true)
 for(const l of lados)eje(cuerpo,inox,l*.104,.326,.262,.006,.005)
 return {tapa,altura:.595,visor}
}
function restos(g,h,radio){
 const carga=group(g,0,h,0)
 if(radio<.18)cyl(carga,0x553623,0,-.048,0,.178,.096,undefined,32)
 else box(carga,0x4b3023,0,-.115,0,.472,.227,.466,.032)
 for(let j=0;j<66;j++){
  const a=j*2.4,r=radio*.83*Math.sqrt(j/66),x=r*Math.cos(a),z=r*Math.sin(a)
  const y=.006+.021*(1-r/radio)
  const trozo=j%4===0?ball(carga,[0x849744,0xc97734,0xa1ae4b][j%3],x,y+.008,z,.033,.005,.014,6):
   box(carga,[0x694632,0x975934,0x42291b,0xb88556][j%4],x,y,z,.036,.013,.021)
  trozo.rotation.set(.4*Math.cos(j),a,.4*Math.sin(j))
 }
 return batch(carga)
}
export function compostera(padre,nivel=1){
 const g=group(padre),cuerpo=group(g),puerta=group(g)
 g.name='Compostera · '+nivel
 const {tapa,altura,giro,visor}=[madera,plastico,electronica][nivel-1](g,cuerpo,puerta)
 for(const l of lados)cyl(cuerpo,iron,l*.17,altura,tapa.position.z,.019,.096).rotation.z=pi/2
 const carga=restos(g,altura-(nivel===3?.023:.059),nivel===3?.171:.217)
 // Un cajón hueco con el compost maduro, visible al extraerlo.
 const z=nivel===3?.15:.16,h=nivel===3?.133:.182,w=nivel===3?.322:.389
 box(puerta,carbon,0,h,z,w,.07,.222,.008)
 box(puerta,0x523322,0,h+.037,z,w-.017,.015,.197,.006)
 for(let i=0;i<30;i++)box(puerta,i%2?0x74482b:0x36251b,Math.sin(i*3.7)*w*.39,h+.048,z+.079*Math.cos(2*i),.023,.011,.019).rotation.y=i
 batch(cuerpo);batch(puerta);batch(tapa)
 function actualizar(apertura,manija,salida,progreso,llenado){
  tapa.rotation.x=-1.21*apertura
  if(giro)giro.rotation.z=-manija*2*pi
  puerta.position.z=.19*salida
  carga.visible=llenado>0&&apertura>0
  carga.position.y=altura-(nivel===3?.023:.059)-(1-llenado)*(nivel===3?.106:.31)
  visor(progreso)
 }
 actualizar(0,0,0,0,0)
 return {g,actualizar}
}
