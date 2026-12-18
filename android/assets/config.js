// 앱 정보 (버전은 index.html의 app-version 한 곳에서만 바꿔요)
(function(){
var VERSION=(document.querySelector('meta[name=app-version]')||{}).content||'1.0';
window.APP_INFO={name:'타코톡톡',repo:'mini-2026/takotok',apkName:'takotok.apk',version:VERSION,online:location.protocol!=='file:',mount:'#ver',
  notes:[["1.0.01", "2026.12.18", ["📱 웹페이지에서 휴대폰을 세로로 들면 가로로 돌려 달라는 안내가 나와요", "⏸️ 세로로 돌리면 게임이 잠깐 멈춰요"]],["1.0.00", "2026.12.18", ["🐙 타코톡톡 첫 출시!", "🔥 불판을 손가락으로 쓸어 반죽 → 속재료 → 뒤집기 → 담기", "🥤 라무네·녹차 음료 주문, 꾹 눌러 초록 칸에서 떼기", "🧑‍🤝‍🧑 단골 손님 20명 도감, 별 3개로 대접하면 새 손님이 와요", "🏮 노점 → 푸드트럭 → 가게로 성장, 골목에서 오사카까지 4개 지역", "🎨 천막 색·장식 꾸미기, 자리 늘리기", "🔊 효과음·배경음 (위쪽 버튼과 일시정지 화면에서 끄고 켜요)"]]],
  privacy:'게임 기록(코인·도감·해금)은 이 휴대폰에만 저장돼요. 어디에도 올리지 않아요. 인터넷은 새 버전을 확인할 때만 써요.'};
})();
