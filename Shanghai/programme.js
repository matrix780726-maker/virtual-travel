'use strict';
Object.assign(SOURCES,{
 jinganSound:['TimShi · 징안쓰루 중국어 녹음, 2008년 10월 25일','https://commons.wikimedia.org/wiki/File:Zh-cn-spoken-wikipedia-Bubbling_Well_Road_(Shanghai)_paragraph_1-3.ogg'],
 jinganSource:['중국어 위키백과 기여자 · 당시의 문서 판본과 편집 이력','https://zh.wikipedia.org/w/index.php?oldid=8405408'],
 film1937:['John Kees 소장 · 1937년 상하이 16㎜ 필름','https://commons.wikimedia.org/wiki/File:1937_Shanghai,_China_VP8.webm'],
 bysa3:['크리에이티브 커먼즈 저작자표시-동일조건변경허락 3.0','https://creativecommons.org/licenses/by-sa/3.0/']
});
const C=(at,pic,text,term='',focus=50)=>({at,pic,text,term,focus});
const JINGAN={
 id:'jingan',title:'난징시루의 옛 이름',chapter:'난징시루',type:'audio',duration:66.6,poster:'spring1902',address:'静安寺路  ·  南京西路',sources:'jinganSound,jinganSource,bysa3',
 more:'2008년 공개된 중국어 위키백과의 징안쓰루 문서 낭독 중 첫 66.6초입니다. 한국어는 원음에 맞춰 번역하고 다듬었습니다. 중국어 버튼으로 지명과 핵심어를 볼 수 있어요. 해설 속 연도와 길이는 이 판본의 서술을 따릅니다.',
 frames:[
 C(0,'spring1902','상하이의 징안쓰루.','静安寺路 · 上海'),
 C(2.48,'spring1902','자유 백과사전 위키백과에서 전합니다.','维基百科'),
 C(7,'nypl','징안쓰루는 상하이의 난징시루를 1862년부터 1945년까지 부르던 이름입니다.','静安寺路 · 南京西路'),
 C(15.38,'wellplate','처음에는 상하이 공동조계가 경계 밖으로 낸 초기 도로 가운데 하나였죠.','越界筑路'),
 C(20.27,'wellplate','정식으로 조계에 편입된 뒤에는 서부를 동서로 가로지르는 큰길이 됐습니다.','上海公共租界'),
 C(26.46,'west','동쪽은 시짱루에서 시작해 난징루와 이어지고,','西藏路 · 南京路'),
 C(29.75,'jingtemple','서쪽은 오늘날의 옌안시루까지 뻗어 있었습니다.','延安西路'),
 C(32.8,'jingtemple','전체 길이는 3,866미터였습니다.','3,866 米'),
 C(36.25,'spring1902','첫째, 이 길의 역사입니다.','历史'),
 C(38.14,'spring1902','1862년 전만 해도 이 길 주변은 교외의 논이었습니다.','水稻田'),
 C(44,'nypl','장난의 다른 곳처럼 작은 물길이 무수히 얽혀 흘렀습니다.','江南 · 河浜'),
 C(49.3,'nypl','정성껏 일군 드넓은 농경지 곳곳에 마을이 자리 잡았죠.','村落'),
 C(54.6,'west','오늘날 스먼루 일대의 왕자서가 그 예입니다.','王家厍 · 石门路'),
 C(57.88,'spring1902','첫 번째 절, 교외로 경계를 넘어 길을 내다.','郊区越界筑路'),
 C(60.35,'spring1902','징안쓰루가 생긴 배경에는 두 가지 일이 있었습니다.','静安寺路'),
 C(63.55,'spring1902','외국인 거류민들의 경마와 태평천국 전쟁입니다.','赛马 · 太平天国')
 ]};
