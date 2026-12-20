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
  ['Contenedor',-1.18,3.36],['Vestuario',9.58,.23],['Sustrato','saco'],['Pala','pala']
 ]
 lista.innerHTML=sitios.map(([nombre])=>'<li>'+nombre+'</li>').join('')
 let cuando=0
 return function dibujar(){
  if(guia.hidden||performance.now()<cuando)return
  cuando=performance.now()+60
  b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,880,446)
  b.setTransform(34,0,0,34,167,75)
  const zona=(x,z,w,d,color)=>{b.fillStyle=color;b.fillRect(x,z,w,d)}
  const linea=(x1,z1,x2,z2,color='#30594a',grosor=.105)=>{
   b.beginPath();b.moveTo(x1,z1);b.lineTo(x2,z2);b.strokeStyle=color;b.lineWidth=grosor;b.stroke()
  }
  zona(-4.7,0,4.7,9.6,'#e1d6bd');zona(0,0,8.4,9.6,'#f0d8a6');zona(8.4,0,12,9.6,'#d1e3c7')
  for(const [nombre,x] of [['Vereda',-2.35],['Salón',4.2],['Invernadero',14.4]]){
   b.fillStyle='#2d5647';b.textAlign='center';b.font='bold .86px Georgia';b.fillText(nombre,x,-.97)
  }
  for(const y of [0,9.6])linea(0,y,20.4,y)
  linea(20.4,0,20.4,9.6)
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
  sitios.forEach(([,x,z],i)=>{
   if(typeof x==='string'){
    const o=objects.get(x)
    if(!o?.node.visible||ctrl.moving===o)return
    if(o.parent?.id==='repisa-fondo'&&['pala','saco'].includes(o.id)){x=o.parent.node.position.x+(o.id==='saco'?-1.12:1.12);z=o.parent.node.position.z}
    else{
    const p=o.node.getWorldPosition(o.node.position.clone());x=p.x;z=p.z}
   }
   b.beginPath();b.arc(x,z,.51,0,Math.PI*2);b.fillStyle='#215143';b.fill()
   b.fillStyle='#fffae4';b.font='bold .68px Arial';b.fillText(String(i+1),x,z+.238)
  })
  const {x,z,yaw}=ctrl.player
  b.save();b.translate(x,z);b.rotate(-yaw)
  b.beginPath();b.moveTo(0,-.82);b.lineTo(.43,.47);b.lineTo(0,.29);b.lineTo(-.43,.47);b.closePath()
  b.lineWidth=.12;b.strokeStyle='#fff9e8';b.stroke();b.fillStyle='#b53527';b.fill();b.restore()
 }
}
