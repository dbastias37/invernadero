import plantas from '../prologo/vitrina.json' with {type:'json'}
import bonsais from '../bonsai/miniaturas.json' with {type:'json'}

export function estampa(k){
 const foto=plantas[k]||bonsais['bonsai.arbol-'+(Number(k.slice(1))-1)]
 return '<img draggable="false" alt="" class="'+(plantas[k]?'mata':'arbolito')+'" src="data:image/webp;base64,'+foto+'">'
}

const lineas={
 libro:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 2v14M5 8l4 1M5 12l4 1M15 9l4-1m-4 5 4-1',
 ramas:'M3 10h4v4H3zm14-7h4v4h-4zm0 14h4v4h-4zM7 12h3q2 0 2-2V7q0-2 2-2h3M9 12h1q2 0 2 2v3q0 2 2 2h3',
 suelta:'M3 5q0-2 2-2h14q2 0 2 2v9l-7 7H5q-2 0-2-2ZM14 21v-5q0-2 2-2h5M7 13q0-6 7-6 0 6-7 6Z',
 buscar:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 cerrar:'M6 6l12 12M6 18 18 6',si:'M4 12l5 5L20 6',
 candado:'M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 4v3',
 brote:'M12 21v-7Q12 4 21 4q0 10-9 10m0 3Q3 17 3 8q9 0 9 9m-5 4h10',
 sol:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 agua:'M12 3C9 8 5 12 5 15a7 7 0 0 0 14 0C19 12 15 7 12 3Zm-3 12c0 2 1 3 3 3',
 atras:'M14 5l-7 7 7 7',sigue:'M10 5l7 7-7 7',subir:'M12 21V4m-6 6 6-6 6 6',
 estrella:'M12 2 15 8.7 22 9.6 17 14.5 18 22 12 18 6 22 7 14.5 2 9.6 9 8.7Z'
}
export const icono=k=>'<svg aria-hidden="true" class="ab-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+lineas[k]+'"/></svg>'
export const tallo='<svg class="ab-tallo" aria-hidden="true" viewBox="0 0 112 58" fill="currentColor"><path d="M2 52Q53 41 97 9M46 38l-4-20m26 8 18 3M25 45l7 4M57 32l3-16" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M43 30Q26 24 30 8q14 4 13 22M58 27Q50 12 65 3q4 14-7 24M78 21Q70 6 87 2q-2 11-9 19M86 16Q93 1 109 7q-6 11-23 9M73 27q22-9 32 4-16 7-32-4M49 37q19-6 29 7-20 4-29-7M24 45q15-5 27 9-17 4-27-9M26 42Q5 37 9 22q17 5 17 20"/></svg>'
