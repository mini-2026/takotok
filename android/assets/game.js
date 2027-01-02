{
/* 화면에 글을 넣을 때 쓰는 함수 — innerHTML을 직접 쓰지 않고,
   script·onclick 같은 위험한 것은 걸러 낸 뒤에 넣어요 (값이 숫자·고정 문구여도 한 겹 더 막아 둠) */
const SAFE_OUT="script,style,iframe,object,embed,link,meta,base,form";
function safeNodes(h){
 const body=new DOMParser().parseFromString("<body>"+h,"text/html").body;
 body.querySelectorAll(SAFE_OUT).forEach(n=>n.remove());
 body.querySelectorAll("*").forEach(n=>{[...n.attributes].forEach(a=>{const k=a.name.toLowerCase();
  if(k.indexOf("on")===0||((k==="src"||k==="href"||k==="xlink:href")&&/^\s*(javascript|vbscript|data:text)/i.test(a.value)))n.removeAttribute(a.name)})});
 return [...body.childNodes];
}
function setHTML(el,h){if(!el)return;el.replaceChildren(...(Array.isArray(h)?h.map(n=>n.cloneNode(true)):safeNodes(h==null?"":String(h))))}
const VIPO=2; // 오사카 VIP 팁 배수: 다른 지역(3배)과 같으면 오사카만 너무 많이 벌어요
const KEY="tako_save",BKEY="tako_save_bak",HKEY="tako_help",DAY_LEN=90;
const FIL={oct:{n:"문어",c:"#b0507a",cost:0},chz:{n:"치즈",c:"#ffd84a",cost:150},shr:{n:"새우",c:"#ff8a65",cost:300},rice:{n:"떡",c:"#ffffff",cost:300},hot:{n:"불닭",c:"#e53935",cost:500},saus:{n:"소시지",c:"#a0522d",cost:500},negi:{n:"대파",c:"#5fbf4a",cost:500},choco:{n:"초코",c:"#3b2218",cost:500}};
const TOP={sauce:{n:"소스",c:"#5a2f12",m:"line",w:5,cost:0},mayo:{n:"마요",c:"#fffbe8",m:"line",w:2.5,cost:100},katsuo:{n:"가쓰오",c:"#e8a58c",m:"flake",cost:250,need:"mayo"},aonori:{n:"파래",c:"#3d8b37",m:"dot",cost:400,need:"katsuo"},wasabi:{n:"와사비",c:"#a5cf4a",m:"line",w:2.5,cost:400,need:"aonori"}};
const DRK={ramune:{n:"라무네",e:"🥤",cost:300},tea:{n:"녹차",e:"🍵",cost:500},cola:{n:"콜라",e:"",cost:500},milk:{n:"딸기우유",e:"",cost:500}};
const TOOLS=[
 {k:"h9",n:"불판 넓히기",d:"9칸",c:300},{k:"h12",n:"불판 넓히기 II",d:"12칸",c:800,need:"h9"},
 {k:"box8",n:"큰 상자",d:"8개 주문 손님",c:200},{k:"flyer",n:"전단지",d:"손님이 더 자주 와요",c:500},{k:"flyer2",n:"전단지 II",d:"손님이 더 자주 와요",c:2600,need:"flyer",s:12},{k:"flyer3",n:"전단지 III",d:"손님이 더 자주 와요",c:5500,need:"flyer2",s:26},
 {k:"fan",n:"부채",d:"피버 15초",c:350},{k:"fan2",n:"부채 II",d:"피버 17초",c:2000,need:"fan",s:10},{k:"fan3",n:"부채 III",d:"피버 19초",c:4500,need:"fan2",s:22},
 {k:"seat1",n:"자리 늘리기",d:"손님 자리 +1",c:700},{k:"seat2",n:"자리 늘리기 II",d:"손님 자리 +1",c:1600,need:"seat1"},
 {k:"fire",n:"센 불",d:"굽는 속도 15%↑",c:900,s:6},{k:"fire2",n:"센 불 II",d:"굽는 속도 20%↑",c:2800,need:"fire",s:18},{k:"fire3",n:"센 불 III",d:"굽는 속도 25%↑",c:5500,need:"fire2",s:30},{k:"chair",n:"푹신한 의자",d:"손님이 15% 더 기다려요",c:800,s:4},{k:"chair2",n:"푹신한 의자 II",d:"손님이 20% 더 기다려요",c:2500,need:"chair",s:15},{k:"chair3",n:"푹신한 의자 III",d:"손님이 25% 더 기다려요",c:5000,need:"chair2",s:29},{k:"t30",n:"큰 쟁반",d:"쟁반에 30개까지",c:400,s:3},{k:"t40",n:"큰 쟁반 II",d:"쟁반에 40개까지",c:1000,need:"t30",s:8},{k:"t50",n:"큰 쟁반 III",d:"쟁반에 50개까지",c:2200,need:"t40",s:16},
 {k:"h16",n:"불판 넓히기 III",d:"16칸",c:2500,need:"h12",s:20},{k:"h20",n:"불판 넓히기 IV",d:"20칸",c:4000,need:"h16",s:28},{k:"row",n:"한 줄 굽기",d:"반죽을 한 줄씩 채워요",c:3500,need:"a_bat",s:32},{k:"vip2",n:"단골 쿠폰",d:"VIP 손님이 더 자주 와요",c:1800,s:14},{k:"vip3",n:"단골 쿠폰 II",d:"VIP 손님이 더 자주 와요",c:4200,need:"vip2",s:24},{k:"vip4",n:"단골 쿠폰 III",d:"VIP 손님이 더 자주 와요",c:7000,need:"vip3",s:36}];
// 같은 종류 도구는 한 칸으로 묶어 단계로 보여 줘요. 처음부터 있는 것이 1단계, 저장 키는 그대로
const TGRP=[{n:"불판 넓히기",p:"",ks:["h9","h12","h16","h20"],v:["6칸","9칸","12칸","16칸","20칸"]},{n:"자리 늘리기",ks:["seat1","seat2"],p:"손님 자리 ",v:["+0","+1","+2"]},{n:"큰 쟁반",ks:["t30","t40","t50"],p:"쟁반에 ",v:["24개","30개","40개","50개"]},{n:"센 불",p:"굽는 속도 ",ks:["fire","fire2","fire3"],v:["+0%","+15%","+20%","+25%"]},{n:"부채",p:"피버 ",ks:["fan","fan2","fan3"],v:["10초","15초","17초","19초"]},
 {n:"푹신한 의자",p:"인내심 ",ks:["chair","chair2","chair3"],v:["+0%","+15%","+20%","+25%"]},{n:"큰 상자",p:"주문 ",ks:["box8"],v:["6개까지","8개까지"]},{n:"전단지",p:"손님 ",ks:["flyer","flyer2","flyer3"],v:["+0%","+35%","+45%","+55%"]},{n:"단골 쿠폰",p:"VIP 손님 ",ks:["vip2","vip3","vip4"],v:["+0%","+30%","+35%","+40%"]}],grpOf=k=>TGRP.find(g=>g.ks.includes(k)),grpNext=g=>g.ks.find(k=>!S.own[k]),grpLv=g=>{const k=grpNext(g);return 1+(k?g.ks.indexOf(k):g.ks.length)};
// 자동화 (해금하면 켜고 끌 수 있어요)
const AUTO=[{k:"a_burn",w:10,n:"청소 알바",d:"탄 칸을 바로 치워요",c:300,s:2},{k:"helper",w:20,n:"뒤집기 알바",d:"속 넣은 칸을 뒤집어요",c:1000,s:3,need:"h9"},
 {k:"a_bat",w:25,n:"반죽 기계",d:"빈 칸에 반죽·속을 넣어요",c:2000,s:5},{k:"a_pick",w:30,n:"집게 알바",d:"내가 놓친 걸 쟁반에 옮겨요",c:3000,s:9},
 {k:"a_sauce",w:20,n:"소스 기계",d:"상자에 소스를 뿌려요",c:1800,s:11},{k:"a_drink",w:20,n:"음료 기계",d:"음료를 딱 맞게 따라요",c:2800,s:17},
 {k:"a_top",w:35,n:"토핑 알바",d:"주문한 토핑을 뿌려요",c:4800,s:24,need:"a_sauce"},{k:"a_box",w:60,n:"포장 알바",d:"준비된 주문을 상자에 담아요",c:7000,s:34},
 {k:"a_serve",w:90,n:"계산 알바",d:"상자를 내주고 손님을 불러요",c:11000,s:44,need:"a_box"},
 {k:"a_smart",w:15,n:"주문 보는 기계",d:"잘 나가는 맛을 미리 구워 둬요",c:3000,s:12,need:"a_bat"},
 {k:"a_sale",w:20,n:"떨이 알바",d:"남는 걸 구워 싸게 팔아요",c:3200,s:20},
 {k:"a_calm",w:35,n:"안내 알바",d:"손님이 덜 지치고, 화나면 달래요",c:4500,s:27},
 {k:"a_pro",w:60,n:"집게 장인",d:"집게 알바가 빨리 '완벽'으로 옮겨요",c:8500,s:38,need:"a_pick"}];
const on=k=>!!(S.own[k]&&!S.off[k]);
// 상점에서는 하는 일이 비슷한 자동화를 한 칸으로 묶어요. 새 일손을 먼저 들이고, 그다음 단계가 낮은 것부터 올려요. 켜고 끄기도 같이. 저장 키는 그대로
const AGRP=[{n:"불판 알바",d:"뒤집고, 탄 칸을 치워요",ks:["a_burn","helper"]},{n:"반죽 기계",d:"주문을 보고 반죽·속을 넣어요",ks:["a_bat","a_smart","row"]},{n:"집게 알바",d:"다 익은 걸 쟁반에 옮겨요",ks:["a_pick","a_pro"]},
 {n:"소스·음료 알바",d:"소스·음료·토핑을 넣어요",ks:["a_sauce","a_drink","a_top"]},{n:"떨이 알바",ks:["a_sale"]},{n:"안내 알바",ks:["a_calm"]},{n:"포장·계산 알바",d:"상자에 담고 내줘요",ks:["a_box","a_serve"]}];
const agOf=k=>AGRP.find(g=>g.ks.includes(k)),agT=k=>AUTO.find(t=>t.k===k)||TOOLS.find(t=>t.k===k),agOwn=g=>g.ks.some(k=>S.own[k]),agOn=g=>g.ks.some(k=>k!=="row"&&on(k));
const agLv=g=>g.ks.reduce((a,k)=>a+(S.own[k]?k==="row"?1:lvOf(k):0),0),agMax=g=>g.ks.reduce((a,k)=>a+(k==="row"?1:LMAX),0);
// 다음에 할 것: {t, buy:새로 들이기} 또는 {t, lock:별이 모자람}, 다 했으면 null
function agNext(g){const L=g.ks.map(agT),nw=L.filter(t=>!S.own[t.k]&&(!t.need||S.own[t.need])),b=nw.find(t=>(t.s||0)<=S.stars);if(b)return{t:b,c:b.c,buy:1};
 const u=L.filter(t=>t.k!=="row"&&S.own[t.k]&&lvOf(t.k)<LMAX).sort((a,b)=>lvOf(a.k)-lvOf(b.k)||lCost(a)-lCost(b))[0];if(u)return{t:u,c:lCost(u)};
 const lk=nw.sort((a,b)=>a.s-b.s)[0]||L.find(t=>!S.own[t.k]);return lk?{t:lk,c:lk.c,buy:1,lock:1}:null}
// 비법 연구: 상점을 다 산 뒤에도 코인을 쓸 곳. 단계마다 값이 1.45배씩 올라요 (최대 9만)
const REC=[{k:"r_dough",n:"비법 반죽",d:"손님이 내는 코인 +3%",im:"s_r_dough"},{k:"r_sauce",n:"비법 소스",d:"팁 +6%",im:"s_r_sauce"},{k:"r_wait",n:"시원한 대기석",d:"손님이 2% 더 기다려요",im:"s_r_wait"}];
const RMAX=15,RSTAR=30,rl=k=>S.rec[k]|0,rCost=k=>Math.min(90000,Math.round(3000*Math.pow(1.45,rl(k))/100)*100);
// 알바 레벨업: 1단계에서 시작해 5단계까지. 단계마다 일을 더 잘하고 알바비도 4%씩 올라요
const LMAX=5,LCOST=[.4,.7,1.1,1.7],lvOf=k=>1+(S.lv[k]|0),lx=k=>on(k)?S.lv[k]|0:0,spd=k=>1+.15*lx(k),lCost=t=>Math.round(t.c*LCOST[lvOf(t.k)-1]/100)*100,wageOf=t=>Math.round(t.w*(1+.04*(S.lv[t.k]|0)));
const LTXT={a_burn:"더 빨리 치워요",helper:"더 빨리 뒤집어요",a_bat:"더 빨리 부어요",a_sauce:"팁 +3%",a_drink:"음료 손님 팁 +5%",a_top:"팁 +3%",a_box:"더 빨리 담아요",a_serve:"더 빨리 내줘요",a_smart:"1개씩 더 준비해요",a_sale:"25% 더 비싸게 팔아요",a_calm:"더 오래 기다려요",a_pro:"모두 완벽이면 팁 +4%"},lTxt=k=>k==="a_pick"?(S.own.a_pro?"팁 +3%":"'완벽' 확률 +10%"):LTXT[k];
const wageNow=()=>AUTO.filter(t=>on(t.k)).reduce((a,t)=>a+wageOf(t),0);
const AWN=[{k:"red",n:"빨강 천막",c:"#c0392b",cost:0},{k:"blue",n:"남색 천막",c:"#2e4a8b",cost:500},{k:"green",n:"초록 천막",c:"#4fb36a",cost:500},{k:"pink",n:"분홍 천막",c:"#f28bb5",cost:1000},
 {k:"or",n:"주황 천막",c:"#e08a2e",cost:3000,a:"alley"},{k:"ye",n:"노랑 천막",c:"#e8b923",cost:10000,a:"school"},{k:"pu",n:"보라 천막",c:"#7d4fb0",cost:25000,a:"fest"},{k:"te",n:"청록 천막",c:"#1f8f95",cost:50000,a:"osaka"}];
const DECO=[{k:"lamp",n:"등불",e:"🏮",cost:500},{k:"plant",n:"화분",e:"🪴",cost:300},{k:"bell",n:"풍경",e:"🎐",cost:800},{k:"cat",n:"마스코트 고양이",e:"🐈",cost:1500},
 {k:"post",n:"빨간 우체통",cost:2000,a:"alley"},{k:"bowl",n:"길고양이 밥그릇",cost:0,a:"alley",g:1},{k:"board",n:"메뉴 칠판",cost:8000,a:"school"},{k:"plane",n:"종이비행기",cost:0,a:"school",g:1},
 {k:"wind",n:"바람개비",cost:20000,a:"fest"},{k:"fish",n:"금붕어 어항",cost:0,a:"fest",g:1},{k:"octo",n:"문어 인형",cost:40000,a:"osaka"},{k:"ball0",n:"사인 야구공",cost:0,a:"osaka",g:1},
 {k:"daru",n:"달마 인형",cost:5000},{k:"bam",n:"소원 대나무",cost:12000},{k:"clock",n:"벽시계",cost:30000},{k:"neon",n:"네온 문어 간판",cost:60000}];
const DECUP=["lamp","bell","clock","neon"]; // 천막 아래에 거는 장식. 나머지는 계산대 위에 놓여요
// 문어 사장님 옷·포장 상자 무늬: 모양만 바뀌어요 (첫 번째는 처음부터 있는 것)
const SUIT=[{k:"base",n:"머리띠",cost:0},{k:"chef",n:"요리사",cost:1500},{k:"stu",n:"학생",cost:5000},{k:"fest",n:"여름 축제",cost:15000},{k:"win",n:"겨울",cost:40000},{k:"sam",n:"사무라이",cost:80000},{k:"wiz",n:"마법사",cost:150000},{k:"king",n:"임금님",cost:300000}];
const BOXS=[{k:"wood",n:"나무 상자",cost:0},{k:"red",n:"줄무늬 상자",cost:1000},{k:"navy",n:"물결 상자",cost:8000},{k:"pink",n:"벚꽃 상자",cost:25000},{k:"black",n:"금테 상자",cost:70000}],bxImg=k=>k==="wood"?"box":"bx_"+k;
// 계절 효과·피버 색
const EFFS=[{k:"none",n:"없음",cost:0},{k:"sakura",n:"벚꽃",cost:10000},{k:"snow",n:"함박눈",cost:25000},{k:"maple",n:"단풍",cost:30000},{k:"fly",n:"반딧불이",cost:60000}];
const FVCS=[{k:"fire",n:"불꽃",cost:0},{k:"blue",n:"파란 불꽃",cost:20000},{k:"pink",n:"분홍 불꽃",cost:20000},{k:"rain",n:"무지개",cost:120000}];
// 가게 동물·불판 모양·쟁반
const PETS=[{k:"none",n:"없음",cost:0},{k:"cat",n:"치즈 고양이",cost:20000},{k:"dog",n:"시바견",cost:40000},{k:"pen",n:"아기 펭귄",cost:70000},{k:"ott",n:"수달",cost:100000}];
const GRIS=[{k:"iron",n:"무쇠 불판",cost:0},{k:"heart",n:"하트 불판",cost:30000},{k:"saku",n:"벚꽃 불판",cost:50000},{k:"octo",n:"문어 불판",cost:90000},{k:"gold",n:"황금 불판",cost:200000}],GRZ={heart:.76,saku:.74,octo:.68,gold:.78};
const TRAS=[{k:"wood",n:"나무 쟁반",cost:0},{k:"bam",n:"대나무 쟁반",cost:5000},{k:"marb",n:"대리석 쟁반",cost:20000},{k:"saku",n:"벚꽃 쟁반",cost:35000},{k:"black",n:"금테 쟁반",cost:80000}];
// 골라 쓰는 꾸미기: p=산 기록 앞글자, s=저장 이름, 목록의 첫 번째는 처음부터 있는 것
let dg="boss"; // 꾸미기에서 보고 있는 칸
const WEAR=[{p:"su_",s:"suit",t:"문어 사장님 옷",L:SUIT,im:k=>"su_"+k},{p:"bx_",s:"box",t:"포장 상자",L:BOXS,im:bxImg},{p:"ef_",s:"eff",t:"계절 효과",L:EFFS,im:k=>`<span class="pc sw2 fx-${k}"></span>`},{p:"fc_",s:"fvc",t:"피버 색",L:FVCS,im:k=>`<span class="pc sw2 fc-${k}"></span>`},{p:"pt_",s:"pet",t:"가게 동물 · 누르면 웃어요",L:PETS,im:k=>"p_"+k},{p:"gr_",s:"gri",t:"불판 모양",L:GRIS,im:k=>k==="iron"?"g0":"gr_"+k},{p:"ty_",s:"tra",t:"쟁반",L:TRAS,im:k=>k==="wood"?"tray":"ty_"+k}],wearOf=k=>WEAR.find(w=>k.startsWith(w.p)&&w.L.some(x=>w.p+x.k===k));
// 맞춤 세트: 옷과 짝을 같이 쓰면 문어 사장님에게 금빛 후광과 이름표가 생겨요 (모양만)
const SETS=[["요리왕","chef","box","red"],["벚꽃 반장","stu","eff","sakura"],["축제 대장","fest","box","navy"],["눈사람 친구","win","eff","snow"],["대장군","sam","box","black"],["별밤 마법사","wiz","eff","fly"],["무지개 임금님","king","fvc","rain"]].map(x=>({n:x[0],suit:x[1],s:x[2],k:x[3]}));
const setNow=()=>SETS.find(x=>S.suit===x.suit&&S[x.s]===x.k);
// 가게 이름: 8글자까지, 휴대폰에만 저장돼요
const NMMAX=8,cleanNm=v=>typeof v==="string"?Array.from(v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g,"").replace(/\s+/g," ").trim()).slice(0,NMMAX).join("").trim():"";
const NMS=["문어네 포차","톡톡 타코","달빛 포차","빨판 식당","동글동글","타코 연구소","뜨끈한 골목","여덟 다리","노릇노릇","한입에 쏙"];
// 지역 세트: 천막 + 장식 + 단골 선물을 다 모으면 그 지역에서 코인 +5%, 가게에 전구 줄이 걸려요
const SETB=.05,setHas=a=>[...AWN.filter(x=>x.a===a).map(x=>"aw_"+x.k),...DECO.filter(x=>x.a===a).map(x=>"de_"+x.k)].filter(k=>S.own[k]).length,setOn=a=>setHas(a)===3;
// 신메뉴: 한 알에 속재료 2가지를 넣어요. 알의 속(f)에는 메뉴 이름(mn_…)이 들어가고, 신메뉴 알만큼 값을 더 받아요
const MENUS=[["oct","chz","치즈문어"],["oct","shr","바다 한 접시"],["oct","rice","쫀득문어"],["oct","hot","매콤문어"],["chz","shr","치즈새우"],["chz","rice","치즈떡"],["chz","hot","치즈불닭"],["shr","rice","새우떡"],["shr","hot","불새우"],["rice","hot","불떡"],["oct","negi","파송송문어"],["chz","saus","치즈소시지"],["saus","negi","파소시지"],["shr","negi","파새우"],["hot","saus","불소시지"],["chz","negi","파치즈"],["rice","choco","초코떡"],["chz","choco","초코치즈"]].map(m=>({k:"mn_"+m[0]+"_"+m[1],a:m[0],b:m[1],n:m[2]}));
const MENUB=.4,MN=Object.fromEntries(MENUS.map(m=>[m.k,m])),mixOf=(x,y)=>MENUS.find(m=>S.own[m.k]&&(m.a===x&&m.b===y||m.a===y&&m.b===x)),
 // 속 하나의 이름·재료 목록·쟁반 점 색
 fN=k=>has(MN,k)?MN[k].n:FIL[k].n,fP=k=>has(MN,k)?[MN[k].a,MN[k].b]:[k],fC=k=>{const p=fP(k);return p[1]?`linear-gradient(90deg,${FIL[p[0]].c} 50%,${FIL[p[1]].c} 50%)`:FIL[p[0]].c};
