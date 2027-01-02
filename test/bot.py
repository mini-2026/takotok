#!/usr/bin/env python3
"""타코톡톡 밸런스 봇. 배포 파일은 고치지 않고, 테스트할 때만 응답에 훅을 붙인다.
첫날부터 장사를 이어 하면서 코인·별·상점·날씨 이벤트가 어떻게 흘러가는지 잰다.

  python3 test/bot.py                          실력 3단계 × 20명 × 40일
  python3 test/bot.py --skills mid --days 60   보통 실력만 60일
  python3 test/bot.py --auto 0                 자동화(알바·기계)를 안 사는 사람
  python3 test/bot.py --out a.json             결과 저장
  python3 test/bot.py --base a.json            저장해 둔 결과와 나란히 비교

실력: low=초보, mid=보통, high=고수, idle=15일차에 다 산 채로 손 안 대기(자동화가 너무 센지 확인용).
사람을 흉내 낸 값이라 숫자 자체보다 '전후 차이'와 '날짜끼리 차이'를 본다.
준비: pip install playwright (크로미움은 playwright가 찾는 것을 쓴다)"""
import argparse, functools, http.server, json, os, re, statistics as st, sys, threading, time
from collections import defaultdict
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ap = argparse.ArgumentParser()
ap.add_argument('--dir', default=os.path.join(ROOT, 'android/assets'))
ap.add_argument('--skills', default='low,mid,high')
ap.add_argument('--n', type=int, default=20, help='실력마다 몇 명')
ap.add_argument('--days', type=int, default=40, help='며칠 장사할지')
ap.add_argument('--auto', type=int, default=1, help='1=자동화도 산다, 0=안 산다')
ap.add_argument('--perday', type=int, default=5, help='하루에 몇 판 하는지(출석 보너스 계산)')
ap.add_argument('--seed', type=int, default=1, help='같은 값이면 같은 운')
ap.add_argument('--maxlv', type=int, default=0, help='idle에서 1=알바를 모두 5단계로')
ap.add_argument('--full', type=int, default=0, help='1=15일차에 다 산 채로 시작(어느 실력이든)')
ap.add_argument('--day', type=int, default=15, help='--full 1일 때 시작할 일차')
ap.add_argument('--off', default='', help='끄거나 안 산 것으로 할 것. 예: a_smart,row')
ap.add_argument('--ablate', type=int, default=0, help='1=다 산 채로 하나씩만 꺼 보며 켜는 게 이득인지 표로 (켜서 나빠지면 ⚠️)')
ap.add_argument('--buy', default='', help='all 또는 a_pick,a_pro처럼: 자동화를 살 때마다, 사기 바로 전과 후를 비교')
ap.add_argument('--ch', default='', help='날마다 이 도전을 고른다: g9, fast, tray, nofev')
ap.add_argument('--xtra', type=int, default=0, help='1=신메뉴와 지역 세트를 다 가진 채로')
ap.add_argument('--noq', type=int, default=0, help="1='?' 주문을 안 누르고 그냥 둔다")
ap.add_argument('--out', default='')
ap.add_argument('--base', default='')

SKN = {'low': '초보', 'mid': '보통', 'high': '고수', 'idle': '손 안 대기'}

