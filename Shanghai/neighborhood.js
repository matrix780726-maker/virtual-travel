'use strict';
Object.assign(SOURCES,{
 first:['상하이저널 · 1기 정문과 티엔차이 건너편 (2006)','https://shanghaibang.com/ne/ne0401/2006/08/24/794332/'],
 tea:['상하이저널 · 금수강남 앞 티엔차이 29호 (2007)','https://shanghaibang.com/ne/ne0401/2007/06/05/798826/'],
 evezary:['상하이저널 · 정문 아래 이브자리 118호 (2006)','https://shanghaibang.com/ne/ne0401/2006/09/26/794927/'],
 shop21:['상하이저널 · 1기 상가 북코리아 60농 21호 (2016)','https://shanghaibang.com/ne05/ne0503/2016/09/27/836838/'],
 gate:['상하이저널 · 진후이난루 1기 정문 출발 안내 (2026)','https://shanghaibang.com/ne/2026/06/04/1504560/'],
 firstMap:['OpenStreetMap · 陶然居, 锦绣江南一期 단지 경계','https://www.openstreetmap.org/way/390852879'],
 cindy:['낭만신디 · 진후이난루와 한인촌 기록 (2020)','https://www.youtube.com/watch?v=LTJ_VvCmz2g']
});
FILMS.push({id:'LTJ_VvCmz2g',label:'진후이난루와 한인촌',year:2020,by:'낭만신디 金粹暻',start:0,tag:'한국어 기록',urlTitle:'상하이 코리아타운 · 서울 야시장',cues:[
 '촬영자가 진후이난루와 홍췐루, 인팅루를 소개하는 2020년 6월의 기록입니다. 1기 정문에 한정된 영상은 아니에요.',
 '금수강남 1기와 천사마트를 오갈 때 어느 가게 앞에서 신호를 기다리셨나요?',
 '홍췐루 일대에 서울 야시장이라는 간판이 걸리고, 단오 연휴를 맞아 사람들이 찾아오던 무렵입니다.',
 '2006년의 한인 신문에는 금수강남 1기 정문을 출발 장소로 알리는 짤막한 공지도 실렸어요.']});
const landmarks={
 gateMap:['금수강남 1기 정문','정문 맞은편 · 티엔차이','2006 · 2007년 상하이저널','first,tea'],
 bedMap:['정문 아래 이브자리','진후이난루 118호','2006년 상하이저널','evezary'],
 bookMap:['1기 상가 북코리아','진후이난루 60농 21호','2016년 상하이저널','shop21'],
 martMap:['1004마트 금수강남점','진후이난루 193호','2012년 상하이저널','mart']
};
for(let [id,[caption]] of Object.entries(landmarks)) PICS[id]={map:true,caption,author:'© OpenStreetMap contributors',src:SOURCES.osm[1],license:'ODbL 1.0',link:'https://opendatacommons.org/licenses/odbl/1-0/',year:''};
const localStops=WALKS.home.stops;
WALKS.home.name='금수강남 1기와 한인촌';
WALKS.home.label='1004마트 · 금수강남 1기 · 홍췐루';
localStops[0].frames[0].text='“천사마트 앞에서 봐요.” 진후이난루 193호에서 만나 금수강남 1기 정문까지 다녀올까요? 지금 보이는 건 근처 홍췐루예요.';
localStops[0].frames[1]=F('martMap','금수강남점은 2006년에 문을 연 첫 번째 천사마트입니다. 진후이난루를 따라가면 금수강남 1기 정문이 나옵니다.');
localStops[0].frames[2]=F('hong','길 건너 둥근 건물에 보이는 건 G마트예요. 우리가 만난 천사마트는 2014년 장보기 영상으로도 찾아볼 수 있어요.',52);
localStops[0].sources+=',firstMap';
localStops[1].frames[2].text='일행이 도착했습니다. 손목에 걸친 봉지부터 서로 바꿔 드네요. “기억나? 1기 정문 앞에서 아침마다 버스 기다리던 거.”';
localStops.splice(2,0,
 STOP('금수강남 1기 정문','1기 정문','진후이난루  ·  锦绣江南一期',[452,-107],4,[
 F('gateMap','“티엔차이 건너편에서 아홉 시에 출발합니다.” 2006년 상하이저널의 모임 공지에 나온 장소가 바로 금수강남 1기 정문이에요.'),
 F('bedMap','기억을 더듬어 볼까요? 같은 해 신문에 실린 정문 아래 이불 가게는 이브자리. 주소는 진후이난루 118호였습니다.'),
 F('gateMap','지도에 陶然居라고 떠도 낯설어하지 마세요. 타오란쥐의 다른 이름이 바로 금수강남 1기입니다. 여기서 그때의 상가로 들어가 봐요.')
 ],'신문은 정문 맞은편의 중식당 티엔차이를 29호로, 정문 아래 이브자리는 118호로 소개합니다. 단지 경계와 도로는 공개 지도에 따르고, 옛 가게와 정문은 주소가 가리키는 일대로 표시했습니다.','first,tea,evezary,gate,firstMap'),
 STOP('1기 상가의 책방','1기 상가','북코리아  ·  金汇南路 60弄 21号',[554,-113],4,[
 F('bookMap','책 한 권 사려고 시내까지 갈 필요가 없었죠. 금수강남 1기 상가 안에 한국 책을 파는 북코리아가 있었습니다.'),
 F('bookMap','2016년 9월, 신간을 소개한 신문 맨 아래에 60농 21호라는 주소가 붙어 있어요. 중국어 주소 속 弄은 안쪽 골목으로 들어가는 길을 가리킵니다.'),
 F('kt7','산 책을 장바구니 맨 위에 얹고 다시 거리로 나옵니다. 사진은 인근 한인촌의 상가예요. 이번엔 홍췐루와 만나는 모퉁이로 갈까요?',47)
 ],'2016년 신문에 실린 점포 주소입니다. 지도 안의 책방 표식은 단지 안을 가리키며 가게의 정확한 좌표는 확인되지 않았습니다. 1기 내부 사진 대신 공개 지도로 위치를 살펴봅니다.','shop21,firstMap,cindy'));
localStops[2].frames[0].text='티엔차이 건너편에서 아홉 시에 만나던 사람들. 2006년 상하이저널의 모임 공지에 나온 출발 장소가 바로 금수강남 1기 정문이에요.';
for (const [i,t] of TALES['2008'].scenes.entries()) t.ref=[0,1,4,2,3,9][i];
TALES['2008'].scenes[3].loc='금수강남 1기 정문';
TALES['2008'].scenes[3].pic='gateMap';
TALES['2008'].scenes[3].aside='저우 아주머니와 1기 정문에 닿았다. 길 건너로 티엔차이가 보인다.';
TALES['2008'].scenes[4].pic='kt6';
TALES['2008'].scenes[4].loc='1기 상가에서 나온 길';
TALES['2008'].refs+=',first,tea,firstMap';
TALES['2008'].where='1004마트 · 금수강남 1기';
TALES['2008'].note='1기 정문과 티엔차이, 금수강남점의 주소와 모임 공지를 바탕으로 쓴 이야기입니다. 사진은 2022년 인근 거리, 지도는 1기 일대입니다.';
