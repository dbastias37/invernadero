import {rotular} from '../idioma/impresion.js'
import {lineaRotulo} from '../rotulos.js'
import {problemas} from '../cultivo/sanidad.js'

function imprimir(b,texto,x,y,ancho,alto,tinta){
 b.fillStyle=tinta
 b.textAlign='center';b.textBaseline='middle'
 b.font='700 '+Math.round(alto)+'px DMInvernadero, Arial, sans-serif'
 texto=rotular(texto)
 const medida=b.measureText?.(texto)?.width
 if(medida>ancho)b.font='700 '+Math.floor(alto*ancho/medida)+'px DMInvernadero, Arial, sans-serif'
 b.fillText(texto,x,y,ancho)
}
export const placa=(nombre,color)=>(b,w,h)=>{
 b.fillStyle='#f8efd9';b.fillRect(0,0,w,h)
 b.fillStyle=color;b.fillRect(0,0,w*.045,h)
 imprimir(b,nombre,w*.52,h*.53,w*.89,h*.63,'#193d36')
}
export const esmalte=nombre=>(b,w,h)=>{
 lineaRotulo(b,nombre,w*.5,h*.49,w*.96,h*.6,'#fff3d5')
}
export const cabecera=texto=>(b,w,h)=>{
 lineaRotulo(b,texto||'Cuidado de plantas',w*.5,h*.5,w*.94,h*.71,'#ffe8bf')
}
export function ramita(b,w,h){
 b.fillStyle=b.strokeStyle='#e7c288'
 b.lineCap='round';b.lineWidth=w*.037
 b.beginPath();b.moveTo(w*.14,h*.84);b.quadraticCurveTo(w*.38,h*.39,w*.84,h*.22);b.stroke()
 for(const [x,y,a] of [[.29,.43,-.2],[.53,.59,1.73],[.54,.24,.24],[.75,.41,1.62],[.84,.18,.93]]){
  b.beginPath();b.ellipse(x*w,y*h,w*.063,h*.176,a,0,Math.PI*2);b.fill()
 }
}

// El visor es parte de la sonda. Redibujar solo al cambiar el dato visible.
export function lector(pantalla){
 const mapa=pantalla.material.map,{width:w,height:h}=mapa.image,b=mapa.image.getContext('2d')
 let anterior
 return (pagina,p,u=1)=>{
  const c=p?.cuidados,r=Math.round
  const lineas=!p&&u>=1?['SONDA','—','LISTA']:
   u<1?['MIDIENDO',r(u*100)+' %','MANTÉN LA PUNTA']:
   pagina===1?['N    P    K',[r(c.N),r(c.P),r(c.K)].join('  '),'MICRO  '+r(c.micro)]:
   pagina===2?['AIRE   /   pH',r(c.aire)+'%   '+c.ph.toFixed(1),'SALES  '+r(c.sales)]:
   ['HUMEDAD',r(p.agua)+' %',c.foco?problemas[c.foco].nombre.toUpperCase():
     p.cuarentena?'CONTROL  '+c.revisiones+'/2':'SALUD  '+r(p.salud??100)]
  const firma=lineas.join('|')
  if(anterior===firma)return
  anterior=firma
  b.clearRect(0,0,w,h)
  imprimir(b,lineas[0],w*.5,h*.15,w*.94,h*.21,'#244435')
  imprimir(b,lineas[1],w*.5,h*.5,w*.94,h*.43,'#112d25')
  if(u<1){
   b.fillStyle='#396444'
   for(let i=0;i<12*u;i++)b.fillRect(w*(.05+.076*i),h*.8,w*.057,h*.14)
  }else imprimir(b,lineas[2],w*.5,h*.86,w*.91,h*.2,'#244435')
  mapa.needsUpdate=true
 }
}
