"""글꼴·말풍선 테스트: 줄 간격이 큰 폰 글꼴(손글씨 등)을 흉내 내서 화면이 밀리거나 말풍선이 늘어나는지 봐요.
사용: python3 test/font_test.py  (문제가 있는 줄에는 ❌)"""
import functools, http.server, os, threading
from playwright.sync_api import sync_playwright
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'android', 'assets')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=A))
threading.Thread(target=srv.serve_forever, daemon=True).start()
js = open(A + '/game.js', encoding='utf8').read().rstrip(); js = js[:-1] + '\nwindow.__e=c=>eval(c);\n}\n'
TALL = ('@font-face{font-family:HW;src:local("Noto Sans CJK KR"),local("NotoSansCJKkr-Regular"),local("DejaVu Sans");'
        'ascent-override:210%;descent-override:130%}*{font-family:HW!important}')
SETUP = '''(()=>{S=fresh();S.day=24;S.stars=60;S.own.ar_osaka=true;grantUnl(0);S.area="osaka";for(const t of TOOLS)S.own[t.k]=true;try{localStorage.setItem(HKEY,"1")}catch(e){}
document.querySelectorAll(".ov").forEach(e=>e.classList.remove("show"));startDay();bq.length=0;G.spawn=999;G.on=99;
G.c=G.c.map((_,i)=>{const c=newCust();c.r=REGS.find(r=>r.id==="o"+(i%5+1));c.max=999;c.top=["sauce","mayo","aonori","wasabi"];c.dr="tea";c.fil={oct:8};c.n=8;return c});renderC();paused=true})()'''
MEAS = '''(()=>{const R=e=>e.getBoundingClientRect(),q=s=>document.querySelector(s),sc=R(q("#scene")),out=[];
for(const [n,s] of [["내주기 버튼","#serveBtn"],["음료",".dk:last-child"],["불판","#grillWrap"],["속재료",".chip"]]){const b=R(q(s));if(b.bottom>innerHeight+6)out.push(n+" 아래로 "+Math.round(b.bottom-innerHeight)+"px 넘침");if(b.top<0)out.push(n+" 위로 넘침")}
const tb=R(q("#day"));if(tb.top<0||tb.height>innerHeight*.14)out.push("위쪽 표시가 큼 "+Math.round(tb.height));
const g=R(q("#grillWrap"));if(g.top<R(q("#pause,#pauseBtn,#sndBtn")).bottom-4)out.push("불판이 위쪽 버튼을 가림");return out})()'''
REACT = '''(k=>{const c=G.c[2];if(k==="leave"){leave(c,2)}else{for(let j=0;j<8;j++)G.tray.push({f:"oct",q:k?4:2});tapCust2();}
function tapCust2(){paused=false;tapCust(2);for(const t of c.top)G.box.amt[t]=k?100:0;G.box.dr=k?{k:"tea",q:1}:null;serve();paused=true}
const el=c.el,R=e=>e.getBoundingClientRect(),b=R(el.querySelector(".bubble")),w=R(el.querySelector(".who")),o=[...document.querySelectorAll(".cust:not(.leave) .who")].map(e=>R(e).height),out=[];
if(b.height>Math.max(72,innerHeight*.2))out.push("말풍선이 김 "+Math.round(b.height));if(w.height<Math.max(...o)*.8)out.push("손님이 눌림 "+Math.round(w.height)+"/"+Math.round(Math.max(...o)));
if(b.top<R(document.querySelector("#awn")).top+8)out.push("말풍선이 천막에 가림");return out})'''
# 폰 브라우저(다크 모드 등)가 그림 높이를 무시하고 원본 크기로 그리는 상황 (12/31 실제로 '최고예요!' 이모지가 길게 늘어났어요)
RAW = '.re>img{height:86px!important}.gv img,.who{height:86px!important}'
FACE = """(()=>{const R=e=>e.getBoundingClientRect(),out=[],l=document.querySelector(".cust.leave"),f=l.querySelector(".re>*"),a=R(f),b=R(l.querySelector(".bubble"));
if(Math.abs(a.width-a.height)>3)out.push("이모지가 찌그러짐 "+Math.round(a.width)+"×"+Math.round(a.height));
if(f.tagName!=="IMG"&&getComputedStyle(f).backgroundImage==="none")out.push("이모지가 안 보임");
if(+getComputedStyle(l).opacity>.05)for(const e of document.querySelectorAll(".cust:not(.leave):not(.empty) .bubble")){const n=R(e);if(Math.min(b.right,n.right)-Math.max(b.left,n.left)>4&&Math.min(b.bottom,n.bottom)-Math.max(b.top,n.top)>4){out.push("옆 손님 주문을 가림");break}}
return out})()"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    for font in ('보통 글꼴', '줄 간격 큰 글꼴', '그림 크기 무시'):
        for w, h in ((600, 300), (740, 360), (840, 346), (900, 400), (1024, 768)):
            for kind in ('true', 'false', '"leave"'):
                c = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=True, service_workers='block'); g = c.new_page(); er = []
                g.on('pageerror', lambda e: er.append(str(e)))
                g.route('**/game.js*', lambda r: r.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=js))
                g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.wait_for_timeout(250)
                if font != '보통 글꼴': g.add_style_tag(content=TALL + (RAW if font == '그림 크기 무시' else ''))
                g.evaluate('c=>{__e(c)}', SETUP); g.wait_for_timeout(900)   # 손님이 다 들어온 뒤에 재요
                out = (g.evaluate('c=>__e(c)', MEAS) if kind == 'true' else []) + g.evaluate('c=>__e(c)', f'({REACT})({kind})') + er
                for _ in range(6): out += [x for x in g.evaluate('c=>__e(c)', FACE) if x not in out]; g.wait_for_timeout(150)
                bad += len(out); print('❌' if out else '✅', font, f'{w}×{h}', {'true': '최고예요', 'false': '아쉬워요', '"leave"': '늦어요'}[kind], ' / '.join(out))
                c.close()
    b.close()
print('문제', bad, '개')
