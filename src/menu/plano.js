import {testero} from '../physics.js'
// Plano de bolsillo. Los muebles se leen de la escena y los recipientes
// viajan con su soporte. La guía es solo de consulta y no detiene la marcha.
export function plano(guia,ctrl,objects){
 const hoja=document.createElement('aside')
 hoja.className='plano'
 hoja.innerHTML='<h3>Plano de la florería</h3><canvas width="880" height="446" aria-label="Plano con tu ubicación, muebles y puertas"></canvas><ol></ol><small>La flecha roja indica hacia dónde miras.</small>'
 guia.append(hoja)
 const lista=hoja.querySelector('ol'),b=hoja.querySelector('canvas').getContext('2d')
 const sitios=[
  ['Notebook','pc'],['Mesón negro','meson'],['Repisa de sobres','repisa-fondo'],['Lavadero','agua'],
  ['Cajón','cajon-01'],['Taller',7.34,9.32],['Mostrador','mostrador'],['Letrero',.05,7.66],
  ['Contenedor',-1.18,3.36],['Vestuario',9.58,.23],['Sustrato','saco'],['Pala','pala'],
  ['Ampliación',20,8.34],['Techo y sombra',14.4,9.42],['Parada de llaves',-2.10,9.62],
  ['Taller de luz',16.3,.14],['Cuidados',13.79,.2],['Macetas y trazado',18.85,.28],['Archivo y día 4',8.57,3.10],
  ['Buzón de Cata',-.38,3.68],['Libro de campo',10.72,.14]
 ]
 hoja.style.fontSize='clamp(10px,min(1.12vw,2.18vh),18px)'
 hoja.style.maxHeight='94vh'
 lista.style.columnGap='2.3em'
 lista.innerHTML=sitios.map(([nombre])=>'<li>'+nombre+'</li>').join('')
 let cuando=0
 return function dibujar(){
  if(guia.hidden||performance.now()<cuando)return
  cuando=performance.now()+60
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,880,446)
  const escala=866/(testero+5),margen=4.85*escala,arriba=223-4.3*escala
  b.setTransform(escala,0,0,escala,margen,arriba)
  sitios[12][1]=testero-.24
  const zona=(x,z,w,d,color)=>{b.fillStyle=color;b.fillRect(x,z,w,d)}
  const linea=(x1,z1,x2,z2,color='#30594a',grosor=.105)=>{
   b.beginPath();b.moveTo(x1,z1);b.lineTo(x2,z2);b.strokeStyle=color;b.lineWidth=grosor;b.stroke()
  }
  zona(-4.7,0,4.7,9.6,'#e1d6bd');zona(0,0,8.4,9.6,'#f0d8a6');zona(8.4,0,testero-8.4,9.6,'#d1e3c7')
  for(let x=10.8;x<testero-.1;x+=2.4)linea(x,0,x,9.6,'#b8c8a9',.044)
  for(const [nombre,x] of [['Vereda',-2.35],['Salón',4.2],['Invernadero',(8.4+testero)/2]]){
   b.fillStyle='#2d5647';b.textAlign='center';b.font='bold .86px Georgia';b.fillText(nombre,x,-.97)
  }
  for(const y of [0,9.6])linea(0,y,testero,y)
  linea(testero,0,testero,9.6)
  for(const [x,z,w] of [[0,3.9,1.8],[8.4,7.95,1.3]]){
   linea(x,0,x,z);linea(x,z+w,x,9.6)
   linea(x-.51,z+w/2,x+.51,z+w/2,'#b16332',.066)
   for(const s of [-1,1])for(const t of [-1,1])linea(x+.51*s,z+w/2,x+.32*s,z+w/2+.16*t,'#b16332',.066)
  }
  for(const o of objects.values())if(o.kind==='large'&&o.node.visible){
   const {position:p,rotation:r}=o.node
   b.save();b.translate(p.x,p.z);b.rotate(-r.y)
   zona(-o.w/2,-o.d/2,o.w,o.d,'#8b9c7d')
   b.restore()
  }
  // Mantener los números legibles aunque crezca el edificio. Si dos
  // piezas están una sobre otra, señalar la segunda con una línea corta.
  const radio=Math.min(17/escala,.527),marcas=[ctrl.player]
  const indices=sitios.map((_,i)=>i)
  // Priorizar los hitos de pared y rotular luego los útiles transportables.
  indices.sort((a,b)=>Number(typeof sitios[a][1]==='string')-Number(typeof sitios[b][1]==='string'))
  indices.forEach(i=>{
   let [,x,z]=sitios[i]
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
   b.beginPath();b.arc(x,z,radio,0,Math.PI*2);b.fillStyle='#215143';b.fill()
   b.fillStyle='#fffae4';b.font='bold '+1.25*radio+'px Arial';b.fillText(String(i+1),x,z+.44*radio)
  })
  const {x,z,yaw}=ctrl.player
  b.save();b.translate(x,z);b.rotate(-yaw)
  b.beginPath();b.moveTo(0,-.82);b.lineTo(.43,.47);b.lineTo(0,.29);b.lineTo(-.43,.47);b.closePath()
  b.lineWidth=.12;b.strokeStyle='#fff9e8';b.stroke();b.fillStyle='#b53527';b.fill();b.restore()
 }
}
