// Test w Chrome lub Edge bez okna: node tests/przegladarka.cjs [część...]
// Części działają równolegle. SHOTS=katalog zapisuje zrzuty ekranu, STRONA=adres sprawdza wersję w sieci.
const path = require('path');
const { open, wait } = require('../tools/chrome.cjs');
const DIST = path.join(__dirname, '..', 'dist');
const RICH = `S.all=S.voy=3e14;S.run=4e10;S.bank=5e9;S.yz=60;S.sh=60;S.st.baths=4;S.st.taps=6000;S.st.turns=30000;
  SHOP.slice(0,12).forEach((x,i)=>S.cnt[x.i]=60-i*4);FR.forEach((f,i)=>i<9&&(S.fr[f.id]=1+i%5));U.slice(0,20).forEach(u=>S.up[u.id]=1);restart();medals();ui(true);save();`;
const OLD = { v: 1, bank: 5e6, run: 2e13, all: 9e13, cnt: [60, 50, 40, 30, 20, 10, 5, 4, 3, 2, 1, 0, 0], up: { capy0: 1 }, ach: { a_capy1: 1 }, yz: 38, ys: 12, yu: { start: 1 }, skin: 'yuzu', hat: 'straw', sk: { yuzu: 1, h_straw: 1 }, q: [], ql: 3, sfx: false, mus: true, st: { taps: 900, turns: 5000, baths: 2 } };
const center = (q) => `(()=>{const r=document.querySelector(${JSON.stringify(q)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`;
const parts = {
  async gra(b, ok) {
    const t = await b.tab(1280, 720);
    const hit = async (q) => t.click(...(await t.ev(center(q))));
    for (let i = 0; i < 20; i++) await hit('#spin');
    ok((await t.ev('S.st.taps')) === 20, '20 kliknięć myszą');
    ok((await t.ev('S.bank')) >= 20 && (await t.ev('rpm')) > 0, 'są pomarańcze, spinner się kręci');
    await hit('#b-capy');
    ok((await t.ev('S.cnt[0]')) === 1, 'kupiona pierwsza kapibara');
    await t.ev('document.activeElement.blur()');
    await t.key(' ', 'Space', 32);
    ok((await t.ev('S.st.taps')) === 21, 'spacja też stuka');
    // przed zakupem widać, co się kupuje
    ok(await t.ev(`(()=>{S.fr={};openTab('crew');const l=[...document.querySelectorAll('#flist .item')];return l.length===FR.length&&l.every(e=>e.querySelector('svg').getBoundingClientRect().width>30&&e.querySelector('b').getBoundingClientRect().height<30)})()`), 'niezaproszone zwierzaki mają obrazek i zwykły kafelek');
    ok(await t.ev(`CATS.every(c=>{sub.look=c.k;openTab('look');return [...document.querySelectorAll('#cos button')].every(b=>{const g=b.querySelector('svg,.mini');return g.getBoundingClientRect().width>30&&getComputedStyle(g).filter==='none'})})`), 'w szafie widać wygląd każdej rzeczy');
    await t.ev(RICH);
    await t.ev(`openTab('ups')`);
    await hit('#buyall');
    ok(await t.ev('!avail().some(u=>u.cost<=S.bank)'), 'kup wszystko kupuje do końca');
    await t.ev('energy=1;hud()');
    await hit('#fever');
    ok(await t.ev('buffs.fever>0 && S.st.fever===1'), 'kapiszał z myszy');
    await t.ev('spawnGold()');
    await wait(100);
    await t.ev(`$('gold').style.animation='none'`);
    await hit('#gold');
    ok((await t.ev('S.st.gold')) === 1 && (await t.ev(`$('gold').hidden`)), 'złota pomarańcza złapana raz');
    await t.ev(`rain(4)`);
    await wait(900);
    await t.ev(`document.querySelectorAll('.drop').forEach(d=>d.dispatchEvent(new PointerEvent('pointerdown',{clientX:300,clientY:300})))`);
    ok((await t.ev('S.st.drops')) > 0, 'owoce z deszczu da się łapać');
    await t.ev(`S.q[0].p=S.q[0].n;openTab('quests')`);
    const sh = await t.ev('S.sh');
    await hit('[data-q="0"]');
    ok((await t.ev('S.sh')) >= sh + 2 && (await t.ev('S.q.length')) === 3, 'zadanie daje muszelki i pojawia się nowe');
    await t.ev(`sub.look='hat';S.sh=100;openTab('look')`);
    await hit('[data-k="wreath"]');
    ok((await t.ev('S.hat')) === 'wreath' && (await t.ev('S.sh')) === 95, 'wianek kupiony i założony');
    await hit('[data-k="space"]');
    ok((await t.ev('S.hat')) === 'wreath', 'zablokowanej czapki nie da się założyć');
    for (const c of await t.ev('CATS.map(c=>c.k)'))
      ok(await t.ev(`(()=>{const c=CATS.find(c=>c.k==='${c}');for(const x of c.list){S.${c}=x.id;dress();hud()}S.${c}=c.list[0].id;dress();return true})()`), 'wszystkie rzeczy da się założyć: ' + c);
  },
  async postep(b, ok) {
    const t = await b.tab(1280, 720);
    const hit = async (q) => t.click(...(await t.ev(center(q))));
    // czeka, aż okienko się otworzy i skończy animację, także na wolnym komputerze
    const yes = async () => {
      for (let i = 0; i < 100 && !(await t.ev(`$('dlg').open&&!$('dlg').getAnimations().some(a=>a.playState==='running')`)); i++) await wait(50);
      await hit('#dlgY');
    };
    await t.ev(RICH);
    await t.ev(`S.voy=1e17;S.yz=0;dirty=true;openTab('crew')`);
    await t.ev(`document.querySelector('#p-crew [data-f="'+FR[9].id+'"]').click()`);
    ok((await t.ev('S.fr[FR[9].id]')) === 1 && (await t.ev(`document.querySelectorAll('.pal').length`)) === 10, 'nowa przyjaciółka na stawie');
    await t.ev(`openTab('bath')`);
    await hit('#bathgo');
    await yes();
    ok((await t.ev('S.yz')) > 200 && (await t.ev('S.cnt.every(n=>n<=20)')) && (await t.ev('S.fr[FR[9].id]')) === 1, 'kąpiel: yuzu jest, budynki znikają, przyjaciele zostają ' + (await t.ev('S.yz+" "+S.cnt')));
    await t.ev(`sub.bath='yuzu';openTab('bath')`);
    await hit('[data-y="nest"]');
    ok(await t.ev('S.yu.nest===1&&S.ys===4'), 'zakup za yuzu');
    await wait(2500);
    await t.ev(`sub.bath='chals';openTab('bath')`);
    await hit('[data-c="quiet"]');
    await yes();
    const v = await t.ev('S.bank=0;tap(100,100);S.st.taps');
    ok((await t.ev('S.ch')) === 'quiet' && v > 0 && (await t.ev('tapV()')) === 0 && !(await t.ev(`$('chal').hidden`)), 'wyzwanie trwa, stuknięcia nic nie dają');
    await t.ev('S.run=2e12;medals()');
    ok(await t.ev(`S.chd.quiet===1&&S.ch===''`), 'wyzwanie zaliczone');
    await t.ev(`sub.bath='stars';openTab('bath')`);
    const g = await t.ev('starGain()');
    await hit('#tripgo');
    await yes();
    ok(g > 0 && (await t.ev('S.str')) === g && (await t.ev('S.yz')) === 0 && !(await t.ev('S.yu.nest')) && (await t.ev('S.chd.quiet')) === 1, 'rejs: gwiazdy są, yuzu znika, wyzwania zostają');
    await t.ev(`openTab('bath')`);
    await wait(2500);
    await hit('[data-x="paws"]');
    ok(await t.ev('S.stu.paws===1'), 'zakup za gwiazdy');
    await t.ev('S.stu.catch=1;S.stu.auto=1;S.stu.clerk=1;S.stu.pack=1;S.stu.diary=1;S.up.bear0=1;S.up.tap0=1;freshRun()');
    ok(await t.ev('S.up.bear0===1&&!S.up.tap0&&S.cnt[0]===20&&S.cnt[13]===20'), 'pamiętnik i wyprawka działają');
    const k = await t.ev('S.st.gold;spawnGold();goldLife=.05;S.st.gold');
    await wait(400);
    ok((await t.ev('S.st.gold')) === k + 1, 'wydra łapie pomarańczę');
    await t.ev('energy=1');
    await wait(200);
    ok(await t.ev('buffs.fever>0'), 'kapiszał sam się uruchamia');
  },
  async zapis(b, ok) {
    const t = await b.tab(1280, 720);
    await t.ev(RICH);
    const pick = 'JSON.stringify([S.cnt,...[S.up,S.fr,S.sk,S.ach].map(o=>Object.entries(o).sort()),S.fur,S.scene,S.yz])';
    await t.ev(`{const f=CATS.find(c=>c.k==='fur'),s=CATS.find(c=>c.k==='scene');S.fur=f.list[2].id;S.scene=s.list[3].id;S.sk[f.pre+S.fur]=S.sk[s.pre+S.scene]=1;dress();medals();save()}`);
    const a = await t.ev(pick);
    await t.go(b.base);
    ok((await t.ev(pick)) === a, 'po odświeżeniu wszystko zostaje');
    const code = await t.ev('btoa(JSON.stringify(S))');
    await t.ev(`$('menu').showModal();$('wipe').click();$('dlgY').click()`);
    ok((await t.ev('S.all')) < 100 && !(await t.ev('S.fr.duck')), 'zacznij od zera');
    await t.ev(`$('menu').showModal();$('code').value='bzdura';$('imp').click()`);
    ok(!(await t.ev(`$('dlg').open`)), 'zły kod nic nie psuje');
    await t.ev(`$('code').value=${JSON.stringify(code)};$('imp').click();$('dlgY').click()`);
    ok((await t.ev(pick)) === a, 'kod zapisu przenosi grę');
    // zapis z wersji 1, sprzed 10 godzin
    await t.ev(`wiped=true;localStorage.setItem(KEY,JSON.stringify(Object.assign(${JSON.stringify(OLD)},{seen:Date.now()-36e6})))`);
    await t.go(b.base);
    ok(await t.ev(`S.cnt[0]===60&&S.cnt[25]===0&&S.yz===38&&S.skin==='yuzu'&&S.hat==='straw'&&S.st.breaks===1`), 'zapis z wersji 1 działa');
    ok(await t.ev(`$('dlg').open&&/8 godz/.test($('dlgP').textContent)&&S.bank>5e6`), 'zbiory z przerwy z podanym limitem');
    await t.ev(`wiped=true;localStorage.setItem(KEY,'{zepsute')`);
    await t.go(b.base);
    ok(await t.ev('S.bank<1'), 'uszkodzony zapis nie blokuje gry');
    await t.go(b.base + '?lang=en');
    const w = await t.ev(`(()=>{restart();for(const [k] of TABS){for(const s of (SUBS[k]||[['']])){if(s[0])sub[k]=s[0];openTab(k)}}return document.body.textContent.replace(/Polski/g,'').match(/[ąćęłńóśźż][^<]{0,30}/g)})()`);
    ok(!w && (await t.ev(`document.documentElement.lang`)) === 'en', 'po angielsku bez polskich napisów ' + (w || ''));
    ok(await t.ev(`document.querySelector('#foot a').href==='https://cappysoft.pl/'`), 'stopka prowadzi do CappySoft.pl');
  },
  async telefon(b, ok) {
    for (const [w, h] of [[320, 568], [360, 640], [390, 844], [740, 360], [667, 375], [568, 320], [768, 1024]]) {
      const t = await b.tab(w, h, true);
      await t.ev(RICH);
      const n = `${w}x${h}: `, phone = await t.ev('PH.matches');
      if (w === 360) {
        const x = await t.ev('S.st.taps');
        await t.touch(...(await t.ev(center('#spin'))));
        ok((await t.ev('S.st.taps')) === x + 1, n + 'stuknięcie palcem liczy się raz');
        await t.touch(...(await t.ev(center('#t-shop'))));
        ok((await t.ev('tab')) === 'shop', n + 'zakładka otwiera arkusz');
        await wait(400);
        await t.touch(...(await t.ev(center('#pgN'))));
        ok((await t.ev(`$('pgT').textContent`)).startsWith('2 /'), n + 'następna strona');
        const c = await t.ev('S.cnt[14]');
        await t.ev('page.shop=0;paging(true)');
        await t.touch(...(await t.ev(center('#b-hive'))));
        ok((await t.ev('S.cnt[14]')) === c + 1, n + 'zakup palcem');
        await t.touch(...(await t.ev(center('#t-shop'))));
        ok((await t.ev('tab')) === null, n + 'drugie stuknięcie zamyka arkusz');
      }
      const bad = await t.ev(`(()=>{const out=[];$('toasts').innerHTML='';document.head.insertAdjacentHTML('beforeend','<style>*,*::before,*::after{animation:none!important;transition:none!important}</style>');
        const look=(name)=>{const d=document.documentElement;if(d.scrollWidth>innerWidth||d.scrollHeight>innerHeight)out.push(name+' strona się przewija');
          const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
          for(const e of document.querySelectorAll('button,a'))if(vis(e)&&!e.closest('#gold')&&!e.matches('.a11y-skok')){const r=e.getBoundingClientRect();
            if(e.id==='gold')continue;const inBody=e.closest('#body');
            if(${phone}&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1))out.push(name+' poza ekranem '+(e.id||e.textContent.slice(0,20)));
            if(${phone}&&(r.height<43.5||r.width<43.5))out.push(name+' małe '+(e.id||e.dataset.s||e.textContent.slice(0,20))+' '+Math.round(r.width)+'x'+Math.round(r.height));
            if(${phone}&&inBody&&r.bottom>$('body').getBoundingClientRect().bottom+1)out.push(name+' ucięte '+(e.id||e.textContent.slice(0,20)));
            if(e.scrollWidth>e.clientWidth+1)out.push(name+' tekst się nie mieści '+e.textContent.slice(0,24))}
          if(${phone}){const s=$('spin').getBoundingClientRect();if(Math.min(s.width,s.height)<70)out.push(name+' spinner za mały '+Math.round(s.height))}};
        if(${phone}&&!LAND.matches){tab=null;ui(true);look('gra')}
        for(const [k] of TABS)for(const s of (SUBS[k]||[['']])){if(s[0])sub[k]=s[0];tab=k;page[where()]=0;ui(true);const last=${phone}&&!$('pager').hidden?+$('pgT').textContent.split('/')[1]:1;
          for(let p=0;p<last;p++){page[where()]=p;paging(true);look(k+'/'+s[0]+' '+(p+1))}}
        return [...new Set(out)].slice(0,12)})()`);
      ok(!bad.length, n + (bad.length ? bad.join('; ') : 'wszystko na ekranie, pola co najmniej 44 px'));
      if (phone) {
        await t.ev(`$('menu').showModal()`);
        await wait(350);
        const m = await t.ev(`(()=>{const r=$('menu').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()`);
        ok(m, n + 'menu mieści się na ekranie');
      }
    }
  },
};
(async () => {
  const pick = process.argv.slice(2);
  let bad = 0;
  await Promise.all(
    Object.keys(parts)
      .filter((n) => !pick.length || pick.includes(n))
      .map(async (n) => {
        const out = [], ok = (c, m) => { if (!c) bad++; out.push((c ? '  ok    ' : '  BŁĄD  ') + m); };
        const b = await open(DIST, process.env.SHOTS || '.', process.env.STRONA);
        try { await parts[n](b, ok); } catch (e) { ok(false, e.stack); }
        for (const e of b.errors) ok(false, 'błąd w konsoli: ' + e);
        await b.close();
        console.log(n + '\n' + out.join('\n'));
      }),
  );
  console.log(bad ? `błędów: ${bad}` : 'wszystko ok');
  process.exit(bad ? 1 : 0);
})();