HOOK = r"""
window.__T=(()=>{
/* act 한 번 누르는 데 드는 시간 · swp 옆 칸으로 쓸어 갈 때 · late 초록 칸이 되고 알아채는 시간 · early 너무 일찍 누를 확률
   heat 한 번에 돌보는 칸 수 · top 토핑 하나 뿌리는 시간 · topE 토핑 양 오차 · dr 음료 양 오차 · miss 주문을 잘못 볼 확률 */
const SK={low:{act:.55,swp:.28,late:.9,early:.12,heat:6,top:1.7,topE:32,dr:14,miss:.10},
          mid:{act:.36,swp:.17,late:.5,early:.05,heat:10,top:1.2,topE:18,dr:8,miss:.03},
          high:{act:.24,swp:.10,late:.25,early:.01,heat:16,top:.85,topE:9,dr:4,miss:.005},
          idle:null};
let seed=1,bs=1;
const mk=(g,s)=>()=>{let a=g()|0;a=a+0x6D2B79F5|0;s(a);let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rng=mk(()=>seed,v=>seed=v),br=mk(()=>bs,v=>bs=v);   // 손님 운과 봇의 실수는 따로 뽑는다
const N=()=>Math.sqrt(-2*Math.log(1-br()))*Math.cos(6.2832*br());
/* 살 순서. 돈이 모이면 위에서부터, 아직 별이 모자라거나 앞 단계가 없으면 건너뛴다 */
const BUY=["box8","h9","fan","a_burn","flyer","seat1","helper","h12","t30","t40","chair","a_bat","fire","seat2","a_sauce","a_pick","h16","t50","vip2","a_drink","fan2","flyer2","chair2","a_top","fire2","vip3","h20","a_smart","a_sale","a_calm","row","a_pro","a_box","flyer3","fan3","chair3","fire3","vip4","a_serve"];
function shop(o,log){
 tab="shop";let any=true;
 while(any){any=false;
  for(const k of BUY){if(S.own[k]||(!o.auto&&AUTO.some(a=>a.k===k)))continue;
   const t=TOOLS.find(x=>x.k===k)||AUTO.find(x=>x.k===k);if(!t){log.bad=k;continue}
   if((t.need&&!S.own[t.need])||(t.s||0)>S.stars)continue;
   if(S.coins<t.c)return;                       // 다음에 살 것을 정해 두고 모은다
   renderTabs();const b=$("tabBody").querySelector(`button[data-key="${k}"]`);if(!b||b.disabled)continue;
   b.click();if(S.own[k]){log.buy[k]=S.day-1;any=true;break}}
  if(!any&&o.auto&&typeof lCost!=="undefined"){      // 알바 레벨업: 켠 것 중 싼 것부터
   renderTabs();const b=[...$("tabBody").querySelectorAll("button[data-lv]")].filter(e=>lvOf(e.dataset.lv)<LMAX).sort((a,b)=>lCost(AUTO.find(t=>t.k===a.dataset.lv))-lCost(AUTO.find(t=>t.k===b.dataset.lv)))[0];
   if(b&&!b.disabled){b.click();log.lv=(log.lv||0)+1;any=true;continue}}
  if(!any&&typeof REC!=="undefined"){                // 상점을 다 샀으면 비법 연구: 싼 것부터
   renderTabs();const L=REC.filter(x=>rl(x.k)<RMAX).sort((a,b)=>rl(a.k)-rl(b.k)),b=L[0]&&$("tabBody").querySelector(`button[data-key="${L[0].k}"]`);
   if(b&&!b.disabled){const v=rl(L[0].k);b.click();if(rl(L[0].k)>v){log.rec=(log.rec||0)+1;log.recDay=S.day-1;any=true}}}}
}
/* 숨은 타이머: 게임 안 시간으로 돌린다 */
let VT=0,TQ=[];
const run=()=>{for(;;){let m=-1;TQ.forEach((q,i)=>{if(q[0]<=VT&&(m<0||q[0]<TQ[m][0]))m=i});if(m<0)return;TQ.splice(m,1)[0][1]()}};
function bot(k,o){
 let busy=0,lastI=-9;const tg=new WeakMap();
 const spend=t=>{busy=t*(1+Math.abs(N())*.25)};
 const plan=(h,W)=>{let p=tg.get(h);if(!p||p.s!==h.s||h.t<p.t){p={s:h.s,at:br()<k.early?W[0]-.35:W[0]+.1+Math.abs(N())*k.late,t:0};tg.set(h,p)}p.t=h.t;return p.at};
 const tap=i=>{spend(Math.abs(i-lastI)===1?k.swp:k.act);lastI=i;G.hand=3;tapHole(i)};
 const want=new WeakMap();let ocT=0,siT=0;const qT=new Map();return dt=>{
  if(G&&typeof octoHit!=="undefined"){ocT=G.oc?ocT+dt:0;siT=G.sit&&G.sit.length?siT+dt:0}   // 손이 바빠도 눈에는 보인다
  if(G)for(const c of G.c)if(c&&c.fg)qT.set(c,(qT.get(c)||0)+dt);
  busy-=dt;
  if(pour){if(pour.v>=pour.aim)endPour();return}
  if(busy>0||!G)return;
  // 문어와 너구리 나뭇잎: 알아채는 데 조금 걸리고, 초보는 자주 놓친다
  if(typeof octoHit!=="undefined"){if(G.oc){if(ocT>.5+k.late){ocT=-.3;spend(k.act);if(br()<.85-k.early)octoHit();return}}
   const st=(G.sit||[])[0];if(st){if(siT>.5+k.late){siT=-.3;spend(k.act*1.3);if(br()<.85-k.early)sitHit(st);return}}
   const lf=G.c.find(c=>c&&c.lf&&c.lf.L.includes(1)&&c.lf.t<LEAFT-.4-k.late);if(lf){spend(k.act);leafTap(lf,br()<k.early?lf.lf.L.findIndex(x=>x!==1):lf.lf.L.indexOf(1));return}}
  const H=G.h,act=[];
  // '?' 주문: 알아채고 눌러서 메뉴를 본다 (--noq 1이면 그냥 둔다)
  if(!o.noq){const q=G.c.findIndex(c=>c&&!c.leaving&&c.fg&&(qT.get(c)||0)>.5+k.late);if(q>=0){qT.delete(G.c[q]);spend(k.act);tapCust(q);return}}
  // 1) 익은 칸: 뒤집거나 담기 — 탈 것 같은 칸부터
  let hi=-1,hv=-1;const lim=cap();
  H.forEach((h,i)=>{if((h.s!==1||!h.f)&&h.s!==2)return;const W=h.s===1?W1:W2;if(h.s===2&&G.tray.length>=lim)return;
   if(h.t>=plan(h,W)){const v=h.t-W[1]+(Math.abs(i-lastI)===1?.4:0);if(v>hv||hi<0){hv=v;hi=i}}});
  const box=G.box,c=box&&G.c[box.ci];
  if(hi>=0&&(!box||hv>-1.2)){tap(hi);return}
  // 2) 상자: 토핑 → 음료 → 내주기
  if(box&&c){
   if(!box.look){box.look=1;box.want=c.top.filter(t=>!(t!=="sauce"&&br()<k.miss))}
   const t=box.want.find(t=>S.own[t]&&box.amt[t]<1);
   if(t){box.amt[t]=Math.max(5,100+N()*k.topE);selT=t;spend(k.top);return}
   if(c.dr&&!box.dr&&!box.nod){if(br()<k.miss){box.nod=1;return}
    pour={k:c.dr,v:0,el:document.querySelector(`.dk[data-d="${c.dr}"]`),id:1,aim:Math.min(108,72+N()*k.dr)};return}
   if(!on("a_serve")||c.pat<.3){spend(k.act);serve()}return}
  // 신메뉴: 익기 전에 두 번째 속재료 넣기
  {const i=H.findIndex(h=>h.s===1&&h.f&&want.has(h)&&h.f===MN[want.get(h)].a);if(i>=0){if(H[i].t<W1[0]-.2){selF=MN[want.get(H[i])].b;spend(k.act*.5);tap(i)}want.delete(H[i]);return}}
  // 3) 다 모인 손님 담기 — 급한 손님부터
  const can=G.c.map((c,i)=>[c,i]).filter(([c])=>c&&!c.leaving&&!c.fg&&canFill(c)).sort((a,b)=>a[0].pat-b[0].pat);
  if(can.length){spend(k.act);tapCust(can[0][1]);return}
  if(hi>=0){tap(hi);return}
  // 4) 반죽만 있는 칸에 속 넣기, 빈 칸에 반죽 — 모자란 속부터, 남으면 문어를 조금 미리
  const need={};G.c.forEach(c=>{if(c&&!c.leaving&&!c.fg)for(const f in c.fil)need[f]=(need[f]||0)+c.fil[f]});
  if(G.t>9)need.oct=(need.oct||0)+4;
  G.tray.forEach(b=>{if(need[b.f])need[b.f]--});H.forEach(h=>{const f=h.s===1&&want.get(h)||h.f;if(f&&h.s<9&&need[f])need[f]--});
  let bk=null;for(const f in need)if(need[f]>0&&S.own[f]&&(!bk||need[f]>need[bk]))bk=f;
  const live=H.filter(h=>h.s===1||h.s===2).length;
  const raw=H.findIndex(h=>h.s===1&&!h.f);if(raw>=0){const mn=bk&&typeof MN!=="undefined"&&MN[bk];selF=mn?mn.a:bk||"oct";want.delete(H[raw]);if(mn)want.set(H[raw],bk);tap(raw);return}
  const burnt=H.findIndex(h=>h.s===9);if(burnt>=0&&!on("a_burn")){tap(burnt);return}
  if(bk&&live<k.heat&&G.t>7){const e=H.findIndex(h=>h.s===0);if(e>=0){selF=bk;tap(e);return}}
 }
}
// 음료를 원하는 직원 10명 중 8명을 0.5~1.3초 만에 알아채고 누른다
function play(o){
 const R=Math.random,P=performance.now,ST=window.setTimeout,CT=window.clearTimeout,RA=window.requestAnimationFrame;
 seed=o.seed*7919+5;bs=o.seed*104729+3;VT=0;TQ=[];let id=1;
 Math.random=rng;performance.now=()=>VT*1000;window.setTimeout=(f,ms)=>{TQ.push([VT+(ms||0)/1000,f,++id]);return id};
 window.clearTimeout=i=>{TQ=TQ.filter(q=>q[2]!==i)};window.requestAnimationFrame=()=>1;
 const log={sk:o.sk,seed:o.seed,buy:{},days:[]};
 try{
  localStorage.clear();localStorage.setItem(HKEY,"1");RD=0;S=fresh();
  if(o.sk==="idle"||o.full){for(const t of [...TOOLS,...AUTO])S.own[t.k]=true;if(o.maxlv)for(const t of AUTO)S.lv[t.k]=LMAX-1;S.stars=50;S.day=o.day||15;grantUnl(1);for(const k of o.off||[]){if(!o.unown&&AUTO.some(a=>a.k===k))S.off[k]=true;else delete S.own[k]}}
  for(let d=1;d<=o.days;d++){
   if((d-1)%o.perday===0){const y=new Date();y.setDate(y.getDate()-1);S.att.d=S.att.n?ymd(y):""}
   if(o.flat){S.gm=o.flat;S.ez=S.fl=0}const c0=S.coins,s0=S.stars,day=S.day;if(o.ch&&S.day>=CHDAY)S.ch={d:S.day,k:o.ch};if(o.xtra){for(const m of MENUS)if(S.own[m.a]&&S.own[m.b])S.own[m.k]=true;for(const x of AWN)if(x.a)S.own['aw_'+x.k]=true;for(const x of DECO)if(x.a)S.own['de_'+x.k]=true}startDay();paused=false;
   const g=G,ev=G.ev?Object.keys(EVT).find(k=>EVT[k]===G.ev):"",gl=goal(),k=SK[o.sk],b=k?bot(k,o):()=>{};
   const area=S.area,ez=S.ez,wage=AUTO.filter(t=>on(t.k)).reduce((a,t)=>a+t.w,0);let burn=0,t=0,occ=0,fvt=0,fvn=0,pf=0,cu=0;const seen=new WeakSet();const DT=1/30,s9=H=>H.filter(h=>h.s===9).length;
   while(G===g&&t<200){const n9=s9(g.h);b(DT);if(G!==g)break;step(DT);if(G===g)burn+=Math.max(0,s9(g.h)-n9);VT+=DT;t+=DT;run();if(G===g){occ+=g.c.filter(c=>c&&!c.leaving).length*DT;for(const c of g.c)if(c&&!seen.has(c)){seen.add(c);cu++}if(g.fever){fvt+=DT;if(!pf)fvn++}pf=g.fever}}
   log.days.push({d:day,ev,area,ez,goal:gl,earn:g.earn,star:S.ds[day],gain:S.coins-c0,wage,served:g.served,lost:g.lost,perf:g.perfect,burn,mis:g.m.filter(m=>m.done).length,stars:S.stars,seats:g.c.length,occ:occ/t,fvt,fvn,cu});
   $("ovEnd").classList.remove("show");if(!o.unown)shop(o,log);log.days[log.days.length-1].left=S.coins;
  }
  log.dex=REGS.filter(r=>S.dex[r.id]>=3).length;return log;
 }finally{Math.random=R;performance.now=P;window.setTimeout=ST;window.clearTimeout=CT;window.requestAnimationFrame=RA;paused=true;G=null}
}
for(const k in SFX)SFX[k]=[];
const names={};for(const t of [...TOOLS,...AUTO])names[t.k]=[t.n,t.c,t.s||0];
const state=()=>G?`${S.day}일차 ${Math.round(G.t)}초 번돈${G.earn} 손님${G.c.filter(Boolean).length} 쟁반${G.tray.length}`:"none";
return{play,names,unl:UNL,state,recMax:typeof REC==="undefined"?0:REC.length*RMAX};})();
"""


