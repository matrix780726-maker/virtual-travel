'use strict';
const state={route:'home',stop:0,frame:0,mode:'walk',play:false,elapsed:0,speed:1,speak:false,finished:false,film:-1,tale:null,n:0,choices:[],low:false,risk:0,extraRisk:0,asks:[],used:new Set(),last:'',previousWalk:null};
const current=()=>WALKS[state.route],stop=()=>current().stops[state.stop],frame=()=>stop().frames[state.frame],story=()=>TALES[state.tale],chapter=()=>story().scenes[state.n];
const onlyWalk=()=>state.mode==='walk'&&state.film<0;
const oldRoute=y=>y==='1931'?'then':y==='1993'?'bund':'home';
const taleRoute=k=>k==='then'?'1931':k==='bund'?'1993':'2008';
const tval=f=>typeof f==='function'?f({has:k=>state.used.has(k),risk:state.risk}):f;
const tourKey=()=>state.route+'/'+state.stop+'/'+state.frame;
const positions=()=>({route:state.route,stop:state.stop,frame:state.frame});
let tipTimer,raf=0,then=0,request=0,speaking=false,voiceAt=0,initSpoken=false,autoWait=false,sessionOnly=false;
let notes=(()=>{try{return JSON.parse(localStorage.getItem('shanghai.neighborhood.v1'))||{}}catch{return {}}})();
function toast(t,duration=2750){
 clearTimeout(tipTimer);$('toast').hidden=false;$('toast').textContent=t;tipTimer=setTimeout(()=>{$('toast').hidden=true},duration)
}
function storeNotes(){
 try{localStorage.setItem('shanghai.neighborhood.v1',JSON.stringify(notes));sessionOnly=false;return true}
 catch{sessionOnly=true;return false}
}
function setHash(v){try{history.replaceState(null,'','#'+v)}catch{changedByApp=v;location.hash=v}}
function walkHash(){return state.route+(state.stop||state.frame?'/'+(state.stop+1)+(state.frame?'/'+(state.frame+1):''):'')}
let changedByApp='';
function deepLink(){
 let [v,n,m]=location.hash.slice(1).split('/');
 if(v&&v===changedByApp){changedByApp='';return}
 if(Object.hasOwn(TALES,v)){startTale(v);return}
 if(v==='story'){shelf();return}
 let route=Object.hasOwn(WALKS,v)?v:'home';
 let j={'back':9,'gate':2,'books':3,'mart':0,'1078':7}[v];
 go(route,j??(Number(n)-1||0),Number(m)-1||0);
 if(v==='map')routes();if(v==='films')films();
}
function ms(){return Math.max(8700,Math.min(14300,Array.from(frame().text).length*147+1580))/state.speed}
function silence(){
 const old=speaking;request++;speaking=false;autoWait=false;
 if(old&&'speechSynthesis' in window)window.speechSynthesis.cancel()
}
function voiceAvailable(){
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))return false;
 const vv=window.speechSynthesis.getVoices();
 return !vv.length||vv.some(v=>v.lang?.toLowerCase().startsWith('ko'))
}
function readAloud(){
 silence();if(!state.speak||!onlyWalk()||document.hidden||$('sheet').open)return;
 if(!voiceAvailable()){state.speak=false;renderSpeak();toast('이 기기에서 한국어 음성을 찾지 못했어요. 화면 해설로 계속합니다.');return}
 let words=frame().text.replaceAll('1004마트','천사마트').replaceAll('G마트','지마트').replaceAll('K마트','케이마트').replace('虹泉路','홍췐루').replace('陶然居','타오란쥐').replace(' 弄',' 농').replaceAll('黃河','황허');
 const syn=window.speechSynthesis,utter=new SpeechSynthesisUtterance(words),v=syn.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ko')).sort((a,b)=>Number(b.localService)-Number(a.localService))[0];
 if(v)utter.voice=v;utter.lang='ko-KR';utter.rate=Math.min(1.3,state.speed*.95);voiceAt=performance.now();speaking=true;const ticket=++request;
 utter.onend=()=>{if(ticket===request)speaking=false};
 utter.onerror=e=>{if(ticket!==request)return;speaking=false;if(!['canceled','interrupted'].includes(e.error)){state.speak=false;renderSpeak();toast('음성 재생이 어려워 자막으로 이어갑니다.')}};
 try{syn.speak(utter)}catch{state.speak=false;silence();renderSpeak();toast('브라우저의 한국어 음성 기능을 사용할 수 없어요.')}
}
function renderSpeak(){
 const s=state.speak?'음성 해설 끄기':'한국어 해설 듣기';press('speak',state.speak);$('speak').setAttribute('aria-label',s);$('speak').title=s;
}
function toggleSpeak(){
 state.speak=!state.speak;renderSpeak();if(state.speak)readAloud();else{silence();toast('음성 해설을 껐어요.')}
}
function renderPlay(){
 let txt=state.play?'산책 멈춤':state.finished?'처음부터 산책':state.elapsed>0?'산책 계속':'자동 산책';
 $('play').innerHTML=I(state.play?'pause':'play',22)+txt;
 $('play').classList.toggle('playing',state.play);
 $('speed').textContent=state.speed+'×';$('speed').setAttribute('aria-label','재생 속도 '+state.speed+'배');
}
function renderMeter(){
 let f=clamp(state.elapsed/ms(),0,1);
 let pct=(state.stop+(.15+.85*f+state.frame)/stop().frames.length)/current().stops.length;
 $('fill').style.width=(100*pct)+'%';
 gallery.draw(f)
}
function pause(){
 if(raf)cancelAnimationFrame(raf);raf=0;state.play=false;then=0;silence();renderPlay()
}
function play(){
 if(!onlyWalk()||document.hidden)return;
 if(state.finished)go(state.route,0);
 state.play=true;renderPlay();if(!speaking&&state.elapsed<ms()*.7)readAloud();then=performance.now();
 if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)
}
function tick(t){
 raf=0;if(!state.play||document.hidden||!onlyWalk())return;
 if(t-then<31){raf=requestAnimationFrame(tick);return}
 const dt=Math.min(150,t-then);then=t;
 state.elapsed+=dt;
 if(gallery.pano()&&!motion.matches)panoView.pan(dt*state.speed);
 renderMeter();
 if(state.elapsed>=ms()&&(!speaking||performance.now()-voiceAt>26500)){
  if(state.frame===stop().frames.length-1&&state.stop===current().stops.length-1){
   state.finished=true;pause();renderMeter();
   if(document.body.classList.contains('big'))gallery.bigger();
   finishJourney();return;
  }
  frameJump(1,true);
 }
 if(state.play)raf=requestAnimationFrame(tick)
}
function changeSpeed(){
 const before=state.elapsed/ms();
 const speeds=[1,1.25,1.5,2,.75];state.speed=speeds[wrap(speeds.indexOf(state.speed)+1,speeds.length)];state.elapsed=before*ms();renderPlay();
 toast('자동 산책 '+state.speed+'배속',1450)
}
function frameJump(diff,auto=false){
 if(!onlyWalk())return;
 const keep=state.play&&auto;
 let j=state.stop,k=state.frame+diff;
 if(k<0){j=wrap(j-1,current().stops.length);k=current().stops[j].frames.length-1}
 if(k>=stop().frames.length){j=wrap(j+1,current().stops.length);k=0}
 moveTo(j,k,keep)
}
function moveTo(j,k=0,keep=false){
 if(!keep)pause();else silence();
 let changed=state.stop!==j;
 state.stop=j;state.frame=k;state.elapsed=0;state.finished=false;
 if(changed)renderStop();
 renderFrame(keep);if(keep)then=performance.now()
}
function go(route='home',j=0,k=0){
 closeSheet();exitFilm();pause();unbig();
 state.mode='walk';state.route=Object.hasOwn(WALKS,route)?route:'home';
 state.stop=clamp(Math.trunc(Number(j))||0,0,current().stops.length-1);
 state.frame=clamp(Math.trunc(Number(k))||0,0,stop().frames.length-1);
 state.elapsed=0;state.finished=false;
 setMode('walk');renderTrack();renderStop();renderFrame(false);window.scrollTo(0,0)
}
function setMode(m){
 const w=m==='walk',s=m==='shelf';
 $('viewer').hidden=s;$('shelf').hidden=!s;$('strip').hidden=s;
 if(!s)$('shelf').replaceChildren();
 $('guide').hidden=!w;$('storyBody').hidden=w;if(w)$('storyBody').replaceChildren();
 $('walkTab').toggleAttribute('aria-current',w);$('storyTab').toggleAttribute('aria-current',!w);
 $(w?'walkTab':'storyTab').setAttribute('aria-current','page');
 $('medium').hidden=!w;$('viewer').classList.toggle('story',!w);
 document.body.dataset.mode=m;if(!w)$('ed2').href='shanghai2.html#mart'
}
function renderTrack(){
 $('strip').querySelector('.routeList').innerHTML=I('grid',17)+'다른 코스';
 const data=current().stops;
 $('routeTitle').innerHTML=esc(current().name)+'<small>'+data.length+'곳</small>';
 $('track').innerHTML=data.map((s,j)=>{
  const k=state.route==='home'?['hong','kt6','gateMap','bookMap','kst','kt7','kt1','plaza','kt2','hong'][j]:s.frames[0].pic;
  return act('step:'+j,'<span class="window">'+thumb(k)+'</span><span>'+esc(s.tag)+'</span>','shot','aria-label="'+(j+1)+'번째 장소 '+esc(s.title)+'"')
 }).join('');
}
function trackActive(i){
 const all=[...$('track').querySelectorAll('.shot')];all.forEach((v,j)=>j===i?v.setAttribute('aria-current','step'):v.removeAttribute('aria-current'));
 requestAnimationFrame(()=>{const selected=all[i];if(!selected?.isConnected)return;
  const t=$('track'),a=selected.getBoundingClientRect(),b=t.getBoundingClientRect();
  if(a.left<b.left+2||a.right>b.right-2||i===0)t.scrollTo({left:i===0?0:t.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:motion.matches?'instant':'smooth'});
 })
}
function renderStop(){
 const s=stop(),j=state.stop;
 $('title').textContent=s.title;$('address').textContent=s.address;
 document.title=s.title+' · 상하이 산책';
 const slugs={home:['mart','backdoor','gate','bookstore','hongquan','signs','bakery','jingting','street','home'],bund:['bund','peace','bridge','rain','huanghe','dinner'],then:['office','nanking','post','uchiyama','luxun']};$('ed2').href='shanghai2.html#'+slugs[state.route][j];
 $('district').innerHTML=I('pin',19)+esc(current().area);
 $('stepText').innerHTML='<b>'+String(j+1).padStart(2,'0')+'</b> / '+String(current().stops.length).padStart(2,'0');
 $('movieMode').innerHTML=I('video',17)+(s.film===0?'마트 영상':'도보 영상');$('movieMode').hidden=false;
 $('dots').innerHTML=s.frames.map((f,i)=>act('frame:'+i,'','','aria-label="'+(i+1)+'번째 장면 · '+picNote(f.pic)+'"')).join('');
 if(s.spot){
  $('mini').innerHTML=act('routes',mapSVG(j,'mini')+'<span class="label">'+I('map',16)+'동네 지도</span><span class="copyright">© OpenStreetMap</span>','miniBtn','aria-label="동네 지도와 다른 코스 열기"');
 }else{
  const y=taleRoute(state.route);
  $('mini').innerHTML=act('tale:'+y,'<div class="miniPictures">'+thumb(TALES[y].cover)+thumb(state.route==='then'?'uoffice':'rain')+'</div><span class="label">'+I('chat',16)+y+'년 이야기</span>','miniBtn');
 }
 trackActive(j);
}
function renderFrame(keep){
 const f=frame();$('storyline').textContent=f.text;
 [...$('dots').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===state.frame)));
 gallery.show(f.pic,f.focus,0,keep);renderPlay();renderMeter();renderSpeak();refreshSaved();
 state.previousWalk=positions();setHash(walkHash());if(state.speak)readAloud();
 const next=stop().frames[state.frame+1]||current().stops[state.stop+1]?.frames[0];
 if(next&&PICS[next.pic].file&&!navigator.connection?.saveData){
  const tmp=new Image();tmp.fetchPriority='low';tmp.src=PICS[next.pic].file;
 }
}
function unbig(){if(document.body.classList.contains('big'))gallery.bigger()}
function closeSheet(){if($('sheet').open)$('sheet').close()}
function showSheet(title,html,c=''){
 pause();unbig();if(state.film>=0)sendVid('pauseVideo');
 const el=$('sheet');$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html;el.className=c;
 if(!el.open)el.showModal();$('sheetBody').scrollTop=0;el.querySelector('.sheetTop button').focus({preventScroll:true})
}
function finishJourney(){
 showSheet('산책을 마쳤어요','<p>'+(state.route==='home'?'금수강남 1기와 홍췐루를 한 바퀴 돌아 천사마트 앞에 왔어요. 여기서 저녁 약속을 이어갈까요?':'이번 산책은 여기까지예요. 이 거리에서 만난 사람들의 이야기를 들어 볼까요?')+'</p>'+taleCard(taleRoute(state.route))+'<div class="pills">'+act('notes',I('note')+'수첩에 남기기','soft')+act('routes','다른 코스','soft')+act('home','193호로','soft')+'</div>')
}

