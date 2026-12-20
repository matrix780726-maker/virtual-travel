'use strict';
const state={mode:'walk',index:0,frame:0,t:0,play:false,auto:false,rate:1,route:PROGRAMME,photoReturn:0,tts:false,bilingual:false,silent:false,fit:false};
const scene=()=>state.route[state.index],nowCue=()=>scene().frames[state.frame],media=()=>scene().type==='archive'?$('archive'):scene().type==='audio'&&!state.silent?$('audio'):null;
const isFilm=()=>scene().type==='video',film=()=>FILMS[scene().clip],isMusic=()=>scene().type==='audio',isArchive=()=>scene().type==='archive';
const pad=n=>String(n).padStart(2,'0'),clock=n=>Math.floor(Math.max(0,n)/60)+':'+pad(Math.floor(Math.max(0,n)%60));
const key=()=>scene().id,displayName=()=>scene().title;
const setText=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const announce=t=>setText('state',t);
const setPressed=(id,p)=>$(id).setAttribute('aria-pressed',String(p));
let sub=SHSubtitles.init();
function filmCaption(){
 if(!isFilm())return;
 let f=film(),line=sub.mask?'':SHSubtitles.text(f,sub,state.t);
 setText('ko',line);
 setText('tag',SHSubtitles.label(f,sub));
 $('lines').classList.toggle('inGap',!line);
}
function captionMode(){
 let f=film();setText('speed',!f.lines?'목록':sub.preference===0?'자막':SHSubtitles.modeNames[sub.preference]);
 let desc=f.lines?'한국어 자막 · '+SHSubtitles.modeNames[sub.preference]:'대사가 있는 영상과 거리 영상 목록';
 $('speed').title=desc;$('speed').setAttribute('aria-label',desc);
 $('speed').classList.toggle('customCC',!!sub.preference)
}
const filmLink=n=>'https://www.youtube.com/watch?v='+FILMS[n].id+(FILMS[n].start?'&t='+FILMS[n].start+'s':'');
let timeout,last=0,raf=0,ticket=0,spoken=0,speaking=false,saidAt=0,finishPending=false,wasPlaying=false,dragScrub=false,mediaPending=false,autothread=false;
const mins=k=>Math.floor(k/60)+'분 '+Math.floor(k%60)+'초';
function toast(t,d=3100){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,d)}
ico.replay='<path d="M5 5v6h5"/><path d="M5.2 11a8.3 8.3 0 1 1 2.1 8M10.5 13v4"/><ellipse cx="15" cy="15" rx="1.5" ry="2.2"/>';
document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=I(n.dataset.i));
function talkOff(){
 spoken++;if(speaking&&window.speechSynthesis)window.speechSynthesis.cancel();speaking=false
}
function talk(){
 talkOff();if(!state.tts||isFilm()||isMusic()&&!state.silent||document.hidden||!state.play)return;
 const engine=window.speechSynthesis,voices=engine?.getVoices?.()||[],lang=voices.filter(v=>/^ko/i.test(v.lang)).sort((a,b)=>+b.localService-+a.localService)[0];
 if(!engine||!window.SpeechSynthesisUtterance||!lang&&voices.length){state.tts=false;toast('기기에서 한국어 음성을 찾지 못해 자막으로 이어갑니다.');toolbar();return}
 const id=++spoken,line=nowCue().text.replaceAll('1004마트','천사마트').replaceAll('G마트','지마트').replaceAll('K마트','케이마트').replaceAll('虹泉路','홍췐루').replace('陶然居','타오란쥐').replace(' 弄',' 농').replace('黃河','황허');
 const sentence=new SpeechSynthesisUtterance(line);sentence.lang='ko-KR';if(lang)sentence.voice=lang;
 sentence.rate=clamp((isArchive()?1.14:.99)*state.rate,.83,1.48);
 speaking=true;saidAt=performance.now();
 sentence.onend=()=>{if(id===spoken)speaking=false};
 sentence.onerror=e=>{if(id!==spoken)return;speaking=false;state.tts=false;toolbar();toast('한국어 음성이 재생되지 않아 자막으로 이어갑니다.')};
 try{engine.speak(sentence)}catch{sentence.onerror()}
}
function toolbar(){
 const p=state.play,auto=state.auto;
 setPressed('flow',auto);$('flow').querySelector('span').textContent=auto?'산책 멈춤':'자동 산책';
 $('flow').setAttribute('aria-label',auto?'자동 산책 멈춤':'자동 산책 시작');
 $('play').querySelector('i').innerHTML=I(p?'pause':'play');
 const label=p?'일시 정지':state.t>=scene().duration-.02?'다시 보기':state.t>.1?'이어 보기':isMusic()?'원음 듣기':isArchive()?'필름 재생':isFilm()?'영상 재생':'재생';
 setText('playLabel',label);$('play').setAttribute('aria-label',label);
 const b=$('both');b.querySelector('span').textContent=isMusic()?'중국어':isFilm()?'원본':'듣기';
 b.querySelector('i').innerHTML=I(isMusic()?'book':isFilm()?'video':'voice');
 setPressed('both',isMusic()?state.bilingual:isFilm()?false:state.tts);
 b.title=isMusic()?'중국어 지명과 핵심어도 표시':isFilm()?'원본을 YouTube에서 열기':state.tts?'한국어 음성 끄기':'한국어 해설 듣기';
 b.setAttribute('aria-label',b.title);
 $('orig').hidden=!isMusic()||!state.bilingual;
 $('speed').disabled=false;
 if(isFilm())captionMode();else{setText('speed',state.rate+'×');$('speed').title='재생 속도';$('speed').setAttribute('aria-label','재생 속도');$('speed').classList.remove('customCC')}
 $('rewind').disabled=isFilm()&&!filmOnline;
 $('scrub').disabled=isFilm()&&!filmOnline;
}
function cueIndex(t){
 let list=scene().frames,n=0;while(n<list.length-1&&t>=list[n+1].at)n++;return n
}
function drawCaption(index,force=false){
 if(!force&&index===state.frame)return;
 const preserve=!force&&state.play&&scene().type==='pano';
 state.frame=index;let s=scene(),f=nowCue();
 if(f.pic){
  gallery.show(f.pic,f.focus,0,preserve);$('credit').title=picNote(f.pic)+' · 자료 보기';
  if(isMusic())setText('tag','중국어 원음 · 한국어 번역');
  else setText('tag',f.pic==='bund'?'와이탄 · 360° 실경':PICS[f.pic].map?'공개 지도 · 옛 가게 일대':s.address);
 }else{
  setText('tag',isFilm()?SHSubtitles.label(film(),sub):'1937년 무성 필름 · 한국어 장면 해설');
  $('credit').innerHTML=I('video',16)+'<span>'+esc(isFilm()?film().by:'John Kees · 1937')+'</span>';
  $('credit').title='영상 원본과 출처'
 }
 if(isFilm())filmCaption();else{setText('ko',f.text);$('lines').classList.remove('inGap')}
 setText('orig',f.term||'');
 setText('photoCount',(index+1)+' / '+s.frames.length);
 $('fit').hidden=!!f.pic&&PICS[f.pic]?.map||s.type==='pano';
 if(state.play)talk()
}
function renderTime(v,force=false,dt=0){
 const s=scene();state.t=clamp(v,0,s.duration);drawCaption(cueIndex(state.t),force);
 if(!dragScrub)$('scrub').value=state.t;
 $('scrub').style.setProperty('--fill',(100*state.t/s.duration)+'%');
 setText('at',clock(state.t));
 const cue=nowCue(),end=s.frames[state.frame+1]?.at??s.duration;
 let progress=clamp((state.t-cue.at)/(end-cue.at),0,1);
 if(cue.pic){
  if(s.type==='pano'){if(dt>0&&!motion.matches)panoView.pan(dt*state.rate)}
  else gallery.draw(progress)
 }
}

