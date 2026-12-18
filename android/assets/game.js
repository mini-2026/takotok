{
const KEY="tako_save",HKEY="tako_help",DAY_LEN=90;
const FIL={oct:{n:"문어",c:"#b0507a",cost:0},chz:{n:"치즈",c:"#ffd84a",cost:150},shr:{n:"새우",c:"#ff8a65",cost:300},rice:{n:"떡",c:"#ffffff",cost:300},hot:{n:"불닭",c:"#e53935",cost:500}};
const TOP={sauce:{n:"소스",c:"#5a2f12",m:"line",w:5,cost:0},mayo:{n:"마요",c:"#fffbe8",m:"line",w:2.5,cost:100},katsuo:{n:"가쓰오",c:"#e8a58c",m:"flake",cost:250,need:"mayo"},aonori:{n:"파래",c:"#3d8b37",m:"dot",cost:400,need:"katsuo"}};
const DRK={ramune:{n:"라무네",e:"🥤",cost:300},tea:{n:"녹차",e:"🍵",cost:500}};
const TOOLS=[
 {k:"h9",n:"불판 넓히기",d:"9칸",c:300},{k:"h12",n:"불판 넓히기 II",d:"12칸",c:800,need:"h9"},
 {k:"box8",n:"큰 상자",d:"8개 주문 손님",c:200},{k:"flyer",n:"전단지",d:"손님이 더 자주 와요",c:500},
 {k:"fan",n:"부채",d:"피버 5초 더",c:350},
 {k:"seat1",n:"자리 늘리기",d:"손님 자리 +1",c:700},{k:"seat2",n:"자리 늘리기 II",d:"손님 자리 +1",c:1600,need:"seat1"},
 {k:"fire",n:"센 불",d:"굽는 속도 15%↑",c:900,s:6},{k:"chair",n:"푹신한 의자",d:"손님이 15% 더 기다려요",c:800,s:4},{k:"plate",n:"큰 접시",d:"접시에 36개까지",c:600,s:3},
 {k:"h16",n:"불판 넓히기 III",d:"16칸",c:2500,need:"h12",s:20},{k:"vip2",n:"단골 쿠폰",d:"VIP 손님이 더 자주 와요",c:1800,s:14}];
// 자동화 (해금하면 켜고 끌 수 있어요)
const AUTO=[{k:"a_burn",w:10,n:"청소 알바",d:"탄 칸을 바로 치워요",c:300,s:2},{k:"helper",w:20,n:"뒤집기 알바",d:"속 넣은 칸을 뒤집어요",c:1000,s:3,need:"h9"},
 {k:"a_bat",w:25,n:"반죽 기계",d:"빈 칸에 반죽·속을 넣어요",c:1500,s:5},{k:"a_pick",w:30,n:"집게 알바",d:"다 익은 걸 접시에 옮겨요",c:2000,s:9},
 {k:"a_sauce",w:20,n:"소스 기계",d:"상자에 소스를 뿌려요",c:1200,s:11},{k:"a_drink",w:20,n:"음료 기계",d:"음료를 딱 맞게 따라요",c:1800,s:17},
 {k:"a_top",w:35,n:"토핑 알바",d:"주문한 토핑을 뿌려요",c:3200,s:24,need:"a_sauce"},{k:"a_box",w:60,n:"포장 알바",d:"준비된 주문을 상자에 담아요",c:4500,s:40},
 {k:"a_serve",w:90,n:"계산 알바",d:"다 된 상자를 내줘요",c:7000,s:50,need:"a_box"}];
const on=k=>!!(S.own[k]&&!S.off[k]);
const AWN=[{k:"red",n:"빨강 천막",c:"#c0392b",cost:0},{k:"blue",n:"남색 천막",c:"#2e4a8b",cost:100},{k:"green",n:"초록 천막",c:"#4fb36a",cost:100},{k:"pink",n:"분홍 천막",c:"#f28bb5",cost:150},{k:"yellow",n:"노랑 천막",c:"#f2c230",cost:200},{k:"sky",n:"하늘 천막",c:"#5dade2",cost:200},{k:"purple",n:"보라 천막",c:"#7d4fa8",cost:300},{k:"black",n:"검정 천막",c:"#2b2622",cost:400},{k:"rw",n:"빨강 줄무늬",c:"#c0392b",c2:"#fff4dc",cost:600},{k:"bw",n:"남색 줄무늬",c:"#2e4a8b",c2:"#fff4dc",cost:600},{k:"gw",n:"초록 줄무늬",c:"#3e9a58",c2:"#fff4dc",cost:600},{k:"orange",n:"귤빛 줄무늬",c:"#e67e22",c2:"#f6d365",cost:1000},{k:"night",n:"밤하늘 줄무늬",c:"#1f2a4d",c2:"#f2c230",cost:2000},{k:"gold",n:"금빛 천막",c:"#c9971c",c2:"#f7dc6f",cost:4000}];
const SIGN=[{k:"basic",n:"종이 간판",cost:0},{k:"wood",n:"나무 간판",cost:300},{k:"chalk",n:"칠판 간판",cost:600},{k:"lantern",n:"등불 간판",cost:1200},{k:"cloth",n:"노렌 간판",cost:2000},{k:"neon",n:"네온 간판",cost:3500},{k:"gold",n:"금박 간판",cost:6000}];
const DECO=[{k:"lamp",n:"등불",e:"🏮",cost:200},{k:"plant",n:"화분",e:"🪴",cost:150},{k:"bell",n:"풍경",e:"🎐",cost:250},{k:"cat",n:"마스코트 고양이",e:"🐈",cost:400},{k:"lucky",n:"복고양이",cost:600},{k:"daruma",n:"다루마",cost:800},{k:"octo",n:"문어 풍선",cost:1000},{k:"sudare",n:"대나무 발",cost:1200},{k:"lanterns",n:"초롱 줄",cost:1500},{k:"board",n:"메뉴 칠판",cost:2000},{k:"cushion",n:"타코야끼 쿠션",cost:3000},{k:"trophy",n:"황금 문어 트로피",cost:8000}];
// 라운드(일차)마다 자동으로 열리는 것
const UNL=[[2,"mayo"],[3,"chz"],[4,"ramune"],[5,"ar_school"],[6,"rice"],[7,"katsuo"],[8,"shr"],[9,"tea"],[10,"ar_fest"],[11,"hot"],[12,"aonori"],[15,"ar_osaka"]];
const unlDay=k=>{const u=UNL.find(x=>x[1]===k);return u?u[0]:1};
const AREAS=[
 {k:"alley",n:"동네 골목",mult:1,need:0,cost:0,bg:"#1d2140"},
 {k:"school",n:"학교 앞",mult:1.3,need:8,cost:600,bg:"#182c3a"},
 {k:"fest",n:"여름 축제",mult:1.6,need:20,cost:1500,bg:"#2c1d40"},
 {k:"osaka",n:"오사카",mult:2,need:40,cost:3000,bg:"#2a1d24"}];
const REGS=[
 ["a1","alley","출근길 직장인","🧑‍💼","rush","oct","빨리요, 지각이에요!"],["a2","alley","동네 할머니","👵","n","oct","따끈하게 부탁해요~"],["a3","alley","산책하는 아저씨","🧔","n","oct","오늘도 맛있겠죠?"],["a4","alley","고양이 집사","👩","n","chz","고양이 간식도 사야 해요"],["a5","alley","골목 대장","😎","vip","oct","제일 맛있는 걸로!"],
 ["s1","school","배고픈 학생","🧒","kid","chz","용돈 털어서 왔어요!"],["s2","school","급식 놓친 친구","👦","rush","rice","배고파 죽겠어요!"],["s3","school","선생님","👩‍🏫","gour","chz","숙제도 타코야끼도 완벽하게!"],["s4","school","학원 가는 길","👧","rush","rice","5분 남았어요!"],["s5","school","학생회장","🧑‍🎓","vip","chz","반 친구들 몫까지요!"],
 ["f1","fest","불꽃놀이 커플","👫","n","shr","불꽃 보면서 먹을래요"],["f2","fest","매운맛 도전자","🥵","n","hot","더 맵게!"],["f3","fest","축제 스태프","🧑‍🔧","rush","shr","교대 시간이에요!"],["f4","fest","유카타 손님","👘","gour","shr","예쁘게 담아 주세요"],["f5","fest","축제 위원장","🤵","vip","hot","축제니까 넉넉하게!"],
 ["o1","osaka","오사카 아주머니","👩‍🦱","n","oct","맛있으면 또 올게요!"],["o2","osaka","관광객","🤳","n","oct","사진부터 찍을게요"],["o3","osaka","타코야끼 장인","👨‍🍳","gour","oct","내 눈은 못 속여요"],["o4","osaka","야구팬","🙋","rush","oct","경기 시작 전에!"],["o5","osaka","전설의 미식가","🧐","gour","oct","소문 듣고 왔어요"]
].map(r=>({id:r[0],a:r[1],n:r[2],f:r[3],t:r[4],fav:r[5],say:r[6]}));
const ACH=[{k:"sv50",n:"손님 50명",d:"손님 50명 대접",f:s=>s.served>=50,m:50,v:s=>s.served,r:100},{k:"sv300",n:"동네 맛집",d:"손님 300명 대접",f:s=>s.served>=300,m:300,v:s=>s.served,r:400},
 {k:"pf100",n:"완벽 100",d:"완벽하게 100개 굽기",f:s=>s.perf>=100,m:100,v:s=>s.perf,r:200},{k:"pf1000",n:"굽기 달인",d:"완벽하게 1000개 굽기",f:s=>s.perf>=1000,m:1000,v:s=>s.perf,r:800},
 {k:"cb15",n:"손이 안 보여",d:"연속 완벽 15번",f:s=>s.combo>=15,m:15,v:s=>s.combo,r:300},{k:"d10",n:"10일 장사",d:"10일 마감하기",f:s=>s.days>=10,m:10,v:s=>s.days,r:200},
 {k:"d30",n:"한 달 장사",d:"30일 마감하기",f:s=>s.days>=30,m:30,v:s=>s.days,r:600},{k:"cr3",n:"평론가 인정",d:"평론가에게 별 3개 3번",f:s=>s.crit>=3,m:3,v:s=>s.crit,r:500}];
const STK=["served","sold","perf","combo","days","crit"];
const EVT={rain:{n:"비 오는 날",e:"☔",d:"팁이 2배예요"},busy:{n:"손님 많은 날",e:"🎆",d:"손님이 자주 와요 · 목표 +20%"},crit:{n:"평론가 오는 날",e:"🧐",d:"별 3개면 보너스 3배"}};
const CRIT={id:"crit",img:"o5",a:"",n:"음식 평론가",f:"🧐",t:"gour",fav:"oct",say:"맛을 평가하러 왔어요"};
const evt=()=>S.day<3||S.day%3?null:EVT[["rain","busy","crit"][(S.day/3|0)%3]];
const STAGES=[{n:"노점",s:0,seat:3},{n:"푸드트럭",s:6,seat:3},{n:"가게",s:15,seat:4}];
const OWNKEYS=[...TOOLS.map(t=>t.k),...AUTO.map(t=>t.k),...Object.keys(FIL),...Object.keys(TOP),...Object.keys(DRK),...AWN.map(a=>"aw_"+a.k),...SIGN.map(a=>"sg_"+a.k),...DECO.map(d=>"de_"+d.k),...AREAS.map(a=>"ar_"+a.k)];
const $=id=>document.getElementById(id);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let S,G,paused=true,last=0,selF="oct",selT="sauce",tab="shop";

// 소리 (파일 없이 직접 만든 소리)
const SKEY="tako_snd";let SND={sfx:true,bgm:true},AC=null,bgT=0,bgI=0,bgNext=0;
try{const v=JSON.parse(localStorage.getItem(SKEY));if(v&&typeof v==="object"){SND.sfx=v.sfx!==false;SND.bgm=v.bgm!==false}}catch(e){}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==="suspended")AC.resume();return AC}
function tone(f,d,type,vol,at){const a=AC;if(!a)return;const t=at||a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={tap:[[520,.06,"triangle"]],flip:[[380,.05,"square",.05],[620,.07,"triangle",.08,.04]],ok:[[880,.08],[1320,.12,0,.12,.07]],bad:[[220,.18,"triangle"]],burn:[[150,.25,"sawtooth",.05]],
 coin:[[988,.08,"square",.06],[1319,.2,"square",.06,.07]],bell:[[1568,.3,0,.07],[2093,.35,0,.05,.05]],box:[[440,.06,"triangle"]],pour:[[300,.25,"sine",.08]],
 fever:[[523,.1],[659,.1,0,.12,.09],[784,.1,0,.12,.18],[1047,.25,0,.12,.27]]};
function sfx(k){if(!SND.sfx||!ac())return;const t=AC.currentTime;for(const [f,d,ty,v,dl] of SFX[k])tone(f,d,ty||"sine",v||.12,t+(dl||0))}
const MEL=[659,784,880,784,659,587,523,587,659,0,523,440,523,587,659,0];
function bgmTick(){if(!AC||!SND.bgm||paused||!G)return;if(bgNext<AC.currentTime)bgNext=AC.currentTime+.05;while(bgNext<AC.currentTime+.4){const f=MEL[bgI%MEL.length];if(f)tone(f,.3,"triangle",.035,bgNext);if(bgI%4===0)tone(MEL[bgI%MEL.length]?131:110,.35,"sine",.04,bgNext);bgI++;bgNext+=.28}}
function bgmStart(){if(!SND.bgm||!ac())return;bgNext=Math.max(bgNext,AC.currentTime+.05);clearInterval(bgT);bgT=setInterval(bgmTick,150)}
function sndSave(){try{localStorage.setItem(SKEY,JSON.stringify(SND))}catch(e){}renderSnd()}
function renderSnd(){$("sndBtn").innerHTML=UI(SND.sfx||SND.bgm?"snd1":"snd0");$("bSfx").textContent="효과음 "+(SND.sfx?"켜짐":"꺼짐");$("bBgm").textContent="배경음 "+(SND.bgm?"켜짐":"꺼짐")}
const UI=k=>`<img class="ui" src="img/u_${k}.webp" alt="">`,STAR=(n,t)=>UI("star").repeat(n)+(t?UI("star0").repeat(t-n):"");
const fresh=()=>({day:1,coins:0,stars:0,area:"alley",awn:"red",sign:"basic",own:{oct:true,sauce:true,aw_red:true,sg_basic:true,ar_alley:true},dex:{},st:{served:0,sold:0,perf:0,combo:0,days:0,crit:0},ach:{},att:{d:"",n:0},off:{}});
function load(){try{const r=JSON.parse(localStorage.getItem(KEY));if(!r||typeof r!=="object")return null;
 const s=fresh();s.day=Math.max(1,Math.min(9999,r.day|0));s.coins=Math.max(0,Math.min(1e9,r.coins|0));s.stars=Math.max(0,Math.min(99999,r.stars|0));
 if(r.own&&typeof r.own==="object")for(const k of OWNKEYS)if(has(r.own,k)&&r.own[k]===true)s.own[k]=true;
 if(r.off&&typeof r.off==="object")for(const t of AUTO)if(has(r.off,t.k)&&r.off[t.k]===true)s.off[t.k]=true;
 if(r.dex&&typeof r.dex==="object")for(const g of REGS)if(has(r.dex,g.id)){const v=r.dex[g.id]|0;if(v>=0&&v<=3)s.dex[g.id]=v}
 if(r.st&&typeof r.st==="object")for(const k of STK)if(has(r.st,k))s.st[k]=Math.max(0,Math.min(1e9,r.st[k]|0));
 if(r.ach&&typeof r.ach==="object")for(const a of ACH)if(has(r.ach,a.k)&&r.ach[a.k]===true)s.ach[a.k]=true;
 if(r.att&&typeof r.att==="object"&&typeof r.att.d==="string"&&/^\d{4}-\d\d-\d\d$/.test(r.att.d)){s.att.d=r.att.d;s.att.n=Math.max(0,Math.min(9999,r.att.n|0))}
 if(AREAS.some(a=>a.k===r.area)&&s.own["ar_"+r.area])s.area=r.area;
 if(AWN.some(a=>a.k===r.awn)&&s.own["aw_"+r.awn])s.awn=r.awn;
 s.own.sg_basic=true;if(SIGN.some(a=>a.k===r.sign)&&s.own["sg_"+r.sign])s.sign=r.sign;
 return s}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function grantUnl(mv){const nw=[];for(const [d,k] of UNL)if(d<=S.day&&!S.own[k]){S.own[k]=true;nw.push(k);if(mv&&k.startsWith("ar_")){S.area=k.slice(3);moved=AR().n}}return nw}
let moved="";
const unlName=k=>{if(k.startsWith("ar_"))return "📍 "+AREAS.find(a=>"ar_"+a.k===k).n;return (FIL[k]||TOP[k]||DRK[k]).n};
const nextUnl=()=>UNL.find(x=>x[0]>S.day);
const AR=()=>AREAS.find(a=>a.k===S.area);
const holes=()=>S.own.h16?16:S.own.h12?12:S.own.h9?9:6;
const stage=()=>{let r=STAGES[0];for(const x of STAGES)if(S.stars>=x.s)r=x;return r};
const goal=()=>Math.round((300+Math.min(S.day-1,14)*80+Math.max(0,S.day-15)*40)*AR().mult*(evt()===EVT.busy?1.2:1)/10)*10;
const fils=()=>Object.keys(FIL).filter(k=>S.own[k]);
const seats=()=>Math.min(6,stage().seat+(S.own.seat1?1:0)+(S.own.seat2?1:0));
const drinks=()=>Object.keys(DRK).filter(k=>S.own[k]);
const extras=()=>["mayo","katsuo","aonori"].filter(k=>S.own[k]);
const decoN=()=>Math.min(6,DECO.filter(d=>S.own["de_"+d.k]).length);
function regsOpen(){const rs=REGS.filter(r=>r.a===S.area);const n=Math.min(5,3+rs.filter(r=>(S.dex[r.id]|0)>=3).length);return rs.slice(0,n)}

function applyTheme(){const g=`linear-gradient(${AR().bg},#14162c)`;document.body.style.background=AR().bg;$("app").style.background=g;
 {const a=AWN.find(a=>a.k===S.awn);$("awn").style.setProperty("--aw",a.c);$("awn").style.setProperty("--aw2",a.c2||"rgba(0,0,0,.18)");$("awn").style.setProperty("--sw",a.c2?"76px":"40px")}$("stage").className="sg-"+(S.sign||"basic");
 $("decs").innerHTML=DECO.filter(d=>S.own["de_"+d.k]).map(d=>`<img src="img/d_${d.k}.webp" alt="">`).join("");$("scene").style.backgroundImage=`url(img/bg_${S.area}.webp)`;$("ctr").style.backgroundImage=`url(img/st_${STAGES.indexOf(stage())}.webp)`}
function startDay(){
 G={t:DAY_LEN,h:Array.from({length:holes()},()=>({s:0,t:0,q:0,f:null})),tray:[],c:Array(seats()).fill(null),spawn:1.5,box:null,ab:0,abx:0,asv:0,earn:0,served:0,lost:0,perfect:0,combo:0,best:0,fever:0,rush:false};
 if(!S.own[selF])selF="oct";if(!S.own[selT])selT="sauce";
 G.ev=evt();G.m=mkMis();G.crit=G.ev===EVT.crit?1:0;
 applyTheme();buildGrill();buildFils();buildDrk();buildTops();renderTop();renderC();renderTray();clearBox();
 let ok=false;try{ok=!!localStorage.getItem(HKEY)}catch(e){}
 if(!ok){$("ovHelp").classList.add("show");paused=true}else paused=false;
 attend();if(moved){banner(`📍 오늘부터 ${moved}에서 장사해요`);moved=""}if(G.ev)banner(`${G.ev.e} ${G.ev.n} · ${G.ev.d}`);banner("🎯 오늘의 미션 "+G.m.map(m=>m.n).join(" · "));renderMis();
}
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function attend(){const t=new Date(),td=ymd(t);if(S.att.d===td)return;const y=new Date(t);y.setDate(t.getDate()-1);
 S.att.n=S.att.d===ymd(y)?S.att.n+1:1;S.att.d=td;const r=50*Math.min(7,S.att.n);S.coins+=r;save();renderTop();banner(`📅 출석 ${S.att.n}일째 · 보너스 +${r}`)}
function mkMis(){const d=Math.min(S.day,20),r=30+d*5,P=[["serve",5+(d/3|0),"손님 {v}명 대접"],["perf",8+d,"완벽 {v}개 굽기"],["combo",4+Math.min(4,d/4|0),"연속 완벽 {v}번"],["star3",2+(d/6|0),"별 3개 대접 {v}번"],["nolost",1,"놓친 손님 없이 마감"]];
 if(drinks().length)P.push(["drink",2+(d/5|0),"음료 {v}잔 내주기"]);
 for(let i=P.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}
 return P.slice(0,3).map(([k,v,n])=>({k,v,n:n.replace("{v}",v),r,c:0,done:false}))}
function mis(k,a,set){if(!G||!G.m)return;for(const m of G.m){if(m.done||m.k!==k)continue;m.c=set?Math.max(m.c,a):m.c+a;
 if(m.c>=m.v){m.done=true;S.coins+=m.r;renderTop();banner(`🎯 미션 완료! +${m.r}`);sfx("coin")}}renderMis()}
function renderMis(){if(G&&G.m)$("mis").textContent="🎯 "+G.m.filter(m=>m.done).length+"/3"}
const misHTML=()=>G&&G.m?`<div class="mis">${G.m.map(m=>`<p>${m.done?"✅":"⬜"} ${m.n}${m.k!=="nolost"?` <small>${Math.min(m.c,m.v)}/${m.v}</small>`:""} <small>+${m.r}</small></p>`).join("")}</div>`:"";
function stat(k,a,set){S.st[k]=set?Math.max(S.st[k],a):S.st[k]+a}
function checkAch(){for(const a of ACH)if(!S.ach[a.k]&&a.f(S.st)){S.ach[a.k]=true;S.coins+=a.r;banner(`🏅 업적 '${a.n}' +${a.r}`)}renderTop()}
function buildGrill(){
 const n=holes(),cols=n>=12?4:3,rows=n/cols;
 const g=$("grill");g.innerHTML="";g.style.gridTemplateColumns=`repeat(${cols},auto)`;
 const avH=innerHeight-42-34-50-rows*7-(drinks().length?34:0),avW=innerWidth*0.46-22-cols*7;
 g.style.setProperty("--hs",Math.max(38,Math.min(avH/rows,avW/cols,92))+"px");
 G.h.forEach((h,i)=>{const d=document.createElement("div");d.className="hole";d.dataset.i=i;d.innerHTML='<div class="ring"></div><img class="fi" alt="" hidden>';g.appendChild(d);h.el=d});
}
function buildFils(){const b=$("fils");b.innerHTML=fils().map(k=>`<div class="chip${k===selF?" on":""}" data-f="${k}"><img class="ico" src="img/f_${k}.webp" alt="">${FIL[k].n}</div>`).join("");
 b.querySelectorAll(".chip").forEach(c=>c.addEventListener("pointerdown",()=>{selF=c.dataset.f;buildFils()}))}
function buildDrk(){const b=$("drk");b.innerHTML=drinks().map(k=>`<div class="chip dk" data-d="${k}"><span style="display:flex;align-items:center;gap:3px"><img class="ico" src="img/k_${k}.webp" alt="">${DRK[k].n}</span><div class="m"><i></i></div></div>`).join("");
 b.querySelectorAll(".dk").forEach(c=>c.addEventListener("pointerdown",e=>{if(paused||!G)return;if(!G.box){pop(c,"손님부터 눌러요");return}pour={k:c.dataset.d,v:0,el:c};sfx("pour")}));renderDrk()}
let pour=null;
function endPour(){if(!pour)return;const v=pour.v,q=v>=60&&v<=85?1:v>=40&&v<100?.6:.25;if(G&&G.box){G.box.dr={k:pour.k,q};pop(pour.el,q===1?"딱 좋아요!":v>=85?"넘쳤어요":"조금 모자라요");sfx(q===1?"ok":"bad")}pour=null;renderDrk()}
function renderDrk(){const cu=G&&G.box?G.c[G.box.ci]:null;document.querySelectorAll(".dk").forEach(c=>{const k=c.dataset.d;
 c.querySelector(".m i").style.width=(pour&&pour.k===k?Math.min(100,pour.v):G&&G.box&&G.box.dr&&G.box.dr.k===k?60:0)+"%";
 c.classList.toggle("req",!!(cu&&cu.dr===k));c.classList.toggle("done",!!(G&&G.box&&G.box.dr&&G.box.dr.k===k))})}
function buildTops(){const b=$("tops");b.innerHTML=Object.keys(TOP).map(k=>`<div class="tc${S.own[k]?"":" lock"}${k===selT?" on":""}" data-t="${k}"><img src="img/t_${k}.webp" alt="">${TOP[k].n}<div class="m"><i></i></div></div>`).join("")+'<button id="serveBtn" disabled>내주기</button>';
 b.querySelectorAll(".tc").forEach(c=>c.addEventListener("pointerdown",()=>{if(!S.own[c.dataset.t])return;selT=c.dataset.t;b.querySelectorAll(".tc").forEach(x=>x.classList.toggle("on",x===c))}));
 $("serveBtn").onclick=()=>{if(G&&G.box)serve()};renderMeters()}

// 불판 쓸기
let drag=null;const gw=$("grillWrap");
const holeAt=(x,y)=>{const e=document.elementFromPoint(x,y);const h=e&&e.closest(".hole");return h?+h.dataset.i:-1};
gw.addEventListener("pointerdown",e=>{if(paused||!G)return;drag=new Set();const i=holeAt(e.clientX,e.clientY);if(i>=0){drag.add(i);tapHole(i)}});
gw.addEventListener("pointermove",e=>{if(!drag)return;const i=holeAt(e.clientX,e.clientY);if(i>=0&&!drag.has(i)){drag.add(i);tapHole(i)}});
addEventListener("pointerup",()=>{drag=null;rub=null;endPour()});addEventListener("pointercancel",()=>{drag=null;rub=null;endPour()});
const W1=[3.2,5.7,7.2],W2=[2.5,4.5,6.5];
function tapHole(i){
 const h=G.h[i],el=h.el;
 if(h.s===0){h.s=1;h.t=0;h.q=0;h.f=null;sfx("tap")}
 else if(h.s===1){
  if(!h.f){h.f=selF;sfx("tap")}
  else{if(h.t<1.5)return;h.q=h.t>=W1[0]?2:1;h.s=2;h.t=0;sfx("flip")}}
 else if(h.s===2){
  if(h.t<1.2)return;
  if(G.tray.length>=(S.own.plate?36:24)){pop(el,"접시가 가득!");return}
  const q=h.q+(h.t>=W2[0]?2:1);G.tray.push({f:h.f,q});
  if(q===4){G.perfect++;G.combo++;G.best=Math.max(G.best,G.combo);stat("perf",1);stat("combo",G.combo,1);mis("perf",1);mis("combo",G.combo,1);pop(el,G.combo>1?`완벽 ×${G.combo}`:"완벽!");sfx("ok");
   if(G.combo>=8&&!G.fever){G.fever=S.own.fan?15:10;G.combo=0;banner(UI("fire")+" 피버! 돈 2배");sfx("fever")}}
  else{G.combo=0;sfx("box")}
  h.s=0;h.t=0;h.f=null;renderTray()}
 else if(h.s===9){h.s=0;h.t=0;h.f=null;pop(el,"버렸어요")}
 drawHole(h);renderCombo();
}
function drawHole(h){
 const el=h.el;el.className="hole"+(h.s?" s"+h.s:"");
 let g="g0";if(h.s===1)g=h.f==="oct"?"g2":"g1";else if(h.s===2)g=h.t<.35?"g3":h.t>=W2[0]?"g5":"g4";else if(h.s===9)g="g6";
 if(el._g!==g){el._g=g;el.style.backgroundImage=`url(img/${g}.webp)`}
 const fi=el.querySelector(".fi"),show=h.s===1&&h.f&&h.f!=="oct";fi.hidden=!show;if(show&&fi._f!==h.f){fi._f=h.f;fi.src=`img/f_${h.f}.webp`}
 let p=0;const W=h.s===1?W1:W2;
 if(h.s===1&&!h.f&&h.t>1)el.classList.add("need");
 if(h.s===1||h.s===2){p=Math.min(100,h.t/W[1]*100);if(h.s===1&&!h.f){}else if(h.t>=W[0]&&h.t<=W[1])el.classList.add("ready");if(h.t>W[1])el.classList.add("late")}
 el.style.setProperty("--p",h.s?p:0);
}
// 손님
function newCust(){
 const here=G.c.filter(c=>c&&c.r).map(c=>c.r.id),all=regsOpen(),pool=all.filter(r=>!here.includes(r.id)),src=pool.length?pool:all;let r=src[Math.random()*src.length|0];if(S.own.vip2&&r.t!=="vip"&&Math.random()<.3){const v=src.find(x=>x.t==="vip");if(v)r=v}
 if(G.crit===1&&G.t<DAY_LEN-25){G.crit=2;r=CRIT;setTimeout(()=>banner("🧐 평론가가 왔어요! 완벽하게 대접해 보세요"),300)}
 const counts=S.own.box8?[4,6,8]:[4,6],own=fils();
 const n=r.t==="kid"?4:r.t==="vip"?counts[counts.length-1]:counts[Math.random()*counts.length|0];
 const fav=S.own[r.fav]?r.fav:"oct",fil={};
 const other=own.filter(k=>k!==fav);
 if(other.length&&Math.random()<.45&&r.t!=="kid"){const o=other[Math.random()*other.length|0],m=2*(1+(Math.random()*(n/2-1)|0));fil[fav]=n-m;fil[o]=m}else fil[fav]=n;
 const ex=extras();const top=["sauce",...(r.t==="kid"?[]:r.t==="gour"?ex:ex.filter(()=>Math.random()<.5))];
 const strict=S.area==="osaka"?.8:1,deco=1+decoN()*.03+(S.own.chair?.15:0);
 const max=((r.t==="rush"?20:32)+Math.random()*6)*strict*deco;
 const dk=drinks(),dr=dk.length&&Math.random()<.4?dk[Math.random()*dk.length|0]:null;
 return{r,n,fil,top,dr,pat:1,max:r===CRIT?max*1.3:max,born:G.t,anim:true}
}
function renderC(){
 const box=$("custs");box.innerHTML="";
 G.c.forEach((c,i)=>{const d=document.createElement("div");
  if(!c){d.className="cust empty";box.appendChild(d);return}
  if(c.leaving){d.className="cust leave";d.innerHTML=c.html||"";box.appendChild(d);c.el=d;return}
  d.className="cust "+c.r.t+(c.r===CRIT?" crit":"")+(c.ang?" angry":"")+(c.anim?" enter":"")+(G.box&&G.box.ci===i?" box":canFill(c)?" can":"");
  const talk=G.t>c.born-3;
  d.innerHTML=`<div class="bubble">${talk?`<div class="say">${c.r.say}</div>`:`<div class="nm">${c.r.t!=="n"?`<span class="badge">${UI(c.r.t)}</span> `:""}${c.r.n}</div>`}<div class="ord">${Object.keys(c.fil).map(k=>`<span><img class="ico" src="img/f_${k}.webp" alt="">${c.fil[k]}</span>`).join("")}${c.dr?`<span><img class="ico" src="img/k_${c.dr}.webp" alt="${DRK[c.dr].n}"></span>`:""}</div><div class="tops">${c.top.filter(t=>t!=="sauce").map(t=>`<span class="tag">${TOP[t].n}</span>`).join("")}${c.r.t==="gour"?'<span class="tag">완벽만</span>':""}</div><div class="pat"><i style="width:${c.pat*100}%"></i></div></div><img class="who" src="img/c_${c.r.img||c.r.id}.webp" alt="${c.r.n}">`;
  d.addEventListener("pointerdown",()=>tapCust(i));c.el=d;box.appendChild(d);
  if(c.anim){c.anim=false;requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove("enter")))}});
}
function canFill(c){for(const k in c.fil)if(G.tray.filter(b=>b.f===k).length<c.fil[k])return false;return true}
function tapCust(i){
 if(paused)return;const c=G.c[i];if(!c||c.leaving)return;
 if(G.box){if(G.box.ci===i)serve();else pop(c.el,"포장 중인 상자부터!");return}
 const lack=Object.keys(c.fil).map(k=>[k,c.fil[k]-G.tray.filter(b=>b.f===k).length]).filter(x=>x[1]>0);
 if(lack.length){pop(c.el,lack.map(x=>`${FIL[x[0]].n} ${x[1]}개`).join(" · ")+" 더!");return}
 const balls=[];for(const k in c.fil){const mine=G.tray.filter(b=>b.f===k).sort((a,b)=>b.q-a.q).slice(0,c.fil[k]);for(const b of mine){G.tray.splice(G.tray.indexOf(b),1);balls.push(b)}}
 G.box={ci:i,balls,amt:{sauce:0,mayo:0,katsuo:0,aonori:0}};
 renderTray();renderC();drawBox();autoBox();renderMeters();renderDrk();sfx("box");$("serveBtn").disabled=false;$("boxMsg").textContent="";
}
// 상자 & 토핑
const cv=$("boxC"),cx=cv.getContext("2d");let rub=null;
function sizeBox(){const r=$("boxWrap").getBoundingClientRect();cv.width=Math.round(r.width-6)*2;cv.height=Math.round(r.height-6)*2}
function ballPos(n){const cols=n<=4?2:n<=6?3:4,rows=Math.ceil(n/cols),W=cv.width,H=cv.height,s=Math.min(W/cols,H/rows)*.86,out=[];
 for(let i=0;i<n;i++){const r=i/cols|0,c=i%cols;out.push([W/2+(c-(cols-1)/2)*s,H/2+(r-(rows-1)/2)*s,s*.45])}return out}