function routes(){
 if(state.film>=0)exitFilm();
 let i=state.mode==='tale'&&state.tale==='2008'?chapter().ref:state.route==='home'?state.stop:0;
 const jumps=localStops.map((s,j)=>act('jump:home:'+j,'<b>'+(j+1)+'</b>'+esc(s.tag),'maplink'+(j===i?' here':''))).join('');
 let more=['bund','then'].map(r=>routeCard(r)).join('');
 showSheet('코스 지도','<div class="courses"><div><div class="labelrow"><h3>금수강남 1기와 한인촌</h3>'+act('jump:home:0','193호 출발','labelLink')+'</div><div class="fullmap">'+mapSVG(i)+'</div><div class="mapSub">'+external(SOURCES.osm[1],'© OpenStreetMap contributors')+'<span>도로·단지 경계 기준</span></div><div class="jumps">'+jumps+'</div><p class="fine">점을 누르면 그 장소가 열려요. 옛 점포와 정문은 대략적인 일대, 점선은 이야기 순서입니다. 길 찾기용 경로가 아닙니다.</p>'+act('gate','1기 정문과 옛 가게 주소 보기','textbutton')+'</div><div class="others"><h3>도심으로 가기</h3>'+more+'<h3>다른 방식으로 여행하기</h3>'+act('films',I('video')+'실제 거리 영상 5편','soft')+act('story',I('chat')+'이야기 여행','soft')+act('jump:bund:0',I('globe')+'와이탄 360°','soft')+'</div></div>','wide')
}
function routeCard(r){
 const w=WALKS[r];return act('jump:'+r+':0',thumb(w.photo)+'<span><b>'+esc(w.name)+'</b><small>'+esc(w.label)+'</small></span>','rowcard')
}
function gateHistory(){
 showSheet('금수강남 1기와 1004마트','<p class="intro">한인 신문과 공개 지도에서 찾은 진후이난루의 약속 장소입니다. 주소를 누르면 기록에 해당하는 장면으로 돌아갑니다.</p>'+
 [[2,0,'티엔차이 添彩','진후이난루 29호 · 2007년','1기 정문 맞은편의 중식당','first,tea'],[2,1,'이브자리','진후이난루 118호 · 2006년','1기 정문 아래의 이불 가게','evezary'],[3,0,'북코리아','진후이난루 60농 21호 · 2016년','锦绣江南一期 안의 한국 책방','shop21,firstMap'],[0,1,'1004마트 금수강남점','진후이난루 193호 · 2012년 기사','2006년 문을 연 천사마트 1호점','mart'],[7,0,'홍췐루의 또 다른 점포','홍췐루 1078호 · 2015년 기사','징팅톈디 광장, 2024년 K마트 안내','other,kmarket']].map(([j,f,n,a,d,s])=>'<div class="record">'+act('jump:home:'+j+':'+f,'<b>'+n+'</b><span>'+a+'</span>','place')+'<p>'+d+'</p>'+refs(s)+'</div>').join('')+'<p class="fine">점포는 기사에 실린 당시 기준입니다. 정문이 실린 근거를 보려면 상하이저널의 아래 출발 안내를 열어 보세요.</p>'+refs('gate')+act('routes','코스 지도로','soft'))
}
function readStop(){
 let section=state.mode==='tale',r=section?oldRoute(state.tale):state.route,j=section?chapter().ref:state.stop,s=WALKS[r].stops[j];
 showSheet(s.title,'<p class="fine">'+esc(s.address)+'</p><div class="fulltext">'+s.frames.map((f,k)=>'<div>'+act('jump:'+r+':'+j+':'+k,thumb(f.pic)+'<span>'+esc(f.text)+'</span>','storyrow')+act('source:'+f.pic,esc(picNote(f.pic)),'finebtn')+'</div>').join('')+'</div><h3>기록과 구성</h3><p>'+esc(s.more)+'</p>'+refs(s.sources)+'<div class="pills">'+(r==='home'?act('gate','옛 가게와 주소','soft'):'')+act('films','거리 영상','soft')+act('routes','코스 지도','soft')+'</div>')
}
function creditBlock(k,full=false){
 const p=PICS[k];if(!p)return '';
 return '<div class="refPic">'+(full?thumb(k,'fullPhoto',false):'')+'<b>'+esc(picNote(k))+'</b><span>'+esc(p.author)+' · '+(p.link?external(p.link,p.license,'') :esc(p.license))+'</span>'+(p.src?external(p.src,p.map?'지도 저작권과 이용 조건':k==='bund'?'Poly Haven 원본':'Wikimedia Commons 원본과 이용 조건'):'')+'</div>'
}
function credit(k=gallery.key){
 const p=PICS[k];if(!p)return;
 showSheet(p.map?'지도의 근거':'장면 정보',creditBlock(k,true)+(p.map?'<p>단지와 도로는 금수강남 1기의 실제 경계를 반영했습니다. 인쇄물 속 주소를 따르는 옛 가게의 표식은 대략적인 일대입니다.</p>'+refs(landmarks[k][3]+',firstMap'):p.art?'<p>이전 상하이 여행에서 제작한 장면입니다. 인물과 식당, 대화는 허구입니다.</p>':'<p class="fine">다른 사람이 찍은 사진의 인물은 이야기 속 가상 이웃과 관계가 없습니다. 원본 비율로 두고 화면 크기에 맞춰 일부만 보일 수 있습니다.</p>')+'<div class="pills">'+act('read','이곳의 기록','soft')+act('info','전체 출처','soft')+'</div>')
}
function info(){
 showSheet('산책 안내와 출처','<div class="intro"><h3>진후이난루에서 만나요</h3><p>자동 산책을 누르면 사진과 해설이 함께 바뀝니다. 사진을 좌우로 밀어 넘기고, 아래 작은 사진으로 원하는 곳에 가세요. 와이탄에서는 손가락으로 360° 둘러볼 수 있어요.</p><p>위쪽의 스피커를 누르면 기기의 한국어 읽기 기능으로 해설합니다. 음성이 없으면 자막을 읽어 주세요. 전체 해설을 열거나 다른 앱으로 가면 산책은 멈춥니다.</p></div><div class="pills">'+act('gate','1기 상가와 옛 주소','soft')+act('films','거리 영상','soft')+act('story','이야기 여행','soft')+'</div><h3>장면을 읽는 법</h3><p>사진 설명을 누르면 장소와 촬영 연도가 나옵니다. 마트 정면과 1기 내부의 당시 사진을 확보하지 못해 주변 실경과 지도를 사용했습니다. 자동 산책은 사진 속 시선을 옮기며 이동하는 방식입니다. 영상은 원작자 플레이어로 엽니다.</p><p>이야기의 재단사와 이웃은 창작 인물입니다. 1931년 안창호와 루쉰의 만남, 저녁과 대사는 역사소설입니다. 극 중 장소 사이의 보행 거리는 축약했습니다.</p><details open><summary>한국어와 중국어 기록</summary>'+refs(Object.keys(SOURCES).join(','))+'</details><details><summary>사진별 저작자와 이용 조건</summary><p>공개 사진은 아래에 적힌 조건에 따릅니다. 원본을 배포용으로 축소한 경우가 있으며 화면에서 확대와 잘림이 적용됩니다. CC BY-SA 사진과 그 변경분은 각 표시와 동일한 조건으로 이용할 수 있습니다.</p>'+Object.keys(PICS).filter(k=>!PICS[k].map&&!PICS[k].art).map(k=>creditBlock(k)).join('')+'</details><details><summary>영상 원본과 파노라마</summary>'+FILMS.map((f,i)=>external(filmURL(i),f.by+' · '+f.urlTitle)).join('')+refs('poly')+'<p>한국어 안내는 독자적으로 쓴 동네 해설입니다. 영상 대사의 번역이나 원작자의 자막이 아닙니다.</p></details><details><summary>지도 · 글꼴 · 기존 작품</summary><p>지도는 OpenStreetMap의 도로와 경계를 추출해 다시 그렸습니다. © OpenStreetMap contributors · ODbL 1.0. 중심 기준은 동경 121.3674°, 북위 31.17355°이며 좌표는 동쪽과 남쪽 방향의 미터 단위 근삿값입니다.</p>'+refs('osm,firstMap')+'<div class="sources"><a href="minhang.js" target="_blank" rel="noopener">지도 가공 데이터 보기</a><a href="OFL.txt" target="_blank" rel="noopener">Pretendard · 길형진, SIL OFL</a><a href="OFL-Gowun.txt" target="_blank" rel="noopener">고운바탕 · 양희류, SIL OFL</a></div><p>재구성 이미지는 기존 여행판의 제작 장면입니다. 1931년 자유 보행은 《세 사람의 저녁》에서 이어지며 자체 자료실과 Three.js 라이선스를 포함합니다.</p></details><details><summary>기기와 개인정보</summary><p>위치와 사진첩에 접근하지 않습니다. 사진을 자동으로 사진첩에 저장하지 않습니다. 화면에서 남긴 장소·메모는 이 브라우저의 로컬 저장소에만 보관합니다. 영상 선택 시 YouTube에 접속하며, 음성 해설은 기기 설정에 따라 온라인 음성을 사용할 수 있습니다.</p><p>키보드에서 좌우 방향키는 사진 이동, 스페이스바는 산책 재생·정지, Esc는 닫기입니다.</p></details>')
}
function refreshSaved(){
 const saved=!!notes[tourKey()];press('save',saved);const label=saved?'저장한 장소 편집':'이 장소 저장';$('save').setAttribute('aria-label',label);$('save').title=label
}
function bookmark(){
 let k=tourKey();if(notes[k]){notebook(k);return}
 notes[k]={...positions(),note:'',time:Date.now()};let ok=storeNotes();refreshSaved();toast(ok?'내 수첩에 이 장면을 담았어요.':'이 탭에서만 보관됩니다. 브라우저 저장소를 확인해 주세요.')
}
function notebook(key=tourKey()){
 let pos=notes[key]||positions(),s=WALKS[pos.route].stops[pos.stop];
 const all=Object.entries(notes).filter(([,a])=>WALKS[a.route]?.stops[a.stop]?.frames[a.frame]).sort((a,b)=>b[1].time-a[1].time);
 showSheet('내 수첩','<p class="fine">'+(sessionOnly?'저장소를 사용할 수 없어 이 탭에서만 보관합니다.':'이 브라우저에만 저장합니다. 사진은 사진첩에 내려받지 않아요.')+'</p><div class="noteForm"><div class="labelrow"><h3>'+esc(s.title)+'</h3><small>'+esc(s.tag)+'</small></div><textarea id="noteField" maxlength="700" placeholder="이곳에서 누구를 만났나요? 기억나는 가게나 골목 이름을 적어 보세요." aria-label="기억 남기기">'+esc(pos.note||'')+'</textarea><div class="pills">'+act('put:'+key,I('pen',17)+'기억 남기기','primary')+(notes[key]?act('forget:'+key,'이 장면 지우기','soft'):'')+'</div></div><h3>담아 둔 장면 '+all.length+'개</h3><div class="notelist">'+all.map(([k,a])=>{const now=WALKS[a.route].stops[a.stop];return '<div class="noteitem">'+act('jump:'+a.route+':'+a.stop+':'+a.frame,thumb(now.frames[a.frame].pic)+'<span><b>'+esc(now.title)+'</b><small>'+esc(a.note||picNote(now.frames[a.frame].pic))+'</small></span>','rowcard')+act('edit:'+k,I('pen',18),'iconbtn','aria-label="기억 수정"')+'</div>'}).join('')+'</div>')
}
function putNote(k,forget=false){
 let v=$('noteField').value.trim(),[route,stop,frame]=k.split('/');
 if(forget){delete notes[k]}else{notes[k]={route,stop:+stop,frame:+frame,time:Date.now(),note:v}}
 let ok=storeNotes();refreshSaved();closeSheet();toast(forget?'이 장면을 수첩에서 지웠어요.':ok?'기억을 남겼어요.':'이 탭에서만 보관합니다.')
}

