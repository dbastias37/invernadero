import {Color} from 'three'
import {group} from '../qx/forma.js'
import {skin20} from '../qx/molde20.js'

// Mismo molde cerrado de cinco dedos que en primera persona, en el espacio
// de la muñeca del personaje. +Z apunta a las yemas, +Y hacia el pulgar.
// El dorso del molde mira a -X, por eso se refleja la mano izquierda.
export function guante(parent,d,tinta){
 const wrist=group(parent,'Mano'+d)
 const dibujar=skin20(wrist,{mirror:d>0,detail:1})
 const pose={arm:[0,0,-1],wrist:[0,0,-.6],abierta:.37,
  digits:Array.from({length:5},()=>Array.from({length:4},()=>[0,0,0]))}
 const dedos=pose.digits
 const longitudes=[[3.41,2.42,1.72],[3.82,2.66,1.89],[3.53,2.47,1.72],[2.74,1.95,1.39]]
 let anterior='',tenido=false
 function grip(reposo,carga,gesto,peso=0){
  const apunta=gesto?.point||0,abre=gesto?.spread||0,cierra=gesto?.curl||0
  const clave=[reposo,carga,apunta,abre,cierra,peso].join('/')
  if(clave===anterior)return
  anterior=clave
  for(let i=0;i<4;i++){
   const dedo=dedos[i]
   let x=0,y=3.76-2.52*i,z=[7.05,7.5,7.22,6.38][i]
   const abanico=(1.5-i)*(.028+abre*peso)
   const flexion=(.12+reposo*(.94+.095*i)-.044*carga)*(1-peso)+
    (apunta?(i?1.86:.028):cierra||.067)*peso
   for(let j=0;j<4;j++){
    const v=dedo[j]
    v[0]=x;v[1]=y;v[2]=z
    if(j===3)break
    const angulo=flexion*[.53,1.27,1.73][j],l=longitudes[i][j]
    x+=l*Math.sin(angulo)
    y+=l*Math.cos(angulo)*Math.sin(abanico)
    z+=l*Math.cos(angulo)*Math.cos(abanico)
   }
  }
  const cerrar=reposo*(1-peso)+peso*(apunta||Math.min(cierra,1))
  dedos[4][0]=[1.6,1.7,.5]
  dedos[4][1]=[3.06,4.44,2.46]
  dedos[4][2]=[3.85+.62*cerrar,6.04-1.19*cerrar,5.21]
  dedos[4][3]=[3.93+1.06*cerrar,7.13-2.88*cerrar,7.67]
  const m=dibujar(pose)
  if(!tenido){
   const rgb=m.geometry.attributes.color,col=new Color(tinta)
   for(let i=0;i<rgb.count;i++){
    const f=(rgb.getX(i)+rgb.getY(i)+rgb.getZ(i))/.118
    rgb.setXYZ(i,col.r*f,col.g*f,col.b*f)
   }
   tenido=true
  }
 }
 return {wrist,grip}
}