const IMG={};["ball","box"].forEach(k=>{const i=new Image();i.src=`img/${k}.webp`;i.onload=()=>{if(G&&G.box)redrawBox()};IMG[k]=i});
function drawBox(){sizeBox();cx.clearRect(0,0,cv.width,cv.height);
 if(!G||!G.box)return;const B=IMG.ball;ballPos(G.box.balls.length).forEach(([x,y,r])=>{if(B.complete&&B.naturalWidth)cx.drawImage(B,x-r,y-r,r*2,r*2);else{cx.fillStyle="#d98b35";cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}})}
function redrawBox(){drawBox()}
function clearBox(){G.box=null;drawBox();$("boxMsg").innerHTML="손님을 누르면<br>상자에 담아요";$("serveBtn").disabled=true;renderMeters();renderDrk()}
function renderMeters(){document.querySelectorAll(".tc").forEach(c=>{const k=c.dataset.t,a=G&&G.box?G.box.amt[k]:0;c.querySelector(".m i").style.width=Math.min(100,a/2)+"%";
 const cu=G&&G.box?G.c[G.box.ci]:null;c.classList.toggle("req",!!(cu&&cu.top.includes(k)))})}
const bw=$("boxWrap");
bw.addEventListener("pointerdown",e=>{if(paused||!G||!G.box)return;const r=cv.getBoundingClientRect();rub={x:(e.clientX-r.left)*2,y:(e.clientY-r.top)*2,acc:0};addTop(rub.x,rub.y,0)});
bw.addEventListener("pointermove",e=>{if(!rub||!G.box)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*2,y=(e.clientY-r.top)*2,d=Math.hypot(x-rub.x,y-rub.y);if(d<4)return;
 const T=TOP[selT];if(T.m==="line"){cx.strokeStyle=T.c;cx.lineWidth=T.w*2;cx.lineCap="round";cx.beginPath();cx.moveTo(rub.x,rub.y);cx.lineTo(x,y);cx.stroke()}
 addTop(x,y,d);rub.x=x;rub.y=y});
