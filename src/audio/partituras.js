// Cada par es una entrada en corcheas y su altura MIDI.
export const temas={
 lunes:{nombre:'Lunes, 9:03',bpm:82},hojas:{nombre:'Dos hojas de verdad',bpm:92},
 vidrio:{nombre:'La señora del vidrio',bpm:100,compases:[
  ['Mi9',2,67,5,71],['La',1,69,3,73,6,64],['Dfa',0,66,6,69],['Si'],
  ['Mi',1,71,4,74],['Sus',2,76,5,71],['Sol6',0,69,4,67,6,64],['Re'],
  ['Sol',0,71,2,67,5,66],['Fa',1,69,3,73],['Mi9',4,67,7,71],['Sus',1,69],
  ['Sol6',1,64,3,67,6,71],['Fa',0,69,5,66],['Mi',2,67,4,69],['La',0,64]
 ]},
 visita:{nombre:'Déjame mirar otra vez',bpm:96,compases:[
  ['D',0,66,2,69,3,73,6,74],['Sol6',0,76,3,74,5,71],['Mi9',1,67,2,71,6,74],['Sus',2,69],
  ['Dfa',0,66,2,69,3,73,6,76],['Sol',0,74,3,71,5,67],['Mi9',1,69,3,71,6,74],['La',0,73,4,69],
  ['Si',2,74,3,78,5,76],['Fa',0,73,2,69,7,66],['Sol6',0,71,2,74,6,76],['Dfa',3,69],
  ['Mi',0,67,2,71,4,74,6,76],['Sus',0,74,2,71,4,69],['Re',1,66,3,64,6,62],['D']
 ]},
 patio:{nombre:'Luz de patio',bpm:74,compases:[
  ['Sol6',1,76,6,71],['Re',3,69],['Mi9',0,74,5,67],['Sus'],
  ['Si',3,66,6,69],['Sol',1,71],['Dfa',0,64,4,66],['Re'],
  ['Mi9',0,74,4,76],['Fa',1,73],['Sol6',2,71,5,69],['Dfa'],
  ['Sol',1,67,4,71],['Sus',1,69,5,64],['Re',0,62],['D']
 ]}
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
