// El correo usa las mismas operaciones en la prueba de escritorio y la compartida.
// Las marcas ? de las consultas son siempre parámetros, nunca datos del jugador.
const esquema=`
 CREATE TABLE IF NOT EXISTS perfiles(
  id TEXT PRIMARY KEY,nombre TEXT NOT NULL,frase TEXT NOT NULL,avatar INTEGER NOT NULL,
  llave TEXT UNIQUE,google TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS sesiones(token TEXT PRIMARY KEY,yo TEXT REFERENCES perfiles,vence BIGINT);
 CREATE TABLE IF NOT EXISTS invitaciones(huella TEXT PRIMARY KEY,yo TEXT UNIQUE NOT NULL REFERENCES perfiles);
 CREATE TABLE IF NOT EXISTS relaciones(
  a TEXT REFERENCES perfiles,b TEXT REFERENCES perfiles,solicita TEXT REFERENCES perfiles,
  PRIMARY KEY(a,b),CHECK(a<b));
 CREATE TABLE IF NOT EXISTS bloqueos(autor TEXT REFERENCES perfiles,otro TEXT REFERENCES perfiles,PRIMARY KEY(autor,otro));
 CREATE TABLE IF NOT EXISTS cartas(
  id TEXT PRIMARY KEY,op TEXT,autor TEXT REFERENCES perfiles,destino TEXT REFERENCES perfiles,
  asunto TEXT,cuerpo TEXT,fecha BIGINT,leida BIGINT,planta TEXT,estado TEXT,recibo TEXT,UNIQUE(autor,op));
 CREATE INDEX IF NOT EXISTS recibidas ON cartas(destino,estado,fecha);
 CREATE INDEX IF NOT EXISTS enviadas ON cartas(autor,estado,fecha);
 CREATE TABLE IF NOT EXISTS ejemplares(uid TEXT PRIMARY KEY,titular TEXT REFERENCES perfiles,carta TEXT REFERENCES cartas);
`

export async function escritorio(archivo){
 const {DatabaseSync}=await import('node:sqlite')
 const db=new DatabaseSync(archivo)
 db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;'+esquema)
 const consultas={
  uno:(sql,...args)=>db.prepare(sql).get(...args),
  lista:(sql,...args)=>db.prepare(sql).all(...args),
  ejecutar:(sql,...args)=>db.prepare(sql).run(...args)
 }
 let cola=Promise.resolve()
 function transaccion(accion){
  const promesa=cola.then(async()=>{
   db.exec('BEGIN IMMEDIATE')
   try{
    const r=await accion(consultas)
    db.exec('COMMIT')
    return r
   }catch(err){db.exec('ROLLBACK');throw err}
  })
  cola=promesa.catch(()=>{})
  return promesa
 }
 return {transaccion,comprobar:()=>db.exec('SELECT 1'),cerrar:()=>cola.then(()=>db.close())}
}

export async function compartida(url){
 if(!url)throw Error('Falta la base de datos compartida.')
 const {Pool}=await import('pg')
 const pool=new Pool({connectionString:url,max:4,connectionTimeoutMillis:4000,
  statement_timeout:6000,idle_in_transaction_session_timeout:8000})
 pool.on('error',()=>console.error('Se perdió una conexión inactiva del correo.'))
 try{await pool.query(esquema)}catch(e){await pool.end();throw e}
 async function transaccion(accion){
  const c=await pool.connect()
  const ejecutar=(sql,...args)=>{
   let i=0
   return c.query(sql.replaceAll('?',()=>'$'+(++i)),args)
  }
  async function lista(sql,...args){
   const {rows,fields}=await ejecutar(sql,...args)
   // pg entrega BIGINT como texto. Los milisegundos y recuentos caben en Number.
   for(const f of fields)if(f.dataTypeID===20)
    for(const fila of rows)if(fila[f.name]!=null)fila[f.name]=Number(fila[f.name])
   return rows
  }
  const uno=async(...args)=>(await lista(...args))[0]
  let rota=false
  try{
   await c.query('BEGIN')
   // Beta pequeña. Ordenar los cambios de dueño y el primer uso de pases
   // entre instancias, incluso cuando coinciden dos despliegues.
   await c.query('SELECT pg_advisory_xact_lock(48839031)')
   const r=await accion({uno,lista,ejecutar})
   await c.query('COMMIT')
   return r
  }catch(err){
   try{await c.query('ROLLBACK')}catch{rota=true}
   throw err
  }finally{c.release(rota)}
 }
 return {transaccion,comprobar:()=>pool.query('SELECT 1'),cerrar:()=>pool.end()}
}