function addTop(x,y,d){const T=TOP[selT],a=G.box.amt;
 if(T.m==="line")a[selT]+=d/cv.width*18;
 else{rub.acc+=d;if(d===0||rub.acc>14){rub.acc=0;a[selT]+=6;cx.fillStyle=T.c;for(let k=0;k<3;k++){const px=x+(Math.random()-.5)*30,py=y+(Math.random()-.5)*30;
  if(T.m==="flake"){cx.save();cx.translate(px,py);cx.rotate(Math.random()*3);cx.fillRect(-5,-3,10,6);cx.restore()}else{cx.beginPath();cx.arc(px,py,2.5,0,7);cx.fill()}}}}
 renderMeters()}
function topScore(c,a){let s=0,n=0;for(const k of ["sauce","mayo","katsuo","aonori"]){if(!S.own[k])continue;const v=a[k];
 if(c.top.includes(k)){n++;s+=v>=70&&v<=130?1:v>=40&&v<=170?.6:v>0?.25:0}else if(v>15){n++;s+=.4}}
 return n?s/n:1}
function serve(){
 const b=G.box,c=G.c[b.ci];if(!c){clearBox();return}
 const bake=b.balls.reduce((a,x)=>a+x.q,0)/b.balls.length/4,allP=b.balls.every(x=>x.q===4),tp=topScore(c,b.amt);
 const dq=c.dr?(b.dr&&b.dr.k===c.dr?b.dr.q:0):1;
 let sc=c.dr?.35*bake+.35*tp+.15*c.pat+.15*dq:.4*bake+.4*tp+.2*c.pat;const st=sc>=.88?3:sc>=.7?2:sc>=.45?1:0;
 const mult=AR().mult,ex=c.top.length-1;
 let pay=(c.n*8+ex*c.n*2+(c.dr&&dq>0?15:0))*mult,tip=pay*.6*sc*(c.r.t==="vip"?3:1);
 if(c.r.t==="gour"){if(allP&&st===3)pay*=2;else{pay*=.3;tip=0}}
 if(c.r.t==="kid"&&st>=2)tip+=10;
 if(G.ev===EVT.rain)tip*=2;if(c.r===CRIT&&st===3){pay*=3;tip*=3;stat("crit",1)}
 let tot=Math.round(pay*(.5+.5*sc)+tip);if(G.fever)tot*=2;
 S.coins+=tot;G.earn+=tot;G.served++;stat("served",1);stat("sold",c.n);mis("serve",1);if(st===3)mis("star3",1);if(c.dr&&dq>0)mis("drink",1);
 const tipN=Math.round(tip*(G.fever?2:1));if(c.r===CRIT)setTimeout(()=>banner(st===3?"🧐 평론가 별 3개! 보너스 3배":"🧐 평론가가 아쉬워하며 떠났어요"),400);
 const prev=S.dex[c.r.id]|0;if(c.r!==CRIT&&st>prev){S.dex[c.r.id]=st;if(st===3&&prev<3){const nx=REGS.filter(r=>r.a===S.area);const open=regsOpen();if(open.length<=5)setTimeout(()=>banner(`${UI("star")} ${c.r.n} 단골 완성! 새 손님이 올 수 있어요`),600)}}
 const R=[["e3","이게 뭐예요"],["e2","그럭저럭"],["e1","맛있어요"],["e0","최고예요!"]][st];
 const el=c.el;el.querySelector(".bubble").innerHTML=`<div class="re"><img src="img/${R[0]}.webp" alt="">${R[1]} ${STAR(st)}</div>`;c.leaving=true;c.html=el.innerHTML;el.classList.add("leave");pop(el,`+${tot}`+(G.fever?" ×2":"")+(tipN>0?` · 팁 ${tipN}`:""));flyCoin(el);
 const i=b.ci;setTimeout(()=>{if(G&&G.c[i]===c){G.c[i]=null;renderC()}},1200);
 clearBox();renderTop();sfx(st>=2?"coin":"bad");checkAch();
}
function leave(c,i){const el=c.el;c.leaving=true;sfx("bad");if(c.r===CRIT)banner("🧐 평론가가 기다리다 떠났어요");
 if(el){el.querySelector(".bubble").innerHTML='<div class="re"><img src="img/e3.webp" alt="">너무 늦어요…</div>';c.html=el.innerHTML;el.classList.add("leave")}
 setTimeout(()=>{if(G&&G.c[i]===c){G.c[i]=null;renderC()}},1200)}