// 오늘의 도전: 마감 화면에서 고르면 다음 장사에 조건이 붙고, 별 3개를 받으면 그날 번 코인을 한 번 더 받아요
const CHDAY=5,CHA=[{k:"g9",n:"불판 9칸만",ok:()=>S.own.h12},{k:"fast",n:"손님이 두 배 급해요",ok:()=>!allAuto()},{k:"nofev",n:"피버 없이",ok:()=>allAuto()},{k:"tray",n:"쟁반에 15개까지만",ok:()=>true}];
const chNow=()=>!RD&&S.ch.d===S.day?S.ch.k:"",chOffer=()=>{const L=CHA.filter(c=>c.ok());return L[S.day%L.length]};
// 단골 이야기: 별 3개로 5번 대접하면 첫 이야기, 15번이면 다음 이야기와 코인. 그 지역 다섯 명을 다 들으면 선물을 받아요
const FR=[5,15],FRC=300,STORY={
a1:["첫 출근 날, 떨려서 밥을 못 먹었는데 이 집 타코야끼는 넘어가더라고요.","저 오늘 승진했어요! 제일 먼저 말하고 싶어서 뛰어왔어요."],
a2:["젊었을 때 나도 이 골목에서 풀빵을 구웠다오.","내 뒤집개를 가져왔어요. 이제 이 골목은 맡겨도 되겠어."],
a3:["의사 선생님이 하루에 만 보를 걸으래요. 여기까지 딱 오천 보예요.","집에 갈 때 또 오천 보니까, 매일 와야겠네요."],
a4:["우리 집 고양이 이름이 '문어'예요. 왜인지는 비밀이에요.","문어가 새끼를 낳았어요! 한 마리는 '타코'라고 지었어요."],
a5:["이 골목 맛집은 전부 내가 정해. 아직은 후보야.","인정! 오늘부터 여기가 골목 1등이야."],
s1:["용돈날은 매달 1일이에요. 그래서 1일이 제일 좋아요.","심부름해서 모은 돈으로 엄마 것도 사 갈래요!"],
s2:["급식을 놓친 게 아니라, 사실 여기 오려고 안 먹었어요.","친구들한테 말했더니 이제 다 같이 급식을 놓쳐요."],
s3:["시험지를 채점할 때는 타코야끼가 꼭 필요해요.","반 아이들이 모두 100점을 받아서, 약속대로 한턱내러 왔어요."],
s4:["학원 가는 길에 여기 들르는 5분이 하루에서 제일 좋아요.","저 요리사가 되고 싶어졌어요. 나중에 옆에서 배워도 돼요?"],
s5:["학생회 회의는 간식이 맛있어야 빨리 끝나요.","축제에 이 가게를 초대하자는 안건이 만장일치로 통과됐어요!"],
f1:["사실 우리, 작년 축제 때 타코야끼 줄에서 처음 만났어요.","내년 봄에 결혼해요. 꼭 타코야끼를 구워 주세요!"],
f2:["매운 걸 못 먹는데, 못 먹는다고 말할 기회를 놓쳤어요.","이제 진짜로 맛있어요. 저 매운 걸 좋아하게 됐나 봐요!"],
f3:["축제 내내 서 있어도 쉬는 시간에 여기 올 생각으로 버텨요.","오늘이 마지막 근무예요. 내일은 손님으로 놀러 올게요."],
f4:["이 유카타는 할머니가 물려주신 거예요.","할머니가 옛날 축제에서 먹던 맛이랑 똑같대요."],
f5:["불꽃은 하늘에서 터지지만, 축제는 입에서 터지는 법이지.","가장 좋은 자리를 비워 뒀네. 내년에도 거기는 자네 자리야."],
o1:["오사카 집에는 타코야끼 기계가 하나씩 있어요. 그래도 여기 와요.","우리 집 비법을 알려 줄게요. 비법은 바로, 많이 먹이는 거예요!"],
o2:["사진이 3천 장인데, 절반이 타코야끼예요.","내일 집에 돌아가요. 이 맛은 사진에 안 담겨서 큰일이에요."],
o3:["40년을 구웠지만 아직도 뒤집을 때는 숨을 참는다네.","자네가 뒤집을 때 나도 모르게 숨을 참았어. 합격일세."],
o4:["우리 팀은 10연패 중이에요. 그래도 응원은 안 져요.","이겼어요! 그것도 9회 말에요! 오늘은 두 배로 주세요!"],
o5:["전설이라고 불리지만, 사실 처음 먹은 건 길거리 타코야끼였지.","평생 찾던 그 첫맛을 여기서 다시 만났네. 고맙네."]};
// 라운드(일차)마다 자동으로 열리는 것
const UNL=[[2,"mayo"],[3,"chz"],[4,"ramune"],[5,"ar_school"],[6,"rice"],[7,"katsuo"],[8,"shr"],[9,"tea"],[10,"ar_fest"],[11,"hot"],[12,"aonori"],[15,"ar_osaka"],
 // 가게가 바빠지는 것: 사면 어려워져서 안 사게 되니, 날마다 저절로 열려요
 [2,"box8"],[4,"flyer"],[5,"fan"],[6,"seat1"],[9,"seat2"],[10,"flyer2"],[12,"vip2"],[13,"fan2"],[14,"flyer3"],[16,"vip3"],[18,"fan3"],[20,"vip4"],
 // 신메뉴: 두 맛이 다 열린 뒤에 하나씩
 [7,"mn_oct_chz"],[8,"mn_oct_rice"],[11,"mn_chz_rice"],[13,"mn_oct_shr"],[15,"mn_chz_shr"],[17,"mn_oct_hot"],[19,"mn_shr_rice"],[21,"mn_chz_hot"],[23,"mn_shr_hot"],[25,"mn_rice_hot"],
 // 12일차 뒤에도 새 재료가 계속 열려요
 [14,"saus"],[16,"cola"],[18,"wasabi"],[20,"negi"],[22,"milk"],[28,"choco"],
 [24,"mn_chz_saus"],[26,"mn_oct_negi"],[27,"mn_hot_saus"],[29,"mn_shr_negi"],[30,"mn_chz_negi"],[31,"mn_saus_negi"],[32,"mn_rice_choco"],[33,"mn_chz_choco"]].sort((a,b)=>a[0]-b[0]),isBusy=k=>TOOLS.some(t=>t.k===k)&&UNL.some(u=>u[1]===k);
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
 ["o1","osaka","오사카 아주머니","👩‍🦱","n","negi","맛있으면 또 올게요!"],["o2","osaka","관광객","🤳","n","saus","사진부터 찍을게요"],["o3","osaka","타코야끼 장인","👨‍🍳","gour","oct","내 눈은 못 속여요"],["o4","osaka","야구팬","🙋","vip","oct","응원단 몫까지요!"],["o5","osaka","전설의 미식가","🧐","gour","oct","소문 듣고 왔어요"]
].map(r=>({id:r[0],a:r[1],n:r[2],f:r[3],t:r[4],fav:r[5],say:r[6]}));
const ACH=[{k:"sv50",n:"손님 50명",d:"손님 50명 대접",f:s=>s.served>=50,m:50,v:s=>s.served,r:100},{k:"sv300",n:"동네 맛집",d:"손님 300명 대접",f:s=>s.served>=300,m:300,v:s=>s.served,r:400},
 {k:"pf100",n:"완벽 100",d:"완벽하게 100개 굽기",f:s=>s.perf>=100,m:100,v:s=>s.perf,r:200},{k:"pf1000",n:"굽기 달인",d:"완벽하게 1,000개 굽기",f:s=>s.perf>=1000,m:1000,v:s=>s.perf,r:800},
 {k:"cb15",n:"손이 안 보여",d:"연속 완벽 15번",f:s=>s.combo>=15,m:15,v:s=>s.combo,r:300},{k:"d10",n:"10일 장사",d:"10일 마감하기",f:s=>s.days>=10,m:10,v:s=>s.days,r:200},
 {k:"d30",n:"한 달 장사",d:"30일 마감하기",f:s=>s.days>=30,m:30,v:s=>s.days,r:600},{k:"cr3",n:"평론가 인정",d:"평론가에게 별 3개 3번",f:s=>s.crit>=3,m:3,v:s=>s.crit,r:500},
 {k:"sv1000",n:"소문난 맛집",d:"손님 1,000명 대접",f:s=>s.served>=1000,m:1000,v:s=>s.served,r:1500},{k:"d60",n:"두 달 장사",d:"60일 마감하기",f:s=>s.days>=60,m:60,v:s=>s.days,r:2000},{k:"d100",n:"백일 장사",d:"100일 마감하기",f:s=>s.days>=100,m:100,v:s=>s.days,r:5000}];
const STK=["served","sold","perf","combo","days","crit"];
const EVT={rain:{n:"비 오는 날",e:"v_rain",d:"손님은 적지만 팁 2배 · 목표 +10%"},busy:{n:"손님 많은 날",e:"v_busy",d:"손님이 훨씬 자주 와요 · 목표 -10%"},crit:{n:"평론가 오는 날",e:"c_crit",d:"별 3개면 보너스 3배"}};
const CRIT={id:"crit",img:"crit",a:"",n:"음식 평론가",f:"🧐",t:"gour",fav:"oct",say:"맛을 평가하러 왔어요"};
EVT.night={n:"심야 영업",e:"v_night",d:"나뭇잎 돈을 조심해요 · 코인 +25%"};
// 심야 손님: 7일마다 밤에만 와요. 유령은 주문이 금방 흐려지고, 너구리는 값의 절반을 나뭇잎으로 내요
const NREG=[["n1","꼬마 유령","n","choco","저… 보이세요?"],["n2","너구리","n","shr","진짜 돈이라구리!"],["n3","여우 신령","vip","hot","향이 산까지 왔느니라"],["n4","달토끼","rush","rice","달 지기 전에 가야 해요!"]].map(r=>({id:r[0],a:"",n:r[1],f:"",t:r[2],fav:r[3],say:r[4]}));
const HEATX=2.6;const NDAY=7,NPAY=1.25,GHT=5,LEAFT=5;
let RD=0;const D=()=>RD||S.day;const night=()=>D()%NDAY===0;const folk=()=>night()?NREG:regsOpen();
// 붐비는 정도(0~1): 8일차부터 조금씩 올라 50일차에 가장 붐벼요. 목표를 낮춰 준 사람에게는 덜 붐벼요
const heat=()=>Math.max(0,Math.min(1,(D()-5)/30))*(RD?1:1-.2*S.ez);
// 피버에 필요한 칸·슈퍼 피버에 필요한 손님: 붐빌수록 빨리 차니까 조금씩 늘어요
const fevN=()=>12+Math.round(16*heat()),supN=()=>5+Math.round(5*heat());
// 몰려오는 때(남은 시간): 날이 갈수록 자주
const waves=()=>D()<10?[50]:D()<25?[64,32]:D()<40?[72,48,24]:[78,59,40,21];
const evt=()=>night()?EVT.night:D()<3||D()%3?null:EVT[["rain","busy","crit"][(D()/3|0)%3]];
const STAGES=[{n:"노점",s:0,seat:3},{n:"푸드트럭",s:6,seat:3},{n:"가게",s:15,seat:4}];
const OWNKEYS=[...TOOLS.map(t=>t.k),...AUTO.map(t=>t.k),...Object.keys(FIL),...Object.keys(TOP),...Object.keys(DRK),...AWN.map(a=>"aw_"+a.k),...DECO.map(d=>"de_"+d.k),...AREAS.map(a=>"ar_"+a.k),...MENUS.map(m=>m.k),...WEAR.flatMap(w=>w.L.map(x=>w.p+x.k))];
const $=id=>document.getElementById(id);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let S,G,paused=true,last=0,selF="oct",selT="sauce",tab="shop";

// 소리 (파일 없이 직접 만든 소리)
const SKEY="tako_snd";let SND={sfx:true,bgm:true},AC=null,bgT=0,bgI=0,bgNext=0;
try{const v=JSON.parse(localStorage.getItem(SKEY));if(v&&typeof v==="object"){SND.sfx=v.sfx!==false;SND.bgm=v.bgm!==false}}catch(e){}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state!=="running")AC.resume();return AC}
function tone(f,d,type,vol,at){const a=AC;if(!a)return;const t=at||a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={tap:[[520,.06,"triangle"]],flip:[[380,.05,"square",.05],[620,.07,"triangle",.08,.04]],ok:[[880,.08],[1320,.12,0,.12,.07]],bad:[[220,.18,"triangle"]],burn:[[150,.25,"sawtooth",.05]],
 coin:[[988,.08,"square",.06],[1319,.2,"square",.06,.07]],bell:[[1568,.3,0,.07],[2093,.35,0,.05,.05]],box:[[440,.06,"triangle"]],pour:[[300,.25,"sine",.08]],
 fever:[[523,.1],[659,.1,0,.12,.09],[784,.1,0,.12,.18],[1047,.25,0,.12,.27]]};
let hush=false; // 한 줄을 한 번에 채울 때 소리는 한 번만
function sfx(k){if(hush||!SND.sfx||!ac())return;const t=AC.currentTime;for(const [f,d,ty,v,dl] of SFX[k])tone(f,d,ty||"sine",v||.12,t+(dl||0))}
// 타기 직전 '치익' 소리: 작게, 1초에 한 번까지만
let hissT=0,hissB=null;function hiss(){const n=performance.now();if(n-hissT<1000||hush||!SND.sfx||!ac())return;hissT=n;
 if(!hissB){const L=AC.sampleRate*.4|0;hissB=AC.createBuffer(1,L,AC.sampleRate);const d=hissB.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1}
 const t=AC.currentTime,o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();o.buffer=hissB;f.type="highpass";f.frequency.value=3200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(f).connect(g).connect(AC.destination);o.start(t)}
const MEL=[659,784,880,784,659,587,523,587,659,0,523,440,523,587,659,0];
function bgmTick(){if(!AC||!SND.bgm||paused||!G)return;if(bgNext<AC.currentTime)bgNext=AC.currentTime+.05;while(bgNext<AC.currentTime+.4){const f=MEL[bgI%MEL.length]*(night()?.75:1);if(f)tone(f,.3,"triangle",.035,bgNext);if(bgI%4===0)tone(MEL[bgI%MEL.length]?131:110,.35,"sine",.04,bgNext);bgI++;bgNext+=G.fever?.2:.28}}
function bgmStart(){if(!SND.bgm||!ac())return;bgNext=Math.max(bgNext,AC.currentTime+.05);clearInterval(bgT);bgT=setInterval(bgmTick,150)}
function sndSave(){try{localStorage.setItem(SKEY,JSON.stringify(SND))}catch(e){}renderSnd()}
function renderSnd(){setHTML($("sndBtn"), UI(SND.sfx||SND.bgm?"snd1":"snd0"));$("bSfx").textContent="효과음 "+(SND.sfx?"켜짐":"꺼짐");$("bBgm").textContent="배경음 "+(SND.bgm?"켜짐":"꺼짐")}
const IC=k=>`<img class="ui" src="img/${k}.webp" alt="">`,PIC=k=>`<img class="pc${k.startsWith("bg_")?" bgp":""}" src="img/${k}.webp" alt="">`;
const TPIC=k=>/^h\d/.test(k)?"s_grill":/^seat/.test(k)?"s_seat":/^t\d/.test(k)?"s_plate":/^vip/.test(k)?"s_vip2":/^(fan|fire|chair|flyer)\d/.test(k)?"s_"+k.slice(0,-1):k==="row"?"s_a_bat":"s_"+k;
// 돈은 늘 1,000처럼 쉼표를 넣어 보여 줘요
const cm=n=>Number(n).toLocaleString("ko-KR");
const CN='<span class="coin"></span>';
const UI=k=>`<img class="ui" src="img/u_${k}.webp" alt="">`,STAR=(n,t)=>UI("star").repeat(n)+(t?UI("star0").repeat(t-n):"");
const GMMAX=12; // 내 실력에 맞춘 목표 배수: 별 3개를 받으면 번 만큼 오르고(하루 최대 +64%), 아슬아슬하면 -4%, 못 채우면 -10%
const gmUp=(m,x)=>Math.max(1,Math.min(GMMAX,Math.round((x>=1.5?m*(1.04+Math.min(.6,(x/1.5-1)*.9)):x<1?m*.9:x<1.2?m*.96:m)*1000)/1000));
const fresh=()=>({day:1,coins:0,stars:0,area:"alley",awn:"red",nm:"",...Object.fromEntries(WEAR.map(w=>[w.s,w.L[0].k])),own:{...Object.fromEntries(WEAR.map(w=>[w.p+w.L[0].k,true])),oct:true,sauce:true,aw_red:true,ar_alley:true},dex:{},st:{served:0,sold:0,perf:0,combo:0,days:0,crit:0},ach:{},att:{d:"",n:0},off:{},ds:{},rec:{},lv:{},ez:0,fl:0,gm:1,ch:{d:0,k:""},vs:{},fr:{},be:0,bd:0});
const load=()=>loadK(KEY)||loadK(BKEY);
function loadK(key){try{return cleanS(JSON.parse(localStorage.getItem(key)))}catch(e){return null}}
function cleanS(r){try{if(!r||typeof r!=="object"||!(r.day>=1))return null;
 const s=fresh();s.day=Math.max(1,Math.min(9999,r.day|0));s.coins=Math.max(0,Math.min(1e9,Math.trunc(+r.coins)||0));s.stars=Math.max(0,Math.min(99999,r.stars|0));
 if(r.own&&typeof r.own==="object")for(const k of OWNKEYS)if(has(r.own,k)&&r.own[k]===true)s.own[k]=true;
 if(r.own&&typeof r.own==="object"&&has(r.own,"plate")&&r.own.plate===true)s.own.t30=s.own.t40=true; // 예전 큰 쟁반(36개)은 40개로
 if(r.off&&typeof r.off==="object")for(const t of AUTO)if(has(r.off,t.k)&&r.off[t.k]===true&&agOf(t.k).ks.every(k=>k==="row"||!s.own[k]||r.off[k]===true))s.off[t.k]=true;
 if(r.lv&&typeof r.lv==="object")for(const t of AUTO)if(has(r.lv,t.k)&&s.own[t.k]){const v=Math.max(0,Math.min(LMAX-1,r.lv[t.k]|0));if(v)s.lv[t.k]=v}
 if(r.dex&&typeof r.dex==="object")for(const g of REGS)if(has(r.dex,g.id)){const v=r.dex[g.id]|0;if(v>=0&&v<=3)s.dex[g.id]=v}
 if(r.st&&typeof r.st==="object")for(const k of STK)if(has(r.st,k))s.st[k]=Math.max(0,Math.min(1e9,r.st[k]|0));
 if(r.ach&&typeof r.ach==="object")for(const a of ACH)if(has(r.ach,a.k)&&r.ach[a.k]===true)s.ach[a.k]=true;
 if(r.att&&typeof r.att==="object"&&typeof r.att.d==="string"&&/^\d{4}-\d\d-\d\d$/.test(r.att.d)){s.att.d=r.att.d;s.att.n=Math.max(0,Math.min(9999,r.att.n|0))}
 if(r.ds&&typeof r.ds==="object")for(let d=Math.max(1,s.day-500);d<s.day;d++)if(has(r.ds,d)){const v=r.ds[d]|0;if(v>=0&&v<=3)s.ds[d]=v}
 if(r.rec&&typeof r.rec==="object")for(const x of REC)if(has(r.rec,x.k))s.rec[x.k]=Math.max(0,Math.min(RMAX,r.rec[x.k]|0));

 for(const k of ["vs","fr"])if(r[k]&&typeof r[k]==="object")for(const g of REGS)if(has(r[k],g.id)){const v=Math.max(0,Math.min(1e6,r[k][g.id]|0));if(v)s[k][g.id]=v}
 if(r.ch&&typeof r.ch==="object"&&r.ch.d===s.day&&CHA.some(c=>c.k===r.ch.k))s.ch={d:s.day,k:r.ch.k};
 s.be=Math.max(0,Math.min(1e9,Math.trunc(+r.be)||0));s.bd=Math.max(0,Math.min(9999,r.bd|0));
 s.ez=Math.max(0,Math.min(4,r.ez|0));s.fl=Math.max(0,Math.min(1,r.fl|0));
 // 예전 저장에는 gm이 없어요: 그때 목표(알바비·연속 별 3개 기준)와 같은 값에서 이어 가요
 s.gm=typeof r.gm==="number"&&r.gm>=1&&r.gm<=GMMAX?r.gm:Math.min(GMMAX,(1+Math.max(0,AUTO.reduce((a,t)=>a+(s.own[t.k]&&!s.off[t.k]?Math.round(t.w*(1+.04*(s.lv[t.k]|0))):0),0)-30)*.01)*(1+.08*Math.max(0,Math.min(5,r.hd|0))));
 if(AREAS.some(a=>a.k===r.area)&&s.own["ar_"+r.area])s.area=r.area;
 if(AWN.some(a=>a.k===r.awn)&&s.own["aw_"+r.awn])s.awn=r.awn;
 for(const w of WEAR)if(has(r,w.s)&&w.L.some(x=>x.k===r[w.s])&&s.own[w.p+r[w.s]])s[w.s]=r[w.s];
 s.nm=cleanNm(r.nm);
 return s}catch(e){return null}}
// 마감할 때마다 직전 저장을 하나 남겨서, 저장이 깨져도 이어할 수 있어요
function backup(){try{if(loadK(KEY))localStorage.setItem(BKEY,localStorage.getItem(KEY))}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));if(window.saveOk)saveOk()}catch(e){if(window.saveFail)saveFail()}}
function grantUnl(mv){const nw=[];for(const [d,k] of UNL)if(d<=S.day&&!S.own[k]){S.own[k]=true;nw.push(k);if(mv&&k.startsWith("ar_"))S.area=k.slice(3)}return nw}
const unlName=k=>{if(k.startsWith("ar_"))return IC("w_red")+" "+AREAS.find(a=>"ar_"+a.k===k).n;if(isBusy(k)){const g=grpOf(k);return `${g.n} <small>(${g.p}${g.v[g.ks.indexOf(k)+1]})</small>`}const mn=MENUS.find(m=>m.k===k);if(mn)return `${IC(k)} ${mn.n} <small>(${FIL[mn.a].n}+${FIL[mn.b].n})</small>`;return (FIL[k]||TOP[k]||DRK[k]).n};
const nextUnl=()=>{const n=UNL.find(x=>x[0]>S.day);return n&&{d:n[0],ks:UNL.filter(x=>x[0]===n[0]).map(x=>x[1])}};
const AR=()=>AREAS.find(a=>a.k===S.area);
const cap=()=>chNow()==="tray"?15:S.own.t50?50:S.own.t40?40:S.own.t30?30:24;
const holes=()=>chNow()==="g9"?9:S.own.h20?20:S.own.h16?16:S.own.h12?12:S.own.h9?9:6;
const stage=()=>{let r=STAGES[0];for(const x of STAGES)if(S.stars>=x.s)r=x;return r};
// 목표: 10일차까지 빠르게, 그 뒤로는 60일차까지 천천히 올라요. 여기에 내 실력(gm)을 곱해요 — 지난 날 다시 하기는 빼고
// 9일차까지는 새 지역에 가도 목표가 안 올라요 (처음 하는 분이 4~6일차에 막히지 않게)
// 자동화를 사거나 켜는 것은 목표를 올리지 않아요. 목표는 별 3개를 받은 다음 날에만 번 만큼 따라 올라요 (켤수록 손해가 되지 않게)
const GDAY=10;
const goal=()=>Math.round((300+Math.min(D()-1,9)*70+Math.min(Math.max(0,D()-10),50)*GDAY)*(1+heat())*(1+(AR().mult-1)*(D()<10?0:.5))*(evt()===EVT.busy?.9:evt()===EVT.rain?1.1:1)*(RD?1:(1-.15*S.ez)*S.gm)/10)*10;
const fils=()=>Object.keys(FIL).filter(k=>S.own[k]);
const seats=()=>Math.min(6,stage().seat+(S.own.seat1?1:0)+(S.own.seat2?1:0));
const drinks=()=>Object.keys(DRK).filter(k=>S.own[k]);
const extras=()=>Object.keys(TOP).filter(k=>k!=="sauce").filter(k=>S.own[k]);
const decoN=()=>DECO.filter(d=>!d.a&&S.own["de_"+d.k]).length;
function regsOpen(){const rs=REGS.filter(r=>r.a===S.area);const n=Math.min(5,3+rs.filter(r=>(S.dex[r.id]|0)>=3).length);return rs.slice(0,n)}

