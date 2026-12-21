// Área medida sobre el plano físico de trabajo. La resolución de pantalla
// y la cantidad de eventos de ratón no cambian el tamaño del rodillo.
export function cobertura(ancho, alto, valida=()=>true, densidad=32, umbral=98) {
 const nx=Math.ceil(ancho*densidad), ny=Math.ceil(alto*densidad)
 const dx=ancho/nx, dy=alto/ny, n=nx*ny, mascara=new Uint8Array(n)
 let total=0, cubiertos=0
 for(let i=0;i<n;i++){
  const x=(i%nx+.5)*dx, y=(Math.floor(i/nx)+.5)*dy
  if(valida(x,y))total++
  else mascara[i]=2 // fuera de la superficie de trabajo
 }
 function borrar(){
  for(let i=0;i<n;i++)if(mascara[i]===1)mascara[i]=0
  cubiertos=0
 }
 function llenar(){
  for(let i=0;i<n;i++)if(!mascara[i])mascara[i]=1
  cubiertos=total
 }
 const lista=()=>cubiertos===total
 const porcentaje=()=>lista()?100:Math.floor(cubiertos*100/total)
 function pintar(x,y){
  const i=y*nx+x
  if(mascara[i]!==0)return
  mascara[i]=1;cubiertos++
 }
 // Distancia mínima al segmento en coordenadas de un pincel elíptico.
 // El primer punto es de apoyo. Ni un clic ni quedarse quieto pinta.
 function pasar(a,b,rx,ry=rx){
  if(!a||!b||lista()||!(rx>0&&ry>0))return 0
  const u=(b.x-a.x)/rx, v=(b.y-a.y)/ry, d=u*u+v*v
  if(!(d>1e-9))return 0
  const anterior=cubiertos
  const x0=Math.max(0,Math.floor((Math.min(a.x,b.x)-rx)/dx))
  const y0=Math.max(0,Math.floor((Math.min(a.y,b.y)-ry)/dy))
  const x1=Math.min(nx,Math.ceil((Math.max(a.x,b.x)+rx)/dx))
  const y1=Math.min(ny,Math.ceil((Math.max(a.y,b.y)+ry)/dy))
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=y*nx+x
   if(mascara[i])continue
   const px=((x+.5)*dx-a.x)/rx, py=((y+.5)*dy-a.y)/ry
   const t=Math.max(0,Math.min(1,(px*u+py*v)/d))
   if((px-t*u)**2+(py-t*v)**2<=1)pintar(x,y)
  }
  if(cubiertos*100>=total*umbral)llenar()
  return cubiertos-anterior
 }
 // Un bit por celda. Un paño sin comenzar o terminado usa un solo carácter.
 function guardar(){
  if(lista())return '1'
  if(!cubiertos)return '0'
  const bits=new Uint8Array(Math.ceil(n/8))
  for(let i=0;i<n;i++)if(mascara[i]===1)bits[i>>3]|=1<<(i&7)
  return btoa(String.fromCharCode(...bits))
 }
 function cargar(valor){
  borrar()
  if(valor==='1')return llenar()
  if(!valor||valor==='0')return
  let bits
  try{bits=atob(valor)}catch{return}
  if(bits.length!==Math.ceil(n/8))return
  for(let i=0;i<n;i++)if(!mascara[i]&&(bits.charCodeAt(i>>3)&(1<<(i&7)))){
   mascara[i]=1;cubiertos++
  }
  if(cubiertos*100>=total*umbral)llenar()
 }
 return {nx,ny,mascara,pasar,porcentaje,lista,guardar,cargar,borrar,llenar}
}