const mediaJobs=new Map();
function prepMedia(id){
 if(mediaJobs.has(id))return mediaJobs.get(id);
 const el=$(id),file=id==='archive'?'river1937.mp4':'jingan.m4a',mime=id==='archive'?'video/mp4':'audio/mp4';
 const use=src=>{el.preload='metadata';el.src=src;el.load();return el};
 if(location.protocol==='file:'){let job=Promise.resolve(use(file));mediaJobs.set(id,job);return job}
 let pending=fetch(file,{credentials:'same-origin'}).then(async r=>{
  if(!r.ok)throw Error('HTTP '+r.status);
  let data=await r.blob();if(!data.size||(r.headers.get('content-type')||'').includes('text/html'))throw Error('file');
  return use(URL.createObjectURL(data.slice(0,data.size,mime)))
 }).catch(()=>use(file));
 mediaJobs.set(id,pending);return pending
}
function startMedia(m,id){
 if(!m.src){
  announce('자료를 여는 중입니다.');
  prepMedia(m.id).then(()=>{if(ticket===id&&state.play&&media()===m)startMedia(m,id)});
  return
 }
 const resumeAt=state.t;
 if(resumeAt>0&&Math.abs(m.currentTime-resumeAt)>.05)try{m.currentTime=resumeAt}catch{}
 m.playbackRate=state.rate;
 m.play().then(()=>{if(id!==ticket)return;mediaPending=false;announce(isMusic()?'TimShi · 중국어 원음':'1937년 · 무성 기록')}).catch(()=>{if(id!==ticket)return;mediaPending=false;
    if(isMusic()){state.silent=true;toast('원음이 차단되어 번역 자막으로 이어갑니다. 아래 재생 버튼으로 다시 시도할 수 있어요.');toolbar();last=performance.now()}
    else{pause();announce('필름 재생을 눌러 이어 보세요.')}
  })
}
function makeReelTray(){
 const box=$('sceneTray'),track=$('moreReels');box.hidden=!isFilm();track.replaceChildren();
 if(box.hidden)return;
 $('toLine').hidden=!film().lines;
 const n=REELS.findIndex(s=>s.id===scene().id);
 track.innerHTML=[...REELS.slice(n+1),...REELS.slice(0,n)].map(s=>act('toFilm:'+s.id,thumb(s.poster)+'<span><small>'+esc(FILMS[s.clip].lines?'한국어 대사':'현장음')+'</small><b>'+esc(s.title)+'</b></span>','nextMovie')).join('');
 track.scrollLeft=0;
}
function prepare(){
 makeReelTray();
 const s=scene();
 setText('title',s.title);setText('count',pad(state.index+1)+' / '+pad(state.route.length));
 document.title=s.title+' · 상해 | 가상 여행 Ⅱ';
 try{history.replaceState(null,'',location.pathname+'#'+s.id)}catch{}
 $('scrub').max=s.duration;setText('end',clock(s.duration));
 $('photo').hidden=isArchive()||isFilm();$('mount').hidden=!isFilm();
 $('archive').hidden=!isArchive();$('view').classList.toggle('movie',isFilm());
 $('view').classList.toggle('reel',isArchive());
 $('immerse').querySelector('span').textContent=s.type==='pano'?'360° 도보 영상':s.film===0?'1004마트 영상':s.film===4?'한인촌 영상':'거리 영상';
 $('immerse').hidden=isMusic();
 $('mediaMode').querySelector('i').innerHTML=I(isFilm()?'picture':s.route==='home'?'map':'video');
 setText('modeLabel',isFilm()?'사진으로':s.route==='home'?'동네 지도':'영상 목록');
 $('script').querySelector('span').textContent=isFilm()?(film().lines?'대사 전체':'영상 안내'):isMusic()?'번역 전체':'해설 전체';
 $('script').setAttribute('aria-label',isFilm()?(film().lines?'한국어 대사와 재생 시각':'거리 영상 안내'):'전체 해설과 한국어 번역');
 $('prev').disabled=state.index===0;
 $('next').querySelector('span').textContent=state.index===state.route.length-1?'마침':'다음';
 if(s.type==='pano')announce('손으로 돌려 보세요');
 else if(isFilm())announce(film().lines?'영상에 맞춰 한국어 대사가 나와요':'거리의 소리를 들어 보세요');
 else if(isArchive())announce('소리가 없는 기록입니다');
 else if(isMusic())announce('TimShi · 2008년 중국어 낭독');
 else announce(state.auto?'사진과 해설이 함께 넘어갑니다':state.index===0?'자동 산책으로 금수강남 1기까지':'');
 $('view').dataset.content=s.type;setText('orig','');
 if(isArchive()||isFilm()){
  panoView.hide();$('photo').hidden=true;
 }
 if(isArchive())prepMedia('archive');
 if(isMusic())prepMedia('audio');if(isArchive()&&state.auto)prepMedia('audio');
 $('archive').muted=true;
}
function resetFit(){
 document.body.classList.remove('big');state.fit=false;setPressed('fit',false);$('fit').querySelector('i').innerHTML=I('expand')
}
function visit(n,run=false,automatic=state.auto,route=state.route,at=0){
 closeDrawer();ticket++;talkOff();cancelAnimationFrame(raf);raf=0;last=0;
 $('archive').pause();$('audio').pause();unloadFilm();resetFit();
 Object.assign(state,{index:clamp(n,0,route.length-1),frame:-1,t:0,play:false,auto:automatic,route,silent:false});
 mediaPending=false;finishPending=false;
 if(route===PROGRAMME)state.photoReturn=state.index;
 prepare();renderTime(at,true);toolbar();
 if(isFilm()){loadFilm(run);setText('ko','');sub.mask=true}
 if(run)play(automatic);
 else if(at>0&&media())media().currentTime=at
}
function pause(keep=false){
 if(raf)cancelAnimationFrame(raf);raf=0;state.play=false;last=0;mediaPending=false;if(!keep&&$('state'))announce('');
 if(!keep)state.auto=false;ticket++;talkOff();
 media()?.pause();
 if(isFilm()){vidPlaying=false;clearTimeout(filmTimer);vid('pauseVideo')}toolbar()
}
function play(auto=state.auto){
 if(document.hidden||$('drawer').open)return;
 if(state.t>=scene().duration-.05)seek(0,false);
 state.auto=auto;state.play=true;last=performance.now();finishPending=false;
 const m=media(),id=++ticket;toolbar();
 if(m){
  mediaPending=true;startMedia(m,id);
 }else if(isFilm()){
  vid('playVideo');armFilmTimeout()
 }
 if(!isFilm()&&!isMusic()&&scene().type!=='pano')announce(auto?'자동으로 다음 장소까지':'이 장소의 해설');
 talk();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)
}
function tick(t){
 raf=0;if(!state.play||document.hidden)return;
 if(t-last<32){raf=requestAnimationFrame(tick);return}
 const dt=clamp(t-last,0,160);last=t;
 if(isFilm()){
  if(vidPlaying&&!dragScrub){let v=SHSubtitles.follow(sub);if(v!==null&&Math.abs(v-state.t)>.008)renderTime(v)}
 }else if(media()){
  if(mediaPending){raf=requestAnimationFrame(tick);return}
  const m=media();renderTime(m.currentTime);
  if(m.ended)renderTime(scene().duration);
 }else{
  const next=scene().frames[state.frame+1]?.at??scene().duration;
  let dest=state.t+dt*.001*state.rate;
  if(speaking&&t-saidAt<27000&&dest>=next)dest=next-.001;
  renderTime(dest,false,dt)
 }
 if(state.t>=scene().duration-.0002){finish();return}
 if(state.play)raf=requestAnimationFrame(tick)
}
function finish(){
 if(finishPending)return;finishPending=true;
 let a=state.auto;pause(true);renderTime(scene().duration);
 if(a&&state.index<state.route.length-1){visit(state.index+1,true,true);return}
 state.auto=false;toolbar();announce('이 장소를 다 봤습니다.');
 if(state.index===state.route.length-1)endScreen()
}
function seek(v,run=state.play){
 const keep=state.auto;talkOff();last=performance.now();finishPending=false;
 if(isFilm())sub.mask=false;renderTime(v,isFilm());if(media())try{media().currentTime=state.t}catch{}
 if(isFilm()){
  SHSubtitles.resetClock(sub,state.t,true);vid('seekTo',[film().start+state.t,true]);
  if(!run)vid('pauseVideo')
 }
 if(run&&!state.play)play(keep);
 else if(!run&&state.play)pause();else if(run)talk();toolbar()
}
function frameJump(dir){
 let n=state.frame+dir;
 if(n<0||n>=scene().frames.length){nextStop(dir);return}
 seek(scene().frames[n].at)
}
function nextStop(dir){
 let j=state.index+dir;if(j>=state.route.length){endScreen();return}
 if(j>=0)visit(j,state.play,state.auto)
}
function select(id,run=false){
 const old=PROGRAMME.findIndex(s=>s.id===id),video=REELS.findIndex(s=>s.id===id);
 if(video>=0)visit(video,run,false,REELS);
 else visit(Math.max(0,old),run,false,PROGRAMME)
}
for(let id of ['audio','archive']){
 const m=$(id);
 m.addEventListener('ended',()=>{if(state.play&&media()===m)finish()});
 m.addEventListener('error',()=>{if(media()!==m)return;
  if(id==='audio'){state.silent=true;announce('한국어 번역만 표시합니다.')}
  else{pause();announce('재생할 수 없는 경우 다음 장소로 이동해 주세요.')}
 })
}