function renderTray(){const t=$("tray");t.querySelectorAll(".b").forEach(e=>e.remove());
 G.tray.forEach((b,i)=>{const d=document.createElement("div");d.className="b"+(b.q===4?" p":"");d.innerHTML=`<i style="background:${FIL[b.f].c}"></i>`;
  d.addEventListener("pointerdown",()=>{if(paused)return;G.tray.splice(i,1);renderTray()});t.insertBefore(d,$("trayN"))});
 $("trayN").textContent=G.tray.length;
 document.querySelectorAll(".cust").forEach((d,i)=>{const c=G.c[i];if(c&&!c.leaving&&!(G.box&&G.box.ci===i))d.classList.toggle("can",canFill(c))})}
function renderCombo(){$("combo").innerHTML=G.fever?`${UI("fire")} ${Math.ceil(G.fever)}`:G.combo>1?`완벽 ×${G.combo}`:""}
function renderTop(){$("day").textContent=S.day+"일차"+(G&&G.ev?" "+G.ev.e:"");$("area").textContent=AR().n;$("stage").textContent=stage().n;$("coins").textContent=S.coins;
 $("timeI").style.width=(G?Math.max(0,G.t)/DAY_LEN*100:100)+"%";$("goalI").style.width=(G?Math.min(100,G.earn/goal()*100):0)+"%"}
