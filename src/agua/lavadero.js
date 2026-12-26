import {T,pi,v,geom,group,batch,box,cyl,ball,tube,contact,metal,esmaltado,loza,wood} from '../art.js'
import {borde,moldePileta,salida} from './pileta.js'

const bronce=metal(0xc0834c,.62,.27),laton=metal(0xf3c276,.62,.27)
const sombra=metal(0x483630,.62,.27),hierro=metal(0x425457,.62,.27)
const verde=esmaltado(0x245b50),pino=esmaltado(0x173f39),miel=wood(0xd69d60)
const porcelana=loza(0xe2e6dc)
porcelana.vertexColors=true

function torneado(g,material,x,y,z,perfil,n=20){
 const puntos=perfil.map(([radio,alto])=>new T.Vector2(radio,alto))
 return geom(g,new T.LatheGeometry(puntos,n),material,x,y,z)
}

function desague(g){
 // Cerco enrasado y cesta hundida. Las ranuras radiales dejan ver el
 // interior oscuro, sin una tapa que sobresalga bajo la regadera.
 cyl(g,hierro,0,.683,0,.061,.016,.060,32)
 torneado(g,laton,0,0,0,[
  [.065,.694],[.064,.697],[.060,.698],[.052,.698],[.049,.696],[.046,.690]
 ],32)
 cyl(g,sombra,0,.691,0,.048,.003,.048,32)
 for(let i=0;i<12;i++){
  const t=i*pi/6
  box(g,bronce,.029*Math.sin(t),.693,.029*Math.cos(t),.006,.004,.037).rotation.y=t
 }
 cyl(g,laton,0,.694,0,.013,.005,.015)
 box(g,sombra,0,.6965,0,.015,.001,.0025).rotation.y=.4
 // Rebosadero en la pared trasera.
 for(const [mat,z,w,h] of [[laton,-.233,.057,.016],[hierro,-.230,.050,.011]])
  ball(g,mat,0,.815,z,w,h,.006,16)
}

const ejeZ=-.294,separacion=.226
function manilla(x,boton){
 // Cruceta de cuatro brazos con pomo de color embutido.
 const cruz=new T.Group()
 cruz.position.set(x,1.045,ejeZ)
 for(let i=0;i<4;i++){
  const brazo=group(cruz)
  brazo.rotation.y=pi*(i*.5+.19)
  torneado(brazo,laton,0,0,0,[
   [.010,.011],[.008,.026],[.010,.041],[.013,.048],[.013,.055],[.010,.060],[0,.062]
  ],10).rotation.x=pi/2
 }
 torneado(cruz,bronce,0,0,0,[
  [.013,-.019],[.022,-.012],[.024,.006],[.022,.014],[.019,.016],[0,.016]
 ],18)
 cyl(cruz,laton,0,.015,0,.020,.005,.022)
 cyl(cruz,boton,0,.018,0,.016,.002,.017)
 return cruz
}

function griferia(g){
 // Mezcladora de puente con dos asientos y tuercas de unión.
 for(const s of [-1,1]){
  const x=s*separacion
  torneado(g,bronce,x,borde,ejeZ,[
   [.044,-.004],[.044,.004],[.040,.009],[.035,.010],[.027,.021],
   [.021,.032],[.020,.066],[.026,.074],[.026,.105],[.020,.116],
   [.015,.125],[.015,.159]
  ])
  for(const [y,r,h] of [[.881,.044,.005],[.900,.026,.006],[.983,.027,.008],[1.004,.022,.013]])
   cyl(g,laton,x,y,ejeZ,r,h,r,y>1?8:20)
  cyl(g,laton,s*(separacion-.043),.962,ejeZ,.023,.023,.023,8).rotation.z=pi/2
 }
 cyl(g,bronce,0,.962,ejeZ,.016,2*separacion,.016,20).rotation.z=pi/2
 torneado(g,bronce,0,.962,ejeZ,[
  [0,-.039],[.020,-.036],[.029,-.025],[.029,.022],[.026,.030],
  [.023,.037],[.021,.054],[.016,.061]
 ],24)
 for(const y of [.937,.986,1.017])cyl(g,laton,0,y,ejeZ,y>1?.025:.031,.006)
 // Tramo recto tangente a medio círculo. La boca termina en la misma
 // vertical que el origen del chorro, sin pliegues en el cuello.
 const [,altura,z]=salida,r=(z-ejeZ)/2,curva=altura+.040
 const arco=new T.CurvePath()
 arco.add(new T.LineCurve3(v(0,1.020,ejeZ),v(0,curva,ejeZ)))
 arco.add(new T.CubicBezierCurve3(v(0,curva,ejeZ),v(0,curva+.55228*r,ejeZ),
  v(0,curva+r,ejeZ+.44772*r),v(0,curva+r,ejeZ+r)))
 arco.add(new T.CubicBezierCurve3(v(0,curva+r,ejeZ+r),v(0,curva+r,z-.44772*r),
  v(0,curva+.55228*r,z),v(0,curva,z)))
 geom(g,new T.TubeGeometry(arco,30,.0175,16),bronce)
 torneado(g,laton,0,altura,z,[
  [.017,.001],[.023,.001],[.025,.005],[.025,.023],[.023,.030],[.023,.039],
  [.021,.043],[.017,.050]
 ],24)
 cyl(g,sombra,0,altura+.002,z,.018,.004,.018,24)
 cyl(g,bronce,0,altura+.016,z,.0256,.012,.0256,24)
 g.add(manilla(separacion,metal(0xe57952,.62,.27)))
 // La llave fría gira al recargar y queda como una sola malla móvil.
 return batch(manilla(-separacion,metal(0x46b9c6,.62,.27)))
}

