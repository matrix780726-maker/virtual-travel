# 산탄드레아 · 집과 주막 사이

[3D 골목을 걷기](SantAndrea09.html) · [UE 5.9 영상 30초](SantAndrea09_UE59.mp4) · [한글 자막](SantAndrea09_UE59.ko.srt) · [웹 자막](SantAndrea09_UE59.ko.vtt) · [여섯 장면](shots.jpg) · [전후 비교](comparison.jpg) · [검증 기록](verification.json)

![마을 한쪽에서 바라본 스코페티 길](cover.jpg)

## 길 건너 앞치마를 두른 사람

[HTML](SantAndrea09.html) 하나를 내려받아 Chrome으로 엽니다. **주막까지 걷기**를 누르면 마키아벨리의 집 앞에서 길 건너 주막으로 향합니다. 길 가까이 서 있는 [방랑자](wanderer.jpg)의 뒤를 지나 [식당 주인](inn.jpg)에게 다가가 보세요. 지하에 난 길과 손님 이야기를 들을 수 있습니다. ‘길 위의 편지’에서는 마키아벨리가 적은 하루를 읽습니다.

드래그로 주위를 둘러보고 왼쪽 원판을 밀어 걷습니다. 키보드는 WASD 또는 방향키, R은 출발점, M은 지도, H는 도움말입니다. 화면의 30초 둘러보기는 현재 기기에서 다시 그립니다. 원래 촬영한 모습은 [UE 영상](SantAndrea09_UE59.mp4)에서 보세요. 인터넷 연결은 기관 링크를 열 때 필요합니다.

## 길 위에서 참고한 기록

- [산카시아노 시의 마을 안내](https://www.comune.san-casciano-val-di-pesa.fi.it/vivere-il-comune/luoghi/san-casciano-val-di-pesa-0)는 마키아벨리의 집을 비아 스코페티 64번지로 소개합니다. 집과 길 건너 주막을 잇는 통로 이야기는 [토스카나주 안내](https://www.regione.toscana.it/-/casa-machiavelli-san-casciano)를 참고했습니다.
- 편지의 바탕은 [토스카나 지역의회 수록본 136쪽](https://www.consiglio.regione.toscana.it/upload/eda/pubblicazioni/pub4014.pdf#page=136)입니다. 1513년 12월 10일 베토리에게 적은 일과를 한국어로 풀어 썼습니다. 지금 식당 주인과 주고받는 말은 창작입니다.
- 지형과 도로·건물의 기본 배치에 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ODbL 및 Regione Toscana DTM 10 m [CC BY 3.0 IT](https://creativecommons.org/licenses/by/3.0/it/)를 썼습니다. 200m 사방의 지형을 2m 간격으로 보간하고 건물 13동과 도로 10구간을 배치했습니다. 벽의 마감, 빛, 식생과 가구는 해석해 만들었습니다. 이 동선은 길 안내나 안전한 횡단 지점으로 사용할 수 없습니다.
- 뒷모습의 구도는 [함부르크 미술관의 《안개 바다 위의 방랑자》](https://online-sammlung.hamburger-kunsthalle.de/de/objekt/HK-5161)를 참고했습니다. 가상 인물 Lorenzo의 MetaHuman 프리뷰에서 체형과 머리 뒤 일부를 활용하고 짙은 외투와 지팡이를 제작했습니다. 앞얼굴이나 표정 연기를 보여주지 않습니다.
- 골목의 영상은 실제 UE 장면을 따로 촬영한 렌더입니다. 소리는 발소리, 종과 새를 합성해 구성했습니다. [Three.js](https://threejs.org/) 기반 브라우저판과 UE의 조명, 그림자, 물체 수에는 차이가 있습니다.

## 어떻게 확인했나

UE 5.9.0에서 키와 마우스 이벤트를 엔진 입력 경로에 전달해 왕복했습니다. 기준 동선은 9.8489m입니다. 목표와 도착 위치의 차이는 2.4mm, 출발점으로 돌아온 뒤 27.0mm였습니다. 두 건물의 외벽과 98m 경계를 확인했습니다. 방랑자의 뒷모습과 5페이지의 대화도 검사했습니다.

이 PC의 실시간 30초 재생에서 같은 화면 설정으로 대역은 720개 카메라 위치 중 690개, 완성 인물은 650개가 표시됐습니다. 첨부한 영상은 **행마다 저장을 기다려 촬영**했습니다. 1920×1080, 24fps, 6개 장면에서 각각 120장입니다. 720장 모두 카메라 표와 비교했고, 인코딩 뒤 다시 읽어 중복 프레임이 없음을 확인했습니다.

[검증 파일](verification.json)의 `film`은 PC에 보존한 55,058,875바이트 원본입니다. `filmGitHub`는 같은 원본 PNG에서 압축한 27,573,392바이트 공유판입니다. 해상도, 길이, 프레임 수와 오디오 길이는 같습니다. 두 파일을 프레임별로 비교한 평균 SSIM은 0.98172입니다. 휴대폰 크기와 터치는 PC Chrome으로 모의했습니다. 실제 휴대폰은 시험하지 않았습니다.