function pop(el,txt){const r=el.getBoundingClientRect();const p=document.createElement("div");p.className="pop";p.textContent=txt;
 p.style.left=(r.left+r.width/2)+"px";p.style.top=(r.top+r.height/3)+"px";p.style.transform="translate(-50%,0)";document.body.appendChild(p);
 requestAnimationFrame(()=>{p.style.transform="translate(-50%,-30px)";p.style.opacity="0"});setTimeout(()=>p.remove(),850)}
function flyCoin(el){const a=el.getBoundingClientRect(),b=$("coins").getBoundingClientRect();const p=document.createElement("div");p.className="pop";p.innerHTML='<span class="coin"></span>';
 p.style.left=(a.left+a.width/2)+"px";p.style.top=(a.top+a.height/2)+"px";document.body.appendChild(p);
 requestAnimationFrame(()=>{p.style.transform=`translate(${b.left-a.left-a.width/2}px,${b.top-a.top-a.height/2}px)`});setTimeout(()=>p.remove(),800)}
let bt=0,bq=[];function banner(t){bq.push(t);if(bq.length>6)bq.splice(1,1);if(bq.length===1)showB()}
function showB(){const b=$("banner");b.innerHTML=bq[0];b.style.display="block";clearTimeout(bt);bt=setTimeout(()=>{bq.shift();if(bq.length)showB();else b.style.display="none"},1900)}

