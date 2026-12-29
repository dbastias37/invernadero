import {rotular} from '../idioma/impresion.js'
import {testero,sedeActiva,fijos,walls,huellaMueble} from '../physics.js'
import {locales,servicios} from '../barrios/plantas.js'
// Plano de bolsillo. Los muebles se leen de la escena y los recipientes
// viajan con su soporte. La guía es solo de consulta y no detiene la marcha.
export function plano(guia,ctrl,objects){
 const hoja=document.createElement('aside')
 hoja.className='plano'
 hoja.innerHTML='<h3>Plano de la florería</h3><canvas width="880" height="446" aria-label="Plano con tu ubicación, muebles y puertas"></canvas><ol></ol><small>La flecha indica tu mirada. En azul, planos de cultivo. En gris, equipos por instalar.</small>'
 guia.append(hoja)
 const lista=hoja.querySelector('ol'),b=hoja.querySelector('canvas').getContext('2d')
 const letrero=['Letrero',.05,7.66]
 const sitios=[
  ['Notebook y libro','pc'],['Mesón negro','meson'],['Repisa de sobres','repisa-fondo'],['Lavadero','agua'],
  ['Cajón','cajon-01'],['Solo personal',...servicios.utiles],['Mostrador','mostrador'],letrero,
  ['Basurero',...servicios.contenedor],['Vestuario',9.58,.23],['Sustrato','saco'],['Pala','pala'],
  ['Carta',...servicios.atril],['Q-Express',-2.42,6.81],['Compostera',...servicios.compostera],['Buzón de Cata',-.38,3.68],
  ['Taller de luz',16.3,.68],['Cuidados',19,7.6],['Goteo',12.77,7.15]
 ]
 const maquinaria=sitios.slice(-3)
 const pedidos=['Pizarra',testero-.14,3.6]
 sitios.push(pedidos)
 const titulo=hoja.querySelector('h3')
 let barrio
 hoja.style.fontSize='clamp(10px,min(1.12vw,2.18vh),18px)'
 hoja.style.maxHeight='94vh'
 lista.style.columnGap='2.3em'
 lista.innerHTML=sitios.map(([nombre])=>'<li>'+nombre+'</li>').join('')
 let cuando=0
 return function dibujar(e){
  const mundo=e?.mundo
  pedidos[1]=testero-.14;pedidos[2]=mundo?.ventas?.pizarra?.z??3.6
  if(guia.hidden||(barrio===sedeActiva&&performance.now()<cuando))return
  if(barrio!==sedeActiva){
   barrio=sedeActiva
   titulo.textContent='Plano · '+locales[barrio].nombre
   letrero[2]=barrio==='pasaje'?7.066:7.66
  }
  cuando=performance.now()+60
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,880,446)
  const escala=866/(testero+5),margen=4.85*escala,arriba=223-4.3*escala
  b.setTransform(escala,0,0,escala,margen,arriba)
  const zona=(x,z,w,d,color)=>{b.fillStyle=color;b.fillRect(x,z,w,d)}
  const linea=(x1,z1,x2,z2,color='#30594a',grosor=.105)=>{
   b.beginPath();b.moveTo(x1,z1);b.lineTo(x2,z2);b.strokeStyle=color;b.lineWidth=grosor;b.stroke()
  }
  zona(-4.7,0,4.7,9.6,'#e1d6bd');zona(0,0,8.4,9.6,'#f0d8a6');zona(8.4,0,testero-8.4,9.6,'#d1e3c7')
  for(let x=10.8;x<testero-.1;x+=2.4)linea(x,0,x,9.6,'#b8c8a9',.044)
  // Rotular a escala de píxeles para que el navegador no redondee las
  // letras y los números de dos dígitos a tamaños menores de un píxel.
  function dibujarRotulo(texto,x,z,alto,color){
   b.save();b.translate(x,z);b.scale(1/escala,1/escala)
   b.fillStyle=color;b.textAlign='center';b.font='bold '+Math.round(alto*escala)+'px DMInvernadero,Arial,sans-serif'
   b.fillText(rotular(texto),0,0);b.restore()
  }
  for(const [nombre,x] of [['Vereda',-2.35],['Salón',4.2],['Invernadero',(8.4+testero)/2]]){
   dibujarRotulo(nombre,x,-.97,.86,'#2d5647')
  }
  for(const y of [0,9.6])linea(0,y,testero,y)
  linea(testero,0,testero,9.6)
  for(const [x,z,w] of [[0,3.9,1.8],[8.4,7.95,1.3]]){
   linea(x,0,x,z);linea(x,z+w,x,9.6)
   linea(x-.51,z+w/2,x+.51,z+w/2,'#b16332',.066)
   for(const s of [-1,1])for(const t of [-1,1])linea(x+.51*s,z+w/2,x+.32*s,z+w/2+.16*t,'#b16332',.066)
  }
  for(const {x,z,w,d} of fijos){
   const vecino=x<3
   zona(x-w/2,z-d/2,w,d,vecino?'#bcae97':'#b1865a')
   if(vecino){
    const lado=z<4.8?1:-1
    linea(x+w/2,z-d/2,x+w/2,z+d/2)
    linea(x-w/2,z+lado*d/2,x+w/2,z+lado*d/2)
   }
  }
  for(const o of objects.values())if(o.kind==='large'&&o.node.visible){
   const {x,z,w,d,a}=huellaMueble(o)
   b.save();b.translate(x,z);b.rotate(-a)
   zona(-w/2,-d/2,w,d,o.puesto?'#c46c39':'#8b9c7d')
   if(o.puesto){b.fillStyle='#fff0c8';b.font='bold .48px DMInvernadero,Arial,sans-serif';b.fillText('F',0,.16)}
   b.restore()
  }
  for(const p of [mundo?.trazado,mundo?.planoCajon])if(p){
   b.save();b.translate(p.x,p.z)
   zona(-.2*p.w,-.2*p.d,.4*p.w,.4*p.d,'#1964a5')
   b.strokeStyle='#b9efff';b.lineWidth=.035
   b.strokeRect(-.2*p.w,-.2*p.d,.4*p.w,.4*p.d)
   for(let i=1;i<p.w;i++)linea(i*.4-.2*p.w,-.2*p.d,i*.4-.2*p.w,.2*p.d,'#d2f4ff',.024)
   for(let i=1;i<p.d;i++)linea(-.2*p.w,i*.4-.2*p.d,.2*p.w,i*.4-.2*p.d,'#d2f4ff',.024)
   b.restore()
  }
  // Mantener los números legibles aunque crezca el edificio. Si dos
  // piezas están una sobre otra, señalar la segunda con una línea corta.
  const radio=Math.min(17/escala,.527),marcas=[ctrl.player]
  const indices=sitios.map((_,i)=>i)
  // Priorizar los puntos fijos y rotular luego los útiles transportables.
  indices.sort((a,b)=>Number(typeof sitios[a][1]==='string')-Number(typeof sitios[b][1]==='string'))
  indices.forEach(i=>{
   if(!e&&sitios[i]===pedidos)return
   let [,x,z]=sitios[i]
   const equipo=walls.find(p=>p.anclaje?.[0]===x&&p.anclaje[1]===z)
   if(equipo){x=equipo.x;z=equipo.z}
   if(typeof x==='string'){
    const o=objects.get(x)
    if(!o?.node.visible||ctrl.moving===o)return
    if(o.parent?.id==='repisa-fondo'&&['pala','saco'].includes(o.id)){x=o.parent.node.position.x+(o.id==='saco'?-1.12:1.12);z=o.parent.node.position.z}
    else{
    const p=o.node.getWorldPosition(o.node.position.clone());x=p.x;z=p.z}
   }
   const destino={x,z}
   for(let j=0;j<24&&marcas.some(p=>Math.hypot(p.x-x,p.z-z)<2.07*radio);j++){
    const ang=(j%8)*Math.PI/4,r=(2.1+Math.floor(j/8))*radio
    x=destino.x+Math.sin(ang)*r;z=destino.z+Math.cos(ang)*r
    if(z<-.48||z>10.65||x< -4.7||x>testero+.18)({x,z}=destino)
   }
   marcas.push({x,z})
   linea(destino.x,destino.z,x,z,'#477765',.063)
   b.beginPath();b.arc(x,z,radio,0,Math.PI*2);b.fillStyle=maquinaria.includes(sitios[i])&&!equipo?'#63676b':'#215143';b.fill()
   dibujarRotulo(String(i+1),x,z+.39*radio,i>=9?1.02*radio:1.21*radio,'#fffae4')
  })
  const {x,z,yaw}=ctrl.player
  b.save();b.translate(x,z);b.rotate(-yaw)
  b.beginPath();b.moveTo(0,-.82);b.lineTo(.43,.47);b.lineTo(0,.29);b.lineTo(-.43,.47);b.closePath()
  b.lineWidth=.12;b.strokeStyle='#fff9e8';b.stroke();b.fillStyle='#b53527';b.fill();b.restore()
 }
}