const YT_ORIGIN='https://www.youtube-nocookie.com';
let vidPlaying=false,filmOnline=false,filmTimer=0,listenTimer=0,sessionVideo=false;
function vid(action,args=[]){
 const w=$('watch')?.contentWindow;if(!w)return;
 w.postMessage(JSON.stringify(action==='listen'?{event:'listening',channel:'widget',id:'watch'}:{event:'command',func:action,args,channel:'widget',id:'watch'}),YT_ORIGIN)
}
function unloadFilm(){
 clearTimeout(filmTimer);clearInterval(listenTimer);vidPlaying=false;filmOnline=false;sessionVideo=false;sub=SHSubtitles.init();$('mount').replaceChildren()
}
function failClip(){
 if(!isFilm()||vidPlaying)return;
 const c=scene().clip;clearInterval(listenTimer);clearTimeout(filmTimer);
 if(state.auto&&state.play){
  let next=state.photoReturn;visit(next,true,true,PROGRAMME);toast('영상 자동 재생을 기다리지 않고 사진 산책으로 이어갑니다.');return
 }
 pause();announce('재생되지 않으면 원본을 열어 보세요.');
 if(!$('watch'))$('mount').innerHTML='<div class="unavailable">'+external(filmLink(c),'YouTube 원본에서 보기','soft')+'</div>'
}
function armFilmTimeout(){clearTimeout(filmTimer);filmTimer=setTimeout(()=>{if(!isFilm()||vidPlaying)return;if($('watch')){announce('원본 영상의 재생 버튼을 눌러 주세요.');if(!sessionVideo){setText('ko','');sub.mask=true}return}failClip()},22000)}
function loadFilm(run){
 if(location.protocol==='file:'||!navigator.onLine){failClip();return}
 let frame=document.createElement('iframe');
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; gyroscope; accelerometer; web-share';frame.setAttribute('allowfullscreen','');
 frame.referrerPolicy='strict-origin-when-cross-origin';frame.title=film().label;frame.id='watch';
 const u=new URL(YT_ORIGIN+'/embed/'+film().id);
 u.search=SHSubtitles.params(film(),run);
 frame.src=u.href;frame.addEventListener('load',()=>{vid('listen');vid('addEventListener',['onError']);vid('addEventListener',['onStateChange'])},{once:true});
 $('mount').replaceChildren(frame);listenTimer=setInterval(()=>vid('listen'),700);armFilmTimeout()
}
window.addEventListener('message',e=>{
 if(e.source!==$('watch')?.contentWindow||!isFilm()||![YT_ORIGIN,'https://www.youtube.com'].includes(e.origin))return;
 let data;try{data=typeof e.data==='string'?JSON.parse(e.data):e.data}catch{return}
 if(!data)return;
 if(data.event==='onError'||data.info?.error){vidPlaying=false;failClip();return}
 if(['onReady','initialDelivery'].includes(data.event)){
  clearInterval(listenTimer);vid('addEventListener',['onStateChange']);vid('addEventListener',['onError']);vid('addEventListener',['onPlaybackRateChange']);if(state.play){if(sub.waitFor!==null)vid('seekTo',[film().start+state.t,true]);vid('playVideo')}
 }
 if(SHSubtitles.update(sub,data))filmCaption();
 if(data.event==='onPlaybackRateChange'&&Number(data.info)>0)sub.rate=Number(data.info);
 const ps=data.event==='onStateChange'?data.info:data.info?.playerState;
 if(ps===1){
  if(dragScrub||document.hidden||$('drawer').open){vid('pauseVideo');return}
  clearTimeout(filmTimer);clearInterval(listenTimer);filmOnline=true;
  if(!vidPlaying){
   vidPlaying=true;sessionVideo=true;
   if(!state.play){state.play=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
   if(sub.waitFor===null)sub.initial=false;
   toolbar();announce(film().lines?'한국어 대사 · 자막 버튼으로 전환':'원본 현장음')
  }
 }else if(ps===2){
  vidPlaying=false;if(state.play&&!dragScrub&&sessionVideo&&state.t<scene().duration-.4){state.play=false;state.auto=false;cancelAnimationFrame(raf);toolbar()}
 }else if(ps===3||ps===-1){vidPlaying=false}
 else if(ps===0&&sessionVideo){vidPlaying=false;finish();return}
 const sec=data.info?.currentTime;
 if(!dragScrub&&typeof sec==='number'&&(vidPlaying||filmOnline&&ps!==-1)){
  const timed=SHSubtitles.receive(sub,film(),sec);
  if(timed!==null){
   if(timed>=scene().duration-.025&&vidPlaying){finish();return}
   const hidden=sub.mask;sub.mask=false;if(hidden||Math.abs(timed-state.t)>.014||cueIndex(timed)!==state.frame)renderTime(timed,hidden===true)
  }else if(sec<film().start-.1){sub.initial=false;setText('ko','');sub.mask=true}
 }
});
function closeDrawer(){if($('drawer').open)$('drawer').close()}
function drawer(title,content){
 pause();setText('drawerName',title);$('sheet').innerHTML=content;
 if(!$('drawer').open)$('drawer').showModal();
 $('sheet').scrollTop=0;$('drawer').scrollTop=0;$('close').focus({preventScroll:true})
}
const openAction=(key,txt,cls='fbutton')=>act('open:'+key,txt,cls);
function stopCard(s,i,mode='open'){
 const mark=s.type==='archive'?'무성 필름':s.type==='audio'?'중국어 · 한국어 번역':s.type==='video'?(FILMS[s.clip].lines?'한국어 대사 · ':'현장음 · ')+s.address:s.type==='pano'?'360° 자유 보기':s.address;
 const picture=s.type==='archive'?'<img src="riverPoster.jpg" alt="">':thumb(s.poster);
 return act(mode+':'+s.id,picture+'<span><small>'+pad(i+1)+'　'+esc(mark)+'</small><b>'+esc(s.title)+'</b></span><time>'+clock(s.duration)+'</time>','stopRow'+(scene().id===s.id?' chosen':''))
}
function sections(){
 drawer('여행 순서','<div class="buttonbar">'+act('videos','한국어 대사와 거리 영상','fbutton')+act('map','1기 동네 지도','fbutton')+'<a class="fbutton" href="index.html#story">이야기 여행</a></div><div class="jumpBar">'+openAction('mart','1004마트')+openAction('gate','1기 정문')+openAction('1937','1937년 필름')+openAction('jingan','중국어 원음')+openAction('bund','360° 야경')+'</div>'+PROGRAMME.map((s,i)=>((i===0||s.chapter!==PROGRAMME[i-1].chapter)?'<h3>'+esc(s.chapter)+'</h3>':'')+stopCard(s,i)).join('')+'<p class="fine">자동 산책은 기본 속도로 약 '+mins(PROGRAMME.reduce((a,v)=>a+v.duration,0))+'입니다. 영상은 별도로 열 수 있습니다.</p>')
}
function routes(){
 const j=scene().route==='home'?scene().number:0;
 drawer('금수강남 1기와 천사마트','<div class="fMap">'+mapSVG(j,'panel')+'</div><div class="fine">'+external(SOURCES.osm[1],'© OpenStreetMap contributors · ODbL','')+'</div><p>정문과 상가 표식은 주소가 가리키는 일대예요. 길과 단지 경계는 공개 지도, 점선은 산책 순서입니다.</p><div class="jumpBar">'+homeII.map(s=>openAction(s.id,s.tag)).join('')+'</div><h3>상하이저널에서 찾은 장소</h3><p>1기 정문 건너편 티엔차이 29호, 정문 아래 이브자리 118호, 상가 안쪽 북코리아 60농 21호, 천사마트 193호가 기록에 남아 있어요.</p>'+refs('first,tea,evezary,shop21,mart,firstMap')+act('videos','관련 영상 보기','fbutton'))
}
function clips(){
 const focus=isFilm()?scene().clip:(scene().film??3),items=REELS.slice().sort((a,b)=>Number(focus===b.clip)-Number(focus===a.clip));
 drawer('영상으로 걷는 상해','<p>한인촌에 도착한 두 사람을 따라 김치를 사러 가 보세요. 영어 대화와 난징둥루 설명은 한국어로 옮겼어요. 원본의 한국어 자막이 보이면 아래 ‘자막’으로 한쪽만 볼 수 있습니다.</p><div class="buttonbar">'+act('chain',I('play',16)+'6구간 이어 걷기','fbutton main')+openAction('1937','1937년 무성 필름')+'</div>'+items.map((s,i)=>stopCard(s,i,'watch')+external(filmLink(s.clip),'전체 영상 · '+s.address+'  '+(FILMS[s.clip].year||''),'source')).join('')+'<p>영상 5편에서 고른 여섯 구간입니다. 현장음 구간의 주변 대화는 따로 번역하지 않았습니다. 휴대폰에서 자동 재생이 막히면 영상의 재생 버튼을 누르거나 원본을 열어 주세요.</p>')
}
function detail(pic){
 const s=scene(),p=pic?PICS[pic]:null;
 if(isFilm()){drawer(s.title,external(filmLink(s.clip),s.address+' · YouTube 전체 영상','fbutton')+'<p>'+esc(s.more)+'</p>'+act('videos','다른 영상','fbutton'));return}
 const original=s.type==='audio'||s.type==='archive';
 let imageRef=p?'<div class="frameRef">'+thumb(pic,'',false)+'<b>'+esc(picNote(pic))+'</b><p>'+esc(p.author)+' · '+(p.link?external(p.link,p.license,''):esc(p.license))+'</p>'+(p.src?external(p.src,'자료 원본과 이용 조건'):'')+'</div>':'';
 drawer('이 장면의 기록',imageRef+'<p>'+esc(s.more)+'</p>'+(original?'<p class="fine">'+(isMusic()?'TimShi와 중국어 위키백과 기여자의 원어 녹음을 발췌해 AAC로 변환했습니다. 한국어 번역도 CC BY-SA 3.0입니다.':'John Kees가 공개한 필름을 휴대폰용 MP4로 변환했습니다. 화면 해설과 변환본도 CC BY-SA 3.0입니다.')+'</p>':'')+refs(s.sources)+'<div class="buttonbar">'+act('credits','전체 출처','fbutton')+act('course','여행 순서','fbutton')+'</div>')
}
function transcript(){
 if(isFilm()){
  const f=film(),s=scene();
  const src=external(filmLink(s.clip),f.by+' · 전체 영상','fbutton');
  let body='<p>'+esc(f.about)+'</p>';
  if(f.lines)body+='<p class="fine">시각은 원본 기준입니다. 대사를 누르면 그 장면부터 재생합니다.</p>'+s.frames.map((o,j)=>o.text?act('cue:'+j,'<time>'+SHSubtitles.format(f.start+o.at)+'</time><span>'+esc(o.text)+'</span>','cueRow'+(j===state.frame?' chosen':'')):'').join('');
  else body+='<p>대사가 있는 영상을 보려면 한인촌 도착이나 1004마트 장보기를 골라 보세요.</p>';
  drawer(s.title,body+'<div class="buttonbar">'+act('videos','다른 영상','fbutton')+src+'</div>');return
 }
 const s=scene();drawer(s.title,'<p>'+esc(s.more)+'</p>'+s.frames.map((o,j)=>act('cue:'+j,'<time>'+clock(o.at)+'</time><span>'+esc(o.text)+(o.term?'<small>'+esc(o.term)+'</small>':'')+'</span>','cueRow'+(j===state.frame?' chosen':''))).join('')+(s.sources?refs(s.sources):external(filmLink(s.clip),s.address)))
}
function info(){
 drawer('상해 액자 산책','<p>위쪽의 자동 산책을 누르면 이곳부터 다음 장소까지 이어집니다. 아래 재생은 한 장소만 봅니다. 막대를 움직이면 해설과 화면이 함께 이동합니다.</p><div class="buttonbar">'+act('map','동네 지도','fbutton')+act('videos','거리 영상','fbutton')+act('credits','출처와 이용 조건','fbutton')+'</div><h3>원음과 한국어 자막</h3><p>영상 속 한인촌 도착과 1004마트 장보기, 난징둥루 산책은 영어 대사에 맞춰 아래에 한국어가 나옵니다. ‘자막’ 버튼은 아래 번역과 원본 자막을 바꿉니다. 난징시루에서는 2008년의 중국어 원음을 들으며 번역을 읽습니다. 1937년 영상은 무성입니다. 일반 사진에서는 한국어로 작성한 산책 해설을 표시합니다. 듣기는 기기에 한국어 음성이 있을 때 작동합니다.</p><h3>거리와 시간</h3><p>주민과 대화하는 장면은 별도 이야기 여행에 있습니다. 기존 기사의 마트와 단지 위치를 공개 지도에 연결하고, 정문 사진 대신 주변 풍경과 주소를 씁니다. 사진첩에 파일을 저장하거나 위치를 요청하지 않습니다.</p><div class="buttonbar"><a class="fbutton" href="index.html#home">한인촌 산책판</a><a class="fbutton" href="index.html#story">인물과 대화</a></div>')
}
function credits(){
 let images=[...new Set(PROGRAMME.flatMap(s=>s.frames.map(f=>f.pic)).filter(k=>k&&!PICS[k].map))];
 drawer('공개 원본과 이용 조건','<p>사진은 휴대폰 해상도에 맞게 축소하거나 화면 안에서 확대해 보여 줍니다. CC BY-SA 자료의 변경분은 표시된 원본과 같은 조건입니다.</p><h3>중국어 녹음과 16㎜ 필름</h3><p>TimShi와 중국어 위키백과 기여자의 녹음 앞부분 66.6초를 AAC로 변환하고 한국어로 번역했습니다. John Kees가 공개한 1937년 가족 영상을 MP4로 변환해 장면 해설을 덧붙였습니다. 해당 번역과 해설은 원본과 같은 CC BY-SA 3.0입니다.</p>'+refs('jinganSound,jinganSource,film1937,bysa3')+'<h3>거리 사진과 파노라마</h3>'+images.map(k=>{let p=PICS[k];return '<div class="picItem">'+external(p.src,picNote(k))+'<span>'+esc(p.author)+' · '+(p.link?external(p.link,p.license,''):p.license)+'</span></div>'}).join('')+'<h3>영상을 제공한 제작자</h3>'+FILMS.map((f,i)=>external(filmLink(i),f.by+' · '+f.label)).join('')+'<h3>지역·역사 자료와 지도</h3>'+refs(Object.keys(SOURCES).filter(k=>!['jinganSound','jinganSource','film1937','bysa3'].includes(k)).join(','))+'<p>도로·단지 데이터 © OpenStreetMap contributors, ODbL 1.0. 동경 121.3674°, 북위 31.17355°에서 동·남쪽 거리로 가공했습니다.</p><div class="sources"><a href="minhang.js" target="_blank" rel="noopener">가공한 지도 데이터</a><a href="OFL.txt" target="_blank" rel="noopener">Pretendard · 길형진, SIL OFL</a></div>')
}
function endScreen(){
 const show=isFilm();drawer(show?'영상 산책을 마쳤어요':'상해에서 보낸 하루','<p>다시 천사마트 앞에서 만나거나, 그때 그 거리를 걸어간 사람들의 이야기를 골라 보세요.</p><div class="buttonbar">'+openAction('mart','1004마트로')+act('course','여행 순서','fbutton')+act('videos','영상 산책','fbutton')+'<a href="index.html#story" class="fbutton main">이야기 여행</a></div>')
}

const on=(id,fn)=>$(id).addEventListener('click',fn);
on('toLine',()=>{
  if(!isFilm()||!film().lines)return;
  const f=film(),row=f.lines.find(([at])=>at>state.t+f.start+.28)||f.lines[0];
  seek(row[0]-f.start,true)
 });
$('moreReels').addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(el&&isFilm())select(el.dataset.act.split(':')[1],true)});
on('close',closeDrawer);on('details',info);on('script',transcript);on('course',sections);
on('prev',()=>nextStop(-1));on('next',()=>nextStop(1));
on('photoPrev',()=>frameJump(-1));on('photoNext',()=>frameJump(1));
on('immerse',()=>scene().film===0?select('watch0',true):scene().type==='pano'?select('watch3',true):clips());
on('mediaMode',()=>isFilm()?visit(state.photoReturn,false,false,PROGRAMME):scene().route==='home'?routes():clips());
on('credit',()=>detail(nowCue().pic));
on('play',()=>{if(state.play){pause();announce('멈춤')}else{state.silent=false;play(false)}});
on('flow',()=>{if(state.auto){pause();announce('자동 산책을 멈췄어요')}else if(state.play){state.auto=true;toolbar();announce('자동 산책 중')}else play(true)});
on('archive',()=>state.play?pause():play(false));
on('rewind',()=>seek(Math.max(0,state.t-10)));
on('fit',()=>{
 state.fit=!state.fit;document.body.classList.toggle('big',state.fit);setPressed('fit',state.fit);
 $('fit').querySelector('i').innerHTML=I(state.fit?'shrink':'expand');
 $('fit').title=state.fit?'사진 채우기':'사진 전체 보기';$('fit').setAttribute('aria-label',$('fit').title);gallery.draw();
});
on('full',async()=>{
 const set=v=>{setPressed('full',v);$('full').querySelector('i').innerHTML=I(v?'shrink':'expand');$('full').title=v?'전체 화면 닫기':'액자 전체 화면';$('full').setAttribute('aria-label',$('full').title)};
 try{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(!document.documentElement.requestFullscreen)throw Error();
  await document.documentElement.requestFullscreen();set(true)
 }catch{const value=document.documentElement.classList.toggle('wideFrame');set(value);if(value)toast('브라우저 크기에 맞춰 액자를 넓혔어요.')}
});
document.addEventListener('fullscreenchange',()=>{const v=!!document.fullscreenElement;setPressed('full',v);$('full').querySelector('i').innerHTML=I(v?'shrink':'expand');$('full').title=v?'전체 화면 닫기':'액자 전체 화면';$('full').setAttribute('aria-label',$('full').title)});
on('speed',()=>{if(isFilm()){
  if(!film().lines){clips();return}
  toast(SHSubtitles.cycle(film(),sub));filmCaption();captionMode();return
 }const rates=[1,1.25,1.5,2,.75];state.rate=rates[(rates.indexOf(state.rate)+1)%rates.length];if(media())media().playbackRate=state.rate;toolbar()});