function step(dt){
 G.t-=dt;
 if(pour){pour.v+=dt*55;if(pour.v>=110)endPour();else renderDrk()}
 if(G.fever){G.fever=Math.max(0,G.fever-dt);renderCombo()}
 gw.classList.toggle("fever",G.fever>0);
 const cook=(G.fever?dt*1.3:dt)*(S.own.fire?1.15:1);
 for(const [i,h] of G.h.entries()){if(h.s===9&&on("a_burn")){h.t+=dt;if(h.t>.8)tapHole(i);continue}if(!h.s||h.s===9)continue;h.t+=cook;
  if(h.s===1&&h.f&&on("helper")&&h.t>=4.4){h.q=2;h.s=2;h.t=0}
  if(h.s===2&&on("a_pick")&&h.t>=W2[0]+.4&&G.tray.length<(S.own.plate?36:24)){G.tray.push({f:h.f,q:h.q+2});h.s=0;h.t=0;h.f=null;drawHole(h);renderTray();continue}
  if(h.s===1&&h.t>W1[2]||h.s===2&&h.t>W2[2]){h.s=9;h.t=0;sfx("burn");if(G.combo){G.combo=0;renderCombo()}}
  drawHole(h)}
 autoRun(dt);
 const rl=S.area==="fest"?16:12,rush=G.t<50&&G.t>50-rl;if(rush&&!G.rush){G.rush=true;banner("🏃 손님이 몰려와요!")}
 G.spawn-=dt;
 if(G.spawn<=0&&G.t>6){const k=G.c.indexOf(null);if(k>=0){G.c[k]=newCust();renderC();sfx("bell")}G.spawn=rush?1.8:((S.own.flyer?4:6)+Math.random()*3)*(G.ev===EVT.busy?.75:1)}
 let ch=false;G.c.forEach((c,i)=>{if(!c||c.leaving)return;c.pat-=dt/c.max;
  if(c.pat<=0){if(G.box&&G.box.ci===i){G.tray.push(...G.box.balls);clearBox();renderTray()}G.lost++;leave(c,i)}
  else if(c.pat<.3&&!c.ang){c.ang=true;if(c.el)c.el.classList.add("angry")}
  else if(c.el){c.el.querySelector(".pat i").style.width=c.pat*100+"%";if(c.el.querySelector(".say")&&G.t<c.born-3)ch=true}});
 if(ch)renderC();
 renderTop();
 if(G.t<=0)endDay();
}
let infoP=false;function loop(ts){const dt=Math.min(.1,(ts-last)/1000||0);last=ts;if(window.AppInfo){const o=AppInfo.isOpen();if(o&&G&&!paused){paused=true;infoP=true}else if(!o&&infoP){infoP=false;if(G)paused=false}}if(!paused&&G)step(dt);requestAnimationFrame(loop)}

