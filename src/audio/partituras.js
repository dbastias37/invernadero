// Partitura original para Invernadero. Cada fila es un compás de 4/4.
// Bajo, cuatro voces de acompañamiento y pares [corchea, nota MIDI].
// Las frases se tocan en el reloj de audio, independiente de la cámara.
const acordes = {
 D:[38,45,54,61,64], Dfa:[42,50,57,62,64], Re:[38,45,54,59,62],
 Sol:[43,50,54,59,62], Sol6:[43,50,59,62,64], Si:[35,42,50,57,61],
 Mi:[40,47,55,59,62], Mi9:[40,47,55,62,66], Fa:[42,49,57,61,64],
 La:[45,52,55,61,64], Sus:[45,52,55,59,62], Do:[37,45,52,59,64]
}
// «Lunes, 9:03» · 82 pulsos por minuto.
const lunes = [
 ['D',2,69,3,73,4,76,7,74], ['Si',0,73,3,69,6,66],
 ['Sol',0,71,3,69,4,66,6,64], ['Sus',0,62,4,64],
 ['Dfa',1,69,2,73,4,76,6,78], ['Si',0,76,1,74,3,73,5,69],
 ['Mi9',0,67,2,71,3,74,6,73], ['La',0,69],

 ['Sol',0,74,3,78,4,81,7,78], ['Fa',0,76,4,73,6,69],
 ['Mi',1,67,2,71,5,74,7,76], ['Re',0,74],
 ['Sol6',2,71,3,74,4,76,7,74], ['Dfa',0,69,4,66,7,69],
 ['Mi9',0,71,2,74,4,78,6,76], ['Sus',0,74,4,71],

 ['D',2,69,3,73,4,76,7,74], ['Do',0,73,3,69,6,71],
 ['Si',0,74,4,78,6,76], ['Fa',0,73,3,69],
 ['Sol',1,71,2,74,4,78,7,76], ['Dfa',0,74,2,73,4,69,7,66],
 ['Mi',0,67,3,71,4,74,6,71], ['La',0,69,4,64],

 ['Si',0,66,4,69,7,71], ['Fa',0,73,4,76,7,73],
 ['Sol',0,74,6,71], ['Re',0,69],
 ['Mi9',2,67,3,71,4,74,7,71], ['Sus',0,69,3,71,4,74,6,76],
 ['Re',0,74,4,69], ['D']
]
// «Dos hojas de verdad» · 92 pulsos por minuto.
const hojas = [
 ['Sol6',0,71,2,74,3,76,6,74], ['Dfa',0,69,4,66],
 ['Mi',2,67,3,71,5,69,7,67], ['Sus',0,64],
 ['D',0,66,2,69,3,73,6,69], ['Si',0,66,4,62,7,66],
 ['Sol',0,67,2,71,5,69,7,66], ['La',0,64],

 ['Mi9',2,71,3,74,4,78,7,74], ['Fa',0,73,3,69,6,66],
 ['Sol',0,67,4,71,6,74], ['Re',0,69],
 ['Sol6',2,71,3,76,4,74,7,71], ['Dfa',0,69,3,66,5,64],
 ['Mi',0,62,2,67,4,71,7,69], ['La',0,64],

 ['Sol6'], ['Dfa',4,69,6,66], ['Mi9'], ['Sus',4,64,6,69],
 ['Re',0,71,2,69,4,66,7,64], ['Si',0,62],
 ['Sol',2,67,5,71], ['La',0,69,4,64],

 ['Si',0,66,2,69,3,74,6,71], ['Fa',0,69,4,64],
 ['Sol',2,62,3,66,4,67,7,71], ['Re',0,69],
 ['Mi9',0,67,3,71,4,74,7,76], ['Sus',0,74,3,71,4,69,7,64],
 ['D',0,66,3,64,4,62], ['Re']
]

