// Solo en el estudio. Los puntos se proyectan desde el esqueleto animado,
// también al orbitar, al retroceder y al cambiar de lado durante la pausa.
export function dibujarArticulaciones(lienzo,rig,pies,cam){
 const w=lienzo.clientWidth,h=lienzo.clientHeight,escala=Math.min(2,devicePixelRatio)
 if(!w||!h)return
 if(lienzo.width!==Math.round(w*escala)||lienzo.height!==Math.round(h*escala)){
  lienzo.width=Math.round(w*escala);lienzo.height=Math.round(h*escala)
 }
 const c=lienzo.getContext('2d')
 c.setTransform(escala,0,0,escala,0,0)
 c.clearRect(0,0,w,h)
 const lado=cam.position.x>0?3:2
 const puntos=pies[lado].map((v,i)=>{
  const q=v.clone().applyMatrix4(rig.huesos[7+4*lado+i].matrix).applyMatrix4(rig.gato.matrixWorld).project(cam)
  return {x:w*(1+q.x)*.5,y:h*(1-q.y)*.5,nombre:['Cadera','Rodilla','Corvejón','Dedos'][i]}
 })
 const compacto=w<610||h<390
 c.lineJoin='round';c.lineCap='round'
 c.beginPath()
 for(const p of puntos)c.lineTo(p.x,p.y)
 c.strokeStyle='#361a11bb';c.lineWidth=5;c.stroke()
 c.strokeStyle='#ffdf90';c.lineWidth=2.5;c.stroke()
 c.font='700 '+(compacto?11:13)+'px DM, sans-serif'
 c.textAlign='center';c.textBaseline='middle'
 const alto=compacto?23:28,ancho=compacto?74:94
 // Distribuir a ambos lados sin apilar dos rótulos en el mismo lugar.
 for(const s of [-1,1]){
  const derecha=lado===2?1:-1
  const lista=puntos.filter((p,i)=>((i%2)*2-1)*derecha===s).sort((a,b)=>a.y-b.y)
  const x=w*.5+s*Math.min(w*.34,Math.max(149,h*.376))
  const altoMax=h-(compacto?88:70)
  for(const [i,p] of lista.entries()){
   const y=Math.max(i?lista[0].ry+alto+7:alto,Math.min(altoMax-(1-i)*(alto+7),p.y))
   p.ry=y
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y)
   c.lineWidth=2.8;c.strokeStyle='#412819aa';c.stroke()
   c.lineWidth=1.28;c.strokeStyle='#fff1be';c.stroke()
   c.beginPath();c.roundRect(x-ancho/2,y-alto/2,ancho,alto,alto/2)
   c.fillStyle='#193e35f5';c.fill()
   c.fillStyle='#fff6d6';c.fillText(p.nombre,x,y+.5)
  }
 }
 for(const p of puntos){
  c.beginPath();c.arc(p.x,p.y,compacto?4.1:5.6,0,Math.PI*2)
  c.fillStyle='#b34c24';c.fill();c.lineWidth=2;c.strokeStyle='#fff2c6';c.stroke()
 }
}
