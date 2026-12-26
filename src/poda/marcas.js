// Resolver la superposición sólo al cambiar la vista. El botón puede
// separarse de la rama, el filo y el comienzo de la línea nunca se mueven.
export function situarMarcas(panel,ejes,sel,ancho,alto,proyectar){
 let svg=panel.querySelector(':scope > svg')
 if(!svg){
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.style.cssText='position:absolute;left:0;top:0;pointer-events:none;overflow:hidden'
  svg.innerHTML='<path stroke="#27322488" stroke-width="3" fill="none"/><path stroke="#fff9dd" stroke-width="1.5" fill="none"/><path stroke="#783115aa" stroke-width="5" fill="none"/><path stroke="#ffab6f" stroke-width="3" stroke-dasharray="5 4" fill="none"/>'
  panel.prepend(svg)
 }
 svg.setAttribute('width',ancho);svg.setAttribute('height',alto)
 const ocupados=[]
 let uniones='',corte=''
 function punto(p){
  const q=proyectar(p)
  return {x:(1+q.x)*ancho/2,y:(1-q.y)*alto/2,z:q.z}
 }
 for(const activa of [true,false])for(const eje of ejes){
  if(activa!==(eje.id===sel?.id))continue
  const z=activa?sel:eje,{x,y,z:prof}=punto(z.punto)
  let a=x,b=y
  if(activa){
   corte='M'+x+' '+y
   for(const nodo of z.retiro){
    const p=punto(nodo)
    corte+='L'+p.x+' '+p.y
   }
  }
  for(let i=0;i<42&&ocupados.some(o=>(a-o.x)**2+(b-o.y)**2<30*30);i++){
   const radio=33+14*Math.floor(i/9)
   a=x+radio*Math.cos(i*2.4);b=y+radio*Math.sin(i*2.4)
  }
  if(a!==x||b!==y)uniones+='M'+x+' '+y+'L'+a+' '+b
  eje.x=a;eje.y=b
  ocupados.push(eje)
  eje.boton.style.left=a+'px';eje.boton.style.top=b+'px'
  eje.boton.hidden=Math.abs(prof)>1
 }
 for(let i=0;i<4;i++)svg.children[i].setAttribute('d',i<2?uniones:corte)
}
