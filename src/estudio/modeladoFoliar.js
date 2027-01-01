// Adaptación procedural de Shaping the Leaves, pasos 7–24 y 28–30.
// Las curvas se evalúan al construir la planta. Los controles laterales
// comparten la nervadura, pero tienen fases y zonas de influencia propias.
const {sin,cos,min,max}=Math
export function controles(f,r,joven,n){
 const fase=r*6.28318530718
 const sesgo=sin(fase*5.1),torsion=cos(fase*3.7)
 return {
  arco:f.arco*(.6+.4*sesgo),copa:f.copa*(1+.31*joven+.18*torsion),
  giro:f.giro*torsion,rizo:f.rizo*(1-.32*joven),
  izquierda:.36+.23*sesgo,derecha:.64+.22*torsion,
  // Una onda necesita varias filas de soporte. Conservar la misma forma
  // general entre la vista del invernadero y la lupa.
  frecuencia:min(2.5+.7*r,n/4)*6.28318530718,fase
 }
}
function influencia(u,centro){
 const t=max(0,1-((u-centro)*4.1)**2)
 return t*t
}
export function curvar(f,u,seno){
 // Arco cuadrático, torsión creciente y dos curvas transversales. Se
 // reutilizan los resultados en todos los vértices de esta fila y su envés.
 const v=4*u*(1-u)
 f.centro=f.arco*v*(1.45-1.9*u)
 f.inclinacion=f.giro*v*(2*u-.62)
 const base=f.copa*seno
 const a=f.frecuencia*u
 f.izq=base+f.rizo*v*(.62*sin(a+f.fase)-influencia(u,f.izquierda))
 f.der=base+f.rizo*v*(.62*cos(a-f.fase)+influencia(u,f.derecha))
}
export function desplazar(f,x){
 const lado=x<0?f.izq:f.der
 return f.centro+f.inclinacion*x+lado*x*x
}

// Un anillo conserva su eje y sus polos. La variación es continua al cerrar
// la sección. Se aplica antes de colocar espinas y brotes sobre la malla.
export function volumen(pos,b,n,c,r,intensidad,sedum){
 const fase=r*6.28318530718
 // En Sedum los polos son vértices separados. En los foliolos tubulares
 // de sólo dos filas, afinar la sección distal manteniendo su centro.
 const primera=sedum?0:1,ultima=sedum||n===1?n:n-1
 for(let i=primera;i<=ultima;i++){
  const inicio=3*(b+i*c),fin=inicio+3*c
  let x=0,y=0,z=0
  for(let j=inicio;j<fin;j+=3){
   x+=pos[j];y+=pos[j+1];z+=pos[j+2]
  }
  x/=c;y/=c;z/=c
  const u=sedum?(i+1)/(n+2):n===1?.5:i/n
  const amplitud=intensidad*4*u*(1-u)
  const radio=amplitud*(.55+.45*cos(fase+u*5))
  const a=fase+1.4*u,delta=6.28318530718/c
  const co=cos(delta),si=sin(delta)
  let h=cos(a),k=sin(a)
  for(let j=inicio;j<fin;j+=3){
   const peso=n===1&&!sedum?-radio:radio*(.63+.37*h)
   pos[j]+=(pos[j]-x)*peso
   pos[j+1]+=(pos[j+1]-y)*peso
   pos[j+2]+=(pos[j+2]-z)*peso
   const anterior=h
   h=h*co-k*si;k=k*co+anterior*si
  }
 }
}
