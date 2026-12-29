// En los lienzos no interviene el motor de composición de texto del navegador.
// En chino y japonés se puede cortar entre caracteres, pero la puntuación va pegada a su
// palabra y las cantidades, teclas y nombres latinos se leen como una unidad.
export function ajustarLineas(b,texto,ancho,max=Infinity){
 const s=texto.trim()
 const oriental=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(s)
 const partes=oriental?s.match(/[“《「『（]?(?:[\p{Script=Latin}\d%$°._&+-]+|.)[”。，！？、：；）》」』…ーっゃゅょッャュョ]*/gu):s.split(/\s+(?![!?;:»])/u)
 const lineas=[]
 for(const p of partes){
  const anterior=lineas.at(-1)
  const nueva=anterior+(oriental?'':' ')+p
  if(anterior&&(lineas.length===max||b.measureText(nueva).width<=ancho))lineas[lineas.length-1]=nueva
  else if(p.trim())lineas.push(p)
 }
 return lineas.map(l=>l.trim())
}
