import subprocess,re,base64,glob,os
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
from fontTools import subset
D=os.path.dirname(os.path.abspath(__file__))+'/';os.chdir(D)
src=''.join(open(f).read() for f in['main.js','core.js','terrain.js','index.src.html','net.js'])
ch=set(c for c in src if ord(c)>=32)|set('ハルミオソラナギリクあいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽっゃゅょぁぃぅぇぉアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポッャュョァィゥェォー0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-/!?')
css=''
os.makedirs('f',exist_ok=True)
for w in(500,700,900):
    out=f'f/{w}.woff2';key=f'f/{w}.txt';k=''.join(sorted(ch))
    if not(os.path.exists(out) and os.path.exists(key) and open(key).read()==k):
        need=set(ch);tmp=[]
        for p in sorted(glob.glob(f'node_modules/@fontsource/zen-maru-gothic/files/zen-maru-gothic-*-{w}-normal*.woff2')):
            f=TTFont(p);m=set(map(chr,f.getBestCmap()))&need
            if not m:continue
            need-=m;s=subset.Subsetter(subset.Options(layout_features=[],hinting=False,notdef_outline=True));s.populate(unicodes=[ord(c) for c in m]);s.subset(f);f.flavor=None;q=f'f/{w}_{len(tmp)}.ttf';f.save(q);tmp.append(q)
        f=Merger().merge(tmp);f.flavor='woff2';f.save(out);open(key,'w').write(k);print(w,'parts',len(tmp),'missing',''.join(sorted(need))[:40])
        for q in tmp:os.remove(q)
    css+=f"@font-face{{font-family:ZM;font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(open(out,'rb').read()).decode()}) format('woff2')}}\n"
subprocess.run(['npx','esbuild','main.js','--bundle','--minify','--format=esm','--target=es2020','--legal-comments=eof','--outfile=out.js','--log-level=warning'],check=True)
h=open('index.src.html').read();h=h.replace('/*CSS*/',open('style.css').read().replace('/*FONT*/',css)).replace('/*JS*/',open('out.js').read().replace('</script','<\\/script'))
open('index.html','w').write(h);print('KB',len(h.encode())//1024)