// 천막: 줄무늬 2칸(색·크림)에 아래가 둥근 물결 모양, 옆으로 이어 붙여요
const awnImg=c=>{const p=(x,f)=>`<path d="M${x} -2v22a14 11 0 0 0 28 0v-22z" fill="${f}" stroke="#4a2c1a" stroke-width="1.6"/><path d="M${x+1} 17h26v3a13 10 0 0 1-26 0z" fill="#000" opacity=".1"/>`;
 return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 32">${p(0,c)}${p(28,"#fff4dc")}<path d="M0 1h56" stroke="#fff" stroke-width="2" opacity=".35"/></svg>`)}")`};
// 계절 효과: 손님 뒤에서 천천히 내려요. 바뀔 때만 다시 만들어요
let fxK="";function fxLook(){if(fxK===S.eff)return;fxK=S.eff;setHTML($("fx"),S.eff==="none"?"":Array.from({length:S.eff==="fly"?14:22},(_,i)=>`<i class="fx-${S.eff}" style="left:${(i*100/(S.eff==="fly"?14:22)+Math.random()*4).toFixed(1)}%;top:${S.eff==="fly"?(25+Math.random()*50).toFixed(0)+"%":"0"};animation-duration:${(S.eff==="fly"?5:10)+(i*5%7)}s;animation-delay:-${(i*3.7%15).toFixed(1)}s;--sz:${(.7+(i*3%5)*.12).toFixed(2)}"></i>`).join(""))}
// 가게 동물: 누르거나 별 3개를 받으면 잠깐 웃어요
let petT=0;function petSet(on){clearTimeout(petT);const p=$("pet");p.hidden=S.pet==="none";if(p.hidden)return;const u=`img/p_${S.pet}${on?"2":""}.webp`;if(p.getAttribute("src")!==u)p.src=u;if(on)petT=setTimeout(()=>petSet(0),1400);else if(petSet.k!==S.pet){petSet.k=S.pet;new Image().src=`img/p_${S.pet}2.webp`}}
$("pet").addEventListener("pointerdown",e=>{e.stopPropagation();if(paused)return;sfx("tap");petSet(1)});
// 문어 사장님: 피버 동안, 그리고 별 3개 대접·완벽 5번 연속·문어 잡기 뒤 잠깐 활짝 웃어요 (보이기만 해요)
let bsT=0;function bossLook(){$("bossW").classList.toggle("sm",bsT>0||!!(G&&G.fever>0))}
function bossHi(){clearTimeout(bsT);bsT=setTimeout(()=>{bsT=0;bossLook()},1300);bossLook()}
function applyTheme(){const g=`linear-gradient(${AR().bg},#14162c)`;document.body.style.background=AR().bg;$("app").style.background=g;
 $("awn").style.setProperty("--awimg",awnImg(AWN.find(a=>a.k===S.awn).c));
 const ds=DECO.filter(d=>S.own["de_"+d.k]&&(!d.a||d.a===S.area)),im=d=>`<img src="img/d_${d.k}.webp" alt="">`;
 setHTML($("decs"), ds.filter(d=>DECUP.includes(d.k)).map(im).join(""));setHTML($("decd"), ds.filter(d=>!DECUP.includes(d.k)).map(im).join(""));
 $("boss").src=`img/su_${S.suit}.webp`;$("boss2").src=`img/su_${S.suit}2.webp`;bossLook();const st=setNow();$("bossW").classList.toggle("set",!!st);$("bossT").textContent=st?st.n:"";$("ctr").classList.toggle("set",!!st);fxLook();$("app").dataset.fv=S.fvc;$("app").dataset.tra=S.tra;petSet(0);$("app").classList.toggle("pet",S.pet!=="none");$("boxWrap").style.backgroundImage=`url(img/${bxImg(S.box)}.webp)`;$("gar").classList.toggle("on",setOn(S.area));$("scene").classList.toggle("night",night());octoGone(1);$("scene").style.backgroundImage=`url(img/bg_${night()?"night":S.area}.webp)`;$("ctr").style.backgroundImage=`url(img/st_${STAGES.indexOf(stage())}.webp)`}
function startDay(){
 dropRun();
 G={t:DAY_LEN,h:Array.from({length:holes()},()=>({s:0,t:0,q:0,f:null})),tray:[],c:Array(seats()).fill(null),spawn:1.5,box:null,ab:0,abx:0,asv:0,earn:0,served:0,lost:0,perfect:0,combo:0,fv:0,best:0,fever:0,rush:false,fx:0,fn:0,fe:0,on:0,os:0,qn:0,qt:0};
 if(!S.own[selF])selF="oct";if(!S.own[selT])selT="sauce";
 G.ev=evt();G.m=RD?[]:mkMis();G.crit=G.ev===EVT.crit?1:0;
 setDel(false);applyTheme();buildGrill();buildFils();buildDrk();buildTops();renderTop();renderC();renderTray();clearBox();
 let ok=false;try{ok=!!localStorage.getItem(HKEY)}catch(e){}
 if(!ok&&S.day===1&&!RD){tutStart();ok=true;renderCombo();renderMis();return}
 if(!ok){$("ovHelp").classList.add("show");paused=true}else paused=false;
 if(ok)intro();renderCombo();renderMis();
}
// 장사 중 저장: 화면이 꺼지거나 앱이 꺼져도 하던 데서 이어져요. 하루가 끝나거나 포기하면 지워요
const RKEY="tako_run",RN=["t","spawn","ab","abx","asv","earn","served","lost","perfect","combo","fv","best","fever","crit"],RO=["fx","fn","fe","on","os","qn","qt"];let runT=0; // RO: 나중에 생긴 값이라 없으면 0
function dropRun(){try{localStorage.removeItem(RKEY)}catch(e){}}
function saveRun(){runT=0;if(!G||G.tut||G.t<=0)return;const g={rush:G.rush};for(const k of RN)g[k]=G[k];for(const k of RO)g[k]=G[k]||0;
 g.h=G.h.map(h=>[h.s,h.t,h.q,h.f]);g.tray=G.tray.concat(G.box?G.box.balls:[]).map(b=>[b.f,b.q]);
 g.c=G.c.map(c=>!c||c.leaving?null:{r:c.r.id,n:c.n,fil:c.fil,top:c.top,dr:c.dr,pat:c.pat,max:c.max,born:c.born,calm:!!c.calm,h:!!c.fg});
 g.m=G.m.map(m=>[m.k,m.v,m.r,m.c,m.done]);g.rv=(G.rv||[]).slice(-60).map(x=>[x.r.id,x.st,x.t]);
 try{localStorage.setItem(RKEY,JSON.stringify({b:localStorage.getItem(KEY),rd:RD,s:S,g}))}catch(e){}}
// 읽을 때는 허용한 값만 받아들이고, 하나라도 이상하면 그날 처음부터 시작해요
function loadRun(){let o;try{o=JSON.parse(localStorage.getItem(RKEY));if(!o||typeof o!=="object"||typeof o.b!=="string"||o.b!==localStorage.getItem(KEY))return false}catch(e){return false}
 const pS=S,pR=RD,num=(v,a,b)=>{if(typeof v!=="number"||!(v>=a&&v<=b))throw 0;return v},int=(v,a,b)=>{if(!Number.isInteger(num(v,a,b)))throw 0;return v},
  who=id=>{const r=id==="crit"?CRIT:REGS.find(x=>x.id===id)||NREG.find(x=>x.id===id);if(!r)throw 0;return r},fil=k=>{if(typeof k!=="string"||!has(FIL,k)&&!has(MN,k)||!S.own[k])throw 0;return k},arr=(a,n)=>{if(!Array.isArray(a)||a.length>n)throw 0;return a};
 try{const s=cleanS(o.s),g=o.g,n={};if(!s||!g||typeof g!=="object")throw 0;S=s;RD=int(o.rd,0,s.day-1);
  for(const k of RN)n[k]=num(g[k],k==="t"?.01:-99,k==="t"?DAY_LEN:1e9);for(const k of RO)n[k]=g[k]==null?0:num(g[k],0,1e9);n.rush=g.rush===true;
  if(arr(g.h,20).length!==holes()||arr(g.c,6).length!==seats())throw 0;
  n.h=g.h.map(h=>{const st=int(h[0],0,9),f=h[3]==null?null:fil(h[3]);if(![0,1,2,9].includes(st)||st===2&&!f)throw 0;return{s:st,t:num(h[1],-9,99),q:int(h[2],0,2),f}});
  n.tray=arr(g.tray,80).map(b=>({f:fil(b[0]),q:int(b[1],1,4)}));
  n.c=g.c.map(c=>{if(c===null)return null;const fl={};let sum=0;for(const k of Object.keys(c.fil)){fl[fil(k)]=int(c.fil[k],1,8);sum+=c.fil[k]}if(sum!==int(c.n,1,8))throw 0;
   if(c.dr!==null&&!(typeof c.dr==="string"&&has(DRK,c.dr)&&S.own[c.dr]))throw 0;
   return{r:who(c.r),n:c.n,fil:fl,top:arr(c.top,4).map(k=>{if(typeof k!=="string"||!has(TOP,k)||!S.own[k])throw 0;return k}),dr:c.dr,pat:num(c.pat,0,1),max:num(c.max,1,999),born:num(c.born,0,DAY_LEN),calm:c.calm===true,fg:c.h===true}});
  n.m=arr(g.m,3).map(m=>{if(typeof m[0]!=="string"||!has(MNAME,m[0]))throw 0;const v=int(m[1],1,999);return{k:m[0],v,n:MNAME[m[0]].replace("{v}",v),r:int(m[2],0,999),c:int(m[3],0,1e6),done:m[4]===true}});
  n.rv=arr(g.rv,60).map(x=>{if(typeof x[2]!=="string"||x[2].length>60||/[<>&]/.test(x[2]))throw 0;return{r:who(x[0]),st:int(x[1],0,3),t:x[2]}});
  n.box=null;n.ev=evt();G=n}catch(e){S=pS;RD=pR;G=null;return false}
 if(!S.own[selF])selF="oct";if(!S.own[selT])selT="sauce";
 setDel(false);applyTheme();buildGrill();buildFils();buildDrk();buildTops();clearBox();renderTop();renderTray();renderC();renderCombo();renderMis();
 paused=false;if(SND.bgm)bgmStart();banner("하던 장사를 이어서 해요");attendRun();return true}
function intro(){attend();if(S.ez&&!RD)banner(IC("v_goal")+" 오늘은 목표가 낮아요 · 천천히 해 봐요");if(D()===4&&!RD)banner(IC("k_ramune")+" 음료는 꾹 누르고 초록 칸에서 떼요");if(chNow())banner(`${UI("fire")} 도전! ${CHA.find(c=>c.k===chNow()).n}`);if(G.ev)banner(`${IC(G.ev.e)} ${G.ev.n} · ${G.ev.d}`);if(G.m.length)banner(IC("v_goal")+" 오늘의 미션 "+G.m.map(m=>m.n).join(" · "))}
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function attend(){const t=new Date(),td=ymd(t);if(S.att.d===td)return;const y=new Date(t);y.setDate(t.getDate()-1);
 S.att.n=S.att.d===ymd(y)?S.att.n+1:1;S.att.d=td;const r=50*Math.min(7,S.att.n);S.coins+=r;save();renderTop();banner(`${IC("coins")} 출석 ${S.att.n}일째 · 보너스 ${CN} +${cm(r)}`);return r}
// 이어하기로 들어온 날도 출석해요. 장사 전 저장에 보너스를 더해서, 포기해도 오늘 번 코인이 섞이지 않아요
function attendRun(){const run=S,b=loadK(KEY);if(!b)return;S=b;const r=attend();S=run;if(!r)return;S.att={...b.att};S.coins+=r;renderTop();saveRun()}
const MNAME={serve:"손님 {v}명 대접",perf:"완벽 {v}개 굽기",combo:"연속 완벽 {v}번",star3:"별 3개 대접 {v}번",nolost:"놓친 손님 2명 이하로 마감",drink:"음료 {v}잔 내주기"};
function mkMis(){const d=Math.min(D(),20),r=30+d*5,P=[["serve",5+(d/3|0)],["perf",8+d],["combo",4+Math.min(4,d/4|0)],["star3",2+(d/6|0)],["nolost",1]];
 if(drinks().length)P.push(["drink",2+(d/5|0)]);
 for(let i=P.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}
 return P.slice(0,3).map(([k,v])=>({k,v,n:MNAME[k].replace("{v}",v),r,c:0,done:false}))}
function mis(k,a,set){if(!G||!G.m)return;for(const m of G.m){if(m.done||m.k!==k)continue;m.c=set?Math.max(m.c,a):m.c+a;
 if(m.c>=m.v){m.done=true;S.coins+=m.r;renderTop();banner(`${IC("v_goal")} 미션 완료! ${CN} +${cm(m.r)}`);sfx("coin")}}renderMis()}
function renderMis(){if(G&&G.m)$("mis").style.display=G.m.length?"":"none";if(G&&G.m)setHTML($("mis"), IC("v_goal")+" "+G.m.filter(m=>m.done).length+"/3")}
const misHTML=()=>G&&G.m&&G.m.length?`<div class="mis">${G.m.map(m=>`<p><i class="ck${m.done?" on":""}"></i> ${m.n}${m.k!=="nolost"?` <small>${Math.min(m.c,m.v)}/${m.v}</small>`:""} <small class="nw">${CN} +${cm(m.r)}</small></p>`).join("")}</div>`:"";
function stat(k,a,set){S.st[k]=set?Math.max(S.st[k],a):S.st[k]+a}
function checkAch(){for(const a of ACH)if(!S.ach[a.k]&&a.f(S.st)){S.ach[a.k]=true;S.coins+=a.r;banner(`${IC("m_"+(a.im||a.k))} 업적 '${a.n}' ${CN} +${cm(a.r)}`)}renderTop()}
const grillCols=()=>{const n=holes();return n>=20?5:n>=12?4:3};
function buildGrill(){
 const n=holes(),cols=grillCols(),rows=n/cols;
 const g=$("grill");setHTML(g, "");g.style.gridTemplateColumns=`repeat(${cols},auto)`;
 const avH=innerHeight-42-34-50-rows*7-(drinks().length?34:0)-(fils().length>5?6:0),avW=innerWidth*0.46-22-cols*7;
 const h0=Math.max(innerHeight<330?33:38,Math.min(avH/rows,avW/cols,92)),fr=S.gri!=="iron",hs=fr?h0-7/rows:h0,sz=fr?(hs+7)*GRZ[S.gri]:hs;
 g.style.setProperty("--hs",sz+"px");g.style.setProperty("--fm",(hs+7-sz)/2+"px");g.classList.toggle("fr",fr);
 G.h.forEach((h,i)=>{const d=document.createElement("div");d.className="hole";d.dataset.i=i;setHTML(d, '<div class="ring"></div><img class="fi" alt="" hidden><img class="fi f2" alt="" hidden>'+(fr?`<img class="fr" src="img/gr_${S.gri}.webp" alt="">`:""));g.appendChild(d);h.el=d;drawHole(h)});octoAt();
}
function buildFils(){const b=$("fils");b.classList.toggle("many",fils().length>5);setHTML(b, fils().map(k=>`<div class="chip${k===selF?" on":""}" data-f="${k}"><img class="ico" src="img/f_${k}.webp" alt="">${FIL[k].n}</div>`).join(""));
 b.querySelectorAll(".chip").forEach(c=>c.addEventListener("pointerdown",()=>{selF=c.dataset.f;setDel(false);buildFils()}))}
function buildDrk(){const b=$("drk");b.classList.toggle("many",drinks().length>2);setHTML(b, drinks().map(k=>`<div class="chip dk" data-d="${k}"><span style="display:flex;align-items:center;gap:3px"><img class="ico" src="img/k_${k}.webp" alt="">${DRK[k].n}</span><div class="m"><i></i></div></div>`).join(""));
 b.querySelectorAll(".dk").forEach(c=>c.addEventListener("pointerdown",e=>{if(paused||!G)return;if(!G.box){pop(c,"손님부터 눌러요");return}if(pour)return;pour={k:c.dataset.d,v:0,el:c,id:e.pointerId};sfx("pour")}));renderDrk()}
let pour=null;
function endPour(){if(!pour)return;const v=pour.v,q=v>=60&&v<=85?1:v>=40&&v<100?.6:.25;if(G&&G.box){G.box.dr={k:pour.k,q,v:Math.min(100,Math.round(v))};pop(pour.el,q===1?"딱 좋아요!":v>=85?"넘쳤어요":"조금 모자라요");sfx(q===1?"ok":"bad")}pour=null;renderDrk()}
function renderDrk(){const cu=G&&G.box?G.c[G.box.ci]:null;document.querySelectorAll(".dk").forEach(c=>{const k=c.dataset.d;
 c.querySelector(".m i").style.width=(pour&&pour.k===k?Math.min(100,pour.v):G&&G.box&&G.box.dr&&G.box.dr.k===k?(G.box.dr.v==null?60:G.box.dr.v):0)+"%";
 c.classList.toggle("req",!!(cu&&cu.dr===k));c.classList.toggle("done",!!(G&&G.box&&G.box.dr&&G.box.dr.k===k))})}
function buildTops(){const b=$("tops");b.classList.toggle("many",extras().length>3);setHTML(b, Object.keys(TOP).map(k=>`<div class="tc${S.own[k]?"":" lock"}${k===selT?" on":""}" data-t="${k}"><img src="img/t_${k}.webp" alt="">${TOP[k].n}<div class="m"><i></i></div></div>`).join("")+'<button id="serveBtn" disabled>내주기</button>');
 b.querySelectorAll(".tc").forEach(c=>c.addEventListener("pointerdown",()=>{if(!S.own[c.dataset.t])return;selT=c.dataset.t;b.querySelectorAll(".tc").forEach(x=>x.classList.toggle("on",x===c))}));
 $("serveBtn").onclick=()=>{if(G&&G.box)serve()};renderMeters()}

// 불판 쓸기
const drag=new Map();const gw=$("grillWrap");
const holeAt=(x,y)=>{const e=document.elementFromPoint(x,y);const h=e&&e.closest(".hole");return h?+h.dataset.i:-1};
gw.addEventListener("pointerdown",e=>{if(paused||!G)return;const d=new Set();drag.set(e.pointerId,d);const i=holeAt(e.clientX,e.clientY);if(i>=0){d.add(i);touchHole(i)}});
gw.addEventListener("pointermove",e=>{const d=drag.get(e.pointerId);if(!d||paused||!G)return;const i=holeAt(e.clientX,e.clientY);if(i>=0&&!d.has(i)){d.add(i);touchHole(i)}});
// 버리기: 켜면 불판과 쟁반을 누르거나 쓸어서 버려요
let del=false,wipe=null;
function setDel(v){del=v;wipe=null;const b=$("delB");b.classList.toggle("on",v);b.setAttribute("aria-pressed",v);gw.classList.toggle("del",v);$("tray").classList.toggle("del",v);document.querySelectorAll("#tray .b.x").forEach(e=>e.classList.remove("x"))}
function touchHole(i){G.hand=3;if(!del){tapHole(i);return}const h=G.h[i];if(!h.s)return;h.s=0;h.t=0;h.q=0;h.f=null;sfx("box");pop(h.el,"버렸어요");drawHole(h)}
$("delB").onclick=()=>{if(paused||!G)return;setDel(!del);sfx("tap");if(del)pop($("tray"),"버릴 것을 누르거나 쓸어요")};
const tr=$("tray"),wipeAt=(x,y)=>{const e=document.elementFromPoint(x,y),b=e&&e.closest("#tray .b");if(b&&G.tray[+b.dataset.i]){wipe.set.add(G.tray[+b.dataset.i]);b.classList.add("x")}};
tr.addEventListener("pointerdown",e=>{if(paused||!G||wipe||e.target.closest("#delB"))return;
 if(!del)return;
 wipe={id:e.pointerId,x:e.clientX,y:e.clientY,set:new Set()};tr.setPointerCapture(e.pointerId);wipeAt(e.clientX,e.clientY)});
tr.addEventListener("pointermove",e=>{if(!wipe||wipe.id!==e.pointerId||paused||!G)return;const x0=wipe.x,y0=wipe.y,n=Math.max(1,Math.ceil(Math.hypot(e.clientX-x0,e.clientY-y0)/6));
 for(let j=1;j<=n;j++)wipeAt(x0+(e.clientX-x0)*j/n,y0+(e.clientY-y0)*j/n);wipe.x=e.clientX;wipe.y=e.clientY});
const wipeEnd=e=>{if(!wipe||wipe.id!==e.pointerId)return;const s=wipe.set;wipe=null;if(!G)return;const n=G.tray.length;if(e.type==="pointerup")G.tray=G.tray.filter(b=>!s.has(b));const c=n-G.tray.length;if(c){pop(tr,c+"개 버렸어요");sfx("box")}renderTray()};
tr.addEventListener("pointerup",wipeEnd);tr.addEventListener("pointercancel",wipeEnd);
addEventListener("resize",()=>{if(G)renderTray()});
const upP=e=>{const p=e.pointerId;drag.delete(p);if(rub&&rub.id===p)rub=null;if(pour&&pour.id===p)endPour()};
addEventListener("pointerup",upP);addEventListener("pointercancel",upP);
const W1=[3.2,5.7,7.2],W2=[2.5,4.5,6.5];
const POPT=Object.create(null);
let yetT=0;const yet=el=>{const n=performance.now();if(n-yetT>700){yetT=n;pop(el,"아직이에요")}};
function tapHole(i){
 const h=G.h[i],el=h.el;if(h.bl)return;
 if(h.s===0){h.s=1;h.t=0;h.q=0;h.f=null;sfx("tap")}
 else if(h.s===1){
  const mx=h.f&&h.f!==selF&&!has(MN,h.f)&&h.t<W1[0]?mixOf(h.f,selF):null;
  if(!h.f){h.f=selF;sfx("tap")}
  else if(mx){h.f=mx.k;sfx("tap");pop(el,mx.n)}
  else{if(h.t<1.5){yet(el);return}h.q=h.t>=W1[0]?2:1;h.s=2;h.t=0;sfx("flip")}}
 else if(h.s===2){
  if(h.t<1.2){yet(el);return}
  if(G.tray.length>=cap()){pop(el,"쟁반이 가득!");return}
  const q=h.q+(h.t>=W2[0]?2:1);G.tray.push({f:h.f,q});
  if(q===4){G.perfect++;G.combo++;if(G.fever)fvMore(.4);else G.fv++;G.best=Math.max(G.best,G.combo);stat("perf",1);stat("combo",G.combo,1);mis("perf",1);mis("combo",G.combo,1);pop(el,G.combo>1?`완벽 ×${G.combo}`:"완벽!");if(G.combo%5===0)bossHi();sfx("ok");
   feverUp()}
  else{G.combo=0;sfx("box")}
  h.s=0;h.t=0;h.f=null;renderTray()}
 else if(h.s===9){h.s=0;h.t=0;h.f=null;pop(el,"버렸어요")}
 drawHole(h);renderCombo();
}
function drawHole(h){
 const el=h.el;el.className="hole"+(h.s?" s"+h.s:"");
 let g="g0";if(h.s===1)g=h.f&&fP(h.f).includes("oct")?"g2":"g1";else if(h.s===2)g=h.t<.35?"g3":h.t>=W2[0]?"g5":"g4";else if(h.s===9)g="g6";
 if(el._g!==g){el._g=g;el.style.backgroundImage=`url(img/${g}.webp)`}
 const L=h.s===1&&h.f?fP(h.f).filter(k=>k!=="oct"):[];el.querySelectorAll(".fi").forEach((fi,j)=>{const k=L[j];fi.hidden=!k;if(k&&fi._f!==k){fi._f=k;fi.src=`img/f_${k}.webp`}});
 let p=0;const W=h.s===1?W1:W2;
 if(h.s===1&&!h.f&&h.t>1)el.classList.add("need");
 if(h.s===1||h.s===2){p=Math.min(100,h.t/W[1]*100);if(h.s===1&&!h.f){}else if(h.t>=W[0]&&h.t<=W[1])el.classList.add("ready");if(h.t>W[1])el.classList.add("late")}
 el.style.setProperty("--p",h.s?p:0);
}
// 손님
function newCust(){
 const here=G.c.filter(c=>c&&c.r).map(c=>c.r.id),all=folk(),pool=all.filter(r=>!here.includes(r.id)),src=pool.length?pool:all;let r=src[Math.random()*src.length|0];if(S.own.vip2&&r.t!=="vip"&&Math.random()<(S.own.vip4?.4:S.own.vip3?.35:.3)){const v=src.find(x=>x.t==="vip");if(v)r=v}
 if(G.crit===1&&G.t<DAY_LEN-25){G.crit=2;r=CRIT;setTimeout(()=>banner(IC("c_crit")+" 평론가가 왔어요! 완벽하게 대접해 보세요"),300)}
 const counts=S.own.box8?[4,6,8]:[4,6],own=fils();
 const n=r.t==="kid"?4:r.t==="vip"?counts[counts.length-1]:counts[Math.random()*counts.length|0];
 const fav=S.own[r.fav]?r.fav:"oct",fil={};
 const other=own.filter(k=>k!==fav),mk=MENUS.filter(m=>S.own[m.k]);
 // 신메뉴 주문: 모두 신메뉴이거나, 좋아하는 맛과 섞어서
 if(mk.length&&r.t!=="kid"&&Math.random()<.4){const L=mk.filter(m=>m.a===fav||m.b===fav),P=L.length&&Math.random()<.6?L:mk,m=P[Math.random()*P.length|0],q=Math.random()<.5?n:2*(1+(Math.random()*(n/2-1)|0));fil[m.k]=q;if(q<n)fil[fav]=n-q}
 else if(other.length&&Math.random()<.45+.25*heat()&&r.t!=="kid"){const o=other[Math.random()*other.length|0],m=2*(1+(Math.random()*(n/2-1)|0));fil[fav]=n-m;fil[o]=m}else fil[fav]=n;
 // 토핑은 한 주문에 3가지까지
 const ex=extras().map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const top=["sauce",...(r.t==="kid"?[]:r.t==="gour"?ex:ex.filter(()=>Math.random()<.5)).slice(0,3)];
 const strict=(chNow()==="fast"?.5:1)*(S.area==="osaka"?.8:D()<10?1.2:1)*(1-.45*heat()),deco=1+decoN()*.03+(S.own.chair3?.25:S.own.chair2?.2:S.own.chair?.15:0)+rl("r_wait")*.02;
 const max=((r.t==="rush"?20:32)+Math.random()*6)*strict*deco;
 const dk=drinks(),dr=dk.length&&Math.random()<.4+.15*heat()?dk[Math.random()*dk.length|0]:null;
 return{r,n,fil,top,dr,pat:1,max:r===CRIT?max*1.3:max,born:G.t,anim:true}
}
// '?' 주문: 눌러야 메뉴가 보여요. 누르기 전에는 자동화도 메뉴를 몰라서 굽지도 담지도 못해요
// 10일차부터 한 명씩, 16일차부터 두 명까지 시간차를 두고, 31일차부터는 두 명이 동시에 가리기도 해요 (심야 유령 손님은 예전처럼 기다리다 스스로 가려요)
const QN=()=>D()<10?0:D()<16?5:D()<31?8:D()<46?10:12,QM=()=>D()<16?1:2,QGAP=4.5; // QGAP: 앞 손님과의 최소 간격(초)
function hideC(c){c.fg=true;if(c.el){c.el.classList.add("fg");c.el.classList.remove("can")}}
function hideNew(c){const n=QN();if(G.qn>=n||c.r===CRIT||Math.max(OCS(G.qn,n,2),G.qn?G.qt+QGAP:0)>DAY_LEN-G.t)return;const L=G.c.filter(x=>x&&x!==c&&!x.leaving),h=L.filter(x=>x.fg).length;if(h>=QM())return;
 c.fg=true;G.qn++;G.qt=DAY_LEN-G.t;if(D()>30&&G.qn%2===0&&!h){const o=L.filter(x=>x.r!==CRIT&&!(G.box&&G.c[G.box.ci]===x)&&!canFill(x)).pop();if(o)hideC(o)}}
// 말풍선 맞추기: 손님 모두 같은 크기로, 안 들어가면 한 단계씩 같이 줄여요. 끝까지 안 되면 그 손님만 이름 줄을 빼요 (글자가 잘린 채로 보이지 않게)
const FITL=["","l1","l2","l3"];
function bubOk(d,b,face){const B=b.getBoundingClientRect(),out=q=>q.left<B.left+2||q.right>B.right-2,w=d.querySelector(".who");
 if($("custs").offsetTop+d.offsetTop+b.offsetTop<$("awn").offsetHeight+2)return false;
 if(face&&w&&w.offsetHeight<innerHeight*.12)return false;
 if([...b.querySelectorAll(".ord>span,.ord .ico,.tops>*")].some(e=>out(e.getBoundingClientRect())))return false;
 const n=b.querySelector(".nm,.say");if(!n)return true;const g=document.createRange();g.selectNodeContents(n);return ![...g.getClientRects()].some(out)}
function fitB(L){const A=L.map(d=>[d,d.querySelector(".bubble")]);
 const fit=(d,b,l,face)=>[""," wr"].some(x=>{b.className="bubble "+l+x;return bubOk(d,b,face)});
 for(const l of FITL)if(A.map(([d,b])=>fit(d,b,l,true)).every(Boolean))return;
 for(const [d,b] of A){if(fit(d,b,"l3"))continue;const n=b.querySelector(".nm,.say"),t=b.querySelector(".tag");
  if(n){n.remove();if(fit(d,b,"l3"))continue}
  if(t){setHTML(t,UI("gour"));t.className="";fit(d,b,"l3")}}}
function renderC(){
 const box=$("custs"),old=[...box.children],crowd=G.c.filter(Boolean).length>=5,L=[];box.classList.toggle("crowd",crowd);while(box.children.length>G.c.length)box.lastChild.remove();
 G.c.forEach((c,i)=>{if(c&&c.leaving&&c.el&&old[i]===c.el)return;
  const d=document.createElement("div"),put=()=>old[i]?box.replaceChild(d,old[i]):box.appendChild(d);
  if(!c){d.className="cust empty";put();return}
  if(c.leaving){d.className="cust leave";setHTML(d, c.html||"");put();c.el=d;return}
  d.className="cust "+c.r.t+(c.r===CRIT?" crit":"")+(c.ang?" angry":"")+(c.anim?" enter":"")+(c.fg?" fg":"")+(G.box&&G.box.ci===i?" box":!c.fg&&canFill(c)?" can":"");
  const talk=G.t>c.born-3;
  setHTML(d, `<div class="bubble">${crowd?"":talk?`<div class="say">${c.r.say}</div>`:`<div class="nm">${c.r.t!=="n"?`<span class="badge">${UI(c.r.t)}</span> `:""}${c.r.n}</div>`}<div class="om"><div class="ord">${Object.keys(c.fil).map(k=>`<span${has(MN,k)?` class="mx2" aria-label="${fN(k)}"`:""}>${fP(k).map(p=>`<img class="ico" src="img/f_${p}.webp" alt="${FIL[p].n}">`).join("<b>+</b>")}<i class="x">×</i>${c.fil[k]}</span>`).join("")}</div><div class="tops">${crowd&&c.r.t!=="n"?UI(c.r.t):""}${c.dr?`<img class="ico" src="img/k_${c.dr}.webp" alt="${DRK[c.dr].n}">`:""}${c.top.filter(t=>t!=="sauce").map(t=>`<img class="ico" src="img/t_${t}.webp" alt="${TOP[t].n}">`).join("")}${c.r.t==="gour"&&!crowd?'<span class="tag">완벽만</span>':""}</div></div><div class="pat"><i style="width:${c.pat*100}%"></i></div></div><img class="who" src="img/c_${c.r.img||c.r.id}.webp" alt="${c.r.n}">`);
  d.addEventListener("pointerdown",()=>{if(!paused)setDel(false);tapCust(i)});c.el=d;put();L.push(d);
  if(c.anim){c.anim=false;requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove("enter")))}});
 if(L.length)fitB(L);
}
function canFill(c){for(const k in c.fil)if(G.tray.filter(b=>b.f===k).length<c.fil[k])return false;return true}
function tapCust(i){
 if(paused)return;const c=G.c[i];if(!c||c.leaving)return;if(c.fg){c.fg=false;c.gt=G.t;if(c.el){c.el.classList.remove("fg");c.el.classList.toggle("can",canFill(c))}sfx("tap");return}
 if(G.box){if(G.box.ci===i)serve();else pop(c.el,"포장 중인 상자부터!");return}
 const lack=Object.keys(c.fil).map(k=>[k,c.fil[k]-G.tray.filter(b=>b.f===k).length]).filter(x=>x[1]>0);
 if(lack.length){pop(c.el,lack.map(x=>`${fN(x[0])} ${x[1]}개`).join(" · ")+" 더!");return}
 const balls=[];for(const k in c.fil){const mine=G.tray.filter(b=>b.f===k).sort((a,b)=>b.q-a.q).slice(0,c.fil[k]);for(const b of mine){G.tray.splice(G.tray.indexOf(b),1);balls.push(b)}}
 G.box={ci:i,balls,amt:Object.fromEntries(Object.keys(TOP).map(k=>[k,0]))};
 renderTray();renderC();drawBox();autoBox();renderMeters();renderDrk();sfx("box");$("serveBtn").disabled=false;$("boxMsg").textContent="";
}
// 상자 & 토핑
const cv=$("boxC"),cx=cv.getContext("2d");let rub=null;
// 소스·마요·와사비 선: 어두운 테두리 → 본색 → 윤기 순서로 겹쳐 도톰하게. 긋는 동안은 긋기 전 그림(base) 위에 선 전체를 다시 그려 이음새가 안 보이게 해요
const SHN={sauce:["#36190a","#b0703f"],mayo:["#d8c592","#ffffff"],wasabi:["#6d9428","#dcf29a"]},base=document.createElement("canvas");
function sauceLine(k,P){const w=TOP[k].w*2,path=o=>{cx.beginPath();cx.moveTo(P[0][0]+o,P[0][1]+o);for(let i=1;i<P.length-1;i++)cx.quadraticCurveTo(P[i][0]+o,P[i][1]+o,(P[i][0]+P[i+1][0])/2+o,(P[i][1]+P[i+1][1])/2+o);const e=P[P.length-1];cx.lineTo(e[0]+o,e[1]+o)};
 cx.save();cx.lineCap=cx.lineJoin="round";for(const [c,lw,o,al] of [[SHN[k][0],w+4,1,1],[TOP[k].c,w,0,1],[SHN[k][1],Math.max(1.5,w*.24),-w*.2,.75]]){cx.globalAlpha=al;cx.strokeStyle=c;cx.lineWidth=lw;path(o);cx.stroke()}cx.restore()}