function base(g){
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const x=s*.414,z=t*.252
   box(g,verde,x,.315,z,.061,.550,.061,.007)
   box(g,pino,x,.564,z,.073,.086,.073,.006)
   box(g,laton,x,.525,z,.073,.006,.073,.002)
   box(g,bronce,x,.043,z,.064,.057,.064,.005)
   box(g,laton,x,.072,z,.065,.008,.065,.002)
   box(g,pino,x,.010,z,.077,.020,.077,.005)
   contact(g,x,0,z,.31,.31)
  }
  box(g,verde,0,.563,s*.252,.775,.075,.050,.006)
  box(g,verde,s*.414,.563,0,.050,.075,.452,.006)
  box(g,verde,s*.397,.163,0,.068,.042,.452,.004)
  box(g,verde,0,.163,s*.252,.774,.042,.044,.004)
  for(const t of [-1,1])for(const y of [.166,.570])
   cyl(g,laton,s*.414,y,t*(y>.5?.289:.284),.010,.006,.010,12).rotation.x=pi/2
 }
 box(g,miel,0,.605,0,.934,.031,.599,.008)
 // Repisa ventilada, recortada atrás para la bajada del sifón.
 for(let i=0;i<6;i++)box(g,miel,0,.196,i*.072-.122,.773,.024,.063,.004)
 tube(g,hierro,[[0,.682,0],[0,.423,0],[0,.348,-.026],[0,.338,-.071],
  [0,.416,-.135],[0,.430,-.179],[0,.385,-.198],[0,.214,-.198],[0,.017,-.198]],.029,26)
 cyl(g,hierro,0,.610,0,.067,.025,.052,24)
 for(const [y,z] of [[.583,0],[.448,0],[.360,-.198],[.032,-.198]])
  cyl(g,bronce,0,y,z,.036,.024,.036,16)
 cyl(g,bronce,0,.009,-.198,.049,.018,.064,24)
}

// El paño se dobla sobre la barra. Tiras de vértices más juntas en los
// dobladillos permiten tejer las franjas sin texturas ni simulación de tela.
function pano(g){
 const x=-.205,y=.555,z=.318
 for(const lado of [-1,1]){
  const a=x+.148*lado
  cyl(g,bronce,a,y,.296,.009,.046,.009,12).rotation.x=pi/2
  cyl(g,laton,a,y,.279,.018,.007,.018,16).rotation.x=pi/2
  cyl(g,laton,a,y,z,.014,.021,.014,12).rotation.z=pi/2
 }
 cyl(g,laton,x,y,z,.008,.30,.008,12).rotation.z=pi/2
 const crudo=new T.Color(0xead8ad),lista=new T.Color(0x447768)
 const perfil=[[-.217,-.012],[-.20,-.012],[-.05,-.011],[0,-.011],
  [.008,-.008],[.011,0],[.008,.008],[0,.011],[-.05,.011],[-.16,.011],
  [-.222,.012],[-.223,.012,1],[-.228,.012,1],[-.229,.012],
  [-.236,.012],[-.237,.012,1],[-.255,.012,1],[-.256,.012],
  [-.273,.012],[-.275,.014],[-.281,.014],[-.282,.011]]
 const pos=[],color=[],uv=[],indices=[],n=20
 for(const [i,[dy,dz,franja]] of perfil.entries())for(let j=0;j<=n;j++){
  const u=j/n,t=Math.max(0,-dy/.282),fase=pi*2*(u*2.6-t*.11)
  const pliegue=.75*Math.sin(fase)+.25*Math.cos(fase*2.1)
  pos.push(x-.019+(.203+.016*t)*(u-.5)+.009*t,
   y+dy+t*t*(.011*u+.004*Math.sin(7*u)),z+dz+t*(.011*pliegue+.005))
  const c=franja?lista:crudo,k=(.82+.16*pliegue)*(dz<0?.78:1)
  color.push(k*c.r,k*c.g,k*c.b);uv.push(u,i/perfil.length)
  const p=i*(n+1)+j
  if(i&&j)indices.push(p-n-2,p-1,p,p,p-n-1,p-n-2)
 }
 const tela=new T.BufferGeometry()
 tela.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 tela.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 tela.setAttribute('color',new T.Float32BufferAttribute(color,3))
 tela.setIndex(indices);tela.computeVertexNormals()
 geom(g,tela,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}))
}

// El mismo brote del medallón de la regadera.
function sello(g){
 const placa=group(g,0,.741,.331)
 cyl(placa,laton,0,0,0,.052,.011,.053,36).rotation.x=pi/2
 cyl(placa,pino,0,0,.006,.046,.004,.047,36).rotation.x=pi/2
 tube(placa,laton,[[-.012,-.031,.009],[0,0,.009],[.006,.025,.009]],.0019,6)
 for(const [x,y,a] of [[-.009,.003,.86],[.013,-.007,-.93],[.009,.021,-.43]])
  ball(placa,laton,x,y,.009,.007,.016,.0025,10).rotation.z=a
}

export function lavadero(g){
 geom(g,moldePileta(),porcelana).name='Pileta de loza'
 desague(g)
 base(g)
 pano(g)
 sello(g)
 return griferia(g)
}
