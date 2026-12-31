// Silueta, esmalte y detalles de tinta en una retícula de 40 unidades.
const dibujos={
 cafetera:['M9 4h22v30H9z','M6 4h26v12H6zM5 33h28v4H5z','M11 20h13l2 7q1 5-8 5t-9-5zM24 21h3q6 1 1 7h-2M15 10h8'],
 tazon:['M5 14h23v14q0 7-7 7h-9q-7 0-7-7z','M29 17q14 0 0 11M17 29c-10-6-5-11 0-7 5-4 10 1 0 7Z','M10 10c4-3-3-4 1-7m6 7c4-3-3-4 1-7m6 7c4-3-3-4 1-7'],
 mano:['M12 22V10a2.2 2.2 0 0 1 4.4 0v8V6a2.2 2.2 0 0 1 4.4 0v12V7a2.2 2.2 0 0 1 4.4 0v12-8a2.2 2.2 0 0 1 4.4 0v14q0 5-3 8H15L5 21q-1-5 4-3Z','M14 31h14v5H14Z','M12 22q6 0 7 5m4 6h2'],
 pala:['M9 13 13 9 25 21 21 25Z M5 9Q3 6 7 4l3 1 5 5-5 5Z','M17 26 26 17Q35 19 35 35 20 35 17 26Z','M22 22 30 30M7 10l4-4'],
 regadera:['M12 28 4 15l3-2 8 9M16 16C15 2 29 2 29 16M29 19C40 12 40 31 29 28','M13 16H30L31 33H12Z','M12 19H30M12 30H31M3 16l5-5M18 16v-2h7v2'],
 spray:['M12 6H30V11H22V15H16V11H10V8ZM23 11l4 6','M16 15H22Q21 19 26 23L28 33Q28 36 25 36H12Q9 36 10 32L13 24Q17 20 16 15Z','M15 19H23M14 25H26M11 32H27M33 6l3-2m-3 5h4m-4 3 3 2'],
 balde:['M9 16C9 1 31 1 31 16M16 5h8','M7 16H33L29 34H11Z','M6 14H34V17H6ZM14 21l2 9M10 31h20'],
 saco:['M15 11 12 4l8 2 8-2-3 7Q36 25 32 35H8Q4 25 15 11Z','M20 30Q8 24 15 19L20 22Q22 17 27 17 28 25 20 30Z','M14 10h12M13 13h14M20 29v-6M11 32h18'],
 martillo:['M18 14 23 16 16 35Q11 37 10 33Z','M8 4 14 6 14 8 17 7 27 11Q34 14 35 22L27 17 22 18 13 14 12 12 11 14 5 12Z','M14 6 11 14M15 22l5 2'],
 escoba:['M17 18 27 3 30 5 21 20Z','M12 15 25 22 23 36 3 25Z','M10 19l14 7M8 28l5-6m0 9 4-7m1 10 2-8'],
 tijeras:['M18 21Q5 38 5 28T18 21ZM22 21Q35 38 35 28T22 21Z','M16 23 29 4Q32 13 19 23ZM24 23 11 4Q8 13 21 23Z','M19 19h2'],
 semillero:['M5 8V35M35 8V35M4 18H36M4 34H36','M9 6h9v11H9ZM22 6h9v11H22ZM9 22h9v11H9ZM22 22h9v11H22Z','M10 9h7m6 0h7M10 25h7m6 0h7']
}
export function grabado(id,trazo){
 const d=dibujos[id]
 const arte=d?'<path fill="var(--papel)" d="'+d[0]+'"/><path fill="var(--esmalte)" d="'+d[1]+'"/><path stroke-width="1.45" d="'+d[2]+'"/>':'<path d="'+trazo+'"/>'
 return '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+arte+'</svg>'
}
