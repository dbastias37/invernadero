import {T,group,box,cyl,ring,tube,ball,sign,batch,writing,pi,wood,lime,ivory,metal,lacado,green,pine,texture,standard,geom} from '../art.js'
import {locales} from './plantas.js'

const hierro=metal(0x435050),cobre=metal(0xd99554),verde=lacado(green),pino=lacado(pine)
const azul=0x224761,esmalte=0x528f90,oro=0xeab24e,burdeo=0x993c2c

function mosaico(g){
 // Baldosas de cemento prensado. Una sola textura repetida en el salón.
 const mapa=texture(512,512,(c,w,h)=>{
  c.fillStyle='#a88868';c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++){
   c.save()
   c.translate(64+(i%4)*128,64+Math.floor(i/4)*128)
   c.fillStyle=i%2===Math.floor(i/4)%2?'#efd9b8':'#f6e2c3'
   c.fillRect(-63,-63,126,126)
   c.fillStyle='#cd8f65'
   for(let n=0;n<4;n++){
    c.rotate(Math.PI/2)
    c.beginPath();c.moveTo(63,63);c.lineTo(63,36);c.lineTo(36,63);c.fill()
   }
   c.restore()
  }
 })
 mapa.repeat.set(5,6);mapa.anisotropy=8
 const suelo=geom(g,new T.PlaneGeometry(8.37,9.58),standard(0xffffff,{map:mapa,roughness:.86}),4.2,.002,4.8)
 suelo.rotation.x=-pi/2;suelo.castShadow=false
 for(const z of [3.8,5.8]){
  for(const s of [-1,1])box(g,burdeo,4.21,.003,z+.026*s,8.3,.002,.021)
  box(g,oro,4.21,.003,z,8.3,.002,.017)
 }
}

function puesto(g){
 mosaico(g)
 const [x,z,w,d]=locales.placita.fijos[0],a=group(g,x,0,z)
 const cedro=wood(0xb27a47)
 box(a,verde,0,.43,0,w-.04,.86,d-.04,.021)
 box(a,cedro,0,.868,0,w,.074,d,.009)
 for(const k of [-1,1])box(a,cedro,.31,1.69,k*1.156,.065,2.82,.075,.009)
 for(let i=0;i<3;i++){
  const z=i*.792-.792
  box(a,cedro,-.457,.468,z,.027,.608,.735,.008)
  box(a,pino,-.477,.468,z,.017,.544,.666,.008)
 }
 // Marquesina ligera de la frutería. El área bajo el toldo es un sólido
 // de la planta, no ocupa las superficies donde se entrega la mercadería.
 for(let i=0;i<14;i++){
  const z=(i-6.5)*.182,c=i%2?ivory:burdeo
  box(a,c,-.013,2.424,z,1.06,.035,.182).rotation.z=.277
  box(a,c,-.521,2.197,z,.034,.184,.182)
  cyl(a,c,-.522,2.105,z,.091,.034,.091,16).rotation.z=pi/2
 }
 const placa=group(a,-.372,1.786,0)
 placa.rotation.y=-pi/2
 box(placa,verde,0,0,0,2.14,.354,.054,.013)
 for(const s of [-1,1]){
  box(placa,cobre,0,s*.145,.031,2.06,.011,.008)
  cyl(placa,hierro,s*.828,.316,0,.008,.292)
 }
 sign(placa,0,.006,.03,1.86,.282,0,writing('Fruta de estación'))
 for(let j=0;j<3;j++){
  const z=(j-1)*.794,fruta=[0xe29428,0xb63825,0x95aa38][j]
  const cajon=group(a,0,1.007,z)
  cajon.rotation.z=.2
  box(cajon,cedro,0,0,0,.829,.069,.764)
  for(const s of [-1,1]){
   for(const y of [.045,.12])box(cajon,cedro,.396*s,y,0,.035,.067,.763)
   box(cajon,cedro,0,.084,s*.366,.776,.15,.033)
  }
  for(let i=0;i<13;i++){
   const fx=i<9?(i%3-1)*.22:((i-9)%2-.5)*.22
   const fz=i<9?(Math.floor(i/3)-1)*.208:(Math.floor((i-9)/2)-.5)*.209
   const fy=i<9?.139:.274
   ball(cajon,fruta,fx,fy,fz,.101,.102,.102,9)
   ball(cajon,pine,fx+.024,fy+.095,fz,.044,.011,.025,7).rotation.z=.34
  }
 }
}

