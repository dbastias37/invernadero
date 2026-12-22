// Muestreo bilineal de la distancia, con transición suave de unos dos píxeles.
// Se recompone solo el rectángulo recorrido. Repetir no acumula opacidad.
export function rodillo(b,m,k,fondo,base){
 const {nx,ny,borde}=m,w=nx*k,h=ny*k
 const leer=c=>c.getContext('2d').getImageData(0,0,w,h)
 const anterior=leer(fondo).data,nueva=leer(base),pigmento=nueva.data.slice()
 function eje(n){
  return Array.from({length:n*k},(_,i)=>{
   const u=Math.max(0,Math.min(n-1,(i+.5)/k-.5)),a=Math.floor(u)
   return [a,Math.min(a+1,n-1),u-a]
  })
 }
 const xs=eje(nx),ys=eje(ny)
 return (a,p,rx,ry,sx,sy)=>{
  const x0=a?Math.max(0,Math.floor((Math.min(a.x,p.x)-rx)*sx)-3*k):0
  const x1=a?Math.min(w,Math.ceil((Math.max(a.x,p.x)+rx)*sx)+3*k):w
  const y0=a?Math.max(0,Math.floor((Math.min(a.y,p.y)-ry)*sy)-3*k):0
  const y1=a?Math.min(h,Math.ceil((Math.max(a.y,p.y)+ry)*sy)+3*k):h
  for(let y=y0;y<y1;y++){
   const [j,l,v]=ys[y]
   for(let x=x0;x<x1;x++){
    const [i,r,u]=xs[x]
    const top=borde[j*nx+i]*(1-u)+borde[j*nx+r]*u
    const bot=borde[l*nx+i]*(1-u)+borde[l*nx+r]*u
    const t=Math.max(0,Math.min(1,.5+(top*(1-v)+bot*v-127.5)*k/144))
    const op=t*t*(3-2*t)
    const offset=4*(y*w+x)
    for(let c=offset;c<offset+3;c++)nueva.data[c]=anterior[c]+(pigmento[c]-anterior[c])*op
   }
  }
  if(x1>x0&&y1>y0)b.putImageData(nueva,0,0,x0,y0,x1-x0,y1-y0)
 }
}