on('both',()=>{
 if(isMusic()){state.bilingual=!state.bilingual;toolbar();return}
 if(isFilm()){window.open(filmLink(scene().clip),'_blank','noopener');return}
 state.tts=!state.tts;if(!state.tts){talkOff();toast('한국어 해설을 껐어요.')}else if(state.play)talk();else play(false);toolbar()
});
$('scrub').addEventListener('pointerdown',()=>{wasPlaying=state.play;autothread=state.auto;dragScrub=true;pause(true)});
$('scrub').addEventListener('input',e=>seek(+e.target.value,false));
function endDrag(){if(!dragScrub)return;dragScrub=false;if(wasPlaying&&state.t<scene().duration)play(autothread);wasPlaying=false}
$('scrub').addEventListener('change',endDrag);$('scrub').addEventListener('pointerup',endDrag);$('scrub').addEventListener('pointercancel',endDrag);
$('drawer').addEventListener('click',e=>{
 let el=e.target.closest('[data-act]');
 if(!el){if(e.target===$('drawer')){let box=e.target.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeDrawer()}return}
 const [a,v,j]=el.dataset.act.split(':');
 if(a==='open')select(v);
 if(a==='jump')select(homeII[+j].id);
 if(a==='map')routes();if(a==='course')sections();if(a==='videos')clips();if(a==='credits')credits();
 if(a==='watch')select(v,true);
 if(a==='chain')visit(0,true,true,REELS);
 if(a==='cue'){closeDrawer();seek(scene().frames[+v].at);if(isFilm()||isMusic()||isArchive())play(false)}
});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.code==='Space')&&e.target.classList.contains('mapJump')){e.preventDefault();select(homeII[+e.target.dataset.act.split(':')[2]].id);return}
 if($('drawer').open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,a'))return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();let d=e.key==='ArrowLeft'?-1:1;if(scene().type==='pano'){pause();panoView.move(-d*44,0)}else frameJump(d)}
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();state.play?pause():play(false)}
});
function loadHash(){
 let id=location.hash.slice(1)||new URLSearchParams(location.search).get('start')||'',n=PROGRAMME.findIndex(s=>s.id===id);
 if(['films','map','course'].includes(id)){visit(0);({films:clips,map:routes,course:sections})[id]();return}
 if(id.startsWith('watch')){select(id);return}
 visit(Math.max(0,n),false,false,PROGRAMME)
}
window.addEventListener('hashchange',loadHash);
window.addEventListener('pagehide',()=>pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else panoView.draw()});
loadHash();