function sauceStart(x,y){base.width=cv.width;base.height=cv.height;base.getContext("2d").drawImage(cv,0,0);rub.k=selT;rub.P=[[x,y]]}
function sauceTo(x,y){if(rub.k!==selT||rub.P.length>250)sauceStart(rub.x,rub.y);rub.P.push([x,y]);cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(base,0,0);sauceLine(selT,rub.P)}
function sizeBox(){const r=$("boxWrap").getBoundingClientRect();cv.width=Math.round(r.width-6)*2;cv.height=Math.round(r.height-6)*2}
function ballPos(n){const cols=n<=4?2:n<=6?3:4,rows=Math.ceil(n/cols),W=cv.width,H=cv.height,s=Math.min(W/cols,H/rows)*.86,out=[];
 for(let i=0;i<n;i++){const r=i/cols|0,c=i%cols;out.push([W/2+(c-(cols-1)/2)*s,H/2+(r-(rows-1)/2)*s,s*.45])}return out}
const IMG={};["ball"].forEach(k=>{const i=new Image();i.src=`img/${k}.webp`;i.onload=()=>{if(G&&G.box)redrawBox()};IMG[k]=i});
const GI=[0,1,2,3,4,5,6].map(k=>{const i=new Image();i.src=`img/g${k}.webp`;return i});
function drawBox(){sizeBox();cx.clearRect(0,0,cv.width,cv.height);
 if(!G||!G.box)return;const B=IMG.ball;ballPos(G.box.balls.length).forEach(([x,y,r])=>{if(B.complete&&B.naturalWidth)cx.drawImage(B,x-r,y-r,r*2,r*2);else{cx.fillStyle="#d98b35";cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}})}
