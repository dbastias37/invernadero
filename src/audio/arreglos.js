import {canciones} from './canciones.js'

// Una misma interpretación en pulsos MIDI para el juego y la exportación.
export const ppq=480
const alturas={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const clase=s=>alturas[s[0].toUpperCase()]+(s[1]==='#'?1:s[1]==='b'?-1:0)
const cerca=(n,centro)=>n+12*Math.round((centro-n)/12)
const intervalos={
  '':[0,4,7,14], M9:[4,7,11,14], M96:[4,9,11,14], M7:[0,4,7,11],sus9:[5,7,10,14], '69':[4,7,9,14], 6:[0,4,7,9],
  m7:[0,3,7,10], m9:[3,7,10,14], m11:[3,10,14,17], m6:[0,3,7,9],
  m69:[3,7,9,14], m7b5:[0,3,6,10], dim7:[0,3,6,9],
  7:[0,4,7,10], 9:[4,7,10,14], 13:[4,10,14,21], '7b9':[4,7,10,13]
}
function cifrado(texto){
 const [,raiz,tipo,bajo]=texto.match(/^([A-G][b#]?)([^/]*)(?:\/(.*))?$/)
 const n=clase(raiz),notas=intervalos[tipo].map(x=>x+n)
 const grave=cerca(clase(bajo||raiz),34)
 return {texto,grave,notas,quinta:cerca(n+(/dim|b5/.test(tipo)?6:7),39)}
}
// Inversiones próximas entre sí, dejando el registro grave al contrabajo.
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
// Silencios, ataques anticipados y longitudes de las figuras de acompañamiento.
const ritmos={
 llave:   [[0,3,6],[1,4,7],[0,3,5],[2,5]],
 bruma:   [[0,3,6],[2,5],[1,4,7],[2,6]],
 amiga:   [[1,4,6],[0,3,5],[1,4,7],[2,5]],
 pasaje:  [[0,2.5,3.5,6],[1.5,3,5.5,7],[0,3,5,6.5],[1,3.5,6]],
 riego:   [[0,2,4],[1,3,5],[0,3,4],[1,4]],
 domingo: [[0,3,6],[2,5],[0,3,5],[1,4,7]],
 guia:    [[0,2,3,5,6],[1,2,4,5,7],[0,2,4,5,7],[0,1,3,4,6]],
 boleta:  [[1.5,3,6,7.5],[1.5,2,4.5,6],[0,2,3.5,6.5],[1,3,5.5,7]],
 cine:    [[0,3,5],[2,6],[1,4,6.5],[2,4]],
 damasco: [[0,1,3,5,7],[0,2,3,5,6],[0,1,3,4,6],[1,2,4,6,7]],
 flor:    [[0,3,5.5],[1,4,6],[0,2.5,5,7],[1.5,3,6]],
 otono:   [[0,1,2,3,5],[0,2,3,4],[0,2,4,5],[0,1,3,5]],
 once:    [[0,2,3.5,5.5],[1,2.5,4,6.5],[1.5,3.5,6],[0,3,5,7.5]],
 fugaces: [[0,1.5,3,5.5,6.5],[1.5,3,6],[1,3.5,4,6],[0,2.5,5,7]],
 desvelo: [[1,4],[1,3,6],[0,3,6],[1,4.5]],
 cierre:  [[1,5],[0,3],[2,5],[1,6]],
 hoja:    [[0,3,5],[1,4,6],[0,2,5,7],[1,4]]
}
const gamas={
 tine:[4,'Piano eléctrico'],piano:[0,'Piano de fieltro'],vibra:[11,'Vibráfono'],
 flauta:[73,'Flauta'],limpia:[27,'Guitarra eléctrica'],nylon:[24,'Guitarra de nylon'],
 mute:[28,'Guitarra apagada'],madera:[32,'Contrabajo'],redondo:[33,'Bajo eléctrico'],
 seda:[66,'Saxo tenor'],clarinete:[71,'Clarinete'],acero:[25,'Guitarra acústica'],cuerdas:[49,'Cuerdas suaves'],kit:[0,'Percusión']
}
function canales(c){
 const [solista,segunda,piano,guitarra,bajo]=c.voces
 const partes=[
  [solista,'Melodía',-.07,97],[segunda,'Respuesta',.23,91],[piano,'Acordes',-.32,77],
  [guitarra,'Síncopas',.46,75],[bajo,'Bajo',0,94],['cuerdas','Fondo',-.07,57],
  ['vibra','Destellos',-.45,63],['kit','Bombo',0,83],['kit','Caja y aro',-.1,72],
  ['kit','Charles y plato',.25,65],['kit','Maracas y conga',-.36,66]
 ]
 return partes.map(([voz,rol,pan,vol],i)=>({
  voz,rol,pan,vol,canal:i>=7?9:i,programa:gamas[voz][0],instrumento:gamas[voz][1],notas:[]
 }))
}

export function interpretar(indice){
 const c=canciones[indice],pistas=canales(c),compases=[]
 let semilla=104729*(indice+1),tick=0,anterior=[50,55,58,62]
 const variar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296-.5)
 const cruce=['guia','damasco'].includes(c.aire),vals=c.metro===6
 const pop=['boleta','pasaje','once','fugaces'].includes(c.aire)
 const camara=['cine','otono','desvelo'].includes(c.aire)
 const jazz=['cierre','amiga'].includes(c.aire),lento=camara||['bruma','hoja','cierre'].includes(c.aire)
 const veces={}
 for(const [parte,letra] of [...c.forma].entries()){
  const k=letra.toUpperCase(),[cifras,frases]=c[k],frasesBarra=(letra==='c'?c.solo:frases).split('|')
  const metro=k===c.siete?7:c.metro||8,acordes=cifras.split(' ')
  const vuelta=veces[k]??0
  veces[k]=vuelta+1
  for(const [i,grupo] of acordes.entries()){
   const armonia=grupo.split(':').map(cifrado)
   for(const a of armonia)anterior=a.voces=inversion(a.notas,anterior)
   compases.push({tick,parte,k,letra,vuelta,i,metro,armonia,melodia:frase(frasesBarra[i])})
   tick+=metro*ppq/2
  }
 }
 for(const [id,b] of compases.entries()){
  const {k,i,metro,armonia,letra,vuelta,melodia}=b
  const intro=k==='I',fin=k==='Z',enlace=k==='D',ultimo=id===compases.length-1
  const eco=k!==letra,estribillo=k==='B',puente=k==='C',n=metro/armonia.length
  const aire=intro?.72:fin?1-.093*i:enlace?.73:estribillo?1.045:puente?.95:eco?.88:.97
  const hueco=ultimo||fin&&i>=2||enlace&&i===3
  const respiro=(eco&&i<2&&!puente&&vuelta===1)||(puente&&i<2&&!eco&&!pop)
  // Fraseo común de la banda. Los desplazamientos no se acumulan entre compases.
  const pulso=Math.sin(id*.81+indice)*5+Math.cos(i*1.6)*3
  const entrada=(j)=>b.tick+Math.round((j+(j%2===1?c.swing:0))*ppq/2)
  function nota(p,j,tono,l,v,desfase=0){
   if(j>=metro||j<0||l<=0)return
   const humano=p<=1?9*Math.sin(id*.73+j*.86):p===3?4:p===4?-4:p===8?7:0
   const inicio=Math.max(0,entrada(j)+Math.round(pulso+humano+desfase+variar()*(p>=7?11:17)))
   const ligado=p<=1?1.047:p===4?1.024:.99
   const dur=Math.max(22,Math.round((entrada(j+l)-entrada(j))*(ligado+variar()*.045)))
   const acento=1+.049*Math.sin(j*.86+id*.49+p*.26)
   const fuerza=Math.max(12,Math.min(109,Math.round(v*aire*acento+variar()*7)))
   pistas[p].notas.push([inicio,tono,Math.min(dur,tick-inicio-24),fuerza])
  }
  const solista=eco?1:0,otra=1-solista
  const canto=(j,t,l,v)=>nota(solista,j,t,l,v,9)
  // El segundo pase deja respiraciones y añade apoyaturas a notas largas.
  for(const [a,[j,t,l]] of melodia.entries()){
   const apoyo=(eco||vuelta>1)&&l>=3&&j>=.5&&(i+a+vuelta)%3===0
   const fuerza=78+(a===0?6:0)+(l>1?4:-3)+4*Math.sin(i*.84+a*.81)
   const ligado=l===1?.86:l-.145
   if(apoyo)canto(j-.32,t-1,.29,55)
   if(eco&&l>=3&&(i+a)%4===1){
    canto(j,t,l-1,76)
    const vecina=armonia[Math.min(armonia.length-1,Math.floor(j/n))].voces.map(x=>cerca(x,t)).filter(x=>x!==t)
    vecina.sort((a,d)=>Math.abs(a-t)-Math.abs(d-t))
    canto(j+l-1,vecina[0],.46,60)
    canto(j+l-.5,t,.42,65)
   }else canto(j,t,ligado,fuerza)
  }
  // Una contestación al principio o al final de frase, sin doblar todo el tema.
  if(!intro&&!fin&&!respiro&&(i%2===1||enlace||vuelta>=2&&i%4===2)){
   const grupo=armonia.at(-1).voces
   const entrada2=metro-(i%4===3?3:2)
   const orden=(i+vuelta)%3===0?[0,2,1]:[3,1,2]
   for(let r=0;r<metro-entrada2;r++){
    const j=entrada2+r
    let t=grupo[orden[r]]+(otra===1&&pistas[otra].voz==='flauta'?12:otra===0&&!eco?12:0)
    if(t<55)t+=12
    if(!melodia.some(([x,p,l])=>x<=j&&x+l>j&&Math.abs(cerca(t,p)-p)<=1))
     nota(otra,j,t,r===metro-entrada2-1?.75:.88,53+r*2,14)
   }
  }
  const patron=ritmos[c.aire][(i+vuelta*2)%4]
  for(const [h,a] of armonia.entries()){
   const ini=h*n,v=a.voces
   const destino=armonia[h+1]||compases[id+1]?.armonia[0]
   // Piano con tres o cuatro voces y una breve apertura entre los dedos.
   const base=pop&&i%2===1&&!fin&&!intro?.45:0
   const cortes=ultimo?[[0,n-.24]]:vals?[[0,2.95],[4,1.6]]:
    jazz&&!intro&&!fin?[[0,2.6],[3,2.2],[6,1.64]]:
    pop&&!intro&&!fin?[[base,2.5],[3,1.65],[5.5,2]]:
    !intro&&!fin&&!respiro&&estribillo?[[0,3.1],[4.7,2.88]]:[[0,n-.26]]
   if(!(c.aire==='damasco'&&k==='A'&&!vuelta)&&(!respiro||i===1||lento)&&!(intro&&i===1&&c.aire==='domingo')){
    for(const [z,[j,d]] of cortes.entries()){
     if(j>=n-.2||z&&n<metro||hueco&&z)continue
     for(let r=z?1:0;r<4;r++){
      nota(2,ini+j,v[r],Math.min(n-j-.085,d),54+(r===3?5:0)-(z?6:0),r*(intro||lento?11:5))
     }
    }
   }
   if(!(camara&&(intro||k==='A'&&!vuelta&&!i))&&!ultimo&&(!intro||!lento||i>=2)&&!(fin&&i===2)&&(!jazz||i%2===1||eco)){
    const arpegio=camara||cruce||vals||respiro||enlace||c.aire==='hoja'||c.aire==='bruma'&&eco
    const pulsos=arpegio&&respiro&&!cruce?[0,1,2,3,4,5,6,7]:patron
    for(const [j,x] of pulsos.entries()){
     if(x<ini||x>=ini+n||x>=metro||hueco&&x>2)continue
     if(arpegio){
      const dedo=(j+i+vuelta)%6,r=[0,2,1,3,2,1][dedo]
      nota(3,x,v[r]+(cruce&&r===0?12:0),Math.min(ini+n-x-.06,cruce?1.45:2.4),63+(j%3===0?4:0),-4)
     }else{
      const corte=pop?.57:jazz?.78:x%2?1.28:1.04
      for(let r=1;r<4;r++){
       const posicion=(j+i)%2?r-1:3-r
       nota(3,x,v[r],Math.min(ini+n-x-.05,corte),pop?59:52,posicion*(pop?8:11)-5)
      }
     }
    }
   }
   // Bajo melódico: dos apoyos de bossa, paseo en el swing, síncopas en el pop.
   if((!intro||i>=(lento?2:0))&&!(respiro&&i===0&&!cruce)){
    const bajo=(j,t,l,v=72)=>nota(4,ini+j,t,Math.min(l,n-j-.03),v,1)
    const anticipo=destino?destino.grave+(destino.grave<=a.grave?1:-1):a.grave
    if(hueco||intro&&i<2||respiro||n<metro)bajo(0,a.grave,n-.25)
    else if(c.aire==='otono'){
     bajo(0,a.grave,2.84,69)
     if(!eco||i%2)bajo(3,i%4===3?anticipo:a.quinta,2.41,54)
    }else if(vals){
     bajo(0,a.grave,3.51)
     if(i%2||estribillo)bajo(4,i%4===3?anticipo:a.quinta,1.64,56)
    }else if(pop||cruce){
     bajo(0,a.grave,2.2,78)
     bajo(cruce?3:2.5,(i+vuelta)%2?a.quinta:a.grave+12,.77,63)
     bajo(metro===7?5:4,a.grave,i%2?1.45:1.77,70)
     if(metro===8){
      if(i%2===0)bajo(6,a.quinta,.75,62)
      bajo(i%2===0?7:6.5,anticipo,i%2===0?.82:1.13,57)
     }
    }else if(jazz&&(!lento||estribillo&&vuelta>0)){
     bajo(0,a.grave,1.87)
     bajo(2,cerca(v[1],38),1.79,59)
     bajo(4,a.quinta,1.91,67)
     bajo(6,anticipo,1.87,58)
    }else{
     bajo(0,a.grave,2.94,72)
     if(!lento&&i%2===0)bajo(3,a.grave,.73,47)
     bajo(4,i%4===3&&!lento?cerca(v[1],38):a.quinta,2.71,65)
     if((i+vuelta)%2&&!lento||i===7)bajo(7,anticipo,.77,52)
    }
   }
   if((estribillo&&(!eco||vuelta>1)||puente&&!cruce||fin||enlace&&lento)&&!respiro){
    for(const t of [v[0],v[2],v[3]])nota(5,ini,t,n-.12,48,10)
   }
   if((intro||enlace||i%4===3||eco&&i%4===0)&&!ultimo&&n===metro){
    const brillo=v[3]+12
    nota(6,metro-2.5,brillo,1.55,46)
    if(!jazz)nota(6,metro-1.5,v[1]+12,1.17,40)
   }
  }
  if(hueco||intro&&i<2||respiro&&!cruce||camara&&(intro||fin||enlace||k==='A'&&!vuelta))continue
  const hit=(j,t,v)=>nota(t===36?7:[37,38,40].includes(t)?8:[42,46,51].includes(t)?9:10,j,t,.32,v)
  const escaso=intro||fin||enlace||lento&&!estribillo
  if(!intro){
   hit(0,36,pop?76:59)
   if(!escaso&&!vals){
    hit(cruce?3:4,36,57)
    if(pop&&i%2)hit(5.5,36,48)
    if(!pop&&!jazz&&!cruce)hit(3,36,38)
   }
  }
  if(c.aire==='otono'){
   hit(3,40,41)
   if(i%2)hit(5,37,30)
  }else if(!escaso&&(pop||cruce)){
   hit(2,38,68);hit(metro-2,38,64)
   if(i%2===1)hit(4.5,37,34)
  }else if(jazz||vals){
   hit(2,40,47)
   if(!vals)hit(6,40,44)
   if(!escaso&&i%2===0)hit(metro-1,37,34)
  }else{
   for(const j of i%2?[2,5]:[0,3,6])if(!escaso||j===3||j===5)hit(j,37,47)
  }
  if(!intro&&!fin&&(!lento||estribillo||eco)){
   for(let j=0;j<metro;j++){
    if(jazz&&j%4===1||escaso&&j%2===1)continue
    hit(j,jazz?51:j===metro-1&&i%4===3?46:42,j%2?34:46)
   }
  }
  if(!jazz&&!escaso&&(!pop||estribillo)){
   for(let j=.5;j<metro;j+=pop?1:2)hit(j,70,j%2===.5?36:26)
   if(i%2===1&&['domingo','flor'].includes(c.aire)){hit(3.5,64,46);hit(6,63,36)}
  }else if(i%2===0||intro||fin){
   for(let j=1;j<metro;j+=2)hit(j,70,j===1?40:32)
  }
 }
 // Las notas repetidas de una misma voz no deben quedar colgadas en el DAW.
 for(const {notas} of pistas){
  notas.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const prev=new Map()
  for(const e of notas){
   const p=prev.get(e[1])
   if(p)p[2]=Math.min(p[2],e[0]-p[0]-1)
   prev.set(e[1],e)
  }
 }
 return {c,pistas,compases,tick,segundos:tick*60/(c.bpm*ppq)}
}
