const dibujos={
 papelera:'M3 6h18M9 6V3h6v3M5 6l1 14a1.2 1.2 0 0 0 1.2 1h9.6a1.2 1.2 0 0 0 1.2-1l1-14M10 10v7m4-7v7',
 nube:'M6 17a4.5 4.5 0 1 1 0-9 6 6 0 0 1 11.7 1A4 4 0 1 1 18 17Z',
 lluvia:'M6 14a4 4 0 1 1 0-8 6 6 0 0 1 11.7 1A3.5 3.5 0 1 1 18 14ZM7 17l-2 4m8-4-2 4m8-4-2 4',
 libro:'M12 6Q7 3 2 5v14Q7 17 12 20q5-3 10-1V5q-5-2-10 1v14M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 pedidos:'M3 7L12 2l9 5v11l-9 5-9-5ZM3 7l9 5 9-5M12 12v11M7 5l9 5v4',
 sol:'M12 6a6 6 0 1 0 .1 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4',
 hoja:'M12 20Q12 6 19 5M12 17Q11 12 5 11M12 13Q8 2 22 2Q23 14 12 13M11 16Q2 18 2 8Q10 7 11 16M5 21Q12 18 19 21',
 luna:'M19 16A10 10 0 0 1 8 3a10 10 0 1 0 13 13ZM17 2q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5Z',
 caja:'M12 2a10 10 0 1 0 .1 0ZM15 8q-1-2-4-1a2.6 2.6 0 0 0 0 5l2 .4q4 1 2 4-4 2-6-1m3-10v14',
 pausa:'M8 5v14m8-14v14', pantalla:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 musica:'M8 17V6l12-3v11M8 10l12-3M8 17a3 2.5 0 1 0-6 0 3 2.5 0 1 0 6 0M20 14a3 2.5 0 1 0-6 0 3 2.5 0 1 0 6 0',
 mudo:'M9 15a3 3 0 1 0 0 4V6l11-3v12M3 2l19 20',
 tienda:'M3 10v11h18V10M2 10l2-7h16l2 7q-3 4-5 0-2 4-5 0-2 4-5 0-2 4-5 0M8 21v-6h8v6',
 mano:'M5 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-3q3-2 3 1l-4 7q-2 4-7 3-6 0-6-9Z'
}
export const icono=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${dibujos[k]}"/></svg>`
export const rama=`<svg class="rama" aria-hidden="true" viewBox="0 0 60 28" fill="currentColor"><path d="M5 25Q19 7 46 13Q23 12 5 25M23 16Q23 4 8 2Q11 14 23 16M32 13Q33 2 46 1Q43 12 32 13M24 16Q37 14 40 26Q29 26 24 16M51 9L56 14L51 19L46 14Z"/></svg>`
export const filo=`<svg class="filo" viewBox="0 0 240 30" fill="currentColor" aria-hidden="true"><path d="M0 16L74 15L84 16L74 17ZM240 16L166 15L156 16L166 17ZM120 3L125 15L120 24L115 15ZM113 16Q96 18 94 5Q107 6 113 16M127 16Q144 18 146 5Q133 6 127 16M116 19Q101 16 98 25Q109 28 116 19M124 19Q139 16 142 25Q131 28 124 19"/><circle cx="89" cy="16" r="2"/><circle cx="151" cy="16" r="2"/></svg>`
export const pesos=n=>'$'+n.toLocaleString('es-CL')
export const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
