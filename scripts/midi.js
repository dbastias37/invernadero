// node scripts/midi.js [carpeta] • No se necesita un sintetizador instalado.
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {interpretar,ppq} from '../src/audio/arreglos.js'
import {canciones} from '../src/audio/canciones.js'

const ascii=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const nombre=s=>ascii(s).replace(/\s+/g,'_')
const num=n=>String(n).padStart(2,'0')
const byte=(n,i)=>n>>>(8*i)&255
function variable(n){
 const bytes=[n&127]
 while(n>>>=7)bytes.unshift(128|(n&127))
 return bytes
}
function grupo(id,datos){
 const n=datos.length
 return Buffer.concat([Buffer.from(id),Buffer.from([byte(n,3),byte(n,2),byte(n,1),byte(n,0)]),Buffer.from(datos)])
}
const texto=(tipo,s)=>{
 const datos=Buffer.from(ascii(s),'ascii')
 return [255,tipo,...variable(datos.length),...datos]
}
function pista(eventos,fin){
 let anterior=0
 const datos=[]
 for(const [tick,...evento] of eventos.sort((a,b)=>a[0]-b[0])){
  datos.push(...variable(tick-anterior),...evento)
  anterior=tick
 }
 datos.push(...variable(fin-anterior),255,47,0)
 return grupo('MTrk',datos)
}
const armadura={Cm:-3,E:4,Em:1,Am:0,Fm:-4,Gm:-2,'F#m':3,C:0,F:-1,G:1,D:2,Eb:-3,Bb:-2,A:3,Dm:-1,Bm:2}
const seccion=b=>b.letra==='c'?'Solo':({I:'Entrada',D:'Enlace',Z:'Coda'}[b.k]||
   b.k+(b.letra===b.k?'':' - respuesta'))
function direccion({c,compases}){
 const us=Math.round(60000000/c.bpm)
 const meta=[[0,255,81,3,byte(us,2),byte(us,1),byte(us,0)],
  [0,255,89,2,armadura[c.tonalidad]&255,Number(c.tonalidad.endsWith('m'))]]
 let anterior=0
 for(const b of compases){
  if(anterior!==b.metro){
   meta.push([b.tick,255,88,4,b.metro%2||c.seis?b.metro:b.metro/2,b.metro%2||c.seis?3:2,c.seis?36:24,8])
   anterior=b.metro
  }
  if(!b.i)meta.push([b.tick,...texto(6,num(b.parte+1)+' '+seccion(b))])
  b.armonia.forEach((a,i)=>meta.push([b.tick+i*ppq*b.metro/(2*b.armonia.length),...texto(1,a.texto)]))
 }
 return meta
}
function instrumento(p,j){
 const {canal:ch,programa,pan,vol}=p
 const cambios=[[0,...texto(3,num(j+1)+' '+p.rol+' - '+p.instrumento)],[0,...texto(4,p.instrumento)]]
 if(ch!==9)cambios.push([0,192+ch,programa],[0,176+ch,7,vol],[0,176+ch,10,64+Math.round(63*pan)],[0,176+ch,91,30])
 for(const [inicio,n,d,v] of p.notas)cambios.push([inicio,144+ch,n,v],[inicio+d,128+ch,n,0])
 return cambios
}

export function midi(obra,solo=-1){
 const meta=direccion(obra)
 const partes=solo<0?[[[0,...texto(3,obra.c.nombre)],...meta],...obra.pistas.map(instrumento)]:
  [[...instrumento(obra.pistas[solo],solo),...meta]]
 return Buffer.concat([grupo('MThd',[0,Number(solo<0),0,partes.length,byte(ppq,1),byte(ppq,0)]),
  ...partes.map(p=>pista(p,obra.tick))])
}
async function exportar(destino){
 const directorio=join(destino,'01_Multipista')
 await mkdir(directorio,{recursive:true})
 const indice=['INVERNADERO   /   ENTRE DOS HOJAS',canciones.length+' piezas instrumentales    ·    '+canciones.length*4+' min','',
  'Abre uno de los '+canciones.length+' archivos de 01_Multipista e importa el tempo y los cambios de compás. Cada MIDI tipo 1 contiene una pista de dirección y once partes. La pista de dirección incluye las secciones y el cifrado como texto MIDI.',
  'En 02_Por_instrumento encontrarás las mismas partes como archivos MIDI tipo 0. Importa las que quieras en el compás 1, incluso si tienen silencio al comienzo. Las últimas cuatro pistas usan el canal 10 de General MIDI. Para mezclarlas por separado, asigna una instancia de batería a cada parte.',
  'En 03_Acordes puedes consultar la forma y los acordes. M9 significa séptima mayor con novena, 69 indica sexta y novena y M96 suma la sexta a la séptima mayor con novena. mM9 indica menor con séptima mayor y novena. madd9 es menor con novena añadida. Las barras verticales separan compases. Dos acordes dentro de un compás se reparten el tiempo por igual.',
  'Los temas 1 al 10 recuperan la interpretación original. El 11 es Desvelo y quietud. Del 12 al 14 suena un trío de piano, contrabajo y escobillas. En estas pistas la mano izquierda y las voces interiores se pueden editar por separado. El sonido del MIDI depende de los instrumentos que asignes en tu programa. Resolución de 480 pulsos por negra.','']
 const cifrados=join(destino,'03_Acordes')
 await mkdir(cifrados,{recursive:true})
 for(const [i,c] of canciones.entries()){
  const obra=interpretar(i),base=num(i+1)+'_'+nombre(c.nombre),ruta=join(destino,'02_Por_instrumento',base)
  const linea=num(i+1)+'   '+c.nombre+'   ·   '+c.estilo+'   ·   '+c.tonalidad+'   ·   '+c.bpm+' bpm   ·   '+(c.siete?'4/4 y 7/8':c.seis?'6/8':c.metro===6?'3/4':'4/4')+'   ·   4:00'
  indice.push(linea)
  await mkdir(ruta,{recursive:true})
  await writeFile(join(directorio,base+'.mid'),midi(obra))
  const guia=[linea,'']
  for(const [j,p] of obra.pistas.entries()){
   guia.push(num(j+1)+'   '+p.rol+'  /  '+p.instrumento+'  ·  Canal '+(p.canal+1)+(p.canal===9?'':'  ·  GM '+(p.programa+1)))
   await writeFile(join(ruta,num(j+1)+'_'+nombre(p.rol)+'_'+nombre(p.instrumento)+'.mid'),midi(obra,j))
  }
  for(const [j,b] of obra.compases.entries()){
   if(b.i)continue
   const pos=Math.round(60*b.tick/(ppq*c.bpm))
   const cifras=obra.compases.filter(a=>a.parte===b.parte).map(a=>a.armonia.map(v=>v.texto).join('  ')).join(' | ')
   guia.push('',Math.floor(pos/60)+':'+num(pos%60)+'   Compás '+(j+1)+'   ·   '+seccion(b),'| '+cifras+' |')
  }
  await writeFile(join(cifrados,base+'.txt'),guia.join('\r\n')+'\r\n')
 }
 await writeFile(join(destino,'LEEME.txt'),indice.join('\r\n')+'\r\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await exportar(process.argv[2]||'exportar/MIDI')