function redrawBox(){drawBox()}
// 가쓰오·파래: 조각 그림 4가지 중 하나를 돌려 가며 뿌려요 (그림이 아직 안 불러와졌으면 단색 조각). [한 칸 크기, 그리는 크기]
const BIT={katsuo:["x_kat",72,34],aonori:["x_aon",40,15]},BITI={};for(const k in BIT){BITI[k]=new Image();BITI[k].src=`img/${BIT[k][0]}.webp`}
function sprinkle(k,x,y){const i=BITI[k],[,c,z0]=BIT[k],z=z0*(.8+Math.random()*.4);cx.save();cx.translate(x,y);cx.rotate(Math.random()*6.28);if(i.complete&&i.naturalWidth)cx.drawImage(i,(Math.random()*4|0)*c,0,c,c,-z/2,-z/2,z,z);else{cx.fillStyle=TOP[k].c;cx.fillRect(-z/4,-z/6,z/2,z/3)}cx.restore()}
function clearBox(){G.box=null;drawBox();setHTML($("boxMsg"), "손님을 누르면<br>상자에 담아요");$("serveBtn").disabled=true;renderMeters();renderDrk()}
function renderMeters(){document.querySelectorAll(".tc").forEach(c=>{const k=c.dataset.t,a=G&&G.box?G.box.amt[k]:0;c.querySelector(".m i").style.width=Math.min(100,a/2)+"%";
 const cu=G&&G.box?G.c[G.box.ci]:null;c.classList.toggle("req",!!(cu&&cu.top.includes(k)))})}
const bw=$("boxWrap");
bw.addEventListener("pointerdown",e=>{if(paused||!G||!G.box)return;const r=cv.getBoundingClientRect();rub={x:(e.clientX-r.left)*2,y:(e.clientY-r.top)*2,acc:0,id:e.pointerId};sauceStart(rub.x,rub.y);addTop(rub.x,rub.y,0)});
bw.addEventListener("pointermove",e=>{if(!rub||rub.id!==e.pointerId||paused||!G||!G.box)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*2,y=(e.clientY-r.top)*2,d=Math.hypot(x-rub.x,y-rub.y);if(d<4)return;
 const T=TOP[selT];if(T.m==="line")sauceTo(x,y);
 addTop(x,y,d);rub.x=x;rub.y=y});
function addTop(x,y,d){const T=TOP[selT],a=G.box.amt;
 if(T.m==="line")a[selT]+=d/cv.width*18;
 else{rub.acc+=d;if(d===0||rub.acc>14){rub.acc=0;a[selT]+=6;for(let j=T.m==="flake"?1:3;j--;)sprinkle(selT,x+(Math.random()-.5)*34,y+(Math.random()-.5)*34)}}
 renderMeters()}
function topScore(c,a){let s=0,n=0;for(const k in TOP){if(!S.own[k])continue;const v=a[k];
 if(c.top.includes(k)){n++;s+=v>=70&&v<=130?1:v>=40&&v<=170?.6:v>0?.25:0}else if(v>15){n++;s+=.4}}
 return n?s/n:1}
// 손님 후기: 그날 대접한 손님 한 명의 말을 마감 화면에 보여 줘요 (저장하지 않아요)
const RV3={n1:"처음으로 배가 불러요",n2:"또 속여… 아니, 또 올게요",n3:"공양 중에 으뜸이로다",n4:"떡방아보다 신나요",a1:"덕분에 지각 안 했어요!",a2:"손주한테도 사 줘야겠어요",a3:"산책길이 이리로 바뀌었어요",a4:"고양이도 냄새에 반했어요",a5:"이 골목 1등으로 인정!",
 s1:"용돈이 하나도 안 아까워요",s2:"급식보다 백배 맛있어요",s3:"참 잘했어요, 100점!",s4:"학원 끝나고 또 올래요",s5:"학생회 간식으로 정했어요",
 f1:"불꽃보다 더 반짝였어요",f2:"매운데 멈출 수가 없어요",f3:"교대 시간이 기다려져요",f4:"담음새가 정말 고와요",f5:"내년 축제에도 꼭 와 주세요",
 o1:"오사카 사람도 반한 맛!",o2:"사진보다 맛이 더 멋져요",o3:"제자로 삼고 싶은 솜씨네요",o4:"이 맛에 우리 팀이 이겼어요",o5:"소문보다 훨씬 대단하네요",crit:"올해 최고의 노점이에요"};
const RVX={late:["맛은 좋은데 오래 기다렸어요","조금만 더 빨랐으면 해요"],bake:["굽기가 조금 아쉬웠어요","더 노릇했으면 좋겠어요"],top:["소스 양이 조금 아쉬웠어요","토핑을 딱 맞게 뿌려 주세요"],drink:["음료가 조금 아쉬웠어요"],ok:["맛있게 먹었어요, 또 올게요","다음엔 친구랑 올게요"],gone:["기다리다 그냥 갔어요…","다음엔 꼭 먹고 싶어요"]};
const pick1=a=>a[Math.random()*a.length|0];
function addRv(c,st,why){if(!G.rv)G.rv=[];G.rv.push({r:c.r,st,t:st===3?RV3[c.r===CRIT?"crit":c.r.id]||pick1(RVX.ok):pick1(RVX[why])})}
// 평론가가 왔으면 평론가, 아니면 아무나. 떠난 손님만 있으면 그 손님
function rvHTML(){const L=G.rv||[],sv=L.filter(x=>x.st>0),x=L.find(v=>v.r===CRIT)||pick1(sv.length?sv:L);
 return x?`<div class="rv"><img src="img/c_${x.r.img||x.r.id}.webp" alt=""><div><b>${x.r.n} ${STAR(x.st,3)}</b><span>${x.t}</span></div></div>`:""}
function serve(){
 const b=G.box,c=G.c[b.ci];if(!c){clearBox();return}
 const bake=b.balls.reduce((a,x)=>a+x.q,0)/b.balls.length/4,allP=b.balls.every(x=>x.q===4),tp=topScore(c,b.amt);
 const dq=c.dr?(b.dr&&b.dr.k===c.dr?b.dr.q:0):1;
 let sc=c.dr?.35*bake+.35*tp+.15*c.pat+.15*dq:.4*bake+.4*tp+.2*c.pat;const st=sc>=.88?3:sc>=.7?2:sc>=.45?1:0;
 const mult=AR().mult,ex=c.top.length-1;
 let pay=(c.n*8+ex*c.n*2+(c.dr&&dq>0?15:0))*mult*(1+rl("r_dough")*.03),tip=pay*.6*sc*(c.r.t==="vip"?S.area==="osaka"?VIPO:3:1)*(1+rl("r_sauce")*.06)*(1+.03*lx("a_sauce")+.03*lx("a_top")+(on("a_pro")?.03*lx("a_pick"):0)+(c.dr?.05*lx("a_drink"):0)+(allP?.04*lx("a_pro"):0));
 const ht=1-.25*heat();pay*=ht;tip*=ht; // 손님이 많이 오는 만큼 한 명 값은 조금 낮춰요
 if(night()){pay*=NPAY;tip*=NPAY}
 const mk=Object.keys(c.fil).find(k=>has(MN,k)),mn=mk&&MN[mk];if(mn){const m=1+MENUB*c.fil[mk]/c.n;pay*=m;tip*=m}if(setOn(S.area)){pay*=1+SETB;tip*=1+SETB}
 if(c.r.t==="gour"){if(allP&&st===3)pay*=2;else{pay*=.3;tip=0}}
 if(c.r.t==="kid"&&st>=2)tip+=10;
 if(G.ev===EVT.rain)tip*=2;if(c.r===CRIT&&st===3){pay*=3;tip*=3;stat("crit",1)}
 let tot=Math.round(pay*(.5+.5*sc)+tip)*fvX();
 let leaf=0;if(c.r.id==="n2"){leaf=Math.floor(tot/4);tot-=leaf*2}
 const got=RD?Math.round(tot/2):tot;S.coins+=got;G.earn+=tot;G.served++;stat("served",1);stat("sold",c.n);mis("serve",1);if(st===3)mis("star3",1);if(c.dr&&dq>0)mis("drink",1);
 fvServe(st,tot);const tipN=leaf?0:Math.round(tip*fvX());if(c.r===CRIT)setTimeout(()=>banner(st===3?IC("c_crit")+" 평론가 별 3개! 보너스 3배":IC("c_crit")+" 평론가가 아쉬워하며 떠났어요"),400);
 const prev=S.dex[c.r.id]|0;if(c.r.a&&st>prev){S.dex[c.r.id]=st;if(st===3&&prev<3){const nx=REGS.filter(r=>r.a===S.area),open=regsOpen();
   const allDone=open.length>=Math.min(5,nx.length)&&open.every(r=>(S.dex[r.id]|0)>=3);
   const tail=allDone?"이 지역 단골을 다 모았어요":open.length<5?"새 손님이 올 수 있어요":"";
   setTimeout(()=>banner(`${UI("star")} ${c.r.n} 단골 완성!`+(tail?" "+tail:"")),600)}}
 if(c.r.a){const id=c.r.id;S.vs[id]=(S.vs[id]|0)+1;if(st===3)friend(c.r)}
 const lo=[["late",c.pat*1.6],["bake",bake],["top",tp],["drink",dq]].sort((a,b)=>a[1]-b[1])[0];addRv(c,st,lo[1]<.8?lo[0]:"ok");
 const R=[["e3","이게 뭐예요"],["e2","그럭저럭"],["e1","맛있어요"],["e0","최고예요!"]][st];
 const el=c.el;setHTML(el.querySelector(".bubble"), `<div class="re"><i class="fc" style="background-image:url(img/${R[0]}.webp)"></i><span>${R[1]}</span>${st?`<span class="st">${STAR(st)}</span>`:""}</div>`);c.leaving=true;c.html=[...el.childNodes].map(n=>n.cloneNode(true));el.classList.add("leave");pop(el.querySelector(".who")||el,(mn?`${IC(mn.k)} ${mn.n} `:"")+`${CN} +${cm(got)}`+(G.fever?` ×${fvX()}`:"")+(tipN>0&&!RD?` · 팁 ${cm(tipN)}`:""));flyCoin(el);if(st===3){pop($("boss"),IC("e0"));petSet(1);bossHi()}
 const i=b.ci;if(leaf)leafPay(c,i,leaf);else setTimeout(()=>{if(G&&G.c[i]===c){G.c[i]=null;renderC()}},1200);
 clearBox();renderTop();sfx(st>=2?"coin":"bad");checkAch();if(G.tut)tutEnd()
}
// 너구리 값: 나뭇잎을 누르면 진짜 코인이 돼요. 진짜 코인을 누르면 너구리가 챙겨서 달아나요
function leafPay(c,i,v){const L=[1,1,0,0].sort(()=>Math.random()-.5);c.lf={v,L,t:LEAFT,i};const el=c.el;el.classList.remove("leave");
 setHTML(el.querySelector(".bubble"),`<div class="lfs">${L.map((x,j)=>`<button type="button" data-j="${j}" aria-label="${x?"나뭇잎":"코인"}">${x?'<img src="img/n_leaf.webp" alt="">':'<span class="coin"></span>'}</button>`).join("")}</div>`);
 el.querySelectorAll(".lfs button").forEach(b=>b.addEventListener("pointerdown",e=>{e.stopPropagation();if(!paused)leafTap(c,+b.dataset.j)}))}
function leafTap(c,j){const f=c.lf;if(!f||!G||!(j in f.L)||f.L[j]===2)return;const b=c.el.querySelector(`.lfs button[data-j="${j}"]`);
 if(!f.L[j]){sfx("bad");pop(c.el,"들켰구리!");leafEnd(c);return}
 f.L[j]=2;G.earn+=f.v;S.coins+=RD?Math.round(f.v/2):f.v;if(G.fever)G.fe+=f.v;if(b)setHTML(b,'<span class="coin"></span>');pop(b||c.el,`${CN} +${cm(f.v)}`);sfx("coin");renderTop();if(!f.L.includes(1)){f.t=Math.min(f.t,.35)}}
function leafEnd(c){const i=c.lf.i;c.lf=null;c.el.classList.add("leave");setTimeout(()=>{if(G&&G.c[i]===c){G.c[i]=null;renderC()}},1200)}
function friend(r){const n=S.fr[r.id]=(S.fr[r.id]|0)+1;if(!FR.includes(n))return;const two=n===FR[1];if(two)S.coins+=FRC;
 setTimeout(()=>banner(`${UI("star")} ${r.n}의 ${two?"다음 ":""}이야기가 열렸어요${two?` ${CN} +${cm(FRC)}`:""}`),900);
 const g=DECO.find(d=>d.g&&d.a===r.a);if(two&&g&&!S.own["de_"+g.k]&&REGS.every(x=>x.a!==r.a||(S.fr[x.id]|0)>=FR[1])){S.own["de_"+g.k]=true;applyTheme();setTimeout(()=>banner(`${IC("d_"+g.k)} 단골 선물 · ${g.n}`),1200)}}
function leave(c,i){const el=c.el;c.leaving=true;addRv(c,0,"gone");sfx("bad");if(c.r===CRIT)banner(IC("c_crit")+" 평론가가 기다리다 떠났어요");
 if(el){setHTML(el.querySelector(".bubble"), '<div class="re"><i class="fc" style="background-image:url(img/e3.webp)"></i><span>너무 늦어요…</span></div>');c.html=[...el.childNodes].map(n=>n.cloneNode(true));el.classList.add("leave")}
 setTimeout(()=>{if(G&&G.c[i]===c){G.c[i]=null;renderC()}},1200)}
function renderTray(){const t=$("tray");t.querySelectorAll(".b").forEach(e=>e.remove());
 G.tray.forEach((b,i)=>{const d=document.createElement("div");d.className="b"+(b.q===4?" p":"")+(wipe&&wipe.set.has(b)?" x":"");d.dataset.i=i;setHTML(d, `<i style="background:${fC(b.f)}"></i>`); t.insertBefore(d,$("trayN"))});
 $("trayN").textContent=G.tray.length+"/"+cap();
 // 쟁반에 다 보이도록 개수에 맞춰 크기를 줄여요
 const cs=getComputedStyle(t),W=t.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),H=t.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
 let z=20;while(z>8&&Math.floor((W+2)/(z+2))*Math.floor((H+2)/(z+2))<G.tray.length)z--;t.style.setProperty("--bs",z+"px");
 document.querySelectorAll(".cust").forEach((d,i)=>{const c=G.c[i];if(c&&!c.leaving&&!(G.box&&G.box.ci===i))d.classList.toggle("can",!c.fg&&canFill(c))})}
function renderCombo(){setHTML($("combo"), G.fever?`${UI("fire")} ×${fvX()} · ${Math.ceil(G.fever)}`:G.fv>1?`${UI("fire")} ${G.fv}/${fevN()}`:"")}
let dayH="";
function renderTop(){const dh=D()+"일차"+(RD?" 다시":G&&chNow()?" 도전":"")+(G&&G.ev?" "+IC(G.ev.e):"");if(dh!==dayH)setHTML($("day"), dayH=dh);$("area").textContent=AR().n;$("stage").textContent=S.nm||stage().n;$("stage").classList.toggle("nm",!!S.nm);$("coins").textContent=cm(S.coins);
 $("timeI").style.width=(G?Math.max(0,G.t)/DAY_LEN*100:100)+"%";$("goalI").style.width=(G?Math.min(100,G.earn/goal()*100):0)+"%"}
function pop(el,txt){const _n=performance.now();if(POPT[txt]&&_n-POPT[txt]<700)return;POPT[txt]=_n;const r=el.getBoundingClientRect();const p=document.createElement("div");p.className="pop";setHTML(p,txt);
 p.style.left=Math.max(75,Math.min(innerWidth-75,r.left+r.width/2))+"px";p.style.top=(r.top+r.height/3)+"px";p.style.transform="translate(-50%,0)";document.body.appendChild(p);
 requestAnimationFrame(()=>{p.style.transform="translate(-50%,-30px)";p.style.opacity="0"});setTimeout(()=>p.remove(),850)}
function flyCoin(el){const a=el.getBoundingClientRect(),b=$("coins").getBoundingClientRect();const p=document.createElement("div");p.className="pop";setHTML(p, '<span class="coin"></span>');
 p.style.left=(a.left+a.width/2)+"px";p.style.top=(a.top+a.height/2)+"px";document.body.appendChild(p);
 requestAnimationFrame(()=>{p.style.transform=`translate(${b.left-a.left-a.width/2}px,${b.top-a.top-a.height/2}px)`});setTimeout(()=>p.remove(),800)}
let bt=0,bq=[];function banner(t){bq.push(t);if(bq.length>6)bq.splice(1,1);if(bq.length===1)showB()}
function showB(){const b=$("banner");setHTML(b, bq[0]);const r=$("scene").getBoundingClientRect(); /* 불판을 가리지 않게 손님 칸 위쪽에 */if(r.width){b.style.left=r.left+r.width/2+"px";b.style.maxWidth=r.width-4+"px"}b.style.display="block";clearTimeout(bt);bt=setTimeout(()=>{bq.shift();if(bq.length)showB();else b.style.display="none"},1900)}

// 1일차 따라 하기: 손님 한 명만, 시간은 멈춘 채로 누를 곳을 하나씩 알려 줘요
function tutStart(){G.tut={};const c=newCust();c.r=REGS[1];c.n=4;c.fil={oct:4};c.top=["sauce"];c.dr=null;G.c[0]=c;selF="oct";selT="sauce";renderC();paused=false;$("tut").classList.add("show");tutUI()}
function tutEnd(skip){if(!G||!G.tut)return;G.tut=null;try{localStorage.setItem(HKEY,"1")}catch(e){}$("tut").classList.remove("show");tutMark([]);
 if(!skip)banner("잘했어요! 초록일 때 누르고, 빨강이 되면 타요");intro()}