def patched(path):
    s = open(path, encoding='utf-8').read().rstrip()
    assert s.endswith('}'), 'game.js가 } 로 끝나지 않아요'
    for a, b in [
        ('function pop(el,txt){', 'function pop(el,txt){if(window.__T)return;'),       # 화면 효과는 계산에 필요 없다
        ('function flyCoin(el){', 'function flyCoin(el){if(window.__T)return;'),
        ('function renderTop(){', 'function renderTop(){if(window.__T)return;'),
        ('requestAnimationFrame(loop);\nif(window.AppInfo)', 'if(window.AppInfo)'),
    ]:
        assert s.count(a) == 1, f'game.js에서 훅 자리를 못 찾았어요: {a!r}'
        s = s.replace(a, b)
    return s[:-1] + HOOK + '\n}\n'


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def run(A):
    js = patched(os.path.join(A.dir, 'game.js'))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=A.dir))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    jobs = [dict(sk=s, seed=A.seed * 1000 + i, days=A.days, auto=A.auto, perday=A.perday, maxlv=A.maxlv, flat=4 if A.ablate else 1 if A.buy else 0, unown=1 if A.buy else 0, full=A.full, day=A.day, ch=A.ch, noq=A.noq, xtra=A.xtra, off=[k for k in A.off.split(',') if k])
            for s in A.skills.split(',') for i in range(A.n)]
    res, errs, t0 = [], [], time.time()
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 860, 'height': 400}, bypass_csp=True, service_workers='block')
        pg.route('**/game.js*', lambda r: r.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=js))
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html')
        pg.wait_for_function('window.__T')
        info = pg.evaluate('({names:__T.names,unl:__T.unl,recMax:__T.recMax})')
        for i, o in enumerate(jobs):
            res.append(pg.evaluate('o=>__T.play(o)', o))
            if i % 10 == 0: print(f'{i}/{len(jobs)} {time.time() - t0:.0f}초', file=sys.stderr, flush=True)
        b.close()
    srv.shutdown()
    return dict(res=res, errs=errs, **info)


