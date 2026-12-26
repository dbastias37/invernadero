import {v,y,polar,offset,tinta,azar,curva,PI,sin,cos} from '../estudio/malla.js'
import {eje,sobreEje} from '../estudio/organos.js'
import {perfil,opciones,progreso,yemaActiva} from './formacion.js'

// Sólo el visor necesita las posiciones de los cortes. Una planta sin
// formación conserva su generador y sus lotes originales en el recorrido.
export function contextoPoda(p,e,nudos){
 if(!p||!nudos&&!p.formacion)return
 const info=perfil(e)
 if(!info)return
 const f=p.formacion
 const opcionesVisor=nudos?opciones(p,e):null
 return {info,f,semilla:p.semillaVisual,nudos,opcionesVisor,ancho:1+(f?.ensanche||0),cortes:f?.cortes||{},
  brotes:nudos?{visibles:0,total:0}:null}
}

// Conserva los puntos de la poligonal inicial por debajo del nudo. El
// extremo se interpola sobre la arista, igual que el anclaje de su pecíolo.
export function hasta(path,u=1){
 if(u>=1)return path
 const n=Math.ceil(u*(path.length-1))
 return [...path.slice(0,n),sobreEje(path,u)]
}
export function guiar(b,id,path,angulo,radio,crecido=1){
 const cfg=b.poda
 if(!cfg)return 1
 const {nudos,opcionesVisor,cortes}=cfg
 const c=cortes[id]
 if(!c){
  if(nudos)for(const z of opcionesVisor)if(z.id===id){
   const u=z.n?Math.min(.997,(z.u+.019)/crecido):.01
   const retiro=path.slice(1+Math.floor(u*(path.length-1))).map(p=>p.clone())
   nudos.push({...z,punto:sobreEje(path,u),retiro})
  }
  return 1
 }
 if(!c.n)return 0
 if(cfg.brotes)for(const sufijo of ['l','r']){
  if(yemaActiva(c,sufijo)&&cortes[id+sufijo]?.n!==0)cfg.brotes.total++
 }
 const u=Math.min(.997,(c.u+.019)/crecido),origen=sobreEje(path,c.u/crecido),fin=sobreEje(path,u)
 const q=progreso(cfg.f,c),orden=id.replace(/^[ar]\d*/,'').length
 const r=Math.max(.00055,radio*(1-.58*c.u))
 b.m.huevo(fin,r,r*.69,r,tinta(0xe9ba7e,0x98704a,q),7)
 if(q>0){
  const az=id==='a'?(.4+azar(cfg.semilla,'apice')*.8):angulo
  for(const lado of [-1,1]){
   const sufijo=lado<0?'l':'r'
   if(yemaActiva(c,sufijo))rebrote(b,id+sufijo,origen,az,lado,orden,r,q)
  }
 }
 return u
}

function rebrote(b,id,o,az,lado,orden,r,q){
 const {m,poda:cfg}=b,{info,semilla}=cfg
 const seed=azar(semilla,id),principal=id.length===2&&id[0]==='a'
 const a=az+lado*(principal?1.54:.86+.22*seed)+(seed-.5)*.39
 const d=polar(a),z=polar(a+1.57)
 const u=curva(q,lado<0?0:.045,1)
 if(u<.002)return
 const arb=info.tipo==='nativa'||info.tipo==='frutal'
 const largo=info.alto*(arb?.246:.32)*(.9+.22*seed)*Math.pow(.79,orden)
 const w=largo*(principal?.98:.8),h=largo*(principal?.55:.68)
 // El último nudo ya formado no migra al seguir creciendo la punta.
 const P=eje(10,k=>{
  const t=k*u
  return offset(o,d,w*(1.18*t-.18*t*t),z,w*.069*sin(PI*t),y,h*(.42*t+.58*t*t))
 })
 const tope=guiar(b,id,P.path,a,r*.81,u)
 if(!tope)return
 if(cfg.brotes)cfg.brotes.visibles++
 const ini=m.pos.length/3,radio=Math.min(r*.84,largo*.027)*Math.min(1,.25+u)
 const color=tinta(0x9eae41,arb?0x77613a:0x68823a,.83*q)
 m.tallo(hasta(P.path,tope),radio,color,radio*(1-.73*tope),6)
 m.brote('tallo.'+id,o,ini)
 const compuesto=info.tipo==='tagete'||['O032','O033','O035','O064','F088'].includes(b.e.clave)
 const fino=info.tipo==='lavanda'||['F056','F057'].includes(b.e.clave)
 const n=fino?7:compuesto?3:4
 for(let j=0;j<n;j++){
  const t=n===4?[.18,.42,.71,.947][j]:n===3?[.42,.71,.94][j]:[.12,.22,.32,.42,.57,.71,.94][j]
  if(t>tope*u+.00001)continue
  const p=P(t/u),despliegue=curva(u,t-.008,Math.min(1,t+.27))
  if(despliegue<.001)continue
  const par=fino||info.tipo==='albahaca'||info.tipo==='aroma'||[1,2].includes(j)||b.e.clave==='O025'
  for(let s=0;s<(par?2:1);s++){
   const clave='y.'+id+'.'+j+'.'+s,i=m.pos.length/3
   const ang=a+j*1.61+s*PI+.77
   const escala=(.95-.22*t)*despliegue*(.98-.095*orden)*(.91+.16*azar(semilla,clave))
   const L=info.hoja*escala,W=info.ancho*escala
   const verde=tinta(info.tipo==='albahaca'?b.color:info.verde??b.color??0x599531,0xb0c94b,.12+.44*(1-despliegue)+.12*seed)
   const A=(fino?.72:.29)+.30*t+.36*(1-despliegue)
   const pec=compuesto?.71:.14,D=polar(ang)
   const fin=offset(p,D,L*pec*cos(A),y,L*pec*sin(A))
   m.tallo([p,fin],Math.min(.001,L*.015),verde,L*.006,4)
   if(compuesto)for(const signo of [-1,1])for(let h=0;h<2;h++)
    limbo(m,p.clone().lerp(fin,.26+.41*h),ang+signo*(1.19-h*.25),L*.39,W*.68,A*.58,verde,true)
   limbo(m,fin,ang,L*(compuesto?.39:.86),W*(compuesto?.63:1),A,verde,fino||compuesto)
   m.foliar(i,clave)
  }
 }
 if(tope===1){
  const pos=m.pos.length/3
  m.huevo(P(1),radio*.71,radio*1.54,radio*.71,tinta(color,0xc8d76d,.54+u*.2),5)
  m.brote('yema.'+id,o,pos)
 }
}

// Lámina plegada, nervio central y ápice curvo en la misma cuadrícula.
function limbo(m,o,a,l,w,ang,c,fino){
 const D=polar(a),T=polar(a+PI/2),venas=tinta(c,0xd4dc7c,.29)
 const K=m.lod||fino?1:2
 m.banda(m.lod?fino?4:7:12,2*K+1,(t,_,j)=>{
  const f=j/K-1,s=sin(PI*t)**(fino?.54:.75),b=ang-.45*t
  const p=offset(o,D,l*t*cos(b),T,w*s*f,y,l*t*sin(b)+w*s*(.21*f*f+.08*f*sin(7*t+a)))
  m.punto(p,j===K?venas:c,.83+.16*t+.083*f)
 },false)
}
