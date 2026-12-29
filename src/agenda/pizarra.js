import {rotular} from '../idioma/impresion.js'
import {mayuscula,semana,meses,mesDe,eventoEn,nombreEvento} from './fechas.js'

export const tinta={retiro:'#255d92',pedido:'#8a541a',vecinal:'#12664b',nocturna:'#69498e',rebajas:'#a32b4b'}
const lapiz='#423544',vino='#9b3153',hoja='#1b5347'
const corto={vecinal:'Rescate',nocturna:'Nocturna',rebajas:'Rebajas',retiro:'Retiro',pedido:'Pedido'}
const x0=56,y0=218,ancho=224,alto=800
export const cuadro={left:x0/16.8+'%',top:y0/11.2+'%',width:ancho*7/16.8+'%',height:alto/11.2+'%'}

function rama(b,x,y){
 b.save();b.translate(x,y)
 b.lineWidth=4;b.lineCap='round';b.strokeStyle=hoja
 b.beginPath();b.moveTo(-5,43);b.quadraticCurveTo(27,33,72,-33);b.stroke()
 for(const [a,h,ang,l] of [[13,33,-2,34],[28,19,.22,37],[41,4,-1.89,39],[54,-10,.04,37],[62,-19,-1.02,34]]){
  b.save();b.translate(a,h);b.rotate(ang)
  b.fillStyle=hoja
  b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(l*.48,-18,l,0);b.quadraticCurveTo(l*.33,14,0,0);b.fill()
  b.restore()
 }
 for(const [a,h] of [[9,-3],[20,-11],[83,10]]){
  b.fillStyle=vino;b.beginPath();b.arc(a,h,5,0,2*Math.PI);b.fill()
 }
 b.restore()
}

function indicarHoy(b,x,y,compacto){
 b.save()
 b.translate(x+40,y+35)
 b.strokeStyle=b.fillStyle='#b0204c';b.lineWidth=5.6;b.lineCap='round';b.lineJoin='round'
 b.beginPath();b.ellipse(0,1,32,26,-.21,-1.95,4.66);b.stroke()
 b.beginPath();b.moveTo(61,14);b.quadraticCurveTo(46,14,36,3);b.lineTo(48,1);b.moveTo(36,3);b.lineTo(39,14);b.stroke()
 b.rotate(-.032);b.textAlign='left'
 if(compacto){
  b.font='36px TintaHoja, cursive'
  b.fillText(rotular('Tú estás'),60,-1,108)
  b.fillText(rotular('aquí'),79,24,80)
 }else{
  b.font='34px TintaHoja, cursive'
  b.fillText(rotular('Tú estás aquí'),47,3,122)
 }
 b.restore()
}

export function pintarMes(lienzo,e,citas,dia,seleccion=null,compacto=false){
 const b=lienzo.getContext('2d')
 const {primero,ultimo,mes,ano,filas,columna}=mesDe(dia)
 const altoFila=alto/filas
 const trazo=(texto,x,y,letra,color,ancho,alinear='left')=>{
  b.fillStyle=color;b.font=letra;b.textAlign=alinear
  b.fillText(rotular(texto),x,y,ancho)
 }
 const linea=(x,y,dx,dy,c,g=2)=>{
  b.strokeStyle=c;b.lineWidth=g
  b.beginPath();b.moveTo(x,y);b.lineTo(x+dx,y+dy);b.stroke()
 }
 b.fillStyle='#fffdf9';b.fillRect(0,0,1680,1120)
 rama(b,65,80)
 const titulo=mayuscula(meses[mes])
 trazo(titulo,185,119,'105px JardinHoja, Georgia, serif',hoja,666)
 const fin=185+Math.min(666,b.measureText(rotular(titulo)).width)
 trazo(ano,fin+32,114,'60px TintaHoja, cursive',vino,165)
 if(!seleccion)trazo('Agenda de la florería',1610,108,'56px TintaHoja, cursive',hoja,600,'right')
 for(let j=0;j<7;j++){
  const x=x0+ancho*j
  if(j>=5){
   b.fillStyle='#f8eff060';b.fillRect(x,y0-61,ancho,alto+61)
  }
  trazo(semana[j].slice(0,3).toUpperCase(),x+ancho/2,198,'bold '+(compacto?44:35)+'px DMInvernadero,Arial, sans-serif',j>4?vino:lapiz,ancho,'center')
  if(j)linea(x,y0-54,0,alto+54,'#ba8597',2.4)
 }
 for(let f=0;f<=filas;f++)linea(x0,y0+altoFila*f,ancho*7,0,f===0?vino:'#bc8798',f===0?4:2.6)
 for(let d=primero;d<=ultimo;d++){
  const pos=d-primero+columna,x=x0+pos%7*ancho,y=y0+Math.floor(pos/7)*altoFila
  const hoy=d===e.dia,marca=eventoEn(e,d)
  if(d===seleccion||hoy){
   b.fillStyle=hoy?'#fce5e6':'#e4f1e9'
   b.fillRect(x+3,y+3,ancho-6,altoFila-6)
   if(d===seleccion){
    b.strokeStyle=hoja;b.lineWidth=4
    b.strokeRect(x+3,y+3,ancho-6,altoFila-6)
   }
  }
  const color=d<e.dia?'#938a92':hoy?vino:lapiz
  trazo(d-primero+1,x+40,y+50,'bold '+(compacto&&!hoy?52:40)+'px DMInvernadero,Arial, sans-serif',color,64,'center')
  if(hoy)indicarHoy(b,x,y,compacto)
  const notas=[]
  if(marca)notas.push([marca.tipo,corto[marca.tipo]])
  const lista=citas.filter(c=>c.dia===d)
  for(const tipo of ['pedido','retiro']){
   const n=lista.filter(c=>c.tipo===tipo).length
   if(n)notas.push([tipo,n===1?corto[tipo]:n+' '+corto[tipo].toLowerCase()+'s'])
  }
  if(notas.length>2)notas.splice(1,2,['retiro',lista.length+' citas'])
  for(const [i,[tipo,nota]] of notas.entries()){
   const ty=y+68+Math.min(43,(altoFila-66)/2)*(i+.62)
   const c=tinta[tipo],tam=filas===6?34:39
   b.save();b.translate(x+16,ty);b.rotate((d+i)%2?.018:-.024)
   b.lineCap='round'
   linea(11,-5,ancho-56,-1,c+'22',tam*.79)
   trazo(nota,5,6,tam+'px TintaHoja, Georgia, serif',c,ancho-38)
   b.restore()
  }
 }
 let x=x0
 for(const tipo of ['pedido','retiro','vecinal','nocturna','rebajas']){
  const color=tinta[tipo]
  b.fillStyle=color;b.beginPath();b.arc(x+13,1068,11,0,2*Math.PI);b.fill()
  trazo(nombreEvento[tipo],x+39,1080,'bold 32px DMInvernadero,Arial, sans-serif',color,320)
  x+={pedido:224,retiro:210,vecinal:365,nocturna:390,rebajas:0}[tipo]
 }
}