avg = lambda xs: sum(xs) / max(1, len(xs))
pct = lambda xs: f'{100 * avg(xs):.0f}%'
EV = {'': '평소', 'rain': '비 오는 날', 'busy': '손님 많은 날', 'crit': '평론가 오는 날', 'night': '심야 영업'}
ratio = lambda x: x['earn'] / x['goal']


def report(D, A, base=None):
    res = D['res']; by = defaultdict(list); old = defaultdict(list)
    for r in res: by[r['sk']].append(r)
    for r in (base or {}).get('res', []): old[r['sk']].append(r)
    notes, last = [], max(x['d'] for r in res for x in r['days'])
    bands = [(a, min(b, last)) for a, b in ((1, 3), (4, 9), (10, 14), (15, 25), (26, 40), (41, 70), (71, 999)) if a <= last]
    print('\n| 실력 | 일차 | 번 코인/목표' + (' | 전' if base else '') + ' | 별 2개↑ | 별 3개 | 손님 | 놓침 | 탄 것 | 미션 | 남은 코인 |')
    print('|---' * (10 + bool(base)) + '|')
    for s, rs in by.items():
        for a, b in bands:
            X = [x for r in rs for x in r['days'] if a <= x['d'] <= b]
            if not X: continue
            Y = [x for r in old[s] for x in r['days'] if a <= x['d'] <= b]
            o = (f" | {avg([ratio(x) for x in Y]):.2f}배" if Y else ' | -') if base else ''
            end = [x['left'] for r in rs for x in r['days'] if x['d'] == b]
            print(f"| {SKN[s]} | {a}~{b} | {avg([x['earn'] for x in X]):,.0f}/{avg([x['goal'] for x in X]):,.0f} ({avg([ratio(x) for x in X]):.2f}배){o} | {pct([x['star'] >= 2 for x in X])} | {pct([x['star'] == 3 for x in X])} | {avg([x['served'] for x in X]):.0f} | {avg([x['lost'] for x in X]):.1f} | {avg([x['burn'] for x in X]):.1f} | {avg([x['mis'] for x in X]):.1f}/3 | {st.median(end):,.0f} |")
            g = avg([x['star'] >= 2 for x in X]); t = avg([x['star'] == 3 for x in X])
            if s == 'mid' and not .5 <= g <= .95: notes.append(f'보통 {a}~{b}일차: 목표 달성 {g:.0%} — 목표 50~95%')
            if s == 'mid' and t > .8: notes.append(f'보통 {a}~{b}일차: 별 3개가 {t:.0%} — 도전할 게 적어요')
            if s == 'low' and g < .3: notes.append(f'초보 {a}~{b}일차: 목표 달성 {g:.0%} — 많이 어려워요')
    print('\n| 날씨·이벤트 (4일차부터) | ' + ' | '.join(SKN[s] + ' 별 2개↑ (번 코인/목표)' for s in by) + ' |\n' + '|---' * (len(by) + 1) + '|')
    for e in EV:
        row = []
        for s, rs in by.items():
            X = [x for r in rs for x in r['days'] if x['ev'] == e and x['d'] >= 4]
            Z = [x for r in rs for x in r['days'] if x['ev'] == '' and x['d'] >= 4]
            row.append(f"{pct([x['star'] >= 2 for x in X])} ({avg([ratio(x) for x in X]):.2f}배)" if X else '-')
            if e and X and s != 'idle' and avg([ratio(x) for x in X]) < .8 * avg([ratio(x) for x in Z]):
                notes.append(f"{EV[e]}({SKN[s]}): 목표 대비 {avg([ratio(x) for x in X]):.2f}배로 평소 {avg([ratio(x) for x in Z]):.2f}배보다 많이 불리해요")
        print(f'| {EV[e]} | ' + ' | '.join(row) + ' |')
    print('\n| 상점 | 값 | 필요한 별 | ' + ' | '.join(SKN[s] + ' 산 날(중간)' for s in by) + ' |\n' + '|---' * (len(by) + 3) + '|')
    for k, (n, c, need) in D['names'].items():
        row = []
        for rs in by.values():
            v = [r['buy'][k] for r in rs if k in r['buy']]
            row.append(f"{st.median(v):.0f}일차" + (f' ({pct([k in r["buy"] for r in rs])})' if len(v) < len(rs) else '') if v else '-')
        print(f'| {n} | {c:,} | {need or "-"} | ' + ' | '.join(row) + ' |')
    skip = [] if A.auto else [k for k in D['names'] if k.startswith('a_') or k == 'helper']
    for s, rs in by.items():
        rm = D.get('recMax', 0)
        if rm: print(f"비법 연구({SKN[s]}): {last}일차까지 {st.median([r.get('rec', 0) for r in rs]):.0f}/{rm}단계")
        done = [max([*r['buy'].values(), r.get('recDay', 0)]) for r in rs if len(r['buy']) == len(D['names']) - len(skip) and r.get('rec', 0) >= rm]
        if len(done) * 2 > len(rs):
            d = st.median(done); notes.append(f'{SKN[s]}: {d:.0f}일차쯤 상점을 다 사서 그 뒤로는 코인 쓸 곳이 없어요 ({last}일차에 {st.median([r["days"][-1]["left"] for r in rs]):,.0f}코인 남음)')
        if any('bad' in r for r in rs): notes.append(f'봇의 살 목록에 게임에 없는 물건이 있어요: {rs[0].get("bad")}')
    miss = set() if set(by) == {'idle'} else set(D['names']) - {k for r in res for k in r['buy']} - set(skip)
    if miss: notes.append(f'{last}일 동안 아무도 못 산 것: ' + ', '.join(D['names'][k][0] for k in miss))
    print('\n살펴볼 곳\n' + ('\n'.join('  - ' + x for x in notes) or '  없음'))
    print(f"\n페이지 오류 {len(D['errs'])}개", *D['errs'][:3])


