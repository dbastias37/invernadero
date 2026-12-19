import {cultivos} from '../estudio/cultivos.js'
import {componer} from '../estudio/laminas.js'

// Las 26 fichas ilustradas por código usan el arte de sus sobres y los tonos
// del banco. Se rasterizan a tamaño de miniatura al mostrarse por primera vez.
let imagenes
export function imagen(id){
  if(!imagenes)imagenes=JSON.parse(document.getElementById('laminasBarrio').textContent)
  if(globalThis.segundaHojaGrabados?.[id])return globalThis.segundaHojaGrabados[id][0]
  if(imagenes[id])return imagenes[id]
  const e=cultivos.find(p=>p.clave===id)
  const a=document.createElement('canvas')
  a.width=a.height=256
  const c=a.getContext('2d')
  const col='#'+e.color.toString(16).padStart(6,'0')
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const line=(x,y,u,v,w,color)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  const leaf=(x,y,w,h,ang,color)=>{c.beginPath();c.ellipse(x,y,w,h,ang,0,Math.PI*2);c.fillStyle=color;c.fill()}
  rect(0,0,256,256,'#e8e3bd')
  if(e.j!==undefined){
    c.scale(.31,.31);c.translate(92,-97)
    componer(c,e,0,0,{leaf,line,rect,col})
  }else{
    const redondo=[1,4,5].includes(e.i)
    for(const d of [-1,0,1]){
      c.save();c.translate(128+d*64,94+Math.abs(d)*12);c.rotate(d*.16)
      for(let i=-2;i<=2;i++){
        line(0,0,17*i,-47,3,'#538453')
        leaf(17*i,-49,10,33,i*.23,'#538453')
        leaf(17*i+6,-55,7,31,i*.24,'#85a846')
      }
      if(redondo){leaf(0,28,36,39,0,col);line(0,64,6,100,3,col)}
      else{c.fillStyle=col;c.fill(new Path2D('M-26 12 Q-28 -8 0 -8 Q28 -8 26 12 Q15 113 0 142 Q-18 102 -26 12Z'))}
      for(let y=14;y<=(redondo?52:110);y+=18)line(-11,y,3,y-2,2,'#ffffff70')
      c.restore()
    }
  }
  return imagenes[id]=a.toDataURL('image/webp',.87)
}
