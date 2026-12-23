// Las direcciones simples vuelven al origen sin mostrar un arrastre inverso.
// El botón dorado y las flechas también se entienden con el movimiento reducido.
export const indicaciones={
 arriba:'Arrastra hacia arriba',abajo:'Arrastra hacia abajo',
 izquierda:'Arrastra a la izquierda',derecha:'Arrastra a la derecha',
 vertical:'Arrastra arriba y abajo',lateral:'Arrastra de lado a lado',
 libre:'Arrastra el mouse',trazo:'Mantén el clic y sigue el trazo',
 mirar:'Mueve el mouse',examinar:'Mantén el botón derecho y mueve el mouse',
 clic:'Clic izquierdo',mantener:'Mantén el clic izquierdo',soltar:'Suelta el clic izquierdo',
 derecho:'Clic derecho',central:'Pulsa la rueda',rueda:'Gira la rueda'
}
const flechas={
 arriba:'M47 36V15m-6 6 6-6 6 6',abajo:'M47 16v21m-6-6 6 6 6-6',
 izquierda:'M21 26H5m6-6-6 6 6 6',derecha:'M37 26h16m-6-6 6 6-6 6',
 vertical:'M47 39V13m-6 6 6-6 6 6m-12 14 6 6 6-6',
 lateral:'M14 26H3m5-5-5 5 5 5m36-5h11m-5-5 5 5-5 5',
 trazo:'M41 38l8-8-5-6 8-10m-8 1 8-1 1 8',
 rueda:'M23 6l6-4 6 4M23 46l6 4 6-4'
}
flechas.libre=flechas.mirar=flechas.examinar=flechas.lateral+'M29 7V2m-4 4 4-4 4 4M29 45v5m-4-4 4 4 4-4'
const pulsacion='M-16-13l-4-1m7-4-3-4m8 2v-5'
const dibujos=new Map()
export function raton(quieto,tipo='vertical'){
 const id=(quieto?'fijo-':'')+tipo
 if(!dibujos.has(id))dibujos.set(id,dibujar(quieto,tipo))
 return dibujos.get(id)
}
function dibujar(quieto,tipo){
 const rueda=tipo==='central'||tipo==='rueda'
 const derecho=tipo==='derecho'||tipo==='examinar'
 const centra=tipo==='izquierda'?38:tipo==='derecha'?20:['arriba','abajo','vertical','trazo'].includes(tipo)?20:29
 const marca=rueda||tipo==='mirar'||tipo==='soltar'?'':`<path class="botonGuia" transform="scale(${derecho?-1:1} 1)" d="M-10.5-1v-5A10.5 10.5 0 0 1-1-16.45V-12Q-3-11-3-8v4l1 3Z" fill="#ffcf6d" stroke="none"/>`
 const destello=['clic','derecho','soltar','mantener'].includes(tipo)?`<path class="pulsoGuia" transform="scale(${derecho?-1:1} 1)" d="${pulsacion}" stroke="#ffda84"/>`:''
 return `<svg class="ratonGuia${quieto?' fijo':''}" data-gesto="${tipo}" viewBox="0 0 58 52" fill="none" stroke="#fff9e9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${indicaciones[tipo]}">
 ${flechas[tipo]?'<path d="'+flechas[tipo]+'" stroke="#ffd77e"/>':''}
 <g transform="translate(${centra} 26)"><g class="cuerpoGuia">
 <rect x="-11.5" y="-17.5" width="23" height="35" rx="11.5" fill="#153831"/>
 ${marca}<path d="M0-17v5m0 8v4M-11 0h22"/>
 <rect class="ruedaGuia" x="-1.7" y="-12" width="3.4" height="8" rx="1.7" fill="${rueda?'#ffcb61':'#fff9e9'}" stroke="${rueda?'#ffcb61':'none'}"/>
 ${destello}</g></g></svg>`
}
