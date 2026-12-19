"""Build a Windows x64 console launcher using GNU as + objcopy (Linux).
No external libraries or SDKs are used. This builds only the launcher;
the application itself continues to run in the installed Node.js runtime.
"""
import pathlib, subprocess, tempfile, struct
P=pathlib.Path(__file__).resolve().parent
def run(*a,**kw):return subprocess.check_output(a,**kw)
def align(n,a): return (n+a-1)//a*a
with tempfile.TemporaryDirectory() as d:
    d=pathlib.Path(d)
    texts={'commandline':'node.exe "hayate.cjs"'}
    (d/'strings.inc').write_text('\n'.join(k+': .short '+','.join(str(ord(c)) for c in text)+',0' for k,text in texts.items())+'\n')
    run('as','--64','-I',str(d),'-o',str(d/'stub.o'),str(P/'launcher.S'))
    run('objcopy','-O','binary','-j','.text',str(d/'stub.o'),str(d/'stub.bin'))
    symbols={}
    for l in run('nm','-n',str(d/'stub.o')).decode().splitlines():
        a=l.split()
        if len(a)==3:symbols[a[2]]=int(a[0],16)
    raw=(d/'stub.bin').read_bytes()
    assert not run('objdump','-r',str(d/'stub.o')).decode().split('RELOCATION RECORDS FOR')[1:]
    code,data=raw[:4096],raw[4096:]
    assert symbols['entry']==0 and symbols['import_desc']>=4096
    # DOS stub, COFF, PE32+ optional header, two sections.
    dos=bytearray(0x80);dos[:2]=b'MZ';struct.pack_into('<I',dos,0x3c,0x80)
    pe=bytearray(b'PE\0\0')
    pe+=struct.pack('<HHIIIHH',0x8664,3,0,0,0,0xf0,0x0022) # executable, large address aware
    reloc_target=0x1000+symbols['relocation_target']
    reloc=struct.pack('<IIHH',reloc_target&~4095,12,0xA000|(reloc_target&4095),0)
    reloc_rva=align(0x2000+len(data),4096)
    opt=bytearray(0xf0)
    base=0x140000000
    struct.pack_into('<HBBIIIIIQII',opt,0,0x20b,1,0,align(len(code),512),align(len(data),512)+align(len(reloc),512),0,0x1000,0x1000,base,4096,512)
    struct.pack_into('<HHHHHHI',opt,40,6,0,0,0,6,0,0)
    struct.pack_into('<IIIHH',opt,56,align(reloc_rva+len(reloc),4096),512,0,3,0x0160) # console subsystem, NX compatible
    struct.pack_into('<QQQQII',opt,72,0x100000,0x1000,0x100000,0x1000,0,16)
    def directory(i,a,b):struct.pack_into('<II',opt,112+i*8,a,b)
    directory(1,0x1000+symbols['import_desc'],symbols['import_end']-symbols['import_desc'])
    directory(5,reloc_rva,len(reloc))
    directory(12,0x1000+symbols['iat_start'],symbols['iat_end']-symbols['iat_start'])
    pe+=opt
    def section(name,buf,rva,offset,flags):
        return struct.pack('<8sIIIIIIHHI',name.ljust(8,b'\0'),len(buf),rva,align(len(buf),512),offset,0,0,0,0,flags)
    pe+=section(b'.text',code,0x1000,512,0x60000020)
    pe+=section(b'.data',data,0x2000,512+align(len(code),512),0xC0000040)
    pe+=section(b'.reloc',reloc,reloc_rva,512+align(len(code),512)+align(len(data),512),0x42000040)
    assert len(dos)+len(pe)<=512
    output=(bytes(dos)+bytes(pe)).ljust(512,b'\0')+code.ljust(align(len(code),512),b'\0')+data.ljust(align(len(data),512),b'\0')+reloc.ljust(align(len(reloc),512),b'\0')
    (P.parent/'HAYATE.exe').write_bytes(output)
    print('Built HAYATE.exe',len(output),'bytes')