function medianeras(g){
 const estuco=lime(0xf2e1cc)
 for(const [x,z,w,d] of locales.pasaje.fijos){
  const s=z<4.8?1:-1,interior=z+s*.8
  box(g,estuco,x,1.55,z,w,3.1,d)
  // Portal de cada departamento contiguo, al frente del recorte real.
  const a=group(g,-.537,0,z)
  a.rotation.y=-pi/2
  box(a,estuco,0,1.672,0,1.612,3.344,.045)
  box(a,azul,0,1.2,.03,1.073,2.4,.065,.016)
  for(const r of [-1,1]){
   box(a,esmalte,0,1.21+r*.502,.073,.84,.93,.038,.017)
   box(a,azul,0,1.21+r*.502,.091,.748,.838,.012,.014)
   box(a,ivory,r*.573,1.22,.073,.075,2.433,.097,.006)
  }
  box(a,ivory,0,2.449,.073,1.26,.123,.095)
  box(a,cobre,s*.378,1.032,.105,.061,.221,.028,.008)
  ball(a,oro,s*.378,1.024,.161,.048)
  box(a,azul,0,2.704,.053,.502,.206,.052,.008)
  sign(a,0,2.708,.082,.443,.164,0,writing(s===1?'145':'149'))
  box(a,azul,0,2.18,.156,1.628,.144,.431,.008)
  box(a,azul,0,3.262,.049,1.683,.181,.154)
  for(const y of [.123,1.03,2.919]){
   box(g,azul,1.52,y,interior+s*.024,3.42,y===.123?.24:.083,.057)
   box(g,azul,3.225,y,z,.038,y===.123?.24:.083,d)
  }
  for(let j=0;j<10;j++){
   const v=.16+j*.32
   box(g,j%2?0x7faea4:0x83b5aa,v,.602,interior+.009*s,.312,.763,.019)
  }
  box(g,azul,3.2,1.54,interior,.139,3.08,.139,.009)
  // Arco de madera lacada en la transición de la galería al salón ancho.
  const arco=group(g,3.2,2.049,interior)
  const puntos=Array.from({length:17},(_,i)=>{
   const t=pi/2*i/16
   return [0,.897*Math.sin(t),s*.897*(1-Math.cos(t))]
  })
  tube(arco,esmalte,puntos,.078,28)
  tube(arco,oro,puntos.map(([x,y,z])=>[x-.067,y,z]),.013,28)
 }
 box(g,azul,3.2,3.013,4.8,.143,.154,6.428)
 box(g,oro,3.123,2.975,4.8,.024,.023,6.399)
 for(const z of [3.847,5.753]){
  box(g,esmalte,1.797,.002,z,2.909,.004,.042)
  for(let i=0;i<10;i++)box(g,azul,.48+i*.288,.003,z+(z<4.8?-.067:.067),.067,.003,.067).rotation.y=pi/4
 }
}

// El armazón se incorpora a la geometría que consulta la mira. Una pared
// nueva también corta los rayos que buscan macetas y asas en el otro lado.
export function prepararSalones(raiz){
 let activo
 const existentes=new Map()
 return sede=>{
  activo?.removeFromParent()
  activo=null
  if(sede==='hoja')return
  if(!existentes.has(sede)){
   const g=new T.Group()
   g.name='Planta de '+locales[sede].nombre
   if(sede==='placita')puesto(g)
   else medianeras(g)
   existentes.set(sede,batch(g))
  }
  activo=existentes.get(sede)
  raiz.add(activo)
  activo.updateWorldMatrix(true,true)
 }
}

export function prepararMostrador(o){
 const extra=group(o.node)
 extra.name='Alas del mostrador de la feria'
 const tabla=wood(0xd2a36b)
 const largo=locales.placita.mostrador,base=locales.hoja.mostrador
 const pieza=(largo-base)/2
 for(const s of [-1,1]){
  const z=(largo+base)*.25*s
  box(extra,hierro,0,.065,z,.635,.13,pieza)
  box(extra,verde,0,.519,z,.698,.92,pieza-.015,.009)
  box(extra,tabla,0,o.h-.0425,z,o.w,.085,pieza,.009)
  for(const t of [-1,1]){
   for(const y of [.133,.915])box(extra,cobre,t*.362,y,z,.02,.018,pieza-.048)
   for(let j=0;j<4;j++)box(extra,pino,t*.354,.499,z+.151*(j-1.5),.019,.675,.126,.003)
  }
 }
 batch(extra)
 o.dimensionar=sede=>{
  extra.visible=sede==='placita'
  o.d=locales[sede].mostrador
  o.shelves[0].d=o.d-.02
  o.shade.scale.z=o.d/base
  const lavar=o.moduloLavado=o.node.getObjectByName('Preparación de cosecha')
  if(lavar)lavar.position.z=-o.d*.5-.29
 }
 o.dimensionar('hoja')
}
