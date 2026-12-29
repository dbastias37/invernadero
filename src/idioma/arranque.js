// Se ejecuta en el HTML antes de descomprimir el programa.
export function idiomaInicial(){
 try{
  const codigo=JSON.parse(localStorage.getItem('invernadero.preferencias.v2'))?.idioma
  return codigo==='en'||codigo==='zh-CN'?codigo:'es'
 }
 catch{return 'es'}
}