def ablate(A):
    A.full = 1; rows = []; errs = []
    for off in ['', 'a_burn', 'helper', 'a_bat', 'a_pick', 'a_sauce', 'a_drink', 'a_smart', 'a_sale', 'a_calm', 'a_pro', 'a_top', 'a_box', 'a_serve', 'row', 'row,a_smart']:
        A.off = off; D = run(A); errs += D['errs']
        for s in A.skills.split(','):
            X = [x for r in D['res'] if r['sk'] == s for x in r['days']]
            rows.append((s, off, avg([x['earn'] for x in X]), avg([x['goal'] for x in X]), avg([ratio(x) for x in X]), avg([x['served'] for x in X]), avg([x['lost'] for x in X]), avg([x['burn'] for x in X]), pct([x['star'] >= 2 for x in X])))
    full = {r[0]: r for r in rows if not r[1]}; print('| 실력 | 끈 것 | 번 코인 | 목표 | 코인/목표 | 손님 | 놓침 | 탄 것 | 별 2개↑ | 켜면 |\n' + '|---' * 10 + '|')
    for r in rows:
        f = full[r[0]]; d = f[4] - r[4]
        print(f'| {SKN[r[0]]} | {r[1] or "없음(전부 켬)"} | {r[2]:,.0f} | {r[3]:,.0f} | {r[4]:.2f} | {r[5]:.1f} | {r[6]:.1f} | {r[7]:.1f} | {r[8]} | ' + ('-' if not r[1] else f'{d:+.2f}' + (' ⚠️' if d < 0 else '')) + ' |')
    print(f'페이지 오류 {len(errs)}개', *errs[:3]); sys.exit(1 if errs else 0)


