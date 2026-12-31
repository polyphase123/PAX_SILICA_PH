"""Presses every button on every page in several cases, opens every building and every data center, checks that every control is explained, that screens repaint and that nothing overflows. Needs playwright."""
import time,os
from playwright.sync_api import sync_playwright
P='file://'+os.path.abspath(__file__).rsplit('/',2)[0]+'/index.html'; F=0
AUD="()=>{const o=[];for(const e of document.querySelectorAll('#pb button,#pb a,#pb input,#pb .val,#top button,#top input,#views button,#tog button,#nav button,#begin button')){if(e.id==='dq')continue;const i=e.closest('[data-i]');if(!i||!Info.text(i.dataset.i))o.push((e.dataset.a||e.dataset.r||e.dataset.s||e.id||e.className)+'/'+(i&&i.dataset.i))}return [...new Set(o)]}"
BAD="/NaN|undefined|Infinity|null|\\[object/"
with sync_playwright() as pw:
    A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']; b=pw.chromium.launch(args=A)
    pg=b.new_page(viewport={'width':1200,'height':760}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' else None); pg.goto(P); pg.wait_for_function('SIM.v',timeout=60000); time.sleep(2)
    m=pg.evaluate(AUD); pg.evaluate("document.querySelector('#begin').hidden=true;SIM.t.play=false;SIM.v.r.setPixelRatio(.3);SIM.v.adapt=()=>{};SIM.v.r.shadowMap.enabled=false;SIM.v.post=null"); ids=pg.evaluate("Object.keys(SIM.PG)"); print(len(ids),'pages',m or '')
    for i in ids:
        pg.evaluate("i=>SIM.open(i,true)",i); pg.evaluate("i=>{if(i==='dcs')SIM.act('dc:VSR')}",i); m=pg.evaluate(AUD)
        if m: F+=1; print('NOT EXPLAINED',i,m)
    for s in ('one','over','full','nuke','zero'):
        if s=='zero': pg.evaluate("SIM.set({fabs:0,packs:0,dc:0,pop:0,wells:0,pond:0,ground:0,batt:0,gas:0,smr:0,grid:0,float:0})")
        else: pg.evaluate("s=>SIM.act('pre:'+s)",s)
        n=0
        for i in ids:
            r=pg.evaluate("""([i,z])=>{const S0=Object.assign({},SIM.p);SIM.open(i,true);let n=0,t='';const chk=()=>{const q=/NaN|undefined|Infinity|\\bnull\\b|\\[object/.exec(document.body.innerText);if(q&&!t)t=q[0]};chk();for(const a of [...new Set([...document.querySelectorAll('[data-a]')].filter(q=>!q.closest('[hidden]')).map(q=>q.dataset.a))]){if(/^(reset|wide)$|^pre:|^dc:/.test(a))continue;SIM.act(a);n++;chk();document.querySelector('#begin').hidden=true;if(SIM.page!==i)SIM.open(i,true)}for(const q of document.querySelectorAll('#pb input:not(#dq)')){n++;if(q.type==='range')for(const v of [q.min,q.max]){q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}));chk()}else{q.click();chk();q.click()}}SIM.set(S0);SIM.t.play=false;return [n,t]}""",[i,s]); n+=r[0]
            if r[1]: F+=1; print('TEXT',s,i,r[1])
        time.sleep(1); print(s,'pressed',n,er[:3]); F+=len(er); er.clear()
    pg.evaluate("SIM.act('reset')"); k=pg.evaluate("Object.keys(DATA.IN)")
    for a in k:
        pg.evaluate("a=>SIM.act('in:'+a)",a); time.sleep(1.5); q=pg.evaluate("a=>[SIM.v.inside===a,SIM.v.L.filter(l=>l.k===a).length,[...document.querySelectorAll('.lb.pt')].filter(e=>e.style.display!=='none').length]",a)
        if not q[0] or q[1]<3 or q[2]<1: F+=1; print('INSIDE',a,q)
    print(len(k),'cutaways open')
    D=pg.evaluate("DATA.DC.map(d=>[d[0],d[8]])")
    for a,sh in D:
        n=pg.evaluate("a=>{SIM.act('dc:'+a);return [SIM.v.G.dc.children.length,!!Centers.F[Centers.ROW[a][8]],SIM.v.opt.mode]}",a)
        if n[0]<2 or not n[1] or n[2]!='dc': F+=1; print('DATA CENTER',a,n)
    time.sleep(1); print(len(D),'data center models',er[:3]); F+=len(er); er.clear()
    bad=pg.evaluate("DATA.DC.filter(d=>!(d[4]>4.5&&d[4]<21.5&&d[5]>116&&d[5]<127.5)||!SIM.v.pins[d[0]]).map(d=>d[0])"); F+=len(bad); print('pins',bad or 'OK')
    off=pg.evaluate("""()=>{const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};return DATA.DC.filter(d=>!COAST.some(P=>inP(P,d[5],d[4]))).map(d=>d[1])}"""); print('pins drawn in the sea (coast is coarse):',off)
    pg.evaluate("SIM.act('reset');SIM.t.play=true;SIM.act('in:room')"); time.sleep(2); a=pg.evaluate("SIM.v.ctl.n"); time.sleep(6); c=pg.evaluate("SIM.v.ctl.n"); print('control room repaints in 6 s',c-a); F+=c-a<4; F+=len(er); print(er[:3])
    for l in pg.evaluate("[...new Set([...DATA.SRC.map(s=>s[1]),...DATA.POD.map(s=>s[4])])]"):
        if not l.startswith('https://') and not l.startswith('http://'): F+=1; print('LINK',l)
    b.close(); b=pw.chromium.launch(args=A)
    for w,h in ((1920,1000),(1440,820),(1180,820),(1024,700),(820,1180),(390,844),(360,640),(320,568),(844,390)):
        pg=b.new_page(viewport={'width':w,'height':h}); pg.goto(P); pg.wait_for_function('SIM.v',timeout=60000); time.sleep(1); o=[]
        if pg.evaluate("(()=>{const b=document.querySelector('#begin'),l=[...b.querySelectorAll('button')].pop().getBoundingClientRect();return l.bottom>innerHeight+1&&b.scrollHeight<=b.clientHeight})()"): o.append('begin card cut')
        if pg.evaluate("[...document.querySelectorAll('#top .b,#top .mw,#top input,#status')].some(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)})"): o.append('top bar')
        q=pg.evaluate("(()=>{const L=[...document.querySelectorAll('#top>*,#top .b')].filter(e=>e.offsetWidth).map(e=>[e.id||e.className,e.getBoundingClientRect(),e]);for(const a of L)for(const b of L)if(a!==b&&!a[2].contains(b[2])&&!b[2].contains(a[2])&&a[1].left<b[1].right-2&&a[1].right>b[1].left+2&&a[1].top<b[1].bottom-2&&a[1].bottom>b[1].top+2)return a[0]+' x '+b[0];return ''})()")
        if q: o.append('overlap '+q)
        pg.evaluate("document.querySelector('#begin').hidden=true;SIM.t.play=false")
        for i in ids:
            q=pg.evaluate("i=>{SIM.open(i,true);if(i==='dcs')SIM.act('dc:STF');return document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll('#pb *')].some(e=>{const r=e.getBoundingClientRect(),p=document.querySelector('#pb').getBoundingClientRect();return r.width&&r.right>p.right+2})}",i)
            if q: o.append(i)
        print(w,h,o or 'OK'); F+=len(o); pg.close()
    print('FAILED %d'%F if F else 'ALL PASSED'); b.close()