function tutMark(L){document.querySelectorAll(".tg").forEach(e=>{if(!L.includes(e))e.classList.remove("tg")});for(const e of L)e.classList.add("tg")}
function tutUI(){const H=G.h,f=q=>H.filter(q).map(h=>h.el),busy=H.filter(h=>h.s===1||h.s===2).length;let t,L,side="l";
 if(G.box){side="t";if(G.box.amt.sauce<70){t="상자를 문질러 소스를 초록 칸까지 뿌려요";L=[bw]}else{t="'내주기'를 눌러요";L=[$("serveBtn")]}}
 else if(G.tray.length>=4){t="다 됐어요! 손님을 눌러 상자에 담아요";L=G.c[0]&&G.c[0].el?[G.c[0].el.querySelector(".bubble")]:[];side="r"}
 else if(G.tray.length+busy<4){t="빈 칸 4개를 눌러 반죽을 부어요";L=f(h=>h.s===0||h.s===9).slice(0,4-G.tray.length-busy)}
 else if((L=f(h=>h.s===1&&!h.f)).length)t="한 번 더 눌러 문어를 넣어요";
 else if((L=f(h=>h.s===1&&h.t>=W1[0])).length)t="초록이 됐어요! 눌러서 뒤집어요";
 else if(H.some(h=>h.s===1)){t="지글지글… 초록이 될 때까지 기다려요";L=[]}
 else if((L=f(h=>h.s===2&&h.t>=W2[0])).length)t="또 초록! 눌러서 쟁반에 담아요";
 else{t="반대쪽도 익는 중이에요";L=[]}
 tutMark(L.filter(Boolean));const b=$("tutT");if(b.textContent!==t)b.textContent=t;
 const q=(side==="l"?gw:L[0]||gw).getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;b.className=side;
 const x=side==="l"?q.left-w-12:side==="r"?q.right+12:Math.min(q.left+q.width/2-w/2,innerWidth-w-8),y=side==="t"?q.top-h-12:q.top+q.height/2-h/2;
 b.style.left=Math.max(8,x)+"px";b.style.top=Math.max(48,y)+"px"}
$("tutX").onclick=()=>tutEnd(1);
function step(dt){
 if(G.tut){for(const h of G.h){if(h.s!==1&&h.s!==2)continue;const W=h.s===1?W1:W2;h.t=Math.min(W[0]+.6,h.t+dt);drawHole(h)}renderTop();tutUI();return}
 G.t-=dt;
 if(pour){pour.v+=dt*55;if(pour.v>=110)endPour();else renderDrk()}
 if(G.fever){G.fever=Math.max(0,G.fever-dt);if(!G.fever){if(G.fe)banner(`${UI("fire")} 피버에 번 코인 ${CN} +${cm(G.fe)}`);G.fx=G.fn=G.fe=0}renderCombo()}
 fvLook();octoStep(dt);
 const cook=(G.fever?dt*1.3:dt)*(S.own.fire3?1.25:S.own.fire2?1.2:S.own.fire?1.15:1);
 // 집게 알바: 내가 방금(3초 안) 불판을 만졌으면 '완벽'을 뺏지 않게 타기 직전까지 기다리고, 손을 떼면 바로 옮겨요
 G.hand=Math.max(0,(G.hand||0)-dt);const pickAt=G.hand?5.6:on("a_pro")?3.4:4.2;
 for(const [i,h] of G.h.entries()){if(h.s===9&&!h.bl&&on("a_burn")){h.t+=dt;if(h.t>.8/spd("a_burn")){tapHole(i);}continue}if(!h.s||h.s===9)continue;const t0=h.t,WL=(h.s===1?W1:W2)[1];h.t+=cook;if(t0<=WL&&h.t>WL)hiss();
  if(!h.bl&&h.s===1&&h.f&&on("helper")&&h.t>=3.8-.12*lx("helper")){h.q=2;h.s=2;h.t=0}
  if(!h.bl&&h.s===2&&on("a_pick")&&h.t>=pickAt&&G.tray.length<cap()){const q=h.q+(on("a_pro")||Math.random()<.1*lx("a_pick")?2:1);G.tray.push({f:h.f,q});if(q===4){G.ap=(G.ap||0)+1;G.best=Math.max(G.best,G.ap);mis("perf",1);mis("combo",G.ap,1)}else G.ap=0;h.s=0;h.t=0;h.f=null;drawHole(h);renderTray();continue}
  if(h.s===1&&h.t>W1[2]||h.s===2&&h.t>W2[2]){h.s=9;h.t=0;sfx("burn");if(G.combo){G.combo=0;renderCombo()}}
  drawHole(h)}
 autoRun(dt);autoStaff(dt);
 const rl=S.area==="fest"?16:12,wi=waves().findIndex(w=>G.t<w&&G.t>w-rl),rush=wi>=0,ht=heat();if(rush&&G.wi!==wi){G.wi=wi;banner(UI("rush")+" 손님이 몰려와요!")}
 G.spawn-=dt;
 if(G.spawn<=0&&G.t>6){const k=G.c.indexOf(null);if(k>=0){G.c[k]=newCust();hideNew(G.c[k]);renderC();sfx("bell")}G.spawn=(rush?1.8/(1+ht):(S.own.flyer3?3.4:S.own.flyer2?3.7:S.own.flyer?4:6)+Math.random()*3)*(G.ev===EVT.busy?.65:G.ev===EVT.rain?1.35:1)/(1+HEATX*ht)*(1+.3*ht*(G.t/DAY_LEN-.5))/(G.fever?1.6:1)}
 let ch=false;G.c.forEach((c,i)=>{if(c&&c.lf&&(c.lf.t-=dt)<=0)leafEnd(c);if(!c||c.leaving)return;c.pat-=dt/c.max*(on("a_calm")?.85:1)*(G.fever?.6:1);
  if(c.r.id==="n1"&&!c.fg&&!(G.box&&G.box.ci===i)&&(c.gt==null?c.born:c.gt)-G.t>GHT){hideC(c)}
  if(c.pat<=0){if(G.box&&G.box.ci===i){G.tray.push(...G.box.balls);clearBox();renderTray()}G.lost++;leave(c,i)}
  else if(c.pat<.3&&!c.ang){c.ang=true;if(c.el)c.el.classList.add("angry")}
  else if(c.el){c.el.querySelector(".pat i").style.width=c.pat*100+"%";if(c.el.querySelector(".say")&&G.t<c.born-3)ch=true}});
 if(ch)renderC();
 renderTop();
 if(G.t<=0)endDay();
}
let infoP=false;function loop(ts){const dt=Math.min(.1,(ts-last)/1000||0);last=ts;if(window.AppInfo){const o=AppInfo.isOpen();if(o&&G&&!paused){paused=true;infoP=true}else if(!o&&infoP){infoP=false;if(G){paused=false;if(SND.bgm)bgmStart()}}}if(!paused&&G){step(dt);if((runT+=dt)>5)saveRun()}requestAnimationFrame(loop)}

const POURT=.9,ROWT=.45,ROWG=.35; // 반죽 한 칸에 드는 시간(초), 한 줄 굽기일 때 한 칸에 드는 시간, 한 줄 안에서 익는 때를 엇갈리게 하는 시간
// 속재료마다 손님이 찾는 정도 (지금 올 수 있는 손님들이 좋아하는 맛 기준, 모두 더하면 1)
function fillWant(){const own=fils(),R=folk(),w={};for(const k of own)w[k]=.2/own.length;for(const r of R)w[S.own[r.fav]?r.fav:"oct"]+=.8/R.length;return w}
// 반죽 기계: 주문에 모자란 것부터 굽고, 남는 칸에는 여유분을 미리 구워요. 여유분은 쟁반의 일부까지만 채워 주문받은 것이 못 들어가는 일이 없게 해요
// 주문 보는 기계가 있으면 여유분도 잘 나가는 맛으로, 없으면 골라 둔 속재료로 구워요
// 지금 구울 주문: 급한 손님부터, 쟁반에 다 담을 수 있는 만큼만. 모든 주문을 조금씩 구우면 쟁반이 가득 차도 아무에게도 못 줘요
function needNow(){const nd={},L=G.c.filter((c,i)=>c&&!c.leaving&&!c.fg&&!(G.box&&G.box.ci===i)).sort((a,b)=>a.pat-b.pat),all={};
 for(const c of L)for(const k in c.fil)all[k]=(all[k]||0)+c.fil[k];
 let room=Math.min(cap(),24+6*lx("a_bat"));const have={};for(const b of G.tray)have[b.f]=(have[b.f]||0)+1;for(const k in have)room-=Math.max(0,have[k]-(all[k]||0));
 L.forEach((c,j)=>{if(j&&c.n>room)return;room-=c.n;for(const k in c.fil)nd[k]=(nd[k]||0)+c.fil[k]});return{nd,all}}
function pourPlan(){
 const cols=S.own.row?grillCols():1,em=G.h.map((h,i)=>h.s===0?i:-1).filter(i=>i>=0);if(!em.length)return[];
 const {nd,all}=needNow(),have={};
 for(const b of G.tray)have[b.f]=(have[b.f]||0)+1;for(const h of G.h)if(h.f&&h.s!==9)have[h.f]=(have[h.f]||0)+1;
 let sp=0;const ex={};for(const k in have){ex[k]=Math.max(0,have[k]-(all[k]||0));sp+=ex[k]}for(const k in nd)nd[k]=Math.max(0,nd[k]-(have[k]||0));
 const rush=Object.values(nd).some(v=>v>0);let go=em.slice(0,1);
 // 한 줄 굽기: 빈 칸이 가장 많은 줄을 한 번에. 급한 주문이 없으면 한 줄이 다 빌 때까지 기다려요
 if(S.own.row){const n={};for(const i of em)(n[i/cols|0]=n[i/cols|0]||[]).push(i);go=Object.values(n).sort((a,b)=>b.length-a.length)[0];if(!rush&&go.length<cols)return[]}
 const sm=on("a_smart"),w=sm?fillWant():null,T=G.t<10?0:!on("a_pick")?3:Math.round(cap()*(on("a_sale")?.55:sm?.35:.2))+lx("a_smart"),out=[];
 for(const i of go){let k=null;for(const f in nd)if(nd[f]>0&&S.own[f]&&(!k||nd[f]>nd[k]))k=f;
  if(k)nd[k]--;else{if(sp>=T)break;k=selF;if(sm)for(const f in w)if(w[f]*T-(ex[f]||0)>(w[k]||0)*T-(ex[k]||0))k=f;ex[k]=(ex[k]||0)+1;sp++}
  out.push([i,k])}
 return out}
// 완벽만 찾는 손님: 완벽한 것이 나올 수 있고 아직 덜 지쳤으면, 덜 익힌 것으로 서둘러 담지 않고 기다려요
function waitPf(c){return c.r.t==="gour"&&c.pat>.35&&(on("a_pro")||lx("a_pick")>0||G.hand>0)&&Object.keys(c.fil).some(k=>G.tray.filter(b=>b.f===k&&b.q===4).length<c.fil[k])}
function autoRun(dt){
 if(on("a_bat")){G.ab-=dt;if(G.ab<=0){const go=pourPlan(),sv=selF;G.ab=go.length?go.length*(S.own.row?ROWT:POURT)/spd("a_bat"):.2;
  go.forEach(([i,k],n)=>{selF=k;hush=n>0;tapHole(i);hush=true;tapHole(i);if(S.own.row)G.h[i].t=-n*ROWG});hush=false;selF=sv}}
 if(on("a_box")&&!G.box){G.abx-=dt;if(G.abx<=0){G.abx=.8/spd("a_box");let bi=-1;G.c.forEach((c,i)=>{if(c&&!c.leaving&&!c.fg&&canFill(c)&&!waitPf(c)&&(bi<0||c.pat<G.c[bi].pat))bi=i});if(bi>=0){tapCust(bi);}}}
 if(on("a_serve")&&G.box&&!pour){const c=G.c[G.box.ci],a=G.box.amt;if(c&&c.top.every(k=>!S.own[k]||a[k]>=70)&&(!c.dr||G.box.dr)){G.asv+=dt;if(G.asv>.8/spd("a_serve")){G.asv=0;serve();G.spawn=Math.min(G.spawn,3)}}else G.asv=0}}
// 떨이 알바: 쟁반이 반 넘게 차거나 여유분이 넉넉하면 지금 주문에 필요 없는 것을 4개씩 팔아요. 안내 알바: 모두 15% 천천히 지치고, 화난 손님은 한 명씩 달래요
function autoStaff(dt){
 if(on("a_sale")){G.sl=(G.sl||0)-dt;if(G.sl<=0&&G.tray.length>=cap()*.3){const nd={};G.c.forEach(c=>{if(c&&!c.leaving&&!c.fg)for(const k in c.fil)nd[k]=(nd[k]||0)+c.fil[k]});
  const ex=[];for(const b of [...G.tray].sort((a,b)=>b.q-a.q)){if(nd[b.f]>0)nd[b.f]--;else ex.push(b)}
  const out=G.tray.length>=cap()*.5||ex.length>=cap()*.3?ex.slice(-4):[];if(out.length){G.tray=G.tray.filter(b=>!out.includes(b));const v=Math.max(1,Math.round(out.length*2*AR().mult*(1+.25*lx("a_sale"))));S.coins+=RD?Math.ceil(v/2):v;G.earn+=v;G.sl=3;pop($("tray"),`떨이 ${out.length}개 ${CN} +${cm(v)}`);sfx("coin");renderTray();renderTop()}}}
 if(on("a_calm")){G.cm=(G.cm||0)-dt;if(G.cm<=0){const c=G.c.filter(c=>c&&!c.leaving&&c.ang&&!c.calm).sort((a,b)=>a.pat-b.pat)[0];
  if(c){c.calm=true;c.ang=false;c.pat=Math.min(1,c.pat+.25+.04*lx("a_calm"));G.cm=5;renderC();if(c.el)pop(c.el,"조금만 기다려 주세요")}}}}
function autoBox(){const c=G.c[G.box.ci];if(!c)return;
 for(const k of c.top){if(!S.own[k]||!(k==="sauce"?on("a_sauce"):on("a_top")))continue;const T=TOP[k],W=cv.width,H=cv.height;
  if(T.m==="line"){const P=[];for(let j=0;j<=8;j++)P.push([W*.15+W*.7*j/8,H/2+((j+(k==="mayo"?1:0))%2?-1:1)*H*(k==="wasabi"?.12:j%8?.3:.22)]);sauceLine(k,P)}
  else for(let j=T.m==="flake"?16:40;j--;)sprinkle(k,W*(.15+.7*Math.random()),H*(.2+.6*Math.random()));
  G.box.amt[k]=100}
 if(c.dr&&on("a_drink"))G.box.dr={k:c.dr,q:1};renderMeters();renderDrk()}
function endDay(){
 if(G.box&&G.c[G.box.ci])serve();
 paused=true;pour=rub=null;drag.clear();if(G.lost<=2&&G.served>0)mis("nolost",1);if(!RD)stat("days",1);checkAch();const wage=wageNow();if(wage){G.earn=Math.max(0,G.earn-wage);S.coins=Math.max(0,S.coins-(RD?Math.round(wage/2):wage))}const g=goal(),st=G.earn>=g*1.5?3:G.earn>=g?2:G.earn>=g*.6?1:0;
 const cw=chNow(),cg=cw&&st===3?G.earn:0;S.coins+=cg;if(!RD&&G.earn>S.be){S.be=G.earn;S.bd=S.day}
 const RP=RD,old=RP?(has(S.ds,RP)?S.ds[RP]:2):0,gain=RP?Math.max(0,st-old):st;
 if(!RP){if(st<2&&S.gm<=1)S.ez=Math.min(4,S.ez+1);if(S.ez){if(st===3){if(++S.fl>1){S.fl=0;S.ez--}}else S.fl=0}else if(S.day>3&&(!G.ev||st<2))S.gm=gmUp(S.gm,G.earn/g)}
 const before=stage().n;S.stars+=gain;const after=stage().n;
 if(RP){if(has(S.ds,RP)||st===3)S.ds[RP]=Math.max(has(S.ds,RP)?S.ds[RP]:0,st)}else S.ds[S.day]=st;
 $("bNext").textContent="다음 날";$("endT").textContent=RP?`${RP}일차 다시 하기 · ${AR().n}`:`${S.day}일차 마감 · ${AR().n}`;
 setHTML($("endS"), `<div class="stars"><img class="eo" src="img/n_end${Math.max(1,st)}.webp" alt="">${STAR(st,3)}</div>${RP?`<p><b>${gain?`${UI("star")} +${gain} 더 모았어요!`:"지난 기록보다 별이 많아야 더 모여요"}</b></p>`:""}<div class="eg"><span>번 코인</span><b><span class="coin"></span> ${cm(G.earn)} <small>/ 목표 ${cm(g)}</small></b></div><div class="es">${[["손님",G.served+"명"],["놓친 손님",G.lost+"명"],["연속 완벽",G.best+"번"],["알바비",`${CN} ${wage?"-"+cm(wage):"0"}`]].map(x=>`<p><span>${x[0]}</span><b>${x[1]}</b></p>`).join("")}</div>${cw?`<p class="cr${cg?" ok":""}"><b>${UI("fire")} ${cg?`도전 성공! ${CN} +${cm(cg)}`:"도전 실패 · 별 3개를 받아야 해요"}</b></p>`:""}${rvHTML()}${before!==after?`<p><b>${IC("v_busy")} ${after}${after==="푸드트럭"?"으로":"로"} 성장했어요!</b>${after==="가게"?" 손님 자리 +1":""}</p>`:""}${G.ev?`<p>${IC(G.ev.e)} ${G.ev.n}</p>`:""}${misHTML()}`);
 RD=0;if(!RP)S.day++;const nw=RP?[]:grantUnl(1),nx=nextUnl();$("endS").querySelector(".stars").insertAdjacentHTML("afterend",(nw.length?`<p style="color:#c0392b"><b>${IC("newbox")} 새로 열렸어요: ${nw.map(unlName).join(" · ")}</b></p>`:"")+(nx?`<p style="opacity:.7">다음 해금 ${nx.d}일차 · ${nx.ks.map(unlName).join(" · ")}</p>`:""));G=null;dropRun();backup();save();tab="shop";renderTabs();renderCh();$("ovEnd").classList.add("show");fitEnd();endLock=performance.now()+700;endMax=endLock+1300}
// 불판을 누르던 손이 마감 화면의 버튼을 누르지 않게 잠깐 막아요. 계속 누르고 있으면 조금 더 기다려요
let endLock=0,endMax=0;
for(const t of ["pointerdown","click"])$("ovEnd").addEventListener(t,e=>{const n=performance.now();if(!e.isTrusted||n>=endLock)return;e.stopPropagation();e.preventDefault();endLock=Math.min(endMax,Math.max(endLock,n+500))},{capture:true});
// 굽기부터 내주기까지 모두 자동인지 (도전 종류를 고를 때 써요)
const AALL=["helper","a_bat","a_pick","a_sauce","a_drink","a_top","a_box","a_serve"],allAuto=()=>AALL.every(on);
function feverUp(){if(chNow()==="nofev"){G.fv=0;return}if(G.fv>=fevN()&&!G.fever){G.fever=S.own.fan3?19:S.own.fan2?17:S.own.fan?15:10;G.fv=G.fx=G.fn=G.fe=0;G.spawn=Math.min(G.spawn,.4);banner(UI("fire")+" 피버! 코인 2배");sfx("fever")}}
// 피버: 손님이 몰려오고, 완벽하게 굽거나 내주면 더 길어져요(한 번에 최대 FXM초). 피버 동안 supN()명에게 내주면 슈퍼 피버(3배)
const FXM=5,fvX=()=>G.fever?G.fn>=supN()?3:2:1;
function fvMore(v){const a=Math.min(v,FXM-G.fx);if(a>0){G.fx+=a;G.fever+=a}}
function fvServe(st,tot){if(chNow()==="nofev")return;if(!G.fever){if(st===3){G.fv++;feverUp()}renderCombo();return}
 G.fe+=tot;if(st>=2){G.fn++;fvMore(.8);if(G.fn===supN()){banner(UI("fire")+" 슈퍼 피버! 코인 3배");sfx("fever")}}renderCombo()}