def buytest(A):
    A.full = 1; A.days = min(A.days, 6)     # 상점에서 다른 것을 사기 전이라 짧게
    B = re.search(r'BUY=(\[.*?\])', HOOK); B = json.loads(B.group(1)); errs = []
    print('| 실력 | 산 것 | 전 코인/목표 | 후 코인/목표 | |\n|---|---|---|---|---|')
    for k in A.buy.split(',') if A.buy != 'all' else ['a_burn', 'helper', 'a_bat', 'a_sauce', 'a_pick', 'a_drink', 'a_top', 'a_smart', 'a_sale', 'a_calm', 'row', 'a_pro', 'a_box', 'a_serve']:
        i = B.index(k); R = {}
        for later in (B[i:], B[i + 1:]):
            A.off = ','.join(later); D = run(A); errs += D['errs']
            for s in A.skills.split(','): R.setdefault(s, []).append(avg([ratio(x) for r in D['res'] if r['sk'] == s for x in r['days']]))
        for s, (a, b) in R.items(): print(f'| {SKN[s]} | {D["names"][k][0]} | {a:.2f} | {b:.2f} | {"⚠️ 손해" if b < a else "✅"} |')
    print(f'페이지 오류 {len(errs)}개', *errs[:3]); sys.exit(1 if errs else 0)


if __name__ == '__main__':
    A = ap.parse_args()
    if A.buy: buytest(A)
    if A.ablate: ablate(A)
    D = run(A)
    if A.out: json.dump(D, open(A.out, 'w'), ensure_ascii=False)
    report(D, A, json.load(open(A.base)) if A.base else None)
    sys.exit(1 if D['errs'] else 0)
