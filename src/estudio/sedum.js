import {v,tinta,offset,cos,sin} from './malla.js'

// Cada hoja nace en el eje y se inclina hacia el ápice. La espiral
// continúa entre entrenudos sin cambiar de fase cuando se poda la punta.
export function hojasSedum(m,a,b,inicio,id,color,escala,detalle,cantidad=10){
 const eje=b.clone().sub(a).normalize()
 const lateral=v(-sin(id*2.4),0,cos(id*2.4))
 if(Math.abs(lateral.dot(eje))>.93)lateral.set(0,1,0)
 const x=eje.clone().cross(lateral).normalize(),z=eje.clone().cross(x)
 const caras=detalle?8:4,primero=m.pos.length/3
 for(let j=0;j<cantidad;j++){
  const k=inicio+j,angulo=k*2.399963+id*1.37
  const radial=x.clone().multiplyScalar(cos(angulo)).addScaledVector(z,sin(angulo))
  const dir=radial.multiplyScalar(.63).addScaledVector(eje,.78).normalize()
  const ancho=eje.clone().cross(dir).normalize(),alto=ancho.clone().cross(dir)
  const origen=a.clone().lerp(b,(j+.45)/cantidad)
  const l=escala*(.028+.002*sin(k*3.7+id))
  const tono=tinta(color,0xc6e6dc,.11+.09*cos(k+id))
  // Dos anillos carnosos y un extremo afilado. Compartir los polos
  // reduce los triángulos en la vista normal.
  const ini=m.punto(origen,tono,.61)
  const arqueo=.08+(m.piel?.perfil.curva??0)*.001
  let ultimo=ini
  for(const u of detalle?[.14,.36,.57,.76,.9]:[.31,.68]){
   const centro=offset(origen,dir,l*u,alto,l*arqueo*u*u)
   const radio=l*.26*sin(Math.PI*u)**.62*(1.16-.31*u)
   const fila=m.pos.length/3
   for(let i=0;i<caras;i++){
    const t=i*2*Math.PI/caras
    m.punto(offset(centro,ancho,radio*cos(t),alto,radio*.89*sin(t)),tono,.75+.29*u+.06*sin(t))
    const h=(i+1)%caras
    if(ultimo===ini)m.ind.push(ini,fila+i,fila+h)
    else m.ind.push(ultimo+i,fila+i,fila+h,ultimo+i,fila+h,ultimo+h)
   }
   ultimo=fila
  }
  const fin=m.punto(offset(origen,dir,l,alto,l*arqueo),tinta(tono,0xdbdfad,.23))
  for(let i=0;i<caras;i++)m.ind.push(ultimo+i,fin,ultimo+(i+1)%caras)
  m.bandas.push(ini,fin-ini+1)
  if(m.piel){
   m.ultima={b:ini+1,n:(fin-ini-1)/caras-1,c:caras}
   m.limbo(id+'.'+k,'sedum')
  }
  m.foliar(ini,cantidad===1?'s'+id+'.'+k:'g'+id+'.'+(1+Math.floor(k/cantidad))+'.'+j)
 }
 if(!detalle&&cantidad>1&&m.rejillas){
  m.rejillas.push({b:primero,fin:m.pos.length/3,simplificar:anilloLejano})
 }
}

// Los dos polos y un anillo bastan a distancia. Cada hoja sigue unida al
// mismo tramo, incluidos los brotes que todavía están creciendo.
function anilloLejano(indices,inicio,fin,retirados){
 for(let i=inicio;i<fin;i+=10){
  if(retirados?.[i])continue
  const fila=i+5,punta=i+9
  for(let j=0;j<4;j++){
   const a=fila+j,b=fila+(j+1)%4
   indices.push(i,a,b,a,punta,b)
  }
 }
}