let fvL=-1;function fvLook(){const v=G&&G.fever>0?fvX()-1:0;if(v===fvL)return;fvL=v;bossLook();gw.classList.toggle("fever",v>0);const c=$("scene").classList;c.toggle("fv",v>0);c.toggle("sf",v>1);$("combo").classList.toggle("sf",v>1)}
// 문어의 복수: 7일차부터 문어가 와요. 도둑 문어는 불판을 뛰어다니다 다 된 타코야끼를 훔치고, 눌러앉는 문어는 굽는 칸을 깔고 앉아 못 뒤집게 해서 태워요(자동화도 막혀요). 도둑은 재빨리 눌러서 잡고, 눌러앉은 문어는 밀어서 떼어 내요
// [도둑 한 마리가 훔치는 수, 도둑 한 마리당 눌러앉는 문어 수]. 하루에 오는 도둑 수(OCN)도 날마다 늘어요
const OCP=()=>D()<16?[1,0]:D()<31?[1,1]:D()<46?[2,1]:[2,2];
const OCN=()=>D()<7?0:2*(Math.min(4,1+Math.floor((D()-1)/15))+(night()?1:0)),oc=$("octo");["sit","sit2","thief2","end1","end2","end3"].forEach(k=>new Image().src=`img/n_${k}.webp`);
// 도둑과 눌러앉는 문어는 하루에 고르게 나눠서 한 마리씩 시간차를 두고 와요. OCS=j번째가 올 때(장사 시작 뒤 몇 초), OCG=앞 문어와의 최소 간격, 한 화면에는 4마리까지
const OCS=(j,n,z)=>{const r=Math.sin(D()*12.9+j*78.2+z*37.7)*43758.5;return 10+68*(j+.15+.7*(r-Math.floor(r)))/n},OCG=n=>Math.max(1.8,Math.min(5,41/n));
// 잡히면 그 자리에서 깜짝 놀란 얼굴로 사라져요 (보이기만 하고 게임 계산에는 영향 없음)
function octoBye(el,im){const g=document.createElement("span");g.className="oct bye";g.style.cssText=el.style.cssText;setHTML(g,`<img src="img/${im}.webp" alt="">`);gw.appendChild(g);setTimeout(()=>g.remove(),650);return g}
function octoGone(all){oc.hidden=true;if(G)G.oc=null;if(all){document.querySelectorAll(".sit,.bye").forEach(e=>e.remove());if(G)G.sit=[]}}
function octoGo(){const L=G.h.map((h,i)=>i).filter(i=>i!==G.oc.i&&!G.h[i].bl),b=L.filter(i=>G.h[i].s===1||G.h[i].s===2),p=b.length?b:L;if(!p.length)return;G.oc.i=p[Math.random()*p.length|0];G.oc.t=.85-.25*heat();octoAt()}
function octoPut(el,i){const e=G.h[i].el.getBoundingClientRect(),w=gw.getBoundingClientRect(),z=Math.max(46,e.width*1.05);el.style.width=el.style.height=z+"px";el.style.left=e.left+e.width/2-w.left-gw.clientLeft-z/2+"px";el.style.top=e.top+e.height/2-w.top-gw.clientTop-z/2+"px"}
function octoAt(){if(G.oc&&G.oc.i>=0)octoPut(oc,G.oc.i);for(const x of G.sit||[])octoPut(x.el,x.i)}
// 눌러앉는 문어: 잘 익고 있는 칸에 앉아서, 쫓아내지 않으면 탈 때까지 안 비켜요
function sitDown(){const L=G.h.map((h,i)=>i).filter(i=>{const h=G.h[i];return!h.bl&&!(G.oc&&i===G.oc.i)&&(h.s===1&&h.f&&h.t>.6&&h.t<W1[0]||h.s===2&&h.t>.4&&h.t<W2[0])});if(!L.length)return false;
 const i=L[Math.random()*L.length|0],el=document.createElement("button"),x={i,el};el.type="button";el.className="oct sit";el.setAttribute("aria-label","문어 쫓아내기");setHTML(el,'<img src="img/n_sit.webp" alt="">');
 // 눌러서는 안 비켜요: 손가락을 따라오다가 어느 쪽으로든 밀면 떨어져요. 그냥 누르면 옆으로 살짝 밀렸다 돌아와요
 let d=null;const mv=(a,b)=>el.style.transform=a||b?`translate(${a}px,${b}px)`:"";
 el.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();if(paused||d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,t:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener("pointermove",e=>{if(!d||paused||e.pointerId!==d.id)return;const a=e.clientX-d.x,b=e.clientY-d.y,l=Math.hypot(a,b);if(l>5)d.t=1;mv(a,b);if(l>=PUSH){d=null;sitHit(x,a/l,b/l)}});
 const up=e=>{if(!d||e.pointerId!==d.id)return;const tap=!d.t;d=null;if(tap&&!paused){sfx("tap");mv(12,0);setTimeout(()=>{if(!d)mv(0,0)},130)}else mv(0,0)};
 el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);G.h[i].bl=true;G.sit.push(x);gw.appendChild(el);octoPut(el,i);sfx("tap");return true}
function sitOff(x){G.h[x.i].bl=false;x.el.remove();G.sit=G.sit.filter(y=>y!==x)}
const PUSH=24;function sitHit(x,a=1,b=0){if(!G||paused||!G.sit.includes(x))return;const g=octoBye(x.el,"n_sit2");g.classList.add("fly");g.style.setProperty("--dx",a*130+"px");g.style.setProperty("--dy",b*130+"px");sitOff(x);sfx("ok");if(G.fever)fvMore(.7);else{G.fv++;feverUp()}renderCombo()}
function octoStep(dt){G.sit=G.sit||[];for(const x of G.sit){const k=G.h[x.i].s;if(k===9){pop(x.el,"문어 때문에 탔어요");sitOff(x)}else if(!k)sitOff(x)}
 const n=OCN(),m2=n*OCP()[1];G.og=Math.max(0,(G.og||0)-dt);
 if(n&&!G.og&&G.t>6&&G.sit.length+(G.oc?1:0)<4){const e=DAY_LEN-G.t,a=!G.oc&&G.on<n&&G.h.some(h=>h.s===2)?OCS(G.on,n,0):99,b=G.os<m2?OCS(G.os,m2,1):99;
  const sit=()=>{if(b>e||!sitDown())return false;G.os++;return true},thief=()=>{if(a>e)return false;G.on++;G.oc={i:-1,t:0,n:4,hp:D()<20?1:2};octoGo();oc.hidden=false;sfx("tap");return true};
  if(a<b?thief()||sit():sit()||thief())G.og=OCG(n+m2)}
 if(!G.oc)return;
 G.oc.t-=dt;if(G.oc.t>0)return;if(--G.oc.n>0){octoGo();return}
 // 다 된 것만 훔쳐요: 쟁반에 담긴 것부터, 없으면 불판에서 다 익은 것
 let k=0;const m=OCP()[0];while(k<m&&G.tray.length){G.tray.pop();k++}if(k)renderTray();
 for(const h of G.h)if(k<m&&!h.bl&&h.s===2&&h.t>=W2[0]){h.s=0;h.t=0;h.f=null;drawHole(h);k++}
 pop(oc,k?`문어가 ${k}개 훔쳐 갔어요`:"문어가 빈손으로 갔어요");sfx(k?"bad":"tap");octoGone()}
function octoHit(){const o=G&&G.oc;if(!o||paused)return;if(--o.hp>0){sfx("tap");octoGo();return}
 const v=Math.max(15,Math.round(goal()*.012));G.earn+=v;S.coins+=RD?Math.round(v/2):v;const r=oc.getBoundingClientRect();pop({getBoundingClientRect:()=>({left:r.left,width:r.width,height:r.height,top:r.top-r.height*.75})},`잡았다! ${CN} +${cm(v)}`);octoBye(oc,"n_thief2");bossHi();sfx("ok");if(G.fever)fvMore(2);else{G.fv+=3;feverUp()}renderCombo();renderTop();octoGone()}
oc.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();octoHit()});
// 마감 화면 왼쪽: 다 안 보이면 줄 간격·별을 줄이고, 그래도 넘치면 스크롤
function fitEnd(){const e=$("endS");e.className="";if(e.scrollHeight>e.clientHeight+1)e.className="tight"}
// 오늘의 도전 고르기 (안 골라도 돼요)
function renderCh(){const b=$("bCh"),v=S.day>=CHDAY;b.hidden=!v;if(!v)return;const on=S.ch.d===S.day,c=on?CHA.find(x=>x.k===S.ch.k):chOffer();b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);
 setHTML(b,`<i class="ck${on?" on":""}"></i><span><b>도전 · ${c.n}</b><small>별 3개를 받으면 번 코인 2배</small></span>`)}
$("bCh").onclick=()=>{S.ch=S.ch.d===S.day?{d:0,k:""}:{d:S.day,k:chOffer().k};sfx("tap");save();renderCh()};
// 다음 목표 한 줄: 별이 되는 것 중 가장 싼 것. 없으면 별이 모자란 것
function nextBuy(){const L=[...TOOLS,...AUTO].filter(t=>!S.own[t.k]&&!isBusy(t.k)&&(!t.need||S.own[t.need])),ok=L.filter(t=>(t.s||0)<=S.stars).sort((a,b)=>a.c-b.c)[0],lk=L.sort((a,b)=>(a.s||0)-(b.s||0))[0];
 const nm=t=>{const g=agOf(t.k);return g?g.n:t.n};
 return ok?(S.coins>=ok.c?`지금 '${nm(ok)}' ${agOf(ok.k)&&agOwn(agOf(ok.k))?"올릴":"살"} 수 있어요`:`'${nm(ok)}'까지 <span class="coin"></span> ${cm(ok.c-S.coins)}`):lk?`'${nm(lk)}'까지 ${UI("star")} ${lk.s-S.stars}`:""}
const TABS=[["shop","상점"],["deco","꾸미기"],["area","지역"],["dex","도감"],["ach","업적"]];
function renderTabs(){setHTML($("tabs"), `<span class="have" aria-label="가진 코인"><span class="coin"></span> ${cm(S.coins)}</span><span class="have" aria-label="모은 별">${UI("star")} ${S.stars}</span>`+TABS.map(t=>`<button class="tab${t[0]===tab?" on":""}" data-k="${t[0]}">${t[1]}</button>`).join(""));
 $("tabs").querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.k;renderTabs();$("tabBody").scrollTop=0});
 $("bPast").classList.toggle("on",tab==="past");const B=$("tabBody");
 const item=(key,n,d,c,ok,act,label,im)=>`<div class="it">${im?im[0]==="<"?im:PIC(im):""}<div><b>${n}</b>${[].concat(d).filter(Boolean).map(x=>`<small>${x}</small>`).join("")}</div><button data-key="${key}" ${ok?"":"disabled"}>${label||'<span class="coin"></span> '+c.toLocaleString("ko-KR")}</button></div>`;
 const auG=g=>{const x=agNext(g),ow=agOwn(g),o=agOn(g),v=agLv(g),m=agMax(g),im=[...g.ks].reverse().find(k=>k!=="row"&&S.own[k])||g.ks[0],w=g.ks.reduce((a,k)=>a+(k!=="row"&&S.own[k]?wageOf(agT(k)):0),0);
  const lb=!x?"최고 단계":x.lock?x.t.need&&!S.own[x.t.need]?"잠김":`${UI("star")} ${x.t.s}`:`${ow?'<i class="up"></i>':""}<span class="coin"></span> ${cm(x.c)}`;
  return `<div class="it au">${PIC(TPIC(im))}<div><b>${g.n}${ow?` <span class="lv n">${v}/${m}</span>`:""}</b><small>${!x?g.d||agT(g.ks[0]).d:!ow?x.t.d:`▲ ${x.buy?x.t.d:lTxt(x.t.k)}`}</small><small>하루 알바비 ${ow?w:x.t.w}</small></div><div class="ab"><button data-g="${g.ks[0]}" ${x?x.buy?`data-key="${x.t.k}"`:`data-lv="${x.t.k}"`:""} ${!x||x.lock||S.coins<x.c?"disabled":""}${x&&!x.lock?` aria-label="${g.n} ${ow?"레벨업":"사기"} ${cm(x.c)}코인"`:""}>${lb}</button>${ow?`<button class="sw${o?" on":""}" data-sw="${g.ks[0]}" aria-pressed="${o}">${o?"켜짐":"꺼짐"}</button>`:""}</div></div>`};
 if(tab==="shop"){
  const lk=t=>(t.s||0)>S.stars,tl=t=>item(t.k,t.n,t.d,t.c,!S.own[t.k]&&!lk(t)&&S.coins>=t.c,0,S.own[t.k]?"보유":lk(t)?`${UI("star")} ${t.s}`:0,TPIC(t.k)),
   gr=g=>{const k=grpNext(g),v=grpLv(g),m=g.v.length,t=k&&TOOLS.find(x=>x.k===k);return `<div class="it">${PIC(TPIC(g.ks[0]))}<div><b>${g.n} <span class="lv" role="img" aria-label="${v}단계">${"●".repeat(v)}${"○".repeat(m-v)}</span></b><small>${g.p}${t?`<span class="nw">${g.v[v-1]} → ${g.v[v]}</span>`:g.v[v-1]}</small></div><button ${t?`data-key="${k}"`:""} ${!t||lk(t)||S.coins<t.c?"disabled":""}${t?` aria-label="${g.n} 레벨업 ${lk(t)?`별 ${t.s}개 필요`:cm(t.c)+"코인"}"`:""}>${!t?"최고 단계":lk(t)?`${UI("star")} ${t.s}`:`<i class="up"></i><span class="coin"></span> ${cm(t.c)}`}</button></div>`},
   ones=TOOLS.filter(t=>!grpOf(t.k)&&!agOf(t.k)&&(!t.need||S.own[t.need]||S.own[t.k])),buy=ones.filter(t=>!S.own[t.k]),got=ones.filter(t=>S.own[t.k]);
  const nb=nextBuy();setHTML(B, `${nb?`<div class="nx">${IC("v_goal")} ${nb}</div>`:""}<div class="sec">도구</div><div class="grid">${TGRP.filter(g=>!isBusy(g.ks[0])).sort((a,b)=>!grpNext(a)-!grpNext(b)).map(gr).join("")}${buy.map(t=>tl(t)).join("")}</div>
  <div class="sec">자동화 · 켜도 하루 목표는 그대로</div><div class="grid">${AGRP.map(auG).join("")}</div>
  <div class="sec">비법 연구 · 단계마다 효과가 쌓여요</div><div class="grid">${REC.map(x=>{const v=rl(x.k),c=rCost(x.k);return item(x.k,x.n,[x.d,`${v}/${RMAX}단계`],c,v<RMAX&&S.stars>=RSTAR&&S.coins>=c,0,v>=RMAX?"완료":S.stars<RSTAR?`${UI("star")} ${RSTAR}`:0,x.im)}).join("")}</div>
  ${got.length?`<div class="sec">산 도구</div><div class="grid">${got.map(t=>tl(t)).join("")}</div>`:""}`);
  B.querySelectorAll("button[data-lv]").forEach(b=>b.onclick=()=>{const t=AUTO.find(x=>x.k===b.dataset.lv);if(!t||!S.own[t.k]||lvOf(t.k)>=LMAX)return;const c=lCost(t);if(S.coins<c)return;S.coins-=c;S.lv[t.k]=lvOf(t.k);save();sfx("coin");const y=B.scrollTop;renderTabs();B.scrollTop=y;agPop(t.k)});
  const agPop=k=>{const g=agOf(k),e=B.querySelector(`button[data-g="${g.ks[0]}"]`);if(e)pop(e,`${agLv(g)}단계!`)};
  B.querySelectorAll("button[data-sw]").forEach(b=>b.onclick=()=>{const g=agOf(b.dataset.sw),o=agOn(g);for(const k of g.ks)if(k!=="row"&&S.own[k]){if(o)S.off[k]=true;else delete S.off[k]}save();sfx("tap");const y=B.scrollTop;renderTabs();B.scrollTop=y});
  B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key,au=AUTO.find(x=>x.k===k);
   if(REC.some(x=>x.k===k)){const c=rCost(k);if(rl(k)>=RMAX||S.stars<RSTAR||S.coins<c)return;S.coins-=c;S.rec[k]=rl(k)+1;save();sfx("coin");pop(b,`${rl(k)}단계!`);const y=B.scrollTop;renderTabs();B.scrollTop=y;return}const t=TOOLS.find(x=>x.k===k)||au;if(t&&(t.s||0)>S.stars)return;const c=t?t.c:FIL[k]?FIL[k].cost:DRK[k]?DRK[k].cost:TOP[k].cost;if(S.own[k]||S.coins<c)return;const ag=agOf(k),ao=ag&&!agOn(ag)&&agOwn(ag);S.coins-=c;S.own[k]=true;if(ao&&k!=="row")S.off[k]=true;save();const g=grpOf(k),y=B.scrollTop;sfx("coin");if(!g&&!ag)pop(b,"샀어요!");renderTabs();B.scrollTop=y;if(ag)agPop(k);if(g){const e=B.querySelector(`button[data-key="${grpNext(g)}"]`);if(e)pop(e,`${grpLv(g)}단계!`)}})}
 if(tab==="deco"){
  const aw=a=>item("aw_"+a.k,a.n,"",a.cost,S.own["aw_"+a.k]?S.awn!==a.k:S.coins>=a.cost,0,S.awn===a.k?"사용 중":S.own["aw_"+a.k]?"쓰기":0,"w_"+a.k),
   wr=w=>`<div class="sec">${w.t}</div><div class="grid">${w.L.map(x=>{const o=S.own[w.p+x.k],u=S[w.s]===x.k;return item(w.p+x.k,x.n,"",x.cost,o?!u:S.coins>=x.cost,0,u?"사용 중":o?"쓰기":0,w.im(x.k))}).join("")}</div>`,
   st=x=>{const w=WEAR.find(v=>v.s===x.s),a=S.own["su_"+x.suit],b=S.own[w.p+x.k],u=setNow()===x;return `<div class="it">${PIC("su_"+x.suit)}<div><b>${x.n}</b><small>${SUIT.find(v=>v.k===x.suit).n} 옷 + ${w.L.find(v=>v.k===x.k).n}</small></div><button data-set="${x.suit}" ${a&&b&&!u?"":"disabled"}>${u?"사용 중":a&&b?"입기":`${!!a+!!b}/2`}</button></div>`},
   de=d=>item("de_"+d.k,d.n,d.g?`${AREAS.find(a=>a.k===d.a).n} 단골 이야기 ${REGS.filter(x=>x.a===d.a&&(S.fr[x.id]|0)>=FR[1]).length}/5`:"가게에 놓여요",d.cost,!d.g&&!S.own["de_"+d.k]&&S.coins>=d.cost,0,S.own["de_"+d.k]?"보유":d.g?"선물":0,"d_"+d.k);
  const W=k=>wr(wearOf(k)),A=()=>`<div class="sec">천막 색</div><div class="grid">${AWN.filter(a=>!a.a).map(aw).join("")}</div>
  <div class="sec">장식 (하나마다 손님이 3% 더 기다려요)</div><div class="grid">${DECO.filter(d=>!d.a).map(de).join("")}</div>${AREAS.map(r=>S.own["ar_"+r.k]?`<div class="sec">${r.n} 세트 ${setHas(r.k)}/3 · 다 모으면 ${r.n}에서 코인 +5%</div><div class="grid">${AWN.filter(a=>a.a===r.k).map(aw).join("")}${DECO.filter(d=>d.a===r.k).map(de).join("")}</div>`:"").join("")}`,
   head=`<div class="dgs">${[["boss","사장님"],["shop","가게"],["tool","조리대"]].map(x=>`<button data-dg="${x[0]}" class="${dg===x[0]?"on":""}" aria-pressed="${dg===x[0]}">${x[1]}</button>`).join("")}</div>`;
  setHTML(B, head+(dg==="shop"?`<div class="sec">가게 이름</div><div class="grid"><div class="it">${PIC("s_sign")}<div><b id="nmNow"></b><small>천막에 간판으로 걸려요</small></div><button data-nm="1">${S.nm?"바꾸기":"이름 짓기"}</button></div></div>${W("pt_none")}${W("ef_none")}${A()}`:dg==="tool"?W("gr_iron")+W("ty_wood")+W("bx_wood")+W("fc_fire"):`${W("su_base")}<div class="sec">맞춤 세트 · 같이 쓰면 사장님에게 금빛 후광이 생겨요</div><div class="grid">${SETS.map(st).join("")}</div>`));
  B.querySelectorAll("button[data-dg]").forEach(b=>b.onclick=()=>{dg=b.dataset.dg;sfx("tap");renderTabs();B.scrollTop=0});
  if($("nmNow"))$("nmNow").textContent=S.nm||"아직 없어요";
  const redo=()=>{save();const y=B.scrollTop;renderTabs();B.scrollTop=y;applyTheme()};
  const nb=B.querySelector("button[data-nm]");if(nb)nb.onclick=openNm;
  B.querySelectorAll("button[data-set]").forEach(b=>b.onclick=()=>{const x=SETS.find(v=>v.suit===b.dataset.set),w=WEAR.find(v=>v.s===x.s);if(!S.own["su_"+x.suit]||!S.own[w.p+x.k])return;S.suit=x.suit;S[x.s]=x.k;sfx("fever");redo()});
  B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key,w=wearOf(k);
   if(k.startsWith("aw_")){const a=AWN.find(x=>"aw_"+x.k===k);if(!S.own[k]){if(S.coins<a.cost)return;S.coins-=a.cost;S.own[k]=true;sfx("coin");pop(b,"샀어요!")}S.awn=a.k}
   else if(w){const x=w.L.find(x=>w.p+x.k===k);if(!S.own[k]){if(S.coins<x.cost)return;S.coins-=x.cost;S.own[k]=true;sfx("coin");pop(b,"샀어요!")}else sfx("tap");S[w.s]=x.k}
   else{const d=DECO.find(x=>"de_"+x.k===k);if(d.g||S.own[k]||S.coins<d.cost)return;S.coins-=d.cost;S.own[k]=true;sfx("coin");pop(b,"샀어요!")}
   redo()})}
 if(tab==="area"){
  setHTML(B, `<div class="grid">${AREAS.map(a=>{const own=S.own["ar_"+a.k];return item("ar_"+a.k,a.n,`코인 ×${a.mult}`,0,own&&S.area!==a.k,0,S.area===a.k?"여기서 장사 중":own?"가기":unlDay("ar_"+a.k)+"일차","bg_"+a.k)}).join("")}</div>`);
  B.querySelectorAll("button[data-key]").forEach(b=>b.onclick=()=>{const a=AREAS.find(x=>"ar_"+x.k===b.dataset.key);
   if(!S.own["ar_"+a.k])return;S.area=a.k;save();renderTabs()})}
 if(tab==="past"){const L=[];for(let d=S.day-1;d>=Math.max(1,S.day-60);d--)L.push(d);
  setHTML(B, L.length?`<div class="sec">별 3개를 못 받은 날은 다시 할 수 있어요 · 늘어난 별만큼 더 모이고 코인은 절반만 받아요</div><div class="grid">${L.map(d=>{const k=has(S.ds,d),v=k?S.ds[d]:0;return `<div class="it"><div><b>${d}일차</b><small>${k?STAR(v,3):"기록 없음"}</small></div><button data-day="${d}" ${k&&v>=3?"disabled":""}>${k&&v>=3?"완료":"다시 하기"}</button></div>`}).join("")}</div>`:'<p style="opacity:.7">아직 지난 날이 없어요</p>');
  B.querySelectorAll("button[data-day]").forEach(b=>b.onclick=()=>{const d=b.dataset.day|0;if(d<1||d>=S.day||(has(S.ds,d)&&S.ds[d]>=3))return;$("ovEnd").classList.remove("show");RD=d;startDay()})}
 if(tab==="dex")setHTML(B, dexHTML());
 if(tab==="ach")setHTML(B, achHTML());
}
// 단골 이야기 창
document.addEventListener("click",e=>{const d=e.target.closest(".dex[data-r]");if(!d)return;const r=REGS.find(x=>x.id===d.dataset.r);if(!r)return;const f=S.fr[r.id]|0;sfx("tap");
 setHTML($("stB"),`<div class="sf"><img src="img/c_${r.id}.webp" alt=""><div><b>${r.n}</b><small>${S.vs[r.id]|0}번 왔어요 · 별 3개 ${f}번</small></div></div>${STORY[r.id].map((t,i)=>f>=FR[i]?`<p class="sy">${t}</p>`:`<p class="sy no">별 3개로 ${FR[i]-f}번 더 대접하면 들려줘요</p>`).join("")}`);$("ovSt").classList.add("show")});
