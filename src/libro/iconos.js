const trazos={
 catalogo:'<path d="M3 20Q7 10 17 7M6 15C2 4 16 5 21 2c0 15-9 19-15 13Zm4-4 5 1"/>',
 clientes:'<path d="M8 5a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM3 21v-2a9 8 0 0 1 18 0v2ZM9 12l3 4 3-4"/>',
 pedidos:'<path d="m2 7 10-5 10 5-10 5L2 7Zm0 0v10l10 5 10-5V7M12 12v10M7 4.5l10 5V13"/>',
 cultivos:'<path d="m6 15 2 7h8l2-7M5 12h14v3H5Zm7 0C12 6 9 4 3 4q1 7 9 6m0-1q0-7 9-7c-1 6-4 7-9 7Z"/>',
 buscar:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 cerrar:'<path d="M6 6l12 12M18 6 6 18"/>',
 luz:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.5 2.5M17.5 17.5 20 20M4 20l2.5-2.5m11-11L20 4"/>',
 riego:'<path d="M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13Zm-3 13q0 2 2 3"/>',
 atras:'<path d="m14 5-7 7 7 7"/>',
 sigue:'<path d="m10 5 7 7-7 7"/>',
 girar:'<path d="m20 5-.5 6-6-2m6 2a8 8 0 1 0-.5 6M12 8v4l-2 2"/>',
 hoja:'<path d="M12 22V10m0 10c-1-7-4-9-10-9q1 8 10 9Zm0-5c7-1 9-5 10-9-5 0-9 1-10 9Zm0-5C8 7 9 4 12 1q5 5 0 9Z"/>',
 visto:'<path d="m4 13 5 5L20 6"/>',
 luna:'<path d="M20 15A9 9 0 1 1 9 3a9 9 0 0 0 11 12Zm-3-7V2m-3 3h6"/>',
 pluma:'<path d="M2 22 17 7M6 18Q4 4 22 2l-1 6-6 3h5l-5 5H9Z"/>'
}
export function icono(id){
 return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+trazos[id]+'</svg>'
}
export const rama='<svg class="lb-rama" aria-hidden="true" viewBox="0 0 88 36" fill="currentColor"><path d="M87 16Q55 34 4 23" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="M20 25Q19 12 4 13q5 9 16 12m13 1q-2-13-15-17 5 14 15 17m15 0Q42 9 33 7q3 12 15 19m14-3Q59 12 46 6q4 13 16 17m11-4Q62 18 58 4q13 4 15 15m-46 6Q17 35 8 31l19-6m19 1q-8 9-21 8 8-6 21-8m13-3q-6 10-20 13 6-7 20-13m14-4q-7 9-16 12 4-8 16-12"/><circle cx="79" cy="14" r="3"/><circle cx="76" cy="7" r="2"/><circle cx="70" cy="4" r="1.6"/></svg>'
export function filete(){
 return '<span class="lb-filete" aria-hidden="true">'+rama+icono('hoja')+rama+'</span>'
}

// Viñeta de imprenta para el pie de las páginas que tienen pocas anotaciones.
export function exlibris(tienda){
 const ventana='<path d="M-21 0H21L17-8h-34zM-21 0q3.5 7 7 0 3.5 7 7 0 3.5 7 7 0 3.5 7 7 0 3.5 7 7 0 3.5 7 7 0M-18 4v24h36V4M-18 21h36M-14 0l2-8M-7 0l1-8M0 0v-8M7 0 6-8M14 0l-2-8M-11 13l3 7h5l3-7zM-6 13V5m-4 3q4 0 4 4-4 0-4-4m9-2q-4 1-5 5 5 0 5-5M6 21V9m-4 7q4 0 4 4-4 0-4-4m9-3q-4 1-5 5 5 0 5-5M2 7q0-3 4-1 4-2 4 1 1 5-4 2-5 3-4-2"/>'
 const maceta='<path d="M-6 0H6L4 10h-8zM0-1q-1-16 10-20 0 12-10 20Q0-19-10-22q0 16 10 21m0 0q2-10 12-10-3 8-12 10m0 0q-3-11-12-11 1 9 12 11"/>'
 return '<div class="lb-exlibris"><svg aria-hidden="true" viewBox="0 0 324 100" stroke="currentColor" stroke-width="1.15" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
  '<path d="M15 74h294M60 78h167m3 0h15m-5 3h30M100 74V24h124v50m-129-53h134v4H95zM100 21v-9h124v9M95 12h134V8H95zM103 16.5h42m34 0h42M151 16.5h22M148 74V31q14-13 28 0v43m-24 0V33h20v41m-20-12h20m-10-29v29m-9 4h7v5h-7zm11 0h7v5h-7zM95 74V46m-5 1h10v-9H90zm-2-10h14l-7-7zM81 74h13M83 53l-7 21m7-21 6 21M77 71h11m-8-10h6m-7 4h6M55 74q8-15 0-26m0 13q-18 1-13-20-3-13 9-10 15-12 19 6 12 9-1 18-2 8-14 6m9-19-8 11-6-8M238 73v-39m-7 2h14m-10 0q6 9 6 17h-6q1-14 6-17m3-6h-12m36 44q-7-16 0-26m9 0-10 9-5-10m-6 14q-11-5-1-15-6-11 4-15 10-19 21-2 10 0 7 14 8 11-5 14-4 9-26 4"/>'+
  '<g transform="translate(125 41)">'+ventana+'</g><g transform="translate(199 41)">'+ventana+'</g><g transform="translate(32 64)">'+maceta+'</g><g transform="translate(249 64)">'+maceta+'</g>'+
  '<path opacity=".6" d="M106 72h37m38 0h37M105 29h38m38 0h38m-112-2h36m39 0h36M47 51l3 5m-5-7 2 6m20-7-6 9m9-12-7 11m211 0 9-13m-6 14 5-7m-14 13 4 7m-3-9 6 10m-14-11-6-7M55 64l4 6m-4-3 3 5"/>'+
  '<path d="M102 88h23m73 0h23M138 88h48m-134 0h30m160-2h35" stroke-width=".55"/></svg>'+
  '<div><span>Ex libris</span> '+tienda+'</div></div>'
}
