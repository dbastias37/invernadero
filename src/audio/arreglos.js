import {temas,compasesAnteriores} from './partituras.js'
import {canciones} from './canciones.js'

// Una misma interpretación en pulsos MIDI para el juego y la exportación.
export const ppq=480
const alturas={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const clase=s=>alturas[s[0].toUpperCase()]+(s[1]==='#'?1:s[1]==='b'?-1:0)
const cerca=(n,centro)=>n+12*Math.round((centro-n)/12)
const intervalos={
  '':[0,4,7,14], M9:[4,7,11,14], M96:[4,9,11,14],
  mM9:[3,7,11,14], madd9:[0,3,7,14], '7b13':[4,10,14,20], '7#11':[4,10,14,18], '69':[4,7,9,14], 6:[0,4,7,9],
  m7:[0,3,7,10], m9:[3,7,10,14], m11:[3,10,14,17], m6:[0,3,7,9],
  m69:[3,7,9,14], m7b5:[0,3,6,10], dim7:[0,3,6,9],
  7:[0,4,7,10], 9:[4,7,10,14], 13:[4,10,14,21], '7b9':[4,7,10,13]
}
function cifrado(texto){
 const [,raiz,tipo,bajo]=texto.match(/^([A-G][b#]?)([^/]*)(?:\/(.*))?$/)
 const n=clase(raiz),notas=intervalos[tipo].map(x=>x+n)
 const grave=cerca(clase(bajo||raiz),34)
 return {texto,grave,notas}
}
// Inversiones próximas entre sí, dejando el registro grave al bajo.
function inversion(notas,anterior){
 let mejor,costo=Infinity
 for(let min=46;min<=57;min++){
  const v=notas.map(x=>cerca(x,min+5)).sort((a,b)=>a-b)
  const d=v.reduce((s,n,i)=>s+Math.abs(n-anterior[i]),0)+Math.abs(v[0]-51)*.8+
   (v[1]-v[0]===1?3:0)+(v.at(-1)>68?3:0)
  if(d<costo){mejor=v;costo=d}
 }
 return mejor
}
function frase(texto){
 const notas=[]
 let j=0
 for(const s of texto.split(' ')){
  const [,n,oct,d]=s.match(/^([a-gA-Gr][b#]?)(,?)(\d*)$/),l=Number(d)||1
  if(n!=='r')notas.push([j,clase(n)+(oct?48:n[0]<'a'?60:72),l])
  j+=l
 }
 return notas
}

// Un solo timbre lleva la frase, también en los solos y en los nocturnos.
const timbres={
 luz:[89,'Sintetizador cálido'],seda:[85,'Solista de seda'],
 aire:[88,'Sintetizador de aire'],nube:[91,'Sintetizador coral'],
 cuerdas:[50,'Cuerdas sintetizadas'],redondo:[38,'Bajo sintetizado']
}
function canales(c){
 return [[c.voz,'Melodía',.05,90],['cuerdas','Fondo',-.08,78],['redondo','Bajo',0,83]]
  .map(([voz,rol,pan,vol],canal)=>{
   const [programa,instrumento]=timbres[voz]
   return {voz,rol,pan,vol,canal,programa,instrumento,notas:[]}
  })
}

function leerDisco(c){
 const compases=[]
 let tick=0,anterior=[50,55,58,62]
 for(const [parte,letra] of [...c.forma].entries()){
  const k=letra.toUpperCase(),[cifras,frases]=c[k],frasesBarra=(letra==='c'?c.solo:letra!==k&&c[letra]||frases).split('|')
  const metro=k===c.siete?7:c.metro||8,acordes=cifras.split(' ')
  for(const [i,grupo] of acordes.entries()){
   const armonia=grupo.split(':').map(cifrado)
   for(const a of armonia)anterior=a.voces=inversion(a.notas,anterior)
   compases.push({tick,parte,k,letra,i,metro,armonia,melodia:frase(frasesBarra[i])})
   tick+=metro*ppq/2
  }
 }
 return compases
}

// Dejar respirar las vueltas de cada frase. En una corrida de corcheas,
// sostener la primera en vez de sumar otra voz o llenar los silencios.
function fraseo({k,letra,i,melodia,metro,armonia}){
 if(k==='D'&&i%2===0||k==='I'&&i===0||letra!==k&&i%4===3)return []
 const linea=[]
 for(const [a,[j,n,d]] of melodia.entries()){
  const previa=linea.at(-1),siguiente=melodia[a+1]
  const cambio=j%(metro/armonia.length)===0
  if(!cambio&&d===1&&previa?.[2]===1&&previa[0]+1===j&&siguiente?.[0]===j+1){
   previa[2]++
  }else linea.push([j,n,d])
 }
 return linea
}

export function interpretar(id){
 const clasica=typeof id==='string'
 const c=clasica?temas[id]:canciones[id]
 const compases=clasica?compasesAnteriores(id,ppq):leerDisco(c)
 const ultimo=compases.at(-1),tick=ultimo.tick+ultimo.metro*ppq/2
 const pistas=canales(c),[canto,fondo,bajo]=pistas
 const noche=c.nocturno||id==='patio'
 const swing=c.swing??.066
 const tps=ppq*c.bpm/60
 for(const [indice,b] of compases.entries()){
  const {i,k,metro,armonia}=b
  const largo=metro/armonia.length
  const matiz=k==='I'?.82:k==='Z'?1-i*.09:k==='D'?.85:k==='B'?1.03:b.letra!==k?.91:.98
  const nivel=matiz*(noche?.91:1)
  const pulso=j=>b.tick+Math.round((j+(j%2===1?swing:0))*ppq/2)
  // Pequeños desplazamientos sobre el swing de la partitura. El pulso de
  // cada compás sigue anclado al reloj para que el MIDI coincida al repetir.
  const gesto=Math.sin(indice*.81)*.012+Math.cos(i*1.6)*.006
  function nota(p,j,n,d,v,retardo,soltar){
   const inicio=pulso(j)+Math.round(retardo*tps)
   const fin=pulso(j+d)-Math.round(soltar*tps)
   p.notas.push([inicio,n,fin-inicio,Math.round(v*nivel)])
  }
  const linea=fraseo(b)
  for(const [a,[j,n,d]] of linea.entries()){
   const v=70+(a===0?4:0)+(d>1?2:-4)+4*Math.sin(i*.84+a*.81)
   nota(canto,j,n,d,v,.035+gesto+.009*Math.sin(j*.94),.095)
  }
  for(const [h,acorde] of armonia.entries()){
   const {grave,voces}=acorde,j=h*largo
   acorde.tick=pulso(j)
   // Un bajo largo por cambio armónico, sin anticipos ni rebotes.
   nota(bajo,j,grave,largo,k==='I'||k==='D'?55:67,.012,.105)
   // Retirar del fondo las notas que rozan o duplican la melodía.
   // Abrir el acorde suavemente sin convertirlo en otro arpegio.
   const libres=voces.filter(t=>!linea.some(([x,m,d])=>
    x<j+largo&&x+d>j&&Math.abs(m-t)<=1))
   for(const [r,t] of libres.entries()){
    nota(fondo,j,t,largo,60-r*1.5+2*Math.sin(indice*.73),.025+gesto+r*.026,.09)
   }
  }
 }
 return {c,pistas,compases,tick,segundos:tick/tps}
}
