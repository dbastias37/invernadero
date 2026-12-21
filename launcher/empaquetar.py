import sys,gzip,base64,hashlib,re
from pathlib import Path
src=Path(__file__).resolve().parent
game=(Path(sys.argv[1]) if len(sys.argv)>1 else src/'../dist/index.html').read_bytes()
commit=sys.argv[2] if len(sys.argv)>2 else ''
if commit and not re.fullmatch('[0-9a-f]{40}',commit):raise ValueError('Revisión no válida')
assert b'invernadero.campana.' in game and b'id="bancoHTML"' in game and game.strip().endswith(b'</html>')
def b64(b):return base64.b64encode(b).decode()
s=(src/'inicio.html').read_text('utf8').replace('@@JS@@',(src/'launcher.js').read_text('utf8')+'\n'+(src/'github.js').read_text('utf8'))
objeto=hashlib.sha1(('blob %d\0'%len(game)).encode()+game).hexdigest()
s=s.replace('@@REV@@',commit).replace('@@BLOB@@',objeto).replace('@@SHA@@',hashlib.sha256(game).hexdigest())
s=s.replace('@@ICON@@',b64((src/'icono.svg').read_bytes())).replace('@@ART@@',b64((src/'portada.webp').read_bytes())).replace('@@GAME@@',b64(gzip.compress(game,compresslevel=6,mtime=0)))
(src/'Invernadero.html').write_bytes(s.encode())