function taleCard(y){
 const t=TALES[y];
 return act('tale:'+y,thumb(t.cover,'',false)+'<span class="taleName"><em>'+y+'년 · '+esc(t.where)+'</em><b>'+esc(t.name)+'</b><span>'+esc(t.intro)+'</span></span>','taleCard')
}
function shelf(){
 closeSheet();exitFilm();pause();unbig();state.mode='shelf';setMode('shelf');setHash('story');window.scrollTo(0,0);
 $('shelf').innerHTML='<div class="shelfHead"><div><div class="region">상하이의 세 저녁</div><h1 class="shelfTitle">오늘은 누구와 걸을까요?</h1></div><p>내가 건넨 말에 따라 저녁이 달라집니다.<br>실제 장소에서 시작하는 세 편의 창작 이야기예요.</p></div><div class="taleCards">'+['2008','1993','1931'].map(taleCard).join('')+'</div><div class="shelfMore">'+(state.tale?act('resume',I('chat')+story().name+' 계속하기','primary'):'')+freeLink('lane','1931년 3D 자유 보행')+act('info','자료와 창작의 경계','soft')+'</div>';
 document.title='세 저녁의 이야기 여행 · 상하이 산책';
}
function freeLink(place,text='3D 자유 보행'){
 return '<a class="soft freeLink" href="1931.html?from='+place+'&amp;tone='+(state.low?'low':state.risk>1?'open':'normal')+'">'+I('cube',18)+text+'</a>'
}
function startTale(y,resume=false){
 if(!Object.hasOwn(TALES,y))return;
 closeSheet();exitFilm();pause();unbig();state.mode='tale';state.tale=y;setMode('tale');
 if(!resume){Object.assign(state,{n:0,low:false,risk:0,extraRisk:0,choices:[],asks:[],used:new Set(),last:''})}
 setHash(y);showTale();window.scrollTo(0,0)
}
function showTale(keep=false){
 const t=story(),c=chapter(),i=state.n,y=state.tale,ancient=y==='1931',end=c.opts.length===0;
 document.title=t.name+' · '+c.loc+' · 상하이 산책';
 if(!keep)gallery.show(c.pic,50,0);
 $('routeTitle').innerHTML=esc(t.name)+'<small>장면 '+(i+1)+' / '+t.scenes.length+'</small>';
 $('strip').querySelector('.routeList').innerHTML=I('map',17)+'코스 지도';
 $('track').innerHTML=t.scenes.map((o,j)=>act('rewind:'+j,'<span class="window">'+thumb(o.pic)+'</span><span>'+esc(o.loc.split(' · ').at(-1).replace('식사가 끝날 무렵','식사 뒤').replace('금수강남 1기 정문','1기 정문'))+'</span>','shot',j>i?'disabled':'')).join('');
 trackActive(i);
 const status=state.risk>=2?'주변에서 말을 듣고 있다':state.risk===1?'누군가 귀를 기울인다':'작은 소리까지 들린다';
 $('storyBody').innerHTML='<div class="storyTop">'+act('story',I('book',18)+'세 저녁','region')+'<span>'+y+'년 · 창작 이야기</span>'+act('taleInfo',I('info',19),'iconbtn','aria-label="실제 기록과 이야기"')+'</div>'+
 '<h1 class="storyTitle">'+esc(c.loc)+'</h1><div class="aside">'+esc(tval(c.aside))+'</div>'+
 (ancient&&!end?'<div class="volume"><span>'+status+'</span>'+act('low',I(state.low?'quiet':'voice',17)+(state.low?'낮춘 목소리':'목소리 낮추기'),'hush','aria-pressed="'+state.low+'"')+'</div>':'')+
 '<div class="speech"><div class="speaker">'+esc(c.name)+'</div><p>'+esc(tval(c.say))+'</p></div>'+
 (state.last?'<p class="echo" aria-live="polite">'+esc(state.last)+'</p>':'')+
 (end?'<div class="ending"><span>이 저녁의 마지막 장면</span>'+act('tale:'+t.next,t.next+'년 · '+TALES[t.next].name,'primary')+act('home','1004마트로 돌아가기','soft')+'</div>':'<div class="options">'+c.opts.map(([o],j)=>act('choose:'+j,'<span>'+esc(o)+'</span>','choice')).join('')+'</div>')+
 '<div class="chapterLinks">'+(!end?act('ask',I('chat',18)+'더 물어보기','labelLink'):act('tale:'+y,'처음부터','labelLink'))+act('read',I('picture',17)+'이곳의 기록','labelLink')+(ancient?freeLink(c.three):act('story','다른 이야기','labelLink'))+'</div>';
}
function lowVoice(){
 state.low=!state.low;
 const el=$('storyBody').querySelector('.hush');if(el){el.setAttribute('aria-pressed',String(state.low));el.innerHTML=I(state.low?'quiet':'voice',17)+(state.low?'낮춘 목소리':'목소리 낮추기')}
 toast(state.low?'대화 속 목소리를 낮췄어요. 가까이 있는 사람만 듣습니다.':'보통 목소리로 대화합니다.',1800)
}
function choose(n){
 const c=chapter(),opt=c.opts[n];if(!opt)return;
 const [line,k,change=0]=opt;
 const r=state.risk;
 state.choices.push({n:state.n,line,k,low:state.low,risk:state.risk,last:state.last,asks:state.asks.slice()});
 state.used.add(k);
 state.risk=clamp(r+change-(state.low?1:0),0,4);
 state.last=state.tale==='1931'&&state.n<6?(state.risk>r?(state.risk>=2?'신문 너머의 눈길이 따라붙는다.':'길가에 있던 사람이 잠시 돌아본다.'):r>state.risk?'두 사람 사이로만 말이 오간다.':state.low?'찻잔 소리에 목소리가 묻힌다.':''):'';
 state.n++;showTale();window.scrollTo(0,0)
}
function rewind(i){
 const t=state.choices[i];if(!t||i>=state.n)return;
 state.choices.length=i;state.low=t.low;state.risk=t.risk;state.n=t.n;state.asks=t.asks.slice();state.last=t.last;state.used=new Set(state.choices.map(o=>o.k));showTale();window.scrollTo(0,0)
}
function taleInfo(){
 let t=story();showSheet(t.name,'<p>'+esc(t.note)+'</p>'+refs(t.refs)+(state.choices.length?'<h3>내가 건넨 말</h3><div class="answers">'+state.choices.map(({n,line,low})=>act('redo:'+n,'<b>'+esc(t.scenes[n].loc)+(low?' · 낮은 목소리':'')+'</b><span>'+esc(line)+'</span>','place')).join('')+'</div>':'')+act('story','세 저녁 보기','soft'))
}
const subjects={
 '2008':[
 ['금수강남 1기는?',/1기|금수|정문|단지|이치|진후이|티엔|맞은편/,'정문 쪽으로 가다 보면 맞은편에 티엔차이가 있어요. 누굴 태우러 올 때 거기 서서 기다린 적이 한두 번이 아니죠.'],
 ['천사마트는 어디예요?',/마트|천사|1004|여기|어디|길|뒤|주소/,'진후이난루 193호요. 앞에서 사람을 못 찾았으면 뒤에 가 봐요. 식당에서 모인다는 사람은 십중팔구 그쪽으로 갔을 테니.'],
 ['양복은 누구 거죠?',/양복|옷|어깨|란|재단|봉투|바구니|봉지/,'안감에 이름을 수놓은 사람이 아직 이 근처에 살아요. 옷보다 먼저 소매의 실밥부터 알아보는 이지요.'],
 ['오늘 뭐 먹어요?',/파|먹|밥|저녁|식당|요리/,'파 한 단이면 파전을 부칠 수 있어요. 비까지 와 주면 더 좋고요.']
 ],
 '1993':[
 ['어깨가 왜 짧죠?',/옷|어깨|양복|재단|시침|천|견본/,'같은 치수라도 몸은 저마다 달라요. 그걸 종이에 옮길 수 있느냐가 손의 값이지요.'],
 ['계약금은 얼마죠?',/장부|돈|거래|값|계약|몇|벌|가격/,'삼백 벌을 주문한다는 말만 왔지, 아직 도장도 안 찍었어요. 손님이 자리에서 일어나기 전까지는 우리 돈이 아니에요.'],
 ['왜 황허루인가요?',/황허|식당|골목|저녁|자리|밥|거리/,'이 거리에서는 약속 장소를 잘못 찾아도 아는 얼굴이 보이거든요. 거래하는 사람에겐 득일지 실일지 모를 일이죠.'],
 ['쉬란은 어떤 사람이죠?',/란|누구|장 선생|차오|사람/,'서로 안다고 생각했는데, 원단이 젖고 나서야 누가 옷부터 덮는지 보이더군요.']
 ],
 '1931':[
 ['누가 듣고 있나요?',/첩자|공산|일본|밀정|신원|신문|청년|위험|따라|감시|듣고|밀고|누구|조심/,'아는 건 그가 우리 쪽을 보았다는 것뿐입니다. 사람 하나를 풍문만으로 정한다면 우리가 그를 더 위험하게 하겠지요.'],
 ['편지에 뭐가 있죠?',/글|편지|명단|봉투|이름|문학|원고/,'편지를 보내고도 답을 받을 수 없는 이들의 사연입니다. 우리 셋 중 누구도 그 사람의 허락을 대신할 수는 없어요.'],
 ['루쉰을 만나러 가나요?',/루쉰|노신|서점|책|내산|우치야마|작가/,'서점에서는 손에 든 책을 먼저 보지요. 책 이야기를 하는 동안 다른 이야기를 해도 되는 사람인지 알게 됩니다.'],
 ['임시정부는 어디죠?',/안창호|정부|임정|청사|중경|상하이|도산|조계/,'아직 상하이에 있지요. 이 근처에서 주소까지 큰 소리로 되풀이할 일은 없을 듯하오.'],
 ['무얼 먹을까요?',/먹|화춘|식당|밥|저녁|차|국수/,'뜨거운 국물부터 어떨까요. 손에 쥔 것이 식으면 할 말까지 식어 버릴지 모르잖아요.']
 ]
};
function ask(){
 let prompts=subjects[state.tale];
 showSheet('조금 더 이야기하기','<p class="fine">미리 쓴 주제별 대화입니다. 직접 입력하거나 질문을 고르세요. 외부로 보내지 않습니다.</p>'+
 (state.tale==='1931'?'<div class="volume"><span>지금 목소리</span>'+act('askLow',I(state.low?'quiet':'voice',17)+(state.low?'낮게 말하기':'보통으로 말하기'),'hush','aria-pressed="'+state.low+'"')+'</div>':'')+
 '<div class="chatLog" id="chatLog" aria-live="polite"></div><div class="pills">'+prompts.map(([q],j)=>act('q:'+j,esc(q),'soft')).join('')+'</div><form id="question"><input aria-label="질문 입력" maxlength="105" placeholder="직접 물어보기" autocomplete="off"><button class="primary" type="submit">묻기</button></form><div class="pills">'+act('close','이야기 계속하기','soft')+'</div>','conversation');
 drawLog();
 $('question').onsubmit=e=>{e.preventDefault();let inp=e.currentTarget.querySelector('input');respond(inp.value);inp.value=''}
}
function drawLog(){
 const log=$('chatLog');if(!log)return;
 const lines=state.asks.filter(o=>o.n===state.n);
 log.innerHTML=lines.length?lines.map(o=>'<div class="query">'+esc(o.q)+'</div><div class="reply"><b>'+esc(o.who)+'</b><p>'+esc(o.a)+'</p></div>').join(''):'<div class="reply"><b>'+esc(chapter().name)+'</b><p>'+esc(tval(chapter().say))+'</p></div>';log.scrollTop=log.scrollHeight
}
function respond(text){
 const q=text.trim();if(!q)return;
 const entry=subjects[state.tale].find(v=>v[1].test(q));
 const aud=state.tale==='1931'&&entry&&/일본|첩자|공산|명단|임정|청사|임시정부|밀정|루쉰|밀고/.test(q);
 let a=entry?entry[2]:'글쎄요, 그 얘기는 잘 모르겠어요. 지금 우리 앞에 있는 것부터 이야기해 볼까요?';
 if(aud&&!state.low){state.risk=clamp(state.risk+1,0,4);a='잠깐, 방금 말에 옆 사람이 돌아봤습니다. '+a}
 if(aud&&state.low){a='작은 소리로 묻길 잘하셨어요. '+a}
 const repeated=state.asks.some(o=>o.n===state.n&&o.q===q);
 if(repeated&&entry)a=state.tale==='1931'?'같은 이야기를 두 번 하면 듣지 못한 사람까지 알게 됩니다. 남은 말은 조금 뒤에 합시다.':'아까 했던 말이 마음에 걸려요? 조금만 더 같이 걸으면 알게 될 거예요.';
 state.asks.push({q,a,n:state.n,who:chapter().name});drawLog();
 if(state.tale==='1931')showTale(true)
}

