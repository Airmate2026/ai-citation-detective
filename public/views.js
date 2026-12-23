import {summarize,scope,sourceLink,source,edition,storyFor,clusters,catalog} from './model.js'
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
    <section class="queue">${checkLinksLink()}
    <div class="section-title"><h2>검토할 원고</h2><span>${done.size===data.length?'모두 교정했어요':'교정 완료'} <b>${done.size}</b> / ${data.length}</span></div>
    <div class="list">${data.map((c,i)=>`<a href="/case/${c.id}" class="story ${done.has(c.id)?'finished':''}">
      <span class="seq">${done.has(c.id)?icon('check'):pad(i+1)}</span>${drawing(c.id)}
      <span class="itemtext"><span class="question">${esc(c.question)}</span><strong>${esc(storyFor(c).draft)}</strong></span>
      <span class="tag">${done.has(c.id)?'교정 완료':scope(c)}</span><span class="enter">${icon(done.has(c.id)?'check':'arrow')}</span>
    </a>`).join('')}</div></section>
    <footer><p>실제 인용 기록으로 구성한 가상 기사입니다.</p>${checkLinksLink()}</footer>`
}

// Only the completed edition shows answers from both cases together.
export function compareCases(data){
  const pair=['daegu','ulsan'].map(id=>{
    const c=data.find(item=>item.id===id)
    const {total,domains}=summarize(c)
    const byAI=new Map(c.groups.map(g=>[g.name,g.items.length]))
    const within=c.groups.reduce((n,g)=>n+g.items.length-new Set(g.items.map(i=>i.domain)).size,0)
    const shared=total-within-domains
    return {c,total,domains,byAI,within,shared}
  })
  const [daegu,ulsan]=pair
  const row=(label,value,unit)=>`<tr><th scope="row">${label}</th>${pair.map(item=>`<td>${value(item)}${unit}</td>`).join('')}</tr>`
  const example=clusters(ulsan.c,'domain').find(group=>group.within&&group.shared)
  const reason=example?`울산에서 <b>${esc(example.key)}</b> 주소가 ${ulsan.c.groups.map(g=>esc(g.name)+' 답변에 '+example.items.filter(i=>i.ai===g.name).length+'번').join(', ')} 나왔어요.`:''
  return `<section class="case-compare" aria-labelledby="compare-title">
    <h2 id="compare-title">두 AI가 똑같이 ${daegu.byAI.get('Claude')}개씩 인용했는데 왜 대구는 ${daegu.domains}곳이고 울산은 ${ulsan.domains}곳일까요?</h2>
    <table aria-label="대구와 울산의 인용 영수증 대조">
      <thead><tr><th scope="col">인용 기록</th>${pair.map(({c})=>`<th scope="col"><a href="${sourceLink(c)}" target="_blank" rel="noopener noreferrer" aria-label="${catalog[c.id].name} 질문 원문">${catalog[c.id].name} ${icon('open')}</a></th>`).join('')}</tr></thead>
      <tbody>
        ${catalog.daegu.ai.map(ai=>row(ai,x=>x.byAI.get(ai),'건')).join('')}
        ${row('전체 인용',x=>x.total,'건')}
        ${row('답변 안 반복',x=>x.within,'줄 접기')}
        ${row('두 답변 공유',x=>x.shared,'줄 접기')}
      </tbody>
      <tfoot>${row('도메인',x=>x.domains,'개')}</tfoot>
    </table>
    ${credit()}
    <p>울산은 한 답변 안의 반복을 대구보다 <b>${ulsan.within-daegu.within}줄 더</b> 접었어요. ${reason}</p>
    <p class="minor">이 비교는 해당 측정 주의 두 질문에만 해당합니다.</p>
  </section>`
}

export function brief(c){
  const {total}=summarize(c)
  return `    <div class="brief-title">${drawing(c.id)}<h1>${esc(c.question)}</h1></div>
    ${credit(c)}
    <div class="tally"><h2>${scope(c)} 인용 영수증 <b>${total}건</b></h2>
    ${c.groups.map(g=>`<div><span>${esc(g.name)}</span><strong>${g.items.length}건</strong></div>`).join('')}</div>
`
}
