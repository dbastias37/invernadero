// Se eliminan sólo los acentos latinos. Recomponer antes de equiparar los dos
// silabarios conserva la diferencia entre は, ば y ぱ y entre か y が.
export const filtrar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC')
 .toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae')
 .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