const FILM37={
 id:'1937',title:'1937년, 강에서 거리로',chapter:'옛 상해',type:'archive',duration:135.52,poster:'oldcity',address:'황푸강과 상하이 거리  ·  上海',sources:'film1937,bysa3',
 more:'존 키스가 공개한 가족 소장 16㎜ 필름으로 버지니아 맥패든과 벤 스토클리가 1937년에 찍었습니다. 무성 기록에 보이는 장면을 한국어로 설명합니다. 1931년의 이야기 여행과는 촬영 시점이 6년 다릅니다.',
 frames:[
 [0,'필름의 첫 자막에 촬영지와 해가 적혀 있습니다. 중국 상하이, 1937년.'],
 [2.86,'강과 도시가 한 화면에 들어옵니다. 먼 쪽의 높은 건물과 가까운 물가를 번갈아 보세요.'],
 [8.6,'배들이 가득합니다. 물길 하나를 남겨 두고 저마다 조금씩 다른 방향으로 머리를 두고 있죠.'],
 [14.6,'강 너머 지붕 위에 솟은 탑을 눈여겨보세요. 화면이 돌아가도 탑을 따라가면 방향을 놓치지 않아요.'],
 [24.32,'배 한 척의 옆모습이 가까이 잡힙니다. 낮은 지붕 밑과 뱃전에 사람들이 모여 있어요.'],
 [30.63,'수면이 보이지 않을 만큼 배가 붙어 있네요. 선체와 선체 사이의 가느다란 틈을 찾아보세요.'],
 [37.4,'사람과 짐이 오가던 물 위의 길입니다. 정박한 배 옆을 작은 배가 돌아 나갑니다.'],
 [44,'배가 지나간 자리에 물결이 남습니다. 한동안 그 자국만 따라가 봐요.'],
 [52.3,'배가 가까워집니다. 배에서 일어선 사람의 키로 크기를 가늠해 보세요.'],
 [58.4,'곧 물길에서 뭍으로 옮겨 갑니다. 배가 있던 자리를 발과 바퀴가 채웁니다.'],
 [63.86,'나무가 길에 그늘을 드리웁니다. 카메라와 같은 방향으로 가는 사람과 마주 오는 사람의 속도가 달라 보여요.'],
 [70.81,'화면 가장자리의 흰 담을 보세요. 담 위의 곡선 너머로 나무와 지붕이 드러납니다.'],
 [80.65,'긴 막대를 어깨에 메고 걷는 사람들이 다가옵니다. 걸음을 맞추는 두 사람의 발을 따라가 보세요.'],
 [86.6,'앞뒤로 사람이 서고 가운데에 자리가 있습니다. 먼 거리에서 보이던 실루엣이 눈앞을 지납니다.'],
 [93.45,'짧은 마주침입니다. 앞사람이 화면에서 빠져나가기도 전에 다음 사람이 보입니다.'],
 [101.33,'길 가장자리와 한가운데가 서로 다른 속도로 흘러갑니다. 바퀴와 발걸음이 한 길을 씁니다.'],
 [108.6,'짐을 나르는 사람 곁으로 작은 무리가 지나가요. 높은 벽 아래로 시선을 낮춰 보세요.'],
 [113.84,'나무 아래로 흰 무리가 지나갑니다. 길과 물가를 다시 한 번 이어 볼까요?'],
 [117.82,'멀리서 보면 많은 배도 작은 점이 됩니다. 강의 넓이가 이제야 실감 나요.'],
 [123.63,'필름의 끝은 하늘입니다. 조금 전까지 가득했던 거리의 움직임이 잦아듭니다.']
 ].map(([at,t])=>C(at,null,t))
};
const STOP_IDS={home:['mart','backdoor','gate','bookstore','hongquan','signs','bakery','jingting','street','home'],then:['office','nanking','post','uchiyama','luxun'],bund:['bund','peace','bridge','rain','huanghe','dinner']};
function district(r,chapter){
 return WALKS[r].stops.map((s,j)=>{
  let offset=0;
  const frames=s.frames.map(o=>{let result=C(offset,o.pic,o.text,'',o.focus);offset+=Math.max(8,Math.round(o.text.length*.147+1.45));return result});
  const re={...s,route:r,number:j,id:STOP_IDS[r][j],chapter,poster:frames[0].pic,duration:offset,type:frames[0].pic==='bund'?'pano':'photo',frames};
  return re
 })
}
const homeII=district('home','한인촌'),oldII=district('then','옛 상해'),nightII=district('bund','도심의 밤');
homeII[9].frames[2].text='다시 천사마트 앞입니다. 여기서 잠시 쉬어 가도 좋아요. 다음 액자부터는 시간을 거슬러 옛 상하이로 갑니다.';
oldII[0].frames[2].text='안창호는 그 시기 상하이에서 활동했습니다. 1931년 10월 상하이 교민단에서 한 일이 기록에 남아 있어요.';
oldII[4].frames[1].text='다시 불이 켜진 밤의 서점 앞입니다. 이번에는 1937년의 카메라에 남은 강과 거리의 움직임을 살펴볼게요.';
nightII[5].frames[1].text='한인촌의 약속으로 시작한 오늘 산책은 이 골목에서 마칩니다. 식탁에 마주 앉아 이야기하고 싶다면 ‘이야기 여행’을 열어 보세요.';
const PROGRAMME=[...homeII,...oldII,FILM37,JINGAN,...nightII];
const VIDEO_STOPS=FILMS.map((f,i)=>({
 id:'watch'+i,clip:i,type:'video',duration:f.duration,poster:['hong','kt2','plaza','nowNanking','kt4','hong'][i],chapter:f.tag,title:f.label,address:f.by,sources:'',more:f.about,frames:f.frames
}));
const REELS=SHSubtitles.order.map(i=>VIDEO_STOPS[i]);
