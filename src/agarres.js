// Centros de articulaciones en cm en los ejes de la pieza.
// Los dedos se mueven con el útil. La rotación de cámara queda fuera de estas poses.
const pose=(wrist,digits)=>({wrist,digits,arm:[.54,-.4,1]})

// El pulgar se extiende por la cara cercana, en oposición a las cuatro yemas.
export function rodear(o,size=1,estudio=false){
 const r=o.w*50/size,h=o.bodyH*100/size
 const altura=o.type==='pliegue'?.49:.52
 const radio=y=>{
  const t=altura+y/h
  if(estudio)return r*(.72115+(.97-.72115)*t/.82)
  if(o.type==='greda')return r*(.68+.23*t/.85)
  if(o.type==='basalto')return r*(.84+.13*t/.85)
  if(o.type==='pliegue')return r*(t<.51?.71+.29*t/.51:1-.15*(t-.51)/.49)
  return r*(.959+.041*(t-.43)/.53)+(o.type==='surco'?.36:0)
 }
 const x=radio(0)
 const curva=(z,y,d)=>[Math.sqrt(Math.max(.01,(radio(y)+d)**2-z*z))-x,y,z]
 const ds=[]
 for(let j=0;j<4;j++){
  const y=3.64-j*2.4,k=[.93,1,.93,.79][j]
  ds.push([curva(1.37,y,2.24),curva(-1.94,y-.56,1.63),
    curva(-4.45*k,y-1.42,1.44),curva(-Math.min(6.1*k,x*.83),y-2.31,[1.22,1.25,1.2,1.08][j])])
 }
 const ang=Math.min(1.22,8.15/x),punto=(a,y,d)=>[(radio(y)+d)*Math.cos(a)-x,y,(radio(y)+d)*Math.sin(a)]
 ds.push([[3.46,-1.15,7.08],punto(ang*.59,-.13,3.26),punto(ang*.81,.88,1.94),punto(ang,1.51,1.47)])
 return {p:pose([4.71,-2.13,10.33],ds),x:x*.01*size}
}

// Eje del mango hacia -Z. El pulgar corre por el lomo, sin tocar la hoja.
export function envolver(size=1,pala=false){
 const r=(pala?2.27:1.62)/size
 const z0=pala?-3.54:-3.68
 const ds=Array.from({length:4},(_,j)=>{
  const z=z0+2.42*j,k=[.94,1,.93,.77][j]
  return [[r+1.81,.1,z],[r+.82,-r-.61,z+.1],[-.58,-r-1.31,z+.15],
   [-(r+1.08)*k,-.62-(1-k)*4,z+.27]]
 })
 ds.push(pala?[[r+1.55,4.13,1.52],[.56,4.17,-1.34],[-2.46,2.71,-2.4],[-r-1.22,.95,-2.56]]:
   [[r+1.24,4.25,1.41],[.34,r+2.27,-1.23],[-1.16,r+1.64,-3.57],[-1.34,r+1.16,-5.88]])
 return pose([r+2.07,4.41,7.09],ds)
}

// Pinza de precisión. Índice y pulgar se oponen en el origen. El resto
// de los dedos cae desde los nudillos en abanico, sin cerrar un puño.
export function precision(u){
 const i=[[3.44,4.85,5.47],[4.56+u,3.92,2.66],[2.48,1.1,2.28],[1.158,-.112,.067]]
 const t=[[2.21,-2.22,9.11],[-1.61,-2.13,7.24],[-2.48,-.8,2.28],[-1.285,-.204,.144]]
 const ds=[i]
 for(let j=0;j<3;j++){
  const k=[1,.935,.76][j],x=5.91+2.23*j,y=4.09-.96*j,z=5.37+.54*j
  ds.push([[x,y,z],[x+.07,y-2.06*k,z-3.22*k],[x-.65,y-4.2*k,z-4.86*k],[x-1.53,y-6.11*k,z-5.57*k]])
 }
 return {...pose([6.34,-1.89,12.04],[...ds,t]),radii:[1.265,1.225,1.15,1.034]}
}

// Los dos ojos de las tijeras mantienen su separación aun con las hojas cerradas.
// Cada cadena atraviesa el centro de su propio ojo en lugar de perseguir el filo.
export function anillas(theta,size=1){
 const dedo=(x,y,angulo,z)=>[(x*Math.cos(angulo)-y*Math.sin(angulo))/size,(x*Math.sin(angulo)+y*Math.cos(angulo))/size,z]
 const ds=[]
 for(let j=0;j<4;j++){
  const x=5.54+2.35*j
  const p=(dx,dy,z)=>dedo(x+dx,-2.41+dy,-theta,z)
  ds.push([p(.63,2.64,4.84),p(.01,.24,2.57),p(0,-.24,-.52),p(.23,.41,-2.47)])
 }
 ds.push([[13.48,2.09,3.82],dedo(10.62,3.33,theta,2.96),dedo(9.45,2.29,theta,.14),dedo(8.25,2.18,theta,-2.62)])
 return pose([16.86/size,.31,5.84],ds)
}
