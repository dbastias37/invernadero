import {rotular} from '../idioma/impresion.js'
import {T,texture,geom,group,pi,box,ring,ball,wood,standard,green,ivory,copper,sign,batch} from '../art.js'

export const direcciones=['hoja','placita','pasaje']
const colores=['#366751','#a04626','#2c5876']
const crema='#fff0cd'
export const posicion={x:-2.10,y:1.62,z:10.02}

function letra(b,frase,x,y,tamano,ancho,color,familia='JardinHoja,Georgia,serif'){
 b.fillStyle=color
 b.font='bold '+tamano+'px '+familia
 b.textBaseline='middle';b.textAlign='center'
 b.fillText(rotular(frase),x,y,ancho)
}

function placa(g,x,y,z,w,h,pixeles,pintar){
 const map=texture(pixeles,Math.round(pixeles*h/w),pintar)
 const o=geom(g,new T.PlaneGeometry(w,h),standard(0xffffff,{map,alphaTest:.35}),x,y,z)
 o.castShadow=false
 return o
}
function llave(g,i){
 const oro=standard(0xffc369,{metalness:.36,roughness:.38,emissive:0x4c2908})
 const a=group(g,(i-1)*.7,.175,.126)
 ring(a,oro,0,-.074,0,.073,.016).rotation.x=0
 box(a,oro,0,-.241,0,.037,.218,.029,.006)
 for(const y of [-.161,-.182,-.28])box(a,oro,0,y,0,.058,.012,.04,.004)
 for(let j=0;j<3;j++)box(a,oro,.034,-.30-j*.021,0,[.082,.035,.067][(i+j)%3],.018,.026)
 const esmalte=parseInt(colores[i].slice(1),16)
 box(a,esmalte,-.078,-.196,0,.103,.137,.013,.01).rotation.z=-.37
 box(a,ivory,-.078,-.196,.008,.077,.112,.01,.008).rotation.z=-.37
 ring(a,copper,-.044,-.122,.01,.026,.006).rotation.x=0
 placa(a,-.078,-.196,.016,.061,.082,96,(b,w,h)=>letra(b,i+1,w/2,h/2,h*.93,w,colores[i])).rotation.z=-.37
 return batch(a)
}

export function parada(raiz){
 const g=group(raiz,posicion.x,posicion.y,posicion.z)
 g.rotation.y=pi
 const m=group(g),roble=wood(0x8c5a36)
 for(const x of [-1.075,1.075]){
  box(m,roble,x,-.44,0,.106,2.36,.091,.013)
  box(m,copper,x,.654,0,.128,.094,.12,.012)
  ball(m,copper,x,.74,0,.064)
 }
 box(m,green,0,.016,0,2.13,1.31,.10,.018)
 for(const y of [-.61,.645])box(m,roble,0,y,.048,2.12,.062,.046,.008)
 box(m,green,0,.708,0,2.46,.071,.45,.01)
 box(m,copper,0,.748,0,2.47,.017,.45,.004)
 sign(m,0,.492,.054,2.035,.213,0,(b,w,h)=>{
  letra(b,'Llaves del barrio',w/2,h/2,h*.8,w*.71,crema)
  for(const l of [.08,.92])for(const k of [-1,0,1]){
   b.fillStyle='#edb260';b.beginPath()
   b.ellipse(w*l+k*17,h*.5+Math.abs(k)*8,6,14,k*.75,0,pi*2);b.fill()
  }
 })
 sign(m,0,-.478,.054,2.017,.15,0,(b,w,h)=>letra(b,'Lleva una maceta en mano para trasladarla',w/2,h*.5,h*.54,w*.95,crema,'DMInvernadero,Arial,sans-serif'))
 for(let i=0;i<3;i++){
  const x=(i-1)*.7
  box(m,parseInt(colores[i].slice(1),16),x,0,.066,.652,.72,.025,.012)
  for(const dx of [-.285,.285])ball(m,copper,x+dx,.292,.083,.012)
  box(m,copper,x,.152,.112,.034,.04,.079,.008)
  ball(m,0xfbd395,x,.151,.149,.027)
 }
 batch(m)
 const llaves=direcciones.map((_,i)=>llave(g,i))
 const rotulos=direcciones.map((_,i)=>placa(g,(i-1)*.7,-.008,.082,.635,.694,512,()=>{}).material.map)
 let anterior=''
 function rotular(datos){
  const firma=JSON.stringify(datos.map(d=>[d.nombre,d.actual,d.precio,d.alquilada]))
  if(firma===anterior)return
  anterior=firma
  datos.forEach(({nombre,actual,precio,alquilada},i)=>{
   const map=rotulos[i],{width:w,height:h}=map.image,b=map.image.getContext('2d')
   b.clearRect(0,0,w,h)
   letra(b,nombre,w*.5,h*.107,h*.114,w*.83,crema)
   b.fillStyle=actual?'#ffce78':crema
   b.fillRect(w*.046,h*.79,w*.908,h*.185)
   const tarifa=actual?'Estás aquí':alquilada?'Viajar':'$'+precio.toLocaleString('es-CL')
   letra(b,tarifa,w*.5,h*.894,h*.109,w*.838,colores[i],'DMInvernadero,Arial,sans-serif')
   map.needsUpdate=true
  })
 }
 function mover(i,n,firmar){
  llaves.forEach((a,j)=>{
   const t=i===j?n:0
   a.position.set((j-1)*.7+(firmar?.17*t:0),.175-(firmar?.035:.152)*t,.126+.069*t)
   a.rotation.z=(firmar?.83:-.32)*t
  })
 }
 return {rotular,mover}
}

// Intersección analítica con los tres ganchos. El plano mira al interior de la vereda.
export function gancho({origin:o,direction:d}){
 if(o.x>=0||d.z<=0)return -1
 const t=(posicion.z-.11-o.z)/d.z
 if(t<.1||t>3.25)return -1
 const x=posicion.x-o.x-t*d.x, y=o.y+t*d.y-posicion.y
 if(Math.abs(x)>=1.05||Math.abs(y)>.59)return -1
 return Math.round(x/.7)+1
}
