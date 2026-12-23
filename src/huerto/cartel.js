import * as T from 'three'
import {fuenteRotulo,lineaRotulo} from '../rotulos.js'

function imprimir(nombre,cultivando){
 if(typeof document==='undefined')return null
 const papel=document.createElement('canvas')
 papel.width=512;papel.height=176
 const b=papel.getContext('2d')
 b.fillStyle=cultivando?'#ffedbd':'#fff5d8';b.fillRect(0,0,512,176)
 b.strokeStyle='#ad793f';b.lineWidth=4;b.strokeRect(9,9,494,158)
 const tinta='#163e34',texto=nombre.trim()
 b.font=fuenteRotulo(61)
 const medir=s=>b.measureText(s).width
 let lineas=[texto],max=medir(texto)
 if(max>464){
  // Elegir el corte que deja el renglón más ancho lo más corto posible.
  for(const {index:i} of texto.matchAll(/ /g)){
   const par=[texto.slice(0,i),texto.slice(i+1)]
   const ancho=Math.max(...par.map(medir))
   if(ancho<max){lineas=par;max=ancho}
  }
 }
 if(lineas.length===1)lineaRotulo(b,texto,256,88,464,88,tinta)
 else lineas.forEach((s,i)=>lineaRotulo(b,s,256,53+70*i,464,61,tinta))
 const map=new T.CanvasTexture(papel)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function cartela(nombre,ancho,cultivando){
 // Cada cara ancha de la caja tiene sus propias UV de izquierda a derecha.
 // Los cantos toman solo el color del borde, sin repetir las letras.
 const geo=new T.BoxGeometry(ancho,ancho*176/512,ancho*.044)
 const {normal,uv}=geo.attributes
 for(let i=0;i<uv.count;i++)if(!normal.getZ(i))uv.setXY(i,.018,.5)
 const tag=new T.Mesh(geo,new T.MeshStandardMaterial({map:imprimir(nombre,cultivando)}))
 tag.name='Cartel · '+nombre
 return tag
}

export function marcador(grupo,nombre,radio,bandeja,cultivando=true){
 const soporte=new T.Group()
 soporte.name='Marcador de cultivo'
 if(bandeja)soporte.position.z=radio*.94
 else{soporte.position.x=-radio*.87;soporte.rotation.y=Math.PI/2}
 const ancho=bandeja?.069:.17,altura=bandeja?.041:.094
 const cartel=cartela(nombre,ancho,cultivando)
 // El pivote está en el canto inferior. La estaca encaja en el centro
 // del canto y nunca tiene que cruzar el área impresa para sujetarlo.
 cartel.geometry.translate(0,cartel.geometry.parameters.height/2,0)
 cartel.position.y=altura;cartel.rotation.x=bandeja?-.39:-.52
 const palo=new T.Mesh(new T.BoxGeometry(ancho*.093,altura+.005,ancho*.025),
  new T.MeshStandardMaterial({color:0xc59559,roughness:.92}))
 palo.name='Estaca'
 palo.position.y=(altura-.005)/2
 soporte.add(palo,cartel);grupo.add(soporte)
 return soporte
}
