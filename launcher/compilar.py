# Construcción cruzada con GCC de x86_64 y binutils con destino i386pep.
from pathlib import Path as P
import os, subprocess as sp,struct as s
src=P(__file__).resolve().parent
os.makedirs(src/'build',exist_ok=True)
os.chdir(src/'build')
def run(cmd):sp.run(cmd.split(),check=True)
def u16(b,i):return s.unpack_from('<H',b,i)[0]
def u32(b,i):return s.unpack_from('<I',b,i)[0]
def set32(b,i,n):s.pack_into('<I',b,i,n)
run('gcc -Os -mabi=ms -maccumulate-outgoing-args -fshort-wchar -fno-asynchronous-unwind-tables -fno-ident -fno-stack-protector -ffreestanding -fpie -c ../inicio.c -o inicio.elf')
run('objcopy -R .note.GNU-stack --rename-section .rodata.str2.2=.rdata -O pe-x86-64 inicio.elf inicio.obj')
# Normalizar referencias PC32 de ELF a REL32 de COFF.
rel=sp.check_output(['readelf','-Wr','inicio.elf'],text=True)
refs={int(x.split()[0],16):x.split() for x in rel.splitlines() if 'R_X86_64_' in x}
b=bytearray(P('inicio.obj').read_bytes())
assert len(refs)==u16(b,52)
for k in range(len(refs)):
 i=u32(b,44)+10*k
 rec=refs[u32(b,i)]
 assert rec[2] in ('R_X86_64_PC32','R_X86_64_PLT32') and rec[-2:]==['-','4']
 s.pack_into('<H',b,i+8,4)
P('inicio.obj').write_bytes(b)
# Bibliotecas de importación. Solo se vinculan los nombres de las API del sistema.
apis={'user32':['MessageBoxW'],'shell32':['SHGetFolderPathW'],'shlwapi':['UrlCreateFromPathW']}
apis['kernel32']=sorted({x.split()[-1] for x in sp.check_output(['nm','-u','inicio.elf'],text=True).splitlines()}-set(sum(apis.values(),[])))
for lib,fs in apis.items():
 P(lib+'.def').write_text('LIBRARY '+lib+'.dll\nEXPORTS\n'+'\n'.join(fs)+'\n')
 P('names.s').write_text('.text\n'+''.join(f'.global {f}\n{f}:\n ret\n' for f in fs))
 run('as names.s -o names.elf')
 run('objcopy -O pe-x86-64 names.elf names.obj')
 run(f'ld -mi386pep --dll -e 0 -o names.stub --out-implib {lib}.a {lib}.def names.obj')
# Recursos PE, agrupados por tipo, ID e idioma.
ico=(src/'icono.ico').read_bytes()
icons={}
group=ico[:6]
for i in range(u16(ico,4)):
 p=6+16*i
 off=u32(ico,p+12)
 icons[i+1]=ico[off:off+u32(ico,p+8)]
 group+=ico[p:p+12]+s.pack('<H',i+1)
resources={3:icons,10:{101:(src/'Invernadero.html').read_bytes()},14:{1:group},24:{1:(src/'inicio.manifest').read_bytes()}}
buf=bytearray()
leaves=[]
def tree(items,depth):
 pos=len(buf)
 buf.extend(s.pack('<IIHHHH',0,0,0,0,0,len(items))+bytes(8*len(items)))
 for i,(k,v) in enumerate(sorted(items.items())):
  dest=len(buf)
  if depth==2:
   leaves.append((dest,v))
   buf.extend(s.pack('<IIII',0,len(v),0,0))
  else:
   tree(v if not depth else {0:v},depth+1)
   dest|=0x80000000
  s.pack_into('<II',buf,pos+16+i*8,k,dest)
tree(resources,0)
for loc,raw in leaves:
 set32(buf,loc,len(buf))
 buf.extend(raw)
 buf.extend(bytes(-len(buf)%4))
P('rec.bin').write_bytes(buf)
run('objcopy -I binary -O pe-x86-64 -B i386:x86-64 --rename-section .data=.rsrc,alloc,load,readonly,data,contents rec.bin rec.obj')
# Referencia absoluta para ofrecer una entrada de reubicación ASLR.
P('base.s').write_text('.data\n.quad start\n')
run('as base.s -o base.elf')
run('objcopy -O pe-x86-64 base.elf base.obj')
run('ld -mi386pep -s --dynamicbase --nxcompat --high-entropy-va --enable-reloc-section --no-insert-timestamp -e start --subsystem windows:6.02 -o Invernadero.exe inicio.obj base.obj rec.obj '+' '.join(lib+'.a' for lib in apis))
exe=bytearray(P('Invernadero.exe').read_bytes())
pe=u32(exe,60)
for i in range(u16(exe,pe+6)):
 o=pe+24+u16(exe,pe+20)+40*i
 if exe[o:o+5]==b'.rsrc':
  rva,ptr=u32(exe,o+12),u32(exe,o+20)
  assert exe[ptr:ptr+len(buf)]==buf and u32(exe,pe+24+112+16)==rva
  for loc,raw in leaves:set32(exe,ptr+loc,u32(buf,loc)+rva)
  break
else:raise ValueError('Falta .rsrc')
set32(exe,pe+24+64,0)
P('../Invernadero.exe').write_bytes(exe)
