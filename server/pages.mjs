import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {validate,catalog,storyFor} from '../public/model.js'
import {front,brief,esc} from '../public/views.js'

const root=new URL('../public/',import.meta.url)
const layout=await readFile(new URL('layout.html',import.meta.url),'utf8')
const cases=validate(JSON.parse(await readFile(new URL('cases.json',root),'utf8')))
const base='https://ai-citation-detective.pages.dev'
const hooks={
  home:'마감 직전, 기사 제목을 구하세요',
  daegu:'숫자를 지우지 않고 제목을 고칠 수 있나요?',
  ulsan:'같은 주소가 몇 번 등장했을까요?',
  jeju:'글 주소가 다르면 사이트도 다를까요?',
  busan:'정말 접어야 할 인용이 있을까요?',
  incheon:'URL과 도메인은 어떻게 다를까요?'
}
await mkdir(new URL('case/',root),{recursive:true})
for(const c of [null,...cases]){
  const id=c?.id||'home'
  const name=c?catalog[id].name:'AI 인용 탐정'
  const url=base+(c?'/case/'+id:'/')
  const title=c?name+' · AI 인용 탐정':'AI 인용 탐정 — 이 제목, 발행해도 돼?'
  const description=hooks[id]+' '+(c?name+'에 대한 AI 답변의 인용 기록을 대조하고 기사 제목을 교정해 보세요.':'GenRank.com의 실제 AI 인용 기록을 접어 보고 과장된 표현을 직접 찾아내는 편집 체험입니다.')
  const metadata=`<title>${title}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${base}/og/${id}.png">
<meta property="og:image:alt" content="${name} · ${hooks[id]}">
<meta name="twitter:card" content="summary_large_image">`
  const body=c?`<a href="/">사건 목록</a><section class="brief">${brief(c)}
    <p>검토용 초안</p><h2>${esc(storyFor(c).draft)}</h2><p>${hooks[id]}</p></section>`:front(cases)
  const html=layout.replace('<!-- metadata -->',metadata).replace('<!-- content -->',()=>`<main id="page" tabindex="-1" class="${c?'editor':'home'}">${body}</main>`)
  await writeFile(new URL(c?'case/'+id+'.html':'index.html',root),html)
}
