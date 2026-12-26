import * as T from 'three'

// En metros, respecto al mueble. La boquilla, el chorro y el apoyo de las
// manos comparten las mismas cotas incluso después de girar el lavadero.
export const borde=.8735, apoyo=.706, salida=[0,1.1565,-.035]

// Secciones de la loza desde la cara inferior, por fuera del faldón y
// sobre el labio enrollado, hasta el asiento de la rejilla. En cada fila:
// altura, semiancho, fondo trasero, fondo delantero, radio, oclusión.
const filete=new T.Color(0x397567)
const perfil=[
 [.617,.060,.060,.060,.060,.55],
 [.617,.411,.261,.261,.072,.62],
 [.619,.441,.291,.291,.080,.71],
 [.626,.458,.308,.308,.084,.80],
 [.639,.471,.321,.321,.088,.90],
 [.655,.477,.327,.327,.090,.96],
 [.668,.478,.328,.328,.090,1],
 [.806,.484,.334,.334,.090,.98],
 [.815,.484,.334,.334,.090,.87],
 [.820,.485,.335,.335,.090,.73],
 [.824,.489,.339,.339,.091,.89],
 [.829,.496,.346,.346,.092,.97],
 [.837,.500,.350,.350,.093,1],
 [.838,.500,.350,.350,.093,filete],
 [.850,.500,.350,.350,.093,filete],
 [.851,.500,.350,.350,.093,1],
 [.855,.500,.350,.350,.093,1],
 [.865,.497,.347,.347,.092,1],
 [.871,.490,.340,.340,.091,1],
 [borde,.480,.330,.330,.090,1],
 [borde,.461,.266,.307,.087,.99],
 [.871,.450,.250,.298,.086,.99],
 [.865,.443,.241,.291,.086,.98],
 [.858,.440,.238,.288,.086,.96],
 [.857,.4395,.2375,.2875,.086,filete],
 [.853,.4388,.2368,.2868,.086,filete],
 [.852,.4387,.2367,.2867,.086,.95],
 [.844,.438,.236,.286,.086,.93],
 [.760,.431,.229,.279,.088,.79],
 [.740,.426,.224,.274,.089,.74],
 [.724,.416,.214,.264,.090,.73],
 [.712,.399,.197,.247,.091,.79],
 [apoyo,.379,.177,.227,.094,.86],
 [.704,.348,.149,.199,.098,.92],
 [.701,.140,.100,.110,.084,.97],
 [.699,.072,.072,.072,.072,.91],
 [.696,.063,.063,.063,.063,.70],
 [.690,.059,.059,.059,.059,.61]
]

// Un único contorno cerrado por fila. Al llegar al desagüe, la misma
// cantidad de muestras se reparte en el círculo, sin duplicar esquinas.
export function moldePileta(){
 const posiciones=[],indices=[],colores=[],uv=[],esquina=7,recta=5,n=4*(esquina+recta)
 for(const [i,[y,x,atras,frente,r,k]] of perfil.entries()){
  for(let j=0;j<n;j++){
   const cuarto=Math.floor(4*j/n),paso=j%(n/4)
   const a=cuarto*Math.PI/2,b=x-r,d=(atras+frente)/2-r
   const angulo=a+Math.PI*.5*Math.min(1,paso/esquina)
   const t=Math.max(0,(paso-esquina)/recta)
   const sx=cuarto===0||cuarto===3?1:-1,sz=cuarto<2?1:-1
   const circular=x===r
   const theta=(j+(recta-1)/2)*2*Math.PI/n
   const px=circular?r*Math.cos(theta):sx*b*(cuarto%2?1:1-2*t)+r*Math.cos(angulo)
   const pz=circular?r*Math.sin(theta):(frente-atras)/2+sz*d*(cuarto%2?1-2*t:1)+r*Math.sin(angulo)
   posiciones.push(px,y,pz)
   uv.push((px+.41*y)/.29,(pz+.78*y)/.29)
   // Un filete de esmalte bajo el labio. La cavidad pierde luz en la
   // unión del fondo con la pared, incluso con el cielo cubierto.
   if(k===filete)colores.push(k.r,k.g,k.b)
   else colores.push(k,k,k)
   if(i){
    const p=i*n+j,q=i*n+(j+1)%n
    indices.push(p-n,p,q,q,q-n,p-n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [nombre,datos,tam] of [['position',posiciones,3],['color',colores,3],['uv',uv,2]])
  geo.setAttribute(nombre,new T.Float32BufferAttribute(datos,tam))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}
