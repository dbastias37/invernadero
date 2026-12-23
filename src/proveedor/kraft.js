// Q-Express · dist/marca/materiales.js. Mismo generador, semilla y resolución.
// Una baldosa de 60 cm. La escena comparte un único mapa entre los bultos.
const suavizar = t => t * t * (3 - 2 * t);

function aleatorio(x) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// El último intervalo de la retícula interpola hacia la primera muestra.
function ruido(nx, ny, semilla) {
  const valores = new Float32Array(nx * ny);
  for (let i = 0; i < valores.length; i++) {
    valores[i] = 2 * aleatorio(semilla + i) - 1;
  }
  return function (u, v) {
    const x = u * nx, y = v * ny;
    const i = Math.floor(x), j = Math.floor(y);
    const a = suavizar(x - i), b = suavizar(y - j);
    const k = (i + 1) % nx, l = ((j + 1) % ny) * nx, p = j * nx;
    const arriba = valores[p + i] * (1 - a) + valores[p + k] * a;
    const abajo = valores[l + i] * (1 - a) + valores[l + k] * a;
    return arriba * (1 - b) + abajo * b;
  };
}


export function kraft(ctx,n){
 const semilla=37
  let capa = 0;
  function campo(x, y) {
    const clave = semilla ^ Math.imul(++capa, 0x9e3779b9);
    return ruido(Math.min(x, n / 2), Math.min(y, n / 2), clave);
  }

  const fino = campo(240, 240);
 const papel=campo(9,9),fibra=campo(42,192)
 const imagen=ctx.createImageData(n,n),datos=imagen.data
 let p=0
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=(j+.5)/n
  const luz=3.1*papel(u,v)+3.4*fibra(u,v)+3.3*fino(u,v)
  datos[p++]=188+luz;datos[p++]=146+luz;datos[p++]=99+luz;datos[p++]=255
 }
 ctx.putImageData(imagen,0,0)
}
