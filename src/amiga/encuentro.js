// En campañas anteriores a la escena, la apertura ya había presentado a Amiga.
export function enCasa(e){
 const fase=e?.mundo?.prologo?.amiga?.fase
 return fase?['caricia','foto','correo','enviado','respuesta'].includes(fase):!!e?.restaurada
}

export const cartaAmiga=[
 '¡Cata, ya tuve mi primera clienta!',
 'Escuché unos golpecitos en la puerta y ahí estaba esta gatita hermosa. Apenas le abrí, entró como si conociera cada rincón.',
 'Les pregunté a los vecinos y me contaron que siempre venía a jugar a la florería. Parece que estaba esperando que alguien volviera a abrirle.',
 'Le puse Amiga. Se va a quedar conmigo. Mira esa carita… ¿cómo le iba a decir que no?'
]
export const respuestaCata='¡Mira esos bigotes! Me encanta que le hayas puesto Amiga. Tú abriste la florería y ella volvió a su casa. Dale una caricia de mi parte, ¿ya?'
