# 저장 공간이 가득 찼을 때 기록 저장 실패를 알리는지, 공간이 생기면 다시 저장되는지: python3 test/save_test.py
import os, sys, http.server, threading, functools, json
from playwright.sync_api import sync_playwright
NAME = 'takotok'
A = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'android', 'assets')
CFG = {
 'elimong': dict(key='ea_run', view=[(740,360),(900,400)], hook='window.__t={go(){const d=[...document.querySelectorAll(".ask,.ov")];start("normal")},chg(n){G.coins+=n;saveRun()},same(){saveRun()},val(){try{return JSON.parse(localStorage.getItem("ea_run")).coins===G.coins}catch(e){return false}},meta(){META.gem+=1;saveMeta()},seen(){best=1;save()}};'),
 'mojamoja': dict(key='jamo_st_v1', view=[(360,640),(390,844)], hook='window.__t={go(){},chg(n){const a=ALB[n%4];got(a)[a.items[n%50][0]]=1;save()},same(){save()},val(){return localStorage.getItem("jamo_st_v1")===JSON.stringify(S)}};'),
 'takotok': dict(key='tako_save', view=[(740,360),(900,400)], hook='window.__t={go(){},chg(n){S.coins+=n;save()},same(){save()},val(){return localStorage.getItem("tako_save")===JSON.stringify(S)}};'),
}[NAME]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=A)); threading.Thread(target=srv.serve_forever, daemon=True).start()
FILL = "()=>{let n=1<<20,i=0;while(n>=1){try{localStorage.setItem('zz'+i++,'x'.repeat(n))}catch(e){n=n>>1}}return i}"
NOTE = "()=>{const e=document.getElementById('savefail');if(!e)return null;const r=e.getBoundingClientRect();return {t:e.textContent,in:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,h:Math.round(r.height),pe:getComputedStyle(e).pointerEvents,top:document.elementsFromPoint?1:0}}"
bad = 0
def ck(n, ok, x=''):
    global bad; bad += not ok; print('✅' if ok else '❌', n, x)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    for w, h in CFG['view']:
        c = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=False); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
        def rt(r):
            s = open(os.path.join(A, 'game.js'), encoding='utf8').read(); i = s.rindex('}'); r.fulfill(body=s[:i] + CFG['hook'] + s[i:], content_type='text/javascript')
        pg.route('**/game.js*', rt); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_timeout(900)
        pg.evaluate('__t.go()'); pg.wait_for_timeout(900)
        pg.evaluate('__t.chg(1)'); ck(f'{w}x{h} 평소에는 저장되고 알림 없음', pg.evaluate('__t.val()') and pg.evaluate(NOTE) is None)
        pg.evaluate(FILL)
        pg.evaluate("()=>{for(let i=0;i<60;i++)__t.chg(1000000+i)}"); pg.wait_for_timeout(250)
        if pg.evaluate('__t.val()'): pg.evaluate("k=>{Storage.prototype._s=Storage.prototype.setItem;Storage.prototype.setItem=function(a,v){if(a===k&&!window.__free)throw new DOMException('full','QuotaExceededError');return this._s(a,v)}}", CFG['key']); pg.evaluate('__t.chg(7)'); print('  (흉내로 가득 참)')
        n = pg.evaluate(NOTE); ck(f'{w}x{h} 가득 차면 알림이 화면 안에 보임', bool(n and n['in'] and n['pe'] == 'none'), n)
        if os.environ.get('SHOT'): pg.screenshot(path=f"{os.environ['SHOT']}_{NAME}_{w}.png")
        pg.evaluate("()=>{for(let i=0;i<20;i++)__t.chg(1)}"); ck(f'{w}x{h} 알림은 한 개만', pg.evaluate("document.querySelectorAll('#savefail').length") <= 1)
        pg.evaluate("()=>{window.__free=1;Object.keys(localStorage).filter(k=>/^zz/.test(k)).forEach(k=>localStorage.removeItem(k))}")
        pg.evaluate('__t.same()'); ck(f'{w}x{h} 공간이 생기면 바로 다시 저장', pg.evaluate('__t.val()'))
        ck(f'{w}x{h} 오류 0개', not errs, errs[:2]); c.close()
    b.close()
sys.exit(1 if bad else 0)