// Cada par es una entrada en corcheas y su altura MIDI.
export const temas={
 lunes:{nombre:'Lunes, 9:03',bpm:82,voz:'luz',compases:lunes},hojas:{nombre:'Dos hojas de verdad',bpm:92,voz:'seda',compases:hojas},
 vidrio:{nombre:'La señora del vidrio',bpm:100,voz:'aire',compases:[
  ['Mi9',2,67,5,71],['La',1,69,3,73,6,64],['Dfa',0,66,6,69],['Si'],
  ['Mi',1,71,4,74],['Sus',2,76,5,71],['Sol6',0,69,4,67,6,64],['Re'],
  ['Sol',0,71,2,67,5,66],['Fa',1,69,3,73],['Mi9',4,67,7,71],['Sus',1,69],
  ['Sol6',1,64,3,67,6,71],['Fa',0,69,5,66],['Mi',2,67,4,69],['La',0,64]
 ]},
 visita:{nombre:'Déjame mirar otra vez',bpm:96,voz:'luz',compases:[
  ['D',0,66,2,69,3,73,6,74],['Sol6',0,76,3,74,5,71],['Mi9',1,67,2,71,6,74],['Sus',2,69],
  ['Dfa',0,66,2,69,3,73,6,76],['Sol',0,74,3,71,5,67],['Mi9',1,69,3,71,6,74],['La',0,73,4,69],
  ['Si',2,74,3,78,5,76],['Fa',0,73,2,69,7,66],['Sol6',0,71,2,74,6,76],['Dfa',3,69],
  ['Mi',0,67,2,71,4,74,6,76],['Sus',0,74,2,71,4,69],['Re',1,66,3,64,6,62],['D']
 ]},
 patio:{nombre:'Luz de patio',bpm:74,voz:'nube',compases:[
  ['Sol6',1,76,6,71],['Re',3,69],['Mi9',0,74,5,67],['Sus'],
  ['Si',3,66,6,69],['Sol',1,71],['Dfa',0,64,4,66],['Re'],
  ['Mi9',0,74,4,76],['Fa',1,73],['Sol6',2,71,5,69],['Dfa'],
  ['Sol',1,67,4,71],['Sus',1,69,5,64],['Re',0,62],['D']
 ]}
}
// Adaptar el formato de las primeras cinco piezas al mismo reloj que el disco.
export function compasesAnteriores(tema,ppq){
 return temas[tema].compases.map(([clave,...pares],i)=>{
  const [grave,...voces]=acordes[clave],melodia=[]
  for(let j=0;j<pares.length;j+=2){
   const inicio=pares[j]
   melodia.push([inicio,pares[j+1],Math.min(4,(pares[j+2]??8)-inicio)])
  }
  return {tick:i*4*ppq,k:'A',letra:'A',i,metro:8,armonia:[{grave,voces}],melodia}
 })
}

export function temaDelMomento(hora,e,zona,correo){
 if(correo)return 'lunes'
 if(hora<7||hora>=21)return 'patio'
 if(zona==='invernadero')return 'hojas'
 if(e?.abierta)return 'visita'
 return e&&!e.restaurada?'vidrio':'hojas'
}

export function material(id,util){
 if(!id)return
 if(id.startsWith('verterAgua-'))return 'riego'
 if(id.startsWith('llenarAgua-'))return 'llenado'
 if(id.startsWith('verterTierra-'))return 'granel'
 if(id.startsWith('plantar-'))return 'semillas'
 if(id.startsWith('abrirSaco-'))return 'costura'
 if(/^(alisar-|extraer-|trasplantar-|ponerDisco-)/.test(id))return 'tierra'
 if(/^(armar-|montar-bancal-|clavar-|colgar)/.test(id))return 'martillo'
 if(/^(vidrio[01]$|vitrina|mostrador|repisa-frontal)/.test(id)||util==='llave')return 'llave'
 if(id.startsWith('mojar'))return 'rociar'
 if(id.startsWith('vidrio'))return 'plumilla'
 if(id.startsWith('pared'))return 'rodillo'
 if(id.startsWith('hojas'))return 'escoba'
 if(/^(bolsa|recoger)/.test(id))return 'bolsa'
 if(/^(recolectar-|revisar-)/.test(id))return 'corte'
 if(/^(nudo-|cobro-|preparacion|buzon-cata)/.test(id))return 'papel'
 if(/^(montar-|techo-|obra-testero|luz-|horario)/.test(id))return 'riel'
 if(id.startsWith('cuidados-')){
  if(util==='cuidados-horquilla')return 'tierra'
  if(/sonda|aro/.test(util||''))return 'riel'
  return 'rociar'
 }
}
