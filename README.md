# AI 인용 탐정 — 이 제목, 발행해도 돼?

AI 답변을 인용해 글을 쓰는 사람이 발행 직전에 GenRank.com의 실제 인용 기록을 대조하고 과장된 제목을 직접 고쳐 보는 편집 교육 서비스입니다.

[공개 배포본에서 시작하기](https://ai-citation-detective.pages.dev/)

## 첫 미션

> “AI 두 곳이 8개 사이트에서 검증한 대구 카페”

숫자 8을 지우지 않고 제목을 고칠 수 있을까요? 서로 다른 도메인이 몇 개인지 예상하고, 두 답변의 인용 영수증에서 반복된 주소를 접어 보세요. 숫자에 맞는 단위를 고른 다음, 인용 기록으로 확인할 수 없는 표현을 지우면 교정한 제목이 완성됩니다.

기사 초안은 학습용으로 만든 가상 문장입니다. AI의 인용 기록으로 업체의 품질이나 판매량을 판단할 수 없습니다.

## 다섯 사건

측정 주 **2026-12-20** · 출처 **[GenRank.com](https://www.genrank.com/ko-kr)** · 한국어 지역 질문

| 사건 | 핵심 판단 | 대상 답변 | 질문 원문 |
|---|---|---|---|
| [대구 카페](https://ai-citation-detective.pages.dev/case/daegu) | 한 답변 안의 반복과 두 답변 사이의 공유를 구분하고 숫자에 맞는 단위를 찾습니다. | Claude·Gemini | [대구](https://www.genrank.com/ko-kr/q/places-cafes--daegu) |
| [울산 카센터](https://ai-citation-detective.pages.dev/case/ulsan) | 두 답변에 같은 도메인이 모두 몇 번 등장하는지 셉니다. | Claude·Gemini | [울산](https://www.genrank.com/ko-kr/q/services-auto-repair--ulsan) |
| [제주 캠핑장](https://ai-citation-detective.pages.dev/case/jeju) | URL이 서로 달라도 같은 도메인에 속하는 글을 찾습니다. | Claude·Gemini | [제주](https://www.genrank.com/ko-kr/q/places-campsites--jeju) |
| [부산 꽃집](https://ai-citation-detective.pages.dev/case/busan) | 중복이 실제로 있는지 판단합니다. | Claude·Gemini | [부산](https://www.genrank.com/ko-kr/q/services-events-florists--busan) |
| [인천 운전면허학원](https://ai-citation-detective.pages.dev/case/incheon) | 동일 URL을 먼저 접고 남은 주소를 도메인별로 묶습니다. | AI 6곳 | [인천](https://www.genrank.com/ko-kr/q/services-education-driving--incheon) |

인천은 Claude, Gemini, GPT-6 Luna, 구글 AI 개요, 네이버 AI탭, 네이버 AI 브리핑의 답변을 사용합니다. 질문 원문에 표시되는 주차는 이후 바뀔 수 있습니다.

<details>
<summary>사건별 집계와 계산 기준 보기</summary>

| 사건 | 인용 건수 | 서로 다른 URL 수 | 도메인 수 |
|---|---:|---:|---:|
| 대구 | 8 | 미확인 | 6 |
| 울산 | 8 | 8 | 5 |
| 제주 | 13 | 13 | 8 |
| 부산 | 5 | 5 | 5 |
| 인천 | 43 | 37 | 16 |

- 인용 건수는 선택한 AI 답변의 인용 항목을 모두 합친 값입니다. 항목을 접어도 인용 건수는 변하지 않습니다.
- 대구는 저장된 자료에 개별 URL이 없어 URL 수가 미확인입니다. 화면에 URL 수를 표시하지 않으며 인용 건수로 대신하지 않습니다.
- URL은 전체 주소 문자열을 비교합니다. 도메인은 저장된 호스트 단위로 셉니다. 인천에서 `map.naver.com`과 `blog.naver.com`은 별도 도메인입니다.
- 도메인 수만으로 근거 간 독립성이나 내용의 검증 여부를 알 수 없습니다.

</details>

## 내 원고 링크 검산

발행 전에 참고 링크가 있는 줄 수와 서로 다른 URL·도메인 수를 대조할 수 있습니다. 홈 사건 목록 위와 하단, 다섯 사건 완주 화면에서 **내 원고 링크 검산**을 선택하세요. 완주 화면에서는 대구와 울산의 같은 인용 건수가 서로 다른 도메인 수로 이어진 과정도 비교할 수 있습니다.

입력한 원고와 링크는 현재 브라우저 안에서만 계산합니다. 주소를 열거나 링크의 내용을 가져오지 않으며, 원고를 서버로 보내거나 저장하지 않습니다. 화면을 떠나면 입력과 결과가 사라집니다. 사용자가 문장 복사를 누르면 숫자를 담은 교정문만 복사합니다.

- 번호 목록, `[참고](https://b.example/post)` 같은 마크다운 링크, 앞뒤에 설명이 붙은 문장에서도 `http://`와 `https://` 주소를 추출합니다. 빈 줄은 무시하고, 유효한 주소가 없는 줄만 원래 줄 번호와 함께 표시합니다.
- 한 줄에 주소가 여러 개여도 링크 줄 수는 한 번만 늘어납니다. 서로 다른 URL과 도메인은 추출한 주소 전체에서 셉니다.
- 호스트의 대소문자, 기본 포트, 경로 끝 슬래시 차이는 같은 URL로 봅니다. 쿼리의 순서와 추적용 매개변수, `#` 뒤의 위치 정보는 유지합니다.
- 도메인은 포트를 제외한 전체 호스트 이름으로 묶습니다. `a.example`과 `blog.a.example`은 따로 셉니다. 도메인 수만으로 근거의 독립성이나 내용의 검증 여부를 판단할 수 없습니다.

아래 원고는 링크 3줄, URL 3개, 도메인 2개로 집계됩니다.

```text
1. https://a.example/news
[참고](https://b.example/post)
https://a.example/report 설명
```

**예시 넣기**는 중복 주소가 있는 별도 예시입니다. 링크 4줄, URL 3개, 도메인 2개가 나옵니다. 연습 문장의 ‘4개 사이트에서’와 ‘검증한’을 누르면 입력에 맞는 교정문이 완성됩니다. 원고를 바꾸면 이전 선택이 초기화됩니다. 연습 문장은 입력한 링크 줄 수로 구성하며, 사용자가 쓴 기사 내용을 자동 판정하지 않습니다.

## 데이터와 API

사건 선정과 인용 기록 수집에 사용한 경로입니다.

- `GET /api/v2/regions?language=ko`
- `GET /api/v2/questions/{slug}/results?language=ko&week=2026-12-20`

`{slug}`는 위 질문 원문 주소의 마지막 경로입니다. `public/cases.json`에는 다섯 질문의 선택된 인용 기록을 담습니다. 집계는 `public/model.js`에서 계산합니다. 기본 실행과 테스트는 저장본을 사용하며 인증 정보가 필요하지 않습니다.

## 로컬 실행과 자동 테스트

Node.js 22 이상과 npm을 사용합니다. 별도 패키지 설치가 필요하지 않습니다. 저장소 루트에서 다음 명령을 순서대로 실행합니다.

```sh
npm run build
npm test
npm start
```

- `npm run build`는 고정 자료를 검증하고 홈과 다섯 사건의 HTML을 생성합니다.
- `npm test`는 사건 순서, 측정 주, AI 구성, 집계, 중복 접기, 교정 문구, 공유 카드, 정적 페이지, 미리보기, 링크 추출과 대구·울산 비교를 검사합니다.
- `npm start`로 실행한 뒤 [로컬 첫 화면](http://127.0.0.1:4286/)을 엽니다. 종료할 때는 Ctrl+C를 누릅니다.

## 정적 배포

빌드 명령은 `npm run build`, 게시 디렉터리는 `public/`입니다. Cloudflare Pages에서 확장자 없는 사건 경로를 사용합니다. 기존 `/#invite/daegu` 형식의 초대 링크도 지원합니다. 서버 도구와 테스트 폴더는 게시 디렉터리에 포함하지 않습니다.

## 제작과 출처

- 데이터는 GenRank.com의 질문별 인용 기록에서 가져왔습니다. 사건별 원문과 측정 주는 위 표와 각 사건 화면에서 확인할 수 있습니다.
- OpenAI Codex를 기획 검토, 가상 제목과 교정 문구 작성, 화면 설계, 코드와 SVG 구현, 저장 자료 가공 및 테스트에 사용했습니다. 미확인 수치는 생성하지 않았습니다.
- 글꼴은 Noto Sans KR과 Noto Serif KR을 사용합니다. [SIL Open Font License](public/OFL.txt)를 함께 제공합니다.