const filmURL=i=>'https://www.youtube.com/watch?v='+FILMS[i].id+(FILMS[i].start?'&t='+FILMS[i].start+'s':'');
const clockStr=n=>{let t=Math.round(Math.max(0,n));return (t>=3600?Math.floor(t/3600)+':':'')+String(Math.floor(t/60)%60).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
let vTimer=0,vFail=0,lastCue=-1,videoState=0,sub=SHSubtitles.init(),movieT=-1;
const embedDomain='https://www.youtube-nocookie.com';
function sendVid(v,a=[]){
 const vframe=$('movie');if(!vframe?.contentWindow)return;
 vframe.contentWindow.postMessage(JSON.stringify(v==='listen'?{event:'listening',id:'movie',channel:'widget'}:{event:'command',func:v,args:a,id:'movie',channel:'widget'}),embedDomain)
}
function films(){
 const currentMovie=state.film;
 if(currentMovie>=0)sendVid('pauseVideo');
 if(state.mode==='shelf')go();
 const focus=state.film>=0?state.film:(stop().film??3);
 const order=[focus,...SHSubtitles.order.filter(k=>k!==focus)];
 showSheet('실제 거리 영상','<p class="fine">고른 영상만 YouTube 공식 플레이어로 불러옵니다. 한인촌 도착과 장보기, 난징둥루 360°는 원음 아래에 한국어 대사를 붙였습니다.</p><div class="filmList">'+order.map((j,k)=>{
  const f=FILMS[j],pic=['hong','kt2','plaza','nowNanking','kt4','hong'][j];
  return act('film:'+j,'<span class="vPoster">'+thumb(pic)+I('play',24)+'</span><span><small>'+(k===0?'이 코스에서 추천 · ':'')+esc(f.tag)+(f.start?' · '+clockStr(f.start)+'부터':'')+'</small><b>'+esc(f.label)+'</b><small>'+esc(f.by)+(f.year?' · '+f.year:'')+'</small></span>','rowcard')
 }).join('')+'</div><p class="fine">한국어 대사 구간에서는 원본과 아래 자막을 바꿀 수 있습니다. 거리의 주변 소리는 대사로 옮기지 않았습니다. 외부 재생이 어려우면 사진 산책을 계속할 수 있습니다.</p>')
}
function exitFilm(){
 if(state.film<0)return;
 clearInterval(vTimer);clearTimeout(vFail);state.film=-1;videoState=0;lastCue=-1;sub=SHSubtitles.init();movieT=-1;
 $('takeover').hidden=true;$('takeover').replaceChildren();$('stage').classList.remove('watching');
 $('viewer').classList.remove('movieOpen');$('storyBody').hidden=true;$('guide').hidden=false;$('scene').inert=false;
 $('medium').hidden=state.mode!=='walk';$('strip').hidden=state.mode==='shelf';
}
function failedVideo(){
 if(state.film<0||!$('filmStatus'))return;
 $('filmStatus').innerHTML='여기서 재생되지 않으면 '+external(filmURL(state.film),'YouTube 원본','')+'을 열거나 사진 산책으로 돌아가세요.';
 clearInterval(vTimer)
}
function setCue(t){
 if(state.film<0||!$('filmStatus'))return;
 const f=FILMS[state.film];
 movieT=t;
 const line=SHSubtitles.text(f,sub,t-f.start),label=SHSubtitles.label(f,sub);
 if($('movieText').textContent!==line)$('movieText').textContent=line;
 if($('movieKind').textContent!==label)$('movieKind').textContent=label;
 if($('movieCC'))$('movieCC').textContent='자막 · '+SHSubtitles.modeNames[sub.preference];
 if((videoState===1||videoState===2)&&t>=f.start){
  const v=SHSubtitles.format(t)+' · '+(videoState===1?'원본 재생 중':'일시 정지');
  if(v!==$('filmStatus').textContent)$('filmStatus').textContent=v
 }
}
window.addEventListener('message',e=>{
 if(state.film<0||e.source!==$('movie')?.contentWindow||![embedDomain,'https://www.youtube.com'].includes(e.origin))return;
 let v;try{v=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}if(!v)return;
 if(SHSubtitles.update(sub,v))setCue(movieT);
 if(v.event==='onError'||v.info?.error){clearTimeout(vFail);failedVideo();return}
 if(v.event==='onReady'||v.event==='initialDelivery'){
  clearInterval(vTimer);sendVid('addEventListener',['onStateChange']);sendVid('addEventListener',['onError']);
  $('filmStatus').textContent='영상 안의 재생 버튼을 누르세요.';
 }
 if(v.event==='onStateChange'||typeof v.info?.playerState==='number'){
  videoState=v.event==='onStateChange'?v.info:v.info.playerState;
  if([1,2].includes(videoState)){clearTimeout(vFail);clearInterval(vTimer)}
  if(videoState===0){setCue(-1);$('filmStatus').textContent='이 구간을 다 봤어요. 아래에서 다음 영상이나 사진 산책을 고르세요.'}
 }
 if((videoState===1||videoState===2)&&typeof v.info?.currentTime==='number')setCue(v.info.currentTime)
});
function movie(j){
 if(!FILMS[j])return;
 closeSheet();pause();exitFilm();unbig();
 if(location.protocol==='file:'){showSheet('거리 영상 열기','<p>PC용 파일에서는 YouTube 원본에서 재생합니다.</p>'+external(filmURL(j),FILMS[j].label,'primary'));return}
 state.film=j;const f=FILMS[j];
 $('takeover').hidden=false;$('stage').classList.add('watching');$('viewer').classList.add('movieOpen');$('scene').inert=true;$('strip').hidden=true;
 $('guide').hidden=true;$('storyBody').hidden=false;
 $('takeover').innerHTML='<div class="clipTop">'+act('endMovie',I('picture',18)+'사진 산책')+act('films',I('video',18)+'다른 영상')+'</div><div class="embed"><iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen; gyroscope; accelerometer; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="'+esc(f.label)+'" id="movie"></iframe></div>';
 $('storyBody').innerHTML='<div class="speech movieSubs"><div class="speaker" id="movieKind">'+esc(SHSubtitles.label(f,sub))+'</div><p lang="ko" aria-live="polite" id="movieText"></p></div><div class="pills">'+(f.lines?act('movieCC','자막 · 자동','soft','id="movieCC"'):'')+act('filmNotes',f.lines?'대사 전체':'영상 안내','soft')+act('films','다른 영상','soft')+'</div><p id="filmStatus" class="fine" aria-live="off">재생 버튼을 누르면 영상이 시작됩니다.</p><div class="storyTop"><span class="region">'+I('video',19)+esc(f.tag)+'</span>'+act('endMovie',I('x'),'iconbtn','aria-label="영상 닫기"')+'</div><h1 class="storyTitle">'+esc(f.label)+'</h1><p class="aside">'+esc(f.by)+(f.year?' · '+f.year:'')+(f.start?' · '+SHSubtitles.format(f.start)+'부터':'')+'</p><div class="pills">'+external(filmURL(j),'YouTube 원본','soft')+act('endMovie','사진 산책으로','soft')+'</div>';
 const url=new URL(embedDomain+'/embed/'+f.id);url.search=SHSubtitles.params(f,true);
 $('movie').src=url.href;
 $('movie').addEventListener('load',()=>{sendVid('listen');sendVid('addEventListener',['onError']);sendVid('addEventListener',['onStateChange'])},{once:true});
 vTimer=setInterval(()=>sendVid('listen'),700);vFail=setTimeout(failedVideo,11800);
}
function filmNotes(){
 if(state.film<0)return;const f=FILMS[state.film];sendVid('pauseVideo');
 showSheet(f.lines?'한국어 대사':'거리 영상 안내','<p>'+esc(f.about)+'</p>'+(f.lines?f.lines.map(([at,to,line])=>act('jumpLine:'+at,'<time>'+SHSubtitles.format(at)+'</time><span>'+esc(line)+'</span>','subCue')).join(''):act('films','대사가 있는 영상 고르기','soft'))+'<details><summary>동네 이야기</summary>'+f.cues.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>'+external(filmURL(state.film),f.urlTitle))
}
function resetWalk(){
 const dest=state.previousWalk;dest?go(dest.route,dest.stop,dest.frame):go()
}
function dispatch(action){
 const [a,v,n,k]=action.split(':');
 switch(a){
 case 'home':go();break;
 case 'walk':if(state.mode!=='walk')resetWalk();else if(state.film>=0)exitFilm();else if(state.route!=='home')go();else routes();break;
 case 'story':shelf();break;
 case 'jump':go(v,+n,+k||0);break;
 case 'step':if(onlyWalk())moveTo(+v);break;
 case 'frame':moveTo(state.stop,+v);break;
 case 'play':state.play?pause():play();break;
 case 'speed':changeSpeed();break;
 case 'prev':case 'next':if(onlyWalk())moveTo(wrap(state.stop+(a==='next'?1:-1),current().stops.length));break;
 case 'speak':toggleSpeak();break;
 case 'expand':gallery.bigger();break;
 case 'zoom':case 'less':gallery.zoom(a==='zoom'?1.38:1/1.38);break;
 case 'photo':pause();if(gallery.pano())toast('드래그로 시선을 돌리고 두 손가락으로 확대하세요.');else if(PICS[gallery.key]?.map)routes();else readStop();break;
 case 'movie':case 'films':films();break;
 case 'film':movie(+v);break;
 case 'endMovie':exitFilm();break;
 case 'filmNotes':filmNotes();break;
 case 'jumpLine':if(state.film>=0){closeSheet();setCue(+v);sendVid('seekTo',[+v,true]);sendVid('playVideo')}break;
 case 'movieCC':if(state.film>=0){toast(SHSubtitles.cycle(FILMS[state.film],sub));setCue(movieT)}break;
 case 'read':readStop();break;
 case 'info':info();break;
 case 'routes':routes();break;
 case 'gate':gateHistory();break;
 case 'credit':credit();break;
 case 'source':credit(v);break;
 case 'close':closeSheet();break;
 case 'bookmark':bookmark();break;
 case 'notes':if(state.film>=0)sendVid('pauseVideo');notebook();break;
 case 'edit':notebook(v);break;
 case 'put':case 'forget':putNote(v,a==='forget');break;
 case 'tale':startTale(v);break;
 case 'resume':startTale(state.tale,true);break;
 case 'choose':choose(+v);break;
 case 'ask':ask();break;
 case 'low':lowVoice();break;
 case 'askLow':lowVoice();ask();break;
 case 'q':respond(subjects[state.tale][+v][0]);break;
 case 'taleInfo':taleInfo();break;
 case 'redo':closeSheet();rewind(+v);break;
 case 'rewind':rewind(+v);break
 }
}
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=I(n.dataset.icon));
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(b&&!b.disabled){dispatch(b.dataset.act);return}
 if(e.target===$('sheet')){
  let r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('big')){gallery.bigger();return}
 if((e.key==='Enter'||e.code==='Space')&&e.target.classList.contains('mapJump')){e.preventDefault();dispatch(e.target.dataset.act);return}
 if($('sheet').open||!onlyWalk()||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'&&!e.target.closest('button,a,textarea,input')){e.preventDefault();dispatch('play')}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();let d=e.key==='ArrowLeft'?-1:1;if(gallery.pano()){pause();panoView.move(-d*48,0)}else frameJump(d)}
 if(gallery.pano()&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pause();panoView.move(0,e.key==='ArrowUp'?42:-42)}
});
function suspend(){
 if(state.film>=0)sendVid('pauseVideo');
 if(state.play||speaking)pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else panoView.draw()});
window.addEventListener('pagehide',suspend);
window.addEventListener('hashchange',deepLink);
deepLink();
