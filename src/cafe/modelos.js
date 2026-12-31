import {T,group,box,cyl,ball,ring,tube,geom,standard,texture,batch,pi} from '../art.js'
import {liquido,vidrio,jarra,marca} from './liquido.js'

export function torno(g,mat,perfil){
 const geo=new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),72,-pi)
 return geom(g,geo,mat)
}
const grafito=()=>standard(0x393d45,{roughness:.39})
const acero=()=>standard(0xb8c2c4,{metalness:.6,roughness:.24})
const arriba=new T.Vector3(0,1,0)
export function cafe(){
 // Pequeñas burbujas irregulares en el menisco y luz de la ventana.
 return texture(512,512,b=>{
  const grad=b.createRadialGradient(236,214,30,256,256,256)
  for(const [p,c] of [[0,'#482617'],[.64,'#32150d'],[.94,'#2a1108'],[1,'#b2763a']])grad.addColorStop(p,c)
  b.fillStyle=grad;b.fillRect(0,0,512,512)
  b.save();b.translate(256,256)
  for(let i=0;i<560;i++){
   const a=i*2.39996,r=251-((i*71)%51)*(.1+.18*Math.sin(a*3)**2),s=1+i%5*.59
   b.beginPath();b.arc(r*Math.cos(a),r*Math.sin(a),s,0,pi*2)
   b.fillStyle=i%7?'#713c16':'#d38b45';b.fill()
   b.strokeStyle='#f9cc8cba';b.lineWidth=.85;b.stroke()
  }
  b.rotate(.38)
  for(let j=0;j<3;j++){
   b.fillStyle='#e4ebff24';b.fillRect(25+j*52,-166,46,82)
   b.fillStyle='#f4ffff14';b.fillRect(25+j*52,-78,46,67)
  }
  b.restore()
 })
}
export function hilo(g){
 const m=cyl(g,standard(0x78330f,{roughness:.14}),0,0,0,1,1,.78,10)
 m.visible=false
 return (x,y,z,h,r)=>{
  m.visible=h>0
  if(!m.visible)return
  m.position.set(x,y-h/2,z)
  m.scale.set(r,h,r)
 }
}

// Asa a la derecha, vertedor a la izquierda. El grupo se puede reflejar
// para sujetarlo con la izquierda al servir en primera persona.
export function modeloJarra(g){
 const base=group(g),fijo=group(base),metal=acero(),plastico=grafito(),tapa=standard(0x26272b,{roughness:.36})
 const cristal=standard(0xc2e0ec,{roughness:.13,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
 torno(fijo,cristal,vidrio.map(([r,y])=>[r+.002,y]))
 torno(fijo,tapa,[[.001,.001],[.069,.001],[.076,.005],[.078,.013],[.077,.016]])
 torno(fijo,metal,[[.077,.012],[.081,.017],[.083,.026],[.082,.028]])
 torno(fijo,tapa,[[.058,.134],[.061,.136],[.061,.143],[.054,.146],[.021,.146],[.017,.142],[.011,.142],[.011,.133]])
 ring(fijo,plastico,0,.146,0,.02,.003)
 tube(fijo,plastico,[[.045,.139,0],[.087,.137,0],[.11,.12,0],[.118,.066,0],[.115,.043,0],[.1,.028,0],[.076,.023,0]],.011,34)
 box(fijo,tapa,.067,.146,0,.027,.013,.028,.005)
 cyl(fijo,metal,.068,.145,.013,.003,.003).rotation.x=pi/2
 // Canal de cristal con paredes inclinadas.
 for(const s of [-1,1]){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-.052,.141,s*.024,-.082,.146,s*.009,-.061,.123,s*.007,-.082,.146,s*.009,-.082,.146,0,-.061,.123,s*.007],3))
  geo.computeVertexNormals();geom(fijo,geo,cristal)
  tube(fijo,metal,[[-.054,.142,s*.024],[-.072,.144,s*.016],[-.082,.146,s*.009]],.0011,7)
 }
 const escala=texture(128,320,b=>{
  b.fillStyle='#fff9e7';b.font='bold 29px DMInvernadero,Arial,sans-serif';b.textAlign='center'
  b.shadowColor='#211809';b.shadowBlur=4
  for(let j=1;j<=4;j++){
   const y=320-(jarra.altura(j*marca/4,1,0)-.022)*2850
   b.fillRect(39,y,50,4);b.fillText(j,64,y-6)
  }
 })
 geom(fijo,new T.PlaneGeometry(.041,.112),new T.MeshBasicMaterial({map:escala,transparent:true,depthWrite:false}),0,.078,.084)
 for(const a of [-.85,.8]){
  const brillo=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24,depthWrite:false})
  tube(fijo,brillo,vidrio.slice(2,-1).map(([r,y])=>[(r+.002)*Math.sin(a),y,(r+.002)*Math.cos(a)]),a<0?.0016:.0009)
 }
 batch(fijo)
 const llenar=liquido(base,vidrio,cafe())
 return {base,llenar}
}

