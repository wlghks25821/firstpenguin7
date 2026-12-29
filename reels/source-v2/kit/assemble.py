import re,base64,json
B='voice/';src=open(B+'3sln-donki-lle-voice-multi-0.1.1/package/voice.js').read()
d=json.loads(src[src.index('export default')+14:].strip().rstrip(';'))
for n,f in d['files'].items():
    out=b''
    for p in f['parts']:
        m=re.fullmatch(r'@3sln/(donki-lle-voice-multi(?:-\d)?)@0.1.1/c/(\d+\.js)',p)
        t=open(f'{B}3sln-{m[1]}-0.1.1/package/c/{m[2]}').read()
        out+=base64.b64decode(t[t.index('"')+1:t.rindex('"')])
    assert len(out)==f['size'],n
    open('model/'+n,'wb').write(out)
print('ok')
