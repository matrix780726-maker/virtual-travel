'use strict';
/* All times below are absolute seconds on the original player timeline.
   Only the selected spoken passages have a Korean dialogue track. Empty
   intervals deliberately clear the line between utterances. */
const SHSubtitles=(()=>{
 const market=FILMS[0],road=FILMS[3];
 Object.assign(market,{start:279,stop:344,tag:'장보기 · 한국어 대사',lines:[
  [279,280.35,'다 먹고 이만큼 남았네요.'],
  [280.35,281.58,'정말 맛있었어요.'],
  [281.58,285.2,'이제 바로 옆에 있는 한국 마트로 갈 거예요.'],
  [290.45,292,'자, 우리 지금 어디 있죠?'],
  [292.12,294.82,'천사마트 안에 들어왔어요.'],
  [310.2,312.85,'이러려고 한국 마트까지 오는 거죠.'],
  [312.85,314.85,'벽 한 면이 다 김치예요!'],
  [322.22,324.16,'그래서 결국 뭘 샀어요?'],
  [324.16,325.55,'김치요!'],
  [325.55,327.75,'제 가방에 넣었어요.'],
  [329.06,331.18,'오늘 누가 제일 신났을까요?'],
  [331.48,332.95,'글로리아요.'],
  [333.8,338.1,'이 한국식 치킨 가게, 정말 맛있어 보여요.'],
  [338.1,341.45,'한국 마트 바로 옆에 있어요.'],
  [341.9,343.95,'언제 한번 먹어 봐야겠어요.']
 ]});
 Object.assign(road,{start:0,stop:58,tag:'360° · 한국어 대사',lines:[
  [1,3,'안녕하세요. 오늘은 이걸 들고 왔습니다.'],
  [3,6.15,'제 360도 카메라, 인스타360 X4예요.'],
  [6.15,10.85,'지금 제가 서 있는 이곳이 바로'],
  [10.85,15,'난징둥루 보행자 거리 앞입니다.'],
  [16,17.9,'길 건너편을 한번 보세요.'],
  [17.9,21.3,'이쪽으로 건너오려는 사람이 정말 많죠?'],
  [21.3,24.6,'아마 와이탄으로 가는 길일 거예요.'],
  [24.6,27.9,'저쪽으로 가는 사람도 엄청나네요.'],
  [27.9,31.6,'사실 저도 저쪽에 서 있어야 할 것 같아요.'],
  [31.6,35.8,'여기서 건너면 저 인파를 거슬러 가야 하거든요.'],
  [35.8,38.5,'그러고 싶진 않은데 말이죠.'],
  [39,41.75,'이번엔 5.7K로 찍고 있어요.'],
  [41.75,46.6,'와이탄에서는 8K에 초당 30프레임으로 찍었죠.'],
  [46.6,50.95,'감도는 ISO 400, 셔터는 자동이었어요.'],
  [51,54.5,'이번에는 5.7K로 찍은 다음에'],
  [54.5,58,'나중에 화면 구도를 다시 잡아 보려고요.']
 ]});
 FILMS.push({...market,start:144,stop:204,label:'한인촌에 도착한 두 사람',tag:'한인촌 · 한국어 대사',lines:[
  [144,146.9,'자, 코리아타운에 도착했어요.'],
  [146.9,150.15,'조금 꾀를 부렸죠. 환승역을 잘못 찾아가서요.'],
  [150.15,153.7,'그래서 그냥 택시 타자고 했죠.'],
  [154,157.1,'택시로 한 20분 걸렸나?'],
  [157.1,160.05,'네. 요금은 40이었어요. 40.'],
  [160.05,164.95,'달러로 치면… 거의 7달러네요.'],
  [164.95,168,'여태 탄 택시 중에 제일 비쌌어요.'],
  [168,170.5,'그런데 벌써 한국…'],
  [178,181.15,'한국 마트 가기 전에 밥부터 먹기로 했어요.'],
  [181.15,185.9,'저희가 보고 온 건 CNN 트래블 기사예요.'],
  [185.9,191,'상하이 코리아타운의 맛집 여덟 곳을 소개했죠.'],
  [191,194.3,'전 맨 위 세 곳 중 하나에 가 보고 싶었어요.'],
  [194.3,197.2,'최종 선택은 팀에게 맡겼는데요.'],
  [197.2,199,'한국식 고기구이를 골랐어요.'],
  [199,201.5,'역시 정석이죠. 잘 골랐어요.'],
  [201.5,204,'실패할 리가 없죠. 그럼요.']
 ]});
 FILMS[4].tag='한인촌 현장';
 const order=[5,0,4,1,2,3];
 const modeNames=['자동','아래','원본'];
 const makeFrames=f=>{
  const a=[];
  function add(sec,text){let at=sec-f.start;if(at<0||sec>=f.stop)return;if(a.length&&a.at(-1).at===at)a.pop();a.push({at,pic:null,text,term:''})}
  add(f.start,'');
  if(f.lines)for(let [from,to,text] of f.lines){add(from,text);add(to,'')}
  return a
 };
 for(const f of FILMS){
  f.stop??=f.start+60;f.duration=f.stop-f.start;
  f.frames=makeFrames(f);
  f.about=f.lines?'원음은 제작자의 영상에서 재생합니다. 영어 자동 자막과 원음을 바탕으로 대화를 한국어로 옮겼습니다. 말이 없을 때는 대사도 쉬어요.':'현장 소리 위주의 거리 기록입니다. 원본의 한국어 자막을 요청합니다. 식별하기 어려운 주변 대화는 옮기지 않았어요.';
 }
 function init(){return {preference:0,native:false,known:false,rate:1,initial:false,stamp:0,seconds:0,waitFor:null}}
 function update(s,packet){
  let d=packet?.info;if(!d||typeof d!=='object')return false;
  if(d.playbackRate>0&&d.playbackRate<=4)s.rate=d.playbackRate;
  // When the player volunteers a current track, honour its selected
  // language. This is an optional hint, not a cross-origin DOM read.
  const c=d.captions||d.caption;
  let track=c?.track??d.captionTrack;
  if(track===undefined&&c&&Object.hasOwn(c,'track'))track=null;
  if(track===undefined)return false;
  const lang=track?.translationLanguage?.languageCode||track?.languageCode||track?.language||'';
  const current=/^ko(?:[-_]|$)/i.test(lang)&&c?.enabled!==false;
  let change=s.native!==current;s.native=current;s.known=true;return change
 }
 function nativeOnly(f,s){return s.preference===2||s.preference===0&&s.native}
 function label(f,s){
  if(!f.lines)return '현장음 · 원본 자막';
  if(nativeOnly(f,s))return s.native?'한국어 · 영상 안의 자막':'원본 자막';
  return '영어 원음 · 한국어 대사'
 }
 function text(f,s,at){
  if(nativeOnly(f,s)||at<0||at>=f.duration||!f.lines)return '';
  const t=f.start+at;
  return f.lines.find(l=>t>=l[0]-.00001&&t<l[1]-.00001)?.[2]||''
 }
 function cycle(f,s){
  if(!f.lines)return '원본에 자막이 있다면 영상의 CC에서 언어를 선택할 수 있어요.';
  s.preference=(s.preference===0?(s.native?1:2):s.preference===1?(s.native?2:0):(s.native?0:1));
  return ['자동 · 원본에 한국어가 없을 때 아래에 표시합니다.','아래 자막 · 원문에 맞춰 한국어 대사를 표시합니다.','원본 자막 · 아래 번역을 숨겼어요. 다시 누르면 바뀝니다.'][s.preference]
 }
 function format(t){let n=Math.floor(t);return (n>3599?Math.floor(n/3600)+':':'')+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function params(f,play){
  return new URLSearchParams({origin:location.origin,start:f.start,end:f.stop,controls:1,autoplay:play?1:0,rel:0,enablejsapi:1,playsinline:1,hl:'ko',cc_lang_pref:'ko',cc_load_policy:1}).toString()
 }
 function resetClock(s,t,wait=false){s.stamp=performance.now();s.seconds=t;s.initial=true;s.waitFor=wait?t:null}
 function receive(s,f,sec){
  if(typeof sec!=='number'||!Number.isFinite(sec)||sec<f.start-.1)return null;
  let t=sec-f.start;
  if(s.waitFor!==null&&performance.now()-s.stamp<1300&&Math.abs(s.waitFor-t)>1.25)return null;
  resetClock(s,t);return t
 }
 function follow(s){
  // Interpolate only between nearby player messages. An ad, stalled
  // connection or a hidden tab cannot advance a full caption track.
  if(!s.initial)return null;
  return s.seconds+Math.min(520,Math.max(0,performance.now()-s.stamp))*.001*s.rate;
 }
 return {order,init,update,label,text,cycle,modeNames,params,format,receive,resetClock,follow,nativeOnly}
})();