// Display de siete segmentos, legible también al jugar sin fuentes del sistema.
function digitos(b,valor){
 const zonas=[[6,0,28,7],[33,6,7,25],[33,36,7,25],[6,60,28,7],[0,36,7,25],[0,6,7,25],[6,30,28,7]]
 const mascara=[63,6,91,79,102,109,125,7,127,111]
 for(let i=0;i<4;i++){
  if(i===1){for(const y of [25,52])b.fillRect(98,y,9,9);continue}
  const bits=mascara[valor[i]]??64
  zonas.forEach(([x,y,w,h],k)=>{if(bits&(1<<k))b.fillRect([42,0,128,179][i]+x,y+10,w,h)})
 }
}

export function maquina(g){
 const fijo=group(g),plastico=grafito(),metal=acero(),negro=standard(0x1d2024,{roughness:.3})
 const x=-.016,z=.034
 // Depósito, visor de agua, placa térmica y cesta troncocónica.
 box(fijo,plastico,x,.193,-.085,.166,.373,.093,.025)
 box(fijo,negro,x,.38,-.085,.163,.013,.093,.006)
 box(fijo,plastico,x,.023,-.062,.185,.043,.157,.016)
 for(const s of [-1,1]){
  box(fijo,negro,x+s*.083,.248,-.087,.004,.192,.026,.002)
  box(fijo,0x83a6b0,x+s*.085,.244,-.087,.002,.176,.016)
  for(let i=0;i<8;i++)box(fijo,metal,x+s*.087,.168+.022*i,-.073,.001,.001,.012)
 }
 const cuerpo=group(fijo,x,0,z)
 torno(cuerpo,plastico,[[.001,.002],[.086,.002],[.094,.006],[.097,.013],[.093,.042],[.089,.049],[.082,.051],[.001,.051]])
 cyl(cuerpo,negro,0,.052,0,.082,.006,.083,64)
 ring(cuerpo,metal,0,.052,0,.083,.001)
 torno(cuerpo,plastico,[[.001,.242],[.052,.242],[.065,.246],[.071,.255],[.077,.273],[.093,.361],[.093,.372],[.001,.372]])
 cyl(cuerpo,negro,0,.371,0,.094,.01,.094,64)
 torno(cuerpo,plastico,[[.093,.376],[.092,.388],[.089,.391],[.076,.392],[.074,.39],[.001,.39]])
 box(cuerpo,negro,0,.378,.091,.048,.006,.012,.002)
 cyl(cuerpo,negro,0,.239,0,.016,.014,.009)
 cyl(cuerpo,metal,0,.231,0,.006,.007,.005)
 const placa=texture(512,160,b=>{
  b.font='77px JardinHoja,Georgia,serif';b.textAlign='center';b.fillStyle='#f7e6be'
  b.fillText('Aroma',256,90)
  b.font='24px DMInvernadero,Arial,sans-serif';b.fillText('I N V E R N A D E R O',256,131)
 })
 geom(cuerpo,new T.CylinderGeometry(.091,.086,.029,32,1,true,-.54,1.08),new T.MeshBasicMaterial({map:placa,transparent:true}),0,.331,0)
 box(cuerpo,negro,0,.026,.095,.064,.025,.006,.003)
 batch(fijo)
 const led=new T.MeshBasicMaterial({color:0x485355})
 ball(g,led,x+.046,.026,z+.083,.006,.006,.004)
 const reloj=texture(256,88,()=>{})
 const panel=geom(g,new T.PlaneGeometry(.056,.021),new T.MeshBasicMaterial({map:reloj}),x,.026,z+.099)
 const botella=modeloJarra(g)
 botella.base.position.set(x,.054,z)
 const gota=hilo(g)
 const onda=ring(g,new T.MeshBasicMaterial({color:0xf7be7b,transparent:true,opacity:.45,depthWrite:false}),x,.1,z,.015,.0007)
 let ultimo
 function actualizar(nivel,restante,t=0,servir=false,encendida=true){
  const activo=restante>0,listo=encendida&&nivel>0&&!activo
  const valor=activo?'0:'+String(Math.ceil(restante)).padStart(2,'0'):listo?'0:00':'–:––'
  if(valor!==ultimo){
   const b=reloj.image.getContext('2d')
   b.fillStyle='#132326';b.fillRect(0,0,256,88)
   b.fillStyle=activo?'#ffc368':listo?'#8affbb':'#77928a'
   digitos(b,valor)
   panel.material.map.needsUpdate=true
   ultimo=valor
  }
  led.color.setHex(servir?0x435454:activo?0xffa03a:listo&&t%1<.58?0x47ff9f:0x31524a)
  botella.base.visible=!servir
  botella.llenar(nivel*marca,arriba)
  const y=activo?.054+jarra.altura(nivel*marca,1,0):0
  gota(x,.229,z,activo?.229-y:0,.00235+.00016*Math.sin(t*35))
  onda.visible=activo&&nivel>.018
  if(onda.visible){
   const fase=t*2%1
   onda.position.y=y+.0006;onda.scale.setScalar(.2+fase*2)
   onda.material.opacity=(1-fase)*.47
  }
 }
 actualizar(0,0)
 return {actualizar}
}
