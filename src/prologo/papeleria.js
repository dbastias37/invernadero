import {rotular} from '../idioma/impresion.js'
import {nota,origen} from './envio.js'

// Ilustración impresa en el sello y en la tarjeta. Coordenadas en el papel,
// para que el tallo y los pétalos conserven su tamaño al cambiar la resolución.
function ramito(b,x,y,escala,giro){
 b.save();b.translate(x,y);b.rotate(giro);b.scale(escala,escala)
 b.strokeStyle='#48705a';b.lineWidth=4;b.lineCap='round'
 for(const [u,v,r,color] of [[-53,-101,28,'#d46a40'],[12,-174,36,'#dc9654'],[56,-83,21,'#bb573d']]){
  b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(u*.23,v*.7,u,v);b.stroke()
  for(let i=0;i<11;i++){
   b.save();b.translate(u,v);b.rotate(i*Math.PI*2/11)
   b.beginPath();b.ellipse(0,-r*.59,r*.19,r*(.53+.06*Math.sin(i)),.12,0,Math.PI*2)
   b.fillStyle=color;b.fill();b.restore()
  }
  b.fillStyle='#754430';b.beginPath();b.arc(u,v,r*.295,0,Math.PI*2);b.fill()
  for(let i=0;i<10;i++){
   b.fillStyle='#ffd394';b.beginPath();b.arc(u+r*.19*Math.cos(i*.63),v+r*.19*Math.sin(i*.63),1.55,0,Math.PI*2);b.fill()
  }
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
  b.save();b.translate(s*i*4,-8-i*23);b.scale(s,1);b.rotate(-.24*i)
  b.fillStyle=['#426550','#6a835c','#8d985d'][i]
  b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(22,-31,68,-19);b.quadraticCurveTo(39,4,0,0);b.fill()
  b.restore()
 }
 b.restore()
}

export function guiaCata(b,nombre,numero){
 b.fillStyle='#fffdf4';b.fillRect(0,0,960,600)
 b.fillStyle='#103b46';b.fillRect(0,0,960,106)
 b.fillStyle='white';b.font='bold 62px DMInvernadero,Arial';b.fillText('Q-Express',34,75)
 b.fillStyle='#ffc966';b.font='bold 43px DMInvernadero,Arial';b.fillText('CCP   →   SCL',611,72)
 b.fillStyle='#14303b';b.font='bold 42px DMInvernadero,Arial';b.fillText(rotular('DE    Cata'),34,166)
 b.font='bold 68px DMInvernadero,Arial';b.fillText(origen,28,249,628)
 b.fillRect(33,274,890,3)
 b.font='bold 51px DMInvernadero,Arial';b.fillText(rotular('Para')+'   '+nombre,34,344,885)
 b.font='36px DMInvernadero,Arial';b.fillText(rotular('Santiago   /   Entrega en vereda'),36,397)
 b.font='bold 35px monospace';b.fillText('1 / 1',780,204)
 const barras=Array.from('QX'+numero+'QX',c=>c.charCodeAt(0).toString(2).padStart(7,'0')).join('')
 let x=34
 const paso=890/(barras.length*3+[...barras].filter(k=>k==='1').length*2)
 for(const k of barras){
  const ancho=paso*(k==='1'?3:1)
  b.fillRect(x,429,ancho,94);x+=ancho+paso*2
 }
 b.font='bold 35px monospace';b.fillText('QX   '+numero,35,572,860)
}
export function selloCata(b,w,h){
 b.fillStyle='#ffedc5';b.fillRect(0,0,w,h)
 b.strokeStyle='#be8958';b.lineWidth=3;b.strokeRect(15,15,w-30,h-30)
 ramito(b,99,209,.77,-.17)
 b.fillStyle='#304f3d';b.font='italic 64px JardinHoja,Georgia,serif';b.fillText(rotular('Para ti'),179,112)
 b.fillStyle='#99452d';b.font='italic 55px JardinHoja,Georgia,serif';b.fillText(rotular('de Cata'),215,184)
}
export function tarjetaCata(b,w,h){
 b.fillStyle='#fff4d8';b.fillRect(0,0,w,h)
 b.strokeStyle='#cfac72';b.lineWidth=3;b.strokeRect(29,29,w-58,h-58)
 b.fillStyle='#994832';b.font='bold 32px DMInvernadero,Arial'
 b.fillText(origen.toUpperCase()+'    /    BIOBÍO',91,113)
 b.fillStyle='#25493f';b.font='italic 62px JardinHoja,Georgia,serif'
 nota.forEach((linea,i)=>b.fillText(rotular(linea),90,225+85*i,w-180))
 b.fillStyle='#994832';b.font='italic 74px JardinHoja,Georgia,serif'
 b.fillText(rotular('Con cariño, Cata'),90,744)
 ramito(b,w-184,h-78,1.12,.26)
}

// Timbre en las testeras. La guía de despacho queda en los otros dos lados.
export function timbreOrigen(b,w,h){
 const tinta='#113d41'
 b.fillStyle=tinta
 b.fillRect(5,5,w-10,120)
 b.strokeStyle=tinta;b.lineWidth=10;b.strokeRect(10,10,w-20,h-20)
 b.fillStyle='#ffdf9c';b.font='bold 78px DMInvernadero,Arial'
 b.fillText('Q-Express',38,93)
 b.font='bold 60px monospace';b.fillText('CCP → SCL',w-378,88)
 b.fillStyle=tinta;b.textAlign='center';b.font='bold 126px DMInvernadero,Arial'
 b.fillText(origen.toUpperCase(),w/2,265,w-70)
 b.fillRect(42,297,w-84,6)
 b.font='bold 62px DMInvernadero,Arial';b.fillText(rotular('DE CATA    /    1 DE 1'),w/2,380)
}