// 가게 이름 짓기
$("nmR").onclick=()=>{let n;do n=pick1(NMS);while(n===$("nmI").value);$("nmI").value=n;sfx("tap")};
const openNm=()=>{$("nmI").value=S.nm;$("nmN").textContent=nmGo?"나중에":"돌아가기";$("ovNm").classList.add("show")},nmDone=()=>{$("nmI").blur();$("ovNm").classList.remove("show");if(nmGo){nmGo=false;goNext()}};
$("nmN").onclick=nmDone;
$("nmY").onclick=()=>{S.nm=cleanNm($("nmI").value);save();sfx("coin");renderTabs();renderTop();nmDone()};
$("nmI").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();$("nmY").click()}});
$("nmI").addEventListener("blur",()=>setTimeout(fitView,300));
$("bSt").onclick=()=>$("ovSt").classList.remove("show");
// 내 가게 기록
function recHTML(){const m=REGS.filter(r=>S.vs[r.id]).sort((a,b)=>S.vs[b.id]-S.vs[a.id])[0],d3=Object.values(S.ds).filter(v=>v===3).length;
 return `<div class="sec">내 가게 기록</div><div class="es rc">${[["하루 최고 수입",S.be?`<span class="coin"></span> ${S.be.toLocaleString("ko-KR")} <small>${S.bd}일차</small>`:"-"],["가장 자주 온 손님",m?`${m.n} <small>${S.vs[m.id]}번</small>`:"-"],["연속 완벽 최고",S.st.combo+"번"],["대접한 손님",S.st.served.toLocaleString("ko-KR")+"명"],["별 3개 받은 날",d3+"일"],["신메뉴",MENUS.filter(x=>S.own[x.k]).length+"/"+MENUS.length]].map(x=>`<p><span>${x[0]}</span><b>${x[1]}</b></p>`).join("")}</div><div class="sec">업적</div>`}
const achHTML=()=>recHTML()+`<div class="grid">${ACH.map(a=>`<div class="it">${PIC("m_"+(a.im||a.k)).replace("pc",S.ach[a.k]?"pc":"pc off")}<div><b>${a.n}</b><small>${a.d} · <span class="nw"><span class="coin"></span> ${cm(a.r)}</span></small></div><button disabled>${S.ach[a.k]?"완료":cm(Math.min(a.v(S.st),a.m))+"/"+cm(a.m)}</button></div>`).join("")}</div>`;
function dexHTML(){return AREAS.map(a=>{const open=S.own["ar_"+a.k],cur=S.area;
 const rs=REGS.filter(r=>r.a===a.k),n=Math.min(5,3+rs.filter(r=>(S.dex[r.id]|0)>=3).length);
 return `<div class="sec">${a.n}</div><div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">${rs.map((r,i)=>{const seen=open&&i<n;const f=S.fr[r.id]|0,nx=FR.find(x=>x>f);return `<div class="dex${seen?"":" lock"}"${seen?` data-r="${r.id}" role="button" tabindex="0"`:""}><div class="f"><img src="img/c_${r.id}.webp" alt=""></div><b>${seen?r.n:"???"}</b>${seen?STAR(S.dex[r.id]|0,3)+`<small>${nx?`이야기 ${f}/${nx}`:"이야기 완성"}</small>`:""}</div>`}).join("")}</div>`}).join("")+`<div class="sec">신메뉴 · 한 알에 속재료 2가지를 넣어요 · 값 40% 더</div><div class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[...MENUS].sort((x,y)=>unlDay(x.k)-unlDay(y.k)).map(m=>{const o=S.own[m.k];return `<div class="dex${o?"":" lock"}"><div class="f"><img src="img/${m.k}.webp" alt=""></div><b>${o?m.n:"???"}</b><small>${o?`${FIL[m.a].n} + ${FIL[m.b].n}`:unlDay(m.k)+"일차"}</small></div>`}).join("")}</div>`+'<p style="opacity:.7;margin-top:6px">손님을 별 3개로 대접하면 그 지역에 새 단골이 와요 · 손님을 누르면 이야기를 볼 수 있어요</p>'}

$("sndBtn").onclick=()=>{const on=!(SND.sfx||SND.bgm);SND.sfx=on;SND.bgm=on;sndSave();if(on){ac();bgmStart()}};
$("bSfx").onclick=()=>{SND.sfx=!SND.sfx;sndSave();sfx("tap")};$("bBgm").onclick=()=>{SND.bgm=!SND.bgm;sndSave()};
addEventListener("pointerdown",()=>{if(SND.sfx||SND.bgm){ac();if(SND.bgm&&!bgT)bgmStart()}},{capture:true});
$("bPast").onclick=()=>{tab="past";renderTabs();$("tabBody").scrollTop=0};const goNext=()=>{$("ovEnd").classList.remove("show");RD=0;startDay()};
// 1일차를 마치고 2일차로 갈 때 가게 이름을 한 번 물어봐요 (나중에 꾸미기 → 가게에서도 바꿀 수 있어요)
let nmGo=false,nmAsk=false;$("bNext").onclick=()=>{if(S.day===2&&!S.nm&&!nmAsk){nmAsk=nmGo=true;openNm();return}goNext()};
const goNew=()=>{RD=0;nmAsk=false;$("ovNew").classList.remove("show");S=fresh();try{localStorage.removeItem(BKEY)}catch(e){}save();$("ovTitle").classList.remove("show");startDay()};
$("bNew").onclick=()=>{if(load())$("ovNew").classList.add("show");else goNew()};$("bNewY").onclick=goNew;$("bNewN").onclick=()=>$("ovNew").classList.remove("show");
$("bCont").onclick=()=>{const s=load();if(!s)return;if(loadRun()){$("ovTitle").classList.remove("show");return}RD=0;S=s;const nw=grantUnl();save();$("ovTitle").classList.remove("show");startDay();if(nw.length)banner(`${IC("newbox")} 새로 열렸어요 · ${unlName(nw[0])}${nw.length>1?` 외 ${nw.length-1}개`:""}`)};
$("bDex0").onclick=()=>{const s=load();if(s)S=s;setHTML($("dexBody"), dexHTML());$("ovDex").classList.add("show")};
$("bDexX").onclick=()=>$("ovDex").classList.remove("show");
let helpP=false;$("bHow").onclick=()=>{helpP=true;$("hNew").hidden=S.day<NDAY;$("bHelp").textContent="돌아가기";$("ovPause").classList.remove("show");$("ovHelp").classList.add("show")};
$("bHelp").onclick=()=>{if(helpP){helpP=false;$("bHelp").textContent="시작";$("ovHelp").classList.remove("show");$("ovPause").classList.add("show");return}try{localStorage.setItem(HKEY,"1")}catch(e){}$("ovHelp").classList.remove("show");paused=false;if(G)intro()};
$("pauseBtn").onclick=()=>{if(!G||paused)return;saveRun();paused=true;setHTML($("pMis"), misHTML());$("ovPause").classList.add("show")};
$("bResume").onclick=()=>{last=performance.now();if(SND.sfx||SND.bgm)ac();$("ovPause").classList.remove("show");paused=false;if(SND.bgm)bgmStart()};
// 포기하기: 확인 창에서 처음 화면으로 나가요. 오늘 장사는 저장 전으로 돌아가요
$("bGive").onclick=()=>{if(!G)return;$("gvP").textContent=RD?`${RD}일차 다시 하기를 그만둬요. 전에 받은 별은 그대로예요`:`오늘 번 코인은 저장되지 않아요. 다음에 ${S.day}일차부터 다시 해요`;$("ovPause").classList.remove("show");$("ovGive").classList.add("show")};
$("bGiveN").onclick=()=>{$("ovGive").classList.remove("show");$("ovPause").classList.add("show")};
// 포기하고 상점으로: 오늘 장사를 저장 전으로 되돌리고 마감 화면을 열어요. 노란 버튼은 '다시 하기'(그날을 처음부터)
$("bGiveS").onclick=()=>{if(!G)return;const RP=RD,g=goal(),s=load();G=null;dropRun();RD=0;pour=rub=null;drag.clear();if(s)S=s;$("tut").classList.remove("show");$("ovGive").classList.remove("show");
 $("endT").textContent=`${RP||S.day}일차 포기 · ${AR().n}`;
 setHTML($("endS"), `<div class="gv"><img src="img/e2.webp" alt=""><b>${RP?"다시 하기를 그만뒀어요":"오늘 장사를 포기했어요"}</b><span>${RP?"전에 받은 별은 그대로예요":"번 코인은 저장되지 않았어요"}</span></div><div class="eg"><span>${RP?RP+"일차 목표":"오늘 목표"}</span><b><span class="coin"></span> ${cm(g)}</b></div><p class="pn">상점에서 준비하고 다시 도전해요</p>`);
 $("bNext").textContent=RP?`${S.day}일차 시작`:"다시 하기";renderTop();tab=RP?"past":"shop";renderTabs();renderCh();$("tabBody").scrollTop=0;$("ovEnd").classList.add("show");fitEnd()};
$("bQuit").onclick=()=>{RD=0;$("tut").classList.remove("show");$("ovGive").classList.remove("show");G=null;dropRun();$("ovTitle").classList.add("show");titleBtns()};
// 화면 비율 맞추기: 너무 작거나 큰 화면(분할 화면·폴드·태블릿)은 통째로 줄이거나 키워서 비율이 안 깨지게 해요
const VPM=document.querySelector('meta[name="viewport"]'),VP0=VPM.content;let vpA=0,vpO=0,vpOff=false;
function fitView(){if(document.activeElement===$("nmI"))return;const a=innerWidth/innerHeight;if(vpOff||Math.abs(a-vpA)<.01&&Math.abs(outerWidth-vpO)<2)return;vpA=a;vpO=outerWidth;VPM.content=VP0;
 setTimeout(()=>{const w=innerWidth,h=innerHeight;vpA=w/h;if(w<=h)return;const k=Math.min(w/740,h/360);if(k>=.99&&k<=1.3)return;
  VPM.content=VP0.replace("width=device-width,initial-scale=1","width="+Math.round(w/k));
  // 이 기능이 안 되는 브라우저면 원래대로 (오른쪽이 잘리지 않게)
  setTimeout(()=>{const v=window.visualViewport;if(v&&v.width<innerWidth-2){vpOff=true;VPM.content=VP0}},500)},80)}
addEventListener("resize",fitView);fitView();
function titleBtns(){const h=!!load();$("bCont").style.display=h?"":"none";$("bCont").classList.toggle("sub",!h);$("bNew").classList.toggle("sub",h);$("bCont").style.order=h?-1:0}
const portQ=matchMedia("(orientation:portrait)");
const tryLock=()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}};
addEventListener("pointerdown",tryLock,{once:true,capture:true});
const onPort=()=>{if(portQ.matches)window.onAppPause();else if(G)buildGrill()};
if(portQ.addEventListener)portQ.addEventListener("change",onPort);else portQ.addListener(onPort);
addEventListener("resize",()=>{if(G&&!portQ.matches){buildGrill();renderC()}if($("ovEnd").classList.contains("show"))fitEnd()});
window.onAppPause=()=>{saveRun();if(AC&&AC.state==="running")AC.suspend().catch(()=>{});if(G&&!paused){paused=true;setHTML($("pMis"), misHTML());$("ovPause").classList.add("show")}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)window.onAppPause()});
addEventListener("pagehide",()=>window.onAppPause());
window.onBackKey=()=>{if(window.AppInfo&&AppInfo.close())return true;
 for(const id of ["ovNm","ovSt","ovBak","ovNew","ovDex","ovHelp"])if($(id).classList.contains("show")){if(id==="ovHelp")$("bHelp").click();else if(id==="ovNm")$("nmN").click();else $(id).classList.remove("show");return true}
 if($("ovGive").classList.contains("show")){$("bGiveN").click();return true}
 if($("ovPause").classList.contains("show")){$("bResume").click();return true}
 if(G&&!paused){window.onAppPause();return true}
 return false};
// 기록 백업: 파일 하나로 저장하고 불러와요. 불러온 값은 위의 저장값 검사(loadK)를 그대로 거쳐요
const BKMAX=262144;
function bakAsk(h,p,yes,cb){$("bakT").textContent=h;$("bakP").textContent=p;
 const y=$("bBakY");y.hidden=!yes;y.textContent=yes||"";$("bBakN").textContent=yes?"돌아가기":"닫기";y.onclick=()=>{$("ovBak").classList.remove("show");if(cb)cb()};
 $("bBakN").onclick=()=>$("ovBak").classList.remove("show");$("ovBak").classList.add("show")}
function bakMake(){return JSON.stringify({app:"takotok",v:1,at:new Date().toISOString().slice(0,10),d:{[KEY]:localStorage.getItem(KEY)||""}})}
function bakRead(t){if(typeof t!=="string"||!t||t.length>BKMAX)return null;let o;
 try{o=JSON.parse(t)}catch(e){return null}
 if(!o||typeof o!=="object"||o.app!=="takotok"||o.v!==1||!o.d||typeof o.d!=="object"||typeof o.d[KEY]!=="string"||o.d[KEY].length>BKMAX)return null;
 const keep=localStorage.getItem(KEY);let ok=null;
 try{localStorage.setItem(KEY,o.d[KEY]);ok=loadK(KEY)}catch(e){ok=null}
 try{if(keep==null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,keep)}catch(e){}
 if(!ok)return null;
 return{t:o.d[KEY],at:/^\d{4}-\d\d-\d\d$/.test(o.at||"")?o.at:"",day:ok.day,coins:ok.coins,stars:ok.stars}}
function bakText(t){const r=bakRead(t);
 if(!r)return bakAsk("불러올 수 없는 파일이에요","타코톡톡에서 저장한 백업 파일을 골라 주세요. 지금 기록은 그대로예요","");
 bakAsk("이 기록으로 바꿀까요?",(r.at?r.at+"에 저장한 기록 · ":"")+`${r.day}일째 · 코인 ${r.coins.toLocaleString("ko-KR")} · 별 ${r.stars}개. 지금 기록은 사라져요`,"바꾸기",()=>{
  try{localStorage.setItem(KEY,r.t);localStorage.removeItem(BKEY)}catch(e){return bakAsk("바꾸지 못했어요","휴대폰 저장 공간을 확인하고 다시 해 주세요","")}
  G=null;dropRun(); // 하던 장사가 불러온 기록을 덮지 않게 지워요
  location.reload()})}
window.onBackupText=bakText;
window.onBackupSaved=ok=>bakAsk(ok?"백업했어요":"저장하지 못했어요",ok?"휴대폰을 바꾸면 이 파일을 새 휴대폰으로 옮긴 뒤 불러와요":"저장할 곳을 바꿔서 다시 해 보세요","");
if(window.APP_INFO)APP_INFO.backup={
 save(){if(!localStorage.getItem(KEY))return bakAsk("백업할 기록이 없어요","하루를 마치면 가게 기록이 저장돼요","");
  let t;try{t=bakMake()}catch(e){return window.onBackupSaved(false)}
  const n="takotok-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+".json",B=window.Bridge;
  if(B&&B.saveBackup)return B.saveBackup(t);
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)},
 open(){const B=window.Bridge;if(B&&B.pickBackup)return B.pickBackup();
  const i=document.createElement("input");i.type="file";i.accept=".json,application/json";
  i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;if(f.size>BKMAX*3)return bakText("");
   const r=new FileReader();r.onload=()=>bakText(String(r.result));r.onerror=()=>bakText("");r.readAsText(f)};
  i.click()}};

document.addEventListener("keydown",e=>{if(e.key==="Escape")window.onBackKey()});
titleBtns();
S=fresh();applyTheme();renderSnd();
requestAnimationFrame(loop);
if(window.AppInfo)AppInfo.init();
document.fonts.ready.then(()=>dispatchEvent(new Event('resize')));   /* 글꼴이 들어온 뒤 자리를 다시 맞춰요 */
}
