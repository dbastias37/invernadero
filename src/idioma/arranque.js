// Se ejecuta en el HTML antes de descomprimir el programa.
export function idiomaInicial(){
 try{return JSON.parse(localStorage.getItem('invernadero.preferencias.v2'))?.idioma==='en'?'en':'es'}
 catch{return 'es'}
}
