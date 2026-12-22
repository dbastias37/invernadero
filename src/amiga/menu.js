// Las órdenes comparten el carrusel de implementos. La disponibilidad se
// vuelve a consultar al confirmar para no llamar a Amiga durante el prólogo.
const acciones=[
 ['llamar','Llamar a Amiga','llamada','Se acercará a ti dentro de la florería.'],
 ['acariciar','Acariciarla','caricia','Deja las manos libres para acariciarla.'],
 ['alimentar','Darle comida','comida',a=>'Sirve '+(a.alimento?.()?.nombre||'croquetas')+' en su plato.'],
 ['agua','Darle agua','aguaAmiga','Renueva el agua de su bebedero.'],
 ['bajar','Pedirle que baje','bajar',a=>a.apoyo?'Dale espacio para que salte al suelo.':'Amiga ya está en el suelo.'],
 ['jugar','Jugar con Amiga','pelota','Invítala a perseguir su juguete.'],
 ['descansar','Ir a descansar','siesta','Deja que busque un rincón tranquilo.'],
 ['libre','Dejarla a su aire','huellas','Amiga decidirá qué hacer.']
]
export function gruposAmiga(amiga){
 if(!amiga?.grupo.visible)return []
 return [['Amiga',acciones.map(([id,nombre,icono,pista])=>[
  'amiga-'+id,nombre,icono,()=>amiga.orden(id),null,()=>typeof pista==='function'?pista(amiga):pista
 ])]]
}

export const iconosAmiga={
 llamada:'M5 23h4l10 6V10L9 16H5ZM24 15q5 5 0 10M29 10q10 10 0 20M10 28l2 6',
 caricia:'M20 15C8 8 13 1 20 6 27 1 32 8 20 15ZM5 25l7 7h14l10-12q-2-3-5 0l-7 5h-8m6 0q5-5-1-5h-8q-3-3-8-2Z',
 comida:'M4 31l4-14h24l4 14ZM11 16q-3-6 4-6 4-9 10 0 7-2 5 6M20 27q-7-5-3-6 2-1 3 1 1-2 3-1 4 1-3 6Z',
 aguaAmiga:'M20 4Q10 17 10 23a10 10 0 0 0 20 0Q30 17 20 4ZM15 22q0 5 5 6',
 bajar:'M4 9h15v5H4Zm4 5v16m5-16v10M26 7v19m-7-7 7 7 7-7M16 33h20',
 pelota:'M5 20a15 15 0 1 0 30 0 15 15 0 1 0-30 0M6 15q14-2 19 19M15 6q15 2 18 21M13 31q1-17 17-21',
 siesta:'M26 6a14 14 0 1 0 8 21C22 30 16 16 26 6ZM34 8v8m-4-4h8',
 huellas:'M20 20c-4 0-12 8-11 12s8 1 11 1 10 3 11-1-7-12-11-12ZM7 12a3 4 0 1 0 0 8 3 4 0 1 0 0-8M15 5a3 5 0 1 0 0 10 3 5 0 1 0 0-10M25 5a3 5 0 1 0 0 10 3 5 0 1 0 0-10M33 12a3 4 0 1 0 0 8 3 4 0 1 0 0-8'
}

// Retrato en relieve plano con el hocico blanco y la máscara calicó.
export const insigniaAmiga=`<svg aria-hidden="true" viewBox="0 0 44 44">
 <circle cx="22" cy="22" r="21" fill="#efd295"/>
 <path fill="#2b2427" d="M7 23 8 6l10 7q5-1 9 0l10-7 1 17c2 18-33 18-31 0"/>
 <path fill="#d38649" d="M8 6l10 7-3 4-5-1zm20 7 6-5-2 7-4 4-4-2z"/>
 <path fill="#fff3db" d="m22 20 4 7q12 2 3 7-8 5-17-2 0-4 7-5z"/>
 <g fill="#edb657"><circle cx="15" cy="22" r="3"/><circle cx="30" cy="22" r="3"/></g>
 <path fill="#af655e" d="M19 28h6l-3 3z"/>
 <path d="M15 21v2m15-2v2" stroke="#28202a" stroke-width="2" stroke-linecap="round"/></svg>`
