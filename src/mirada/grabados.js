// El sufijo identifica cada etiqueta aunque ambas estén montadas en el visor.
export const ojal=zona=>`<svg class="ojal" viewBox="0 0 204 26" aria-hidden="true"><g id="iv-ojal-${zona}">
     <path d="M1 13h32m-1 0q22 3 52 0" fill="none" stroke="#956e35" stroke-width="1.5"/>
     <path d="M36 13q10 1 13 8q-9 0-13-8m9 0Q32 12 31 5q8 1 14 8m7 1q10 2 11 8q-8 0-11-8m8-1Q48 11 47 4q8 1 13 9m5 1q10 1 13 6q-8 1-13-6m10-1Q64 11 63 5q8 1 12 8" fill="#38604c"/></g>
     <use href="#iv-ojal-${zona}" transform="translate(204 0) scale(-1 1)"/>
     <circle cx="102" cy="13" r="10.7" fill="#81562c"/><circle cx="102" cy="13" r="9" fill="#e1ac59"/><circle cx="102" cy="13" r="6" fill="#352f1f"/>
    </svg>`
const lavanda=`<svg class="grabado" viewBox="0 0 100 112" aria-hidden="true">
     <defs>
      <g id="iv-lav">
       <path d="M0 0Q6-43 0-91M2-10q2-12 14-24M2-25q-1-8-13-18" fill="none" stroke="#466149" stroke-width="1.65"/>
       <path d="M3-10Q4-27 18-36Q15-22 3-10M1-24Q-12-34-11-46Q-2-41 1-24M3-35Q5-47 13-51Q11-40 3-35M0-5Q-11-12-14-26Q-5-23 0-5" fill="#56754d"/>
       <g id="iv-floret" fill="#755385" stroke="#493253" stroke-width=".7"><path d="M1-51Q-8-62-5-64Q-1-67 1-60Q3-68 7-65Q11-61 1-51Z"/><path d="M1-53Q-4-67 1-66Q7-66 1-53Z" fill="#aa8ab8"/></g>
       <use href="#iv-floret" transform="translate(1 -10)"/><use href="#iv-floret" transform="translate(0 -20)"/><use href="#iv-floret" transform="translate(.7 -36) scale(.8)"/><use href="#iv-floret" transform="translate(-.2 -56) scale(.58)"/>
      </g>
     </defs>
     <use href="#iv-lav" transform="translate(45 107) rotate(-17) scale(.9)"/><use href="#iv-lav" transform="translate(46 110) rotate(7) scale(1.06)"/><use href="#iv-lav" transform="translate(46 107) rotate(31) scale(.79)"/>
    </svg>`
const planta=trazo=>'<svg class="grabado" viewBox="0 0 100 112" aria-hidden="true">'+trazo+'</svg>'
const girar=(n,forma)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' 50 52)">'+forma+'</g>').join('')
const hojas=planta(`
 <path fill="none" stroke="#375b38" stroke-width="3" d="M29 103Q39 66 64 29"/>
 <path fill="#507447" d="M33 88Q8 75 11 44Q35 54 33 88M37 82Q56 56 84 69Q64 93 37 82M48 58Q27 50 28 19Q53 31 48 58M52 54Q70 28 94 41Q81 59 52 54M58 40Q53 12 82 4Q86 24 58 40"/>
 <path stroke="#c8c88a" fill="none" d="M15 52L32 83M42 81L75 71M33 26L46 53M55 53L84 43M61 35L78 11"/>`)
const roseta=planta(`
 <g stroke="#48654e" fill="#789981" stroke-width="1.3">${girar(9,'<path d="M50 53Q23 44 50 5Q76 40 50 53Z"/>')}</g>
 <g stroke="#52725c" fill="#9bb68a" transform="rotate(20 50 52)">${girar(7,'<path d="M50 53Q30 45 50 20Q70 44 50 53Z"/>')}</g>
 <g fill="#5b815e">${girar(6,'<path d="M50 53Q36 44 50 32Q64 44 50 53Z"/>')}</g><circle cx="50" cy="52" r="6" fill="#d6d18f"/>`)
const flor=planta(`
 <g fill="currentColor" stroke="#754d32" stroke-width="1.2">${girar(12,'<path d="M50 53C9 0 90 0 50 53Z"/>')}</g>
 <circle cx="50" cy="52" r="16" fill="#704125" stroke="#c78a37" stroke-width="3"/><circle cx="50" cy="52" r="10" stroke="#edbf55" stroke-width="6" stroke-dasharray="1.4 5" fill="none"/>`)
const frutos=planta(`
 <path d="M18 54Q61 69 65 9M40 53Q50 54 61 67" fill="none" stroke="#43623b" stroke-width="3"/>
 <path fill="#567945" d="M62 29Q37 33 27 7Q56 4 62 29M59 35Q72 15 96 26Q84 45 59 35"/>
 <g fill="currentColor" stroke="#915437" stroke-width="1.4"><circle cx="28" cy="65" r="22"/><circle cx="65" cy="80" r="22"/></g>
 <path fill="#476136" d="M28 44l-14 5 10 1 3 10 4-10 11-1ZM65 58l-14 5 10 1 3 10 4-10 11-1Z"/>
 <path stroke="#ffedbb" d="M12 67q1 6 6 9M49 82q1 6 6 9" stroke-width="3" fill="none"/>`)
const cactus=planta(`
 <path fill="#73945b" stroke="#395738" stroke-width="2" d="M37 102V78Q7 76 8 48C9 32 24 32 25 48Q25 61 37 61V30C38 9 63 9 64 30V51Q77 51 77 38C77 24 92 24 92 38Q92 69 63 69V102Z"/>
 <path d="M46 100V28M56 100V28M17 44Q16 67 38 70M63 61Q85 59 85 36" stroke="#d7db86" stroke-dasharray="3 3" stroke-width="2" fill="none"/>
 <path d="M43 18Q20 9 33 5Q46 0 46 12Q59-1 58 11Q57 18 43 18Z" fill="#b85848"/>`)
export function grabado(e,zona){
 if(e.clave==='O021')return lavanda.replaceAll('iv-lav','iv-lav-'+zona).replaceAll('iv-floret','iv-floret-'+zona)
 if(e.clave==='X001'||/Suculentas|Crasas/.test(e.grupo))return roseta
 if(e.grupo.startsWith('Cactus'))return cactus
 if(e.clave==='F030'||e.grupo==='Frutos'||e.frutal)return frutos
 if(e.clave==='O001'||e.clave==='O002'||e.grupo.startsWith('Flores'))return flor
 return hojas
}