function autoRun(dt){
 if(on("a_bat")){G.ab-=dt;if(G.ab<=0){G.ab=.9;const i=G.h.findIndex(h=>h.s===0);if(i>=0){const nd={};G.c.forEach(c=>{if(c&&!c.leaving)for(const k in c.fil)nd[k]=(nd[k]||0)+c.fil[k]});for(const b of G.tray)if(nd[b.f])nd[b.f]--;for(const h of G.h)if(h.f&&nd[h.f])nd[h.f]--;
  let bk=null;for(const k in nd)if(nd[k]>0&&S.own[k]&&(!bk||nd[k]>nd[bk]))bk=k;const sv=selF;selF=bk||sv;tapHole(i);tapHole(i);selF=sv}}}
 if(on("a_box")&&!G.box){G.abx-=dt;if(G.abx<=0){G.abx=1.2;let bi=-1;G.c.forEach((c,i)=>{if(c&&!c.leaving&&canFill(c)&&(bi<0||c.pat<G.c[bi].pat))bi=i});if(bi>=0)tapCust(bi)}}
 if(on("a_serve")&&G.box&&!pour){const c=G.c[G.box.ci],a=G.box.amt;if(c&&c.top.every(k=>!S.own[k]||a[k]>=70)&&(!c.dr||G.box.dr)){G.asv+=dt;if(G.asv>.8){G.asv=0;serve()}}else G.asv=0}}
function autoBox(){const c=G.c[G.box.ci];if(!c)return;
 for(const k of c.top){if(!S.own[k]||!(k==="sauce"?on("a_sauce"):on("a_top")))continue;const T=TOP[k],W=cv.width,H=cv.height;
  if(T.m==="line"){cx.strokeStyle=T.c;cx.lineWidth=T.w*2;cx.lineCap="round";cx.beginPath();for(let j=0;j<=8;j++){const x=W*.15+W*.7*j/8,y=H/2+(j%2?-1:1)*H*.22;j?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()}
  else{cx.fillStyle=T.c;for(let j=0;j<36;j++){const x=W*(.15+.7*Math.random()),y=H*(.15+.7*Math.random());if(T.m==="flake"){cx.save();cx.translate(x,y);cx.rotate(Math.random()*3);cx.fillRect(-5,-3,10,6);cx.restore()}else{cx.beginPath();cx.arc(x,y,2.5,0,7);cx.fill()}}}
  G.box.amt[k]=100}
 if(c.dr&&on("a_drink"))G.box.dr={k:c.dr,q:1};renderMeters();renderDrk()}
function endDay(){
 paused=true;if(G.lost===0&&G.served>0)mis("nolost",1);stat("days",1);checkAch();const wage=AUTO.filter(t=>on(t.k)).reduce((a,t)=>a+t.w,0);if(wage){G.earn=Math.max(0,G.earn-wage);S.coins=Math.max(0,S.coins-wage)}const g=goal(),st=G.earn>=g*1.5?3:G.earn>=g?2:G.earn>=g*.5?1:0;
 const before=stage().n;S.stars+=st;const after=stage().n;
 $("endT").textContent=`${S.day}일차 마감 · ${AR().n}`;
 $("endS").innerHTML=`<div class="stars">${STAR(st,3)}</div><p>번 돈 <span class="coin"></span> ${G.earn} / 목표 ${g}</p>${wage?`<p>알바비 -${wage} (번 돈에서 빠졌어요)</p>`:""}<p>손님 ${G.served}명 · 놓친 손님 ${G.lost}명 · 최고 연속 완벽 ${G.best}</p>${before!==after?`<p><b>🎉 ${after}(으)로 성장했어요!</b>${after==="가게"&&seats()<6?" 손님 자리 +1":""}</p>`:""}${G.ev?`<p>${G.ev.e} ${G.ev.n}</p>`:""}${misHTML()}<p style="opacity:.7">모은 별 ${S.stars} · 출석 ${S.att.n}일째</p>`;
 S.day++;const nw=grantUnl(1),nx=nextUnl();$("endS").querySelector(".stars").insertAdjacentHTML("afterend",(moved?`<p style="color:#c0392b"><b>📍 내일부터 ${moved}에서 장사해요!</b></p>`:"")+(nw.filter(k=>!k.startsWith("ar_")).length?`<p style="color:#c0392b"><b>🎁 새로 열렸어요: ${nw.filter(k=>!k.startsWith("ar_")).map(unlName).join(" · ")}</b></p>`:"")+(nx?`<p style="opacity:.7">다음 해금 ${nx[0]}일차 · ${unlName(nx[1])}</p>`:nw.length?"<p><b>🎉 모든 재료·지역이 열렸어요!</b></p>":""));G=null;save();tab="shop";renderTabs();$("ovEnd").classList.add("show");{const c=document.querySelector("#ovEnd .card");if(c)c.scrollTop=0}
}
const TABS=[["shop","상점"],["deco","꾸미기"],["area","지역"],["dex","도감"],["ach","업적"]];
function renderTabs(){$("tabs").innerHTML=TABS.map(t=>`<button class="tab${t[0]===tab?" on":""}" data-k="${t[0]}">${t[1]}</button>`).join("");
 $("tabs").querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.k;renderTabs()});
 const B=$("tabBody");
 const item=(key,n,d,c,ok,act,label)=>`<div class="it"><div><b>${n}</b><small>${d}</small></div><button data-key="${key}" ${ok?"":"disabled"}>${label||'<span class="coin"></span> '+c}</button></div>`;
 if(tab==="shop"){
  const lk=t=>(t.s||0)>S.stars,tl=(t,auto)=>item(t.k,t.n,auto?`${t.d} · 하루 알바비 ${t.w}`:t.d,t.c,auto&&S.own[t.k]?1:!S.own[t.k]&&!lk(t)&&S.coins>=t.c,0,S.own[t.k]?(auto?(S.off[t.k]?"꺼짐":"켜짐"):"보유"):lk(t)?`${UI("star")} ${t.s}`:0);
  B.innerHTML=`<div class="sec">도구</div><div class="grid">${TOOLS.filter(t=>!t.need||S.own[t.need]||S.own[t.k]).map(t=>tl(t)).join("")}</div>
  <div class="sec">자동화 · 산 뒤에 누르면 켜고 꺼요</div><div class="grid">${AUTO.filter(t=>!t.need||S.own[t.need]||S.own[t.k]).map(t=>tl(t,1)).join("")}</div>
  <div class="sec">속재료 · 일차마다 열려요</div><div class="grid">${Object.keys(FIL).filter(k=>FIL[k].cost).map(k=>item(k,`<img class="ico" src="img/f_${k}.webp" alt=""> `+FIL[k].n,"새 주문이 생겨요",0,0,0,S.own[k]?"열림":"🔒 "+unlDay(k)+"일차")).join("")}</div>
  <div class="sec">음료</div><div class="grid">${Object.keys(DRK).map(k=>item(k,`<img class="ico" src="img/k_${k}.webp" alt=""> `+DRK[k].n,"음료 주문이 생겨요",0,0,0,S.own[k]?"열림":"🔒 "+unlDay(k)+"일차")).join("")}</div>
  <div class="sec">토핑</div><div class="grid">${Object.keys(TOP).filter(k=>TOP[k].cost).map(k=>item(k,`<img class="ico" src="img/t_${k}.webp" alt=""> `+TOP[k].n,"더 비싸게 팔려요",0,0,0,S.own[k]?"열림":"🔒 "+unlDay(k)+"일차")).join("")}</div>`;
  B.querySelectorAll("button[data-key]").forEach(b=>{if(S.off[b.dataset.key])b.style.cssText="background:#d8cfc0;color:#6b5a48"});B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key,au=AUTO.find(x=>x.k===k);if(au&&S.own[k]){if(S.off[k])delete S.off[k];else S.off[k]=true;save();renderTabs();return}const t=TOOLS.find(x=>x.k===k)||au;if(t&&(t.s||0)>S.stars)return;if(!t)return;const c=t.c;if(S.own[k]||S.coins<c)return;S.coins-=c;S.own[k]=true;save();renderTabs()})}
 if(tab==="deco"){
  B.innerHTML=`<div class="sec">천막 색</div><div class="grid">${AWN.map(a=>item("aw_"+a.k,a.n,`<span class="dot" style="background:${a.c2?`linear-gradient(90deg,${a.c} 50%,${a.c2} 50%)`:a.c}"></span>`,a.cost,S.own["aw_"+a.k]?S.awn!==a.k:S.coins>=a.cost,0,S.awn===a.k?"사용 중":S.own["aw_"+a.k]?"쓰기":0)).join("")}</div>
  <div class="sec">간판</div><div class="grid">${SIGN.map(a=>item("sg_"+a.k,a.n,`<span class="sg-${a.k} sgp">타코톡톡</span>`,a.cost,S.own["sg_"+a.k]?S.sign!==a.k:S.coins>=a.cost,0,S.sign===a.k?"사용 중":S.own["sg_"+a.k]?"쓰기":0)).join("")}</div>
  <div class="sec">장식 (6개까지 하나마다 손님이 3% 더 기다려요)</div><div class="grid">${DECO.map(d=>item("de_"+d.k,`<img class="ico" src="img/d_${d.k}.webp" alt=""> `+d.n,"가게에 놓여요",d.cost,!S.own["de_"+d.k]&&S.coins>=d.cost,0,S.own["de_"+d.k]?"보유":0)).join("")}</div>`;
  B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key;
   if(k.startsWith("aw_")){const a=AWN.find(x=>"aw_"+x.k===k);if(!S.own[k]){if(S.coins<a.cost)return;S.coins-=a.cost;S.own[k]=true}S.awn=a.k}
   else if(k.startsWith("sg_")){const a=SIGN.find(x=>"sg_"+x.k===k);if(!S.own[k]){if(S.coins<a.cost)return;S.coins-=a.cost;S.own[k]=true}S.sign=a.k}
   else{const d=DECO.find(x=>"de_"+x.k===k);if(S.own[k]||S.coins<d.cost)return;S.coins-=d.cost;S.own[k]=true}
   save();renderTabs()})}
 if(tab==="area"){
  B.innerHTML=`<div class="grid">${AREAS.map(a=>{const own=S.own["ar_"+a.k];return item("ar_"+a.k,a.n,`수입 ×${a.mult}`,0,own&&S.area!==a.k,0,S.area===a.k?"여기서 장사 중":own?"가기":"🔒 "+unlDay("ar_"+a.k)+"일차")}).join("")}</div>`;
  B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const a=AREAS.find(x=>"ar_"+x.k===b.dataset.key);
   if(!S.own["ar_"+a.k])return;S.area=a.k;save();renderTabs()})}
 if(tab==="dex")B.innerHTML=dexHTML();
 if(tab==="ach")B.innerHTML=achHTML();
}
const achHTML=()=>`<div class="grid">${ACH.map(a=>`<div class="it"><div><b>${S.ach[a.k]?"🏅 ":""}${a.n}</b><small>${a.d} · <span class="coin"></span> ${a.r}</small></div><button disabled>${S.ach[a.k]?"완료":Math.min(a.v(S.st),a.m)+"/"+a.m}</button></div>`).join("")}</div>`;
function dexHTML(){return AREAS.map(a=>{const open=S.own["ar_"+a.k],cur=S.area;
 const rs=REGS.filter(r=>r.a===a.k),n=Math.min(5,3+rs.filter(r=>(S.dex[r.id]|0)>=3).length);
 return `<div class="sec">${a.n}</div><div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">${rs.map((r,i)=>{const seen=open&&i<n;return `<div class="dex${seen?"":" lock"}"><div class="f"><img src="img/c_${r.id}.webp" alt=""></div><b>${seen?r.n:"???"}</b>${seen?STAR(S.dex[r.id]|0,3):""}</div>`}).join("")}</div>`}).join("")+'<p style="opacity:.7;margin-top:6px">손님을 별 3개로 대접하면 그 지역에 새 단골이 와요</p>'}

