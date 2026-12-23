import {summarize,scope,sourceLink,source,edition,storyFor} from './model.js'
import {icon,drawing} from './art.js'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
export function credit(c){
  return `<div class="credit"><span>측정 주 ${edition}</span><a href="${c?sourceLink(c):'https://www.genrank.com/ko-kr'}" target="_blank" rel="noopener noreferrer">출처: ${source}${c?' · 질문 원문':''} ${icon('open')}</a></div>`
}
export function checkLinksLink(fromEdition=false){
  return `<a class="check-links" href="${fromEdition?'#edition/links':'#links'}">${icon('link')}내 원고 링크 검산 ${icon('arrow')}</a>`
}
export function front(data,done=new Set(),wrap=''){
  const first=data[0]
  const total=summarize(first).total
  return `<section class="intro mission"><div><h1>마감 직전입니다.</h1>
    <p class="headline">“${esc(storyFor(first).draft)}”</p>
    <p class="rescue">숫자 <strong>${total}</strong>을 지우지 않고 이 제목을 고칠 수 있나요?</p>
    <div class="minor">대구 카페 · ${scope(first)} ${first.groups.length}곳 · 인용 ${total}건</div>
    ${credit(first)}
    ${wrap||`<a class="primary start" href="/case/${first.id}">${total}을 살려 보기 ${icon('arrow')}</a>`}</div>
    <img src="/press.svg" alt="" width="340" height="230"></section>
    <section class="queue"><div class="section-title"><h2>검토할 원고</h2><span>${done.size===data.length?'모두 교정했어요':'교정 완료'} <b>${done.size}</b> / ${data.length}</span></div>
    <div class="list">${data.map((c,i)=>`<a href="/case/${c.id}" class="story ${done.has(c.id)?'finished':''}">
      <span class="seq">${done.has(c.id)?icon('check'):pad(i+1)}</span>${drawing(c.id)}
      <span class="itemtext"><span class="question">${esc(c.question)}</span><strong>${esc(storyFor(c).draft)}</strong></span>
      <span class="tag">${done.has(c.id)?'교정 완료':scope(c)}</span><span class="enter">${icon(done.has(c.id)?'check':'arrow')}</span>
    </a>`).join('')}</div></section>
    <footer><p>실제 인용 기록으로 구성한 가상 기사입니다.</p>${checkLinksLink()}</footer>`
}

export function brief(c){
  const {total}=summarize(c)
  return `    <div class="brief-title">${drawing(c.id)}<h1>${esc(c.question)}</h1></div>
    ${credit(c)}
    <div class="tally"><h2>${scope(c)} 인용 영수증 <b>${total}건</b></h2>
    ${c.groups.map(g=>`<div><span>${esc(g.name)}</span><strong>${g.items.length}건</strong></div>`).join('')}</div>
`
}