$("sndBtn").onclick=()=>{const on=!(SND.sfx||SND.bgm);SND.sfx=on;SND.bgm=on;sndSave();if(on){ac();bgmStart()}};
$("bSfx").onclick=()=>{SND.sfx=!SND.sfx;sndSave();sfx("tap")};$("bBgm").onclick=()=>{SND.bgm=!SND.bgm;sndSave()};
addEventListener("pointerdown",()=>{if(SND.sfx||SND.bgm){ac();if(SND.bgm&&!bgT)bgmStart()}},{capture:true});
$("bNext").onclick=()=>{$("ovEnd").classList.remove("show");startDay()};
const goNew=()=>{$("ovNew").classList.remove("show");S=fresh();save();$("ovTitle").classList.remove("show");startDay()};
$("bNew").onclick=()=>{if(load())$("ovNew").classList.add("show");else goNew()};$("bNewY").onclick=goNew;$("bNewN").onclick=()=>$("ovNew").classList.remove("show");
$("bCont").onclick=()=>{const s=load();if(!s)return;S=s;{const nw=grantUnl();if(nw.length)setTimeout(()=>banner("🎁 새로 열렸어요: "+nw.map(unlName).join(" · ")),600)}save();$("ovTitle").classList.remove("show");startDay()};
$("bDex0").onclick=()=>{const s=load();if(s)S=s;$("dexBody").innerHTML=dexHTML();$("ovDex").classList.add("show")};
$("bDexX").onclick=()=>$("ovDex").classList.remove("show");
$("bHelp").onclick=()=>{try{localStorage.setItem(HKEY,"1")}catch(e){}$("ovHelp").classList.remove("show");paused=false};
$("pauseBtn").onclick=()=>{if(!G||paused)return;paused=true;$("pMis").innerHTML=misHTML();$("ovPause").classList.add("show")};
$("bResume").onclick=()=>{$("ovPause").classList.remove("show");paused=false;if(SND.bgm)bgmStart()};
$("bQuit").onclick=()=>{$("ovPause").classList.remove("show");G=null;$("ovTitle").classList.add("show");$("bCont").style.display=load()?"":"none"};
const portQ=matchMedia("(orientation:portrait)");
const tryLock=()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}};
addEventListener("pointerdown",tryLock,{once:true,capture:true});
const onPort=()=>{if(portQ.matches)window.onAppPause();else if(G)buildGrill()};
if(portQ.addEventListener)portQ.addEventListener("change",onPort);else portQ.addListener(onPort);
window.onAppPause=()=>{if(G&&!paused){paused=true;$("pMis").innerHTML=misHTML();$("ovPause").classList.add("show")}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)window.onAppPause()});
window.onBackKey=()=>{if(window.AppInfo&&AppInfo.close())return true;
 for(const id of ["ovNew","ovDex","ovHelp"])if($(id).classList.contains("show")){if(id==="ovHelp")$("bHelp").click();else $(id).classList.remove("show");return true}
 if($("ovPause").classList.contains("show")){$("bResume").click();return true}
 if(G&&!paused){window.onAppPause();return true}
 return false};
document.addEventListener("keydown",e=>{if(e.key==="Escape")window.onBackKey()});
$("bCont").style.display=load()?"":"none";
S=fresh();applyTheme();renderSnd();
requestAnimationFrame(loop);
if(window.AppInfo)AppInfo.init();
}
