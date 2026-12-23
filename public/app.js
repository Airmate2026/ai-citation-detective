import {front,brief,credit,esc,checkLinksLink,compareCases} from './views.js'
import {showLinkCheck} from './links.js'
import {entries,steps,remaining,validate,summarize,fact,scope,copyText,edition,ids,storyFor,catalog,availableGroups,foldReason} from './model.js'
import {icon,drawing} from './art.js'
import {makeCard} from './card.js'

const page=document.querySelector('#page'), dialog=document.querySelector('#dialog')
const pad=n=>String(n).padStart(2,'0')
const hostRule='인천은 map.naver.com과 blog.naver.com처럼 하위 도메인이 다르면 각각 별도 도메인으로 셉니다.'
const title='AI 인용 탐정 — 이 제목, 발행해도 돼?'
let stories
const storeKey='citation-editor/completed/'+edition
let data=[], state, noticeTimer, cardURL
const done=new Set()
try{for(const id of JSON.parse(localStorage.getItem(storeKey)||'[]'))if(ids.includes(id))done.add(id)}catch{}
function notify(msg){
  const box=document.querySelector('#toast')
  clearTimeout(noticeTimer)
  box.textContent=msg
  noticeTimer=setTimeout(()=>box.textContent='',3000)
}
function openDialog(heading,body){
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialogTitle">${heading}</h2><button data-do="close" aria-label="닫기">${icon('close')}</button></div>${body}`
  if(!dialog.open)dialog.showModal()
}
dialog.addEventListener('close',()=>{if(cardURL)URL.revokeObjectURL(cardURL);cardURL=null})
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()})
document.querySelector('#help').onclick=()=>page.classList.contains('link-check')
  ?openDialog('링크 검산 방법',`
    <ol class="help"><li>번호 목록, 마크다운, 설명이 있는 줄에서 http://와 https:// 주소를 찾아요. 빈 줄은 건너뛰고 주소가 없는 줄은 따로 표시해요.</li>
    <li>한 줄에 주소가 여러 개면 링크는 한 줄로 세고, URL과 도메인은 모두 대조해요.</li>
    <li>호스트의 대소문자, 기본 포트, 경로 끝의 슬래시만 다르면 같은 URL로 봅니다. 추적용 쿼리도 다르면 다른 URL입니다.</li>
    <li>도메인을 누르면 같은 URL에 해당하는 줄 번호가 표시됩니다. 하위도메인은 따로 셉니다.</li>
    <li>예시 문장에서 두 표현을 눌러 지우면 내 링크 수에 맞는 문장을 복사할 수 있어요. 다시 누르면 지운 표현이 돌아와요.</li></ol>
    <p class="minor">문장 복사에는 주소가 포함되지 않습니다. 검산 화면을 떠나면 입력과 결과가 사라집니다.</p>
    <button class="primary wide" data-do="close">확인</button>`)
  :openDialog('편집장 안내서',`
  <ol class="help"><li>사건을 고르고 <b>서로 다른 도메인 수</b>를 예상하세요. 모든 초안은 이 작품을 위해 쓴 가상 원고입니다.</li>
  <li>영수증에서 <b>같은 주소</b>를 찾아보세요. 울산에서는 횟수를 맞히고 제주에서는 두 줄을 고르세요. 겹친 곳이 없으면 ‘중복 없음’을 누르세요.</li>
  <li><b>과장되거나 확인할 수 없는 표현</b>을 눌러 지우고 제목을 고치세요. 교정문과 출처를 복사할 수 있어요.</li></ol>
  <div class="glossary"><b>인용 건수</b>는 답변에 붙은 인용 항목 수예요. <b>URL</b>은 링크 전체, <b>도메인</b>은 사이트 주소입니다. ${hostRule} 같은 URL 번호는 주소 전체가 같다는 뜻이에요. 서로 다른 URL이 같은 글로 연결될 수도 있어요.</div>
  <p class="minor">인용 목록만으로 근거가 서로 독립적인지 판단할 수 없습니다. 이 작품은 AI 추천 기록을 다루며 업체의 품질이나 판매량을 평가하지 않습니다.</p>
  ${credit()}<button class="primary wide" data-do="close">확인</button>`)
function home(){
  document.title=title
  state=null
  page.className='home'
  page.innerHTML=front(data,done,wrapLink())
}
const isLinkCheck=()=>location.hash==='#links'||location.hash==='#edition/links'
function route(){
  dialog.close()
  document.querySelector('#toast').textContent=''
  const [,mode,id]=(location.hash||'#'+location.pathname.slice(1)).match(/^#(case|invite)\/([a-z]+)$/)||[]
  const c=data.find(c=>c.id===id)
  if(isLinkCheck()){
    state=null
    document.title='내 원고 링크 검산 · AI 인용 탐정'
    showLinkCheck(page,location.hash==='#edition/links'&&ids.every(id=>done.has(id)),copy)
  }
  else if(!data.length){
    if(page.classList.contains('link-check'))page.replaceChildren()
    return load()
  }
  else if(location.hash==='#edition'&&complete())editionPage()
  else if(!c) home()
  else{
    state={c,story:stories[id],tasks:steps(c),folded:[],empty:false,invite:mode==='invite',hint:false,stage:'intro',prediction:null}
    document.title=state.story.name+' · AI 인용 탐정'
    introduction()
  }
  topPage()
}
function topPage(){page.focus({preventScroll:true});window.scrollTo(0,0)}
function head(){
  const {c,story,invite}=state
  return `<div class="crumb"><a href="/">${icon('back')} 사건 목록</a><span>${invite?'친구의 초대 · ':''}${scope(c)} · ${story.name}</span></div>`
}
function introduction(){
  const {c}=state
  const {total}=summarize(c)
  page.className='editor'
  page.innerHTML=`${head()}<section class="brief">
    ${brief(c)}
    <form id="forecast" novalidate>
      <label for="estimate">서로 다른 도메인은 몇 개일까요?</label>
      <p>같은 사이트 주소는 한 번만 세어 보세요. 수사 후 내 예상과 비교할 수 있어요.</p>
      <div class="amount"><input id="estimate" inputmode="numeric" autocomplete="off" required aria-describedby="estimate-note" placeholder="1~${total}"><span>개</span></div>
      <p role="alert" id="estimate-note"></p>
      <button class="primary wide" type="submit">예측하고 수사 시작 ${icon('arrow')}</button>
    </form></section>`
  page.querySelector('#forecast').addEventListener('submit',event=>{
    event.preventDefault()
    if(state?.stage!=='intro'||state.c!==c)return
    const input=event.currentTarget.querySelector('input')
    const value=input.value.trim()
    if(!/^[1-9]\d*$/.test(value)||Number(value)>total){
      input.setAttribute('aria-invalid','true')
      page.querySelector('#estimate-note').textContent=`1부터 ${total} 사이의 정수를 입력해 주세요.`
      input.focus()
      return
    }
    state.prediction=Number(value)
    state.stage='work'
    work()
    topPage()
  })
}
function draft(){
  return `<div class="draft">${drawing(state.c.id)}<div><p>${esc(state.c.question)} <span>검토용 초안</span></p><h1>${state.story.draft}</h1></div></div>`
}
const pending=()=>state.tasks.filter(t=>!state.folded.includes(t))
const isClear=()=>state.empty||state.tasks.length>0&&!pending().length
const eligible=()=>availableGroups(pending())
function instruction(){
  const {c,folded}=state
  if(isClear()&&c.id==='daegu'&&!state.unit)return summarize(c).total+'은 무엇을 센 숫자일까요?'
  if(isClear())return '출처 대조 완료! 제목을 고쳐 보세요.'
  switch(c.id){
    case 'ulsan':return '같은 도메인을 누르고 두 AI의 등장 횟수를 합쳐 보세요.'
    case 'daegu':
      if(!folded.length)return '두 번 이상 보이는 도메인을 누르세요.'
      return eligible()[0].shared?'두 AI가 함께 인용한 곳도 찾아보세요.':'한 AI 안에서만 반복된 곳도 찾아보세요.'
    case 'jeju':return 'URL 번호가 다르고 도메인이 같은 두 줄을 고르세요.'
    case 'incheon':return eligible()[0]?.field==='url'?'1단계 · 같은 URL 번호를 찾아 접으세요.':'2단계 · URL이 달라도 도메인이 같으면 묶으세요.'
    case 'busan':return '같은 도메인이 또 있나요? 없다면 중복 없음을 누르세요.'
  }
}
function counts(final=false){
  const {c,folded}=state
  const m=summarize(c),n=remaining(c,folded).length
  const urlDone=final||!pending().some(t=>t.field==='url')
  const domainDone=final||isClear()
  const cell=(label,num,active)=>`<div class="${active?'working':''}"><span>${label}</span><strong class="${num==='미확인'?'unknown':''}">${num}${active?'<small>줄</small>':''}</strong></div>`
  return `<div class="counts" aria-live="polite">${cell('인용 건수',m.total,false)}${m.urls===null?'':icon('arrow')+cell(!urlDone?'URL 대조 중':'URL 수',urlDone?m.urls:n,!urlDone)}${icon('arrow')}${cell(!domainDone&&urlDone?'도메인 대조 중':'도메인 수',domainDone?m.domains:urlDone?n:'?',urlDone&&!domainDone)}</div>`
}
function receiptRows(){
  const {c,folded,hint}=state
  const active=remaining(c,folded)
  const all=entries(c)
  return `<div class="receipts">${c.groups.map(g=>{
    const rows=active.filter(i=>i.ai===g.name)
    return `<section class="receipt"><div class="receipt-name"><h3>${esc(g.name)}</h3><span>${g.items.length}건${rows.length!==g.items.length?' → '+rows.length+'줄':''}</span></div>
      ${rows.length?rows.map(item=>{
        const match=folded.findLast(t=>t.key===item[t.field])
        const guide=hint&&eligible().some(t=>item[t.field]===t.key)
        const index=all.findIndex(i=>i.id===item.id)
        const more=`<button data-do="detail" data-i="${index}" class="inspect" aria-label="${esc(item.domain)} 인용 상세">${icon('view')}</button>`
        return `<div class="line${match?' merged':''}${guide?' guide':''}"><button class="clip" data-do="pick" data-i="${index}">
          <span class="urlnum">${item.number?'URL '+pad(item.number):'#'+pad(index+1)}</span><span class="domain">${esc(item.domain)}${match?`<small>${match.field==='url'?'같은 URL':'같은 도메인'} · ${match.items.length}건${match.shared?(match.within?' · 반복과 공유':' · AI 간 공유'):' · 한 AI 안 반복'}</small>`:''}</span>${icon(match?'check':'fold')}</button>${more}</div>`
      }).join(''):'<p class="minor">모든 인용이 다른 영수증과 묶였어요.</p>'}
    </section>`
  }).join('')}</div>`
}
function unitChoices(c){
  const {total,domains}=summarize(c)
  if(state.unit)return `<p class="unit-note">인용 ${total}건 · 도메인 ${domains}개 · URL 수는 자료가 없어 확인 불가</p>`
  return `<div class="units">${['인용 '+total+'건','도메인 '+total+'개','서로 다른 URL '+total+'개'].map((label,i)=>`<button class="choice" data-do="unit" data-option="${i}">${label}</button>`).join('')}</div>`
}
function work(){
  const {c,folded}=state
  const clear=isClear()
  const nextField=eligible()[0]?.field
  const canBatch=c.id==='incheon'&&!clear&&folded.some(t=>t.field===nextField)
  const batchLabel=nextField==='url'?'남은 동일 URL 접기':'남은 같은 도메인 묶기'
  page.className='desk'
  const desc=clear&&c.id==='daegu'&&!state.unit?'초안의 숫자에 맞는 단위를 골라 보세요.':clear?'접어 둔 줄은 눈 모양 버튼으로 다시 볼 수 있어요.':c.id==='daegu'?'한 AI 안에서든 두 AI 사이에서든, 먼저 찾은 곳부터 접으세요.':eligible()[0]?.field==='url'?'URL 번호는 링크 전체가 같을 때만 같아요.':c.id==='jeju'?'한 쌍을 찾으면 같은 도메인의 나머지 줄도 접혀요.':c.id==='ulsan'?'Claude와 Gemini 양쪽 영수증을 살펴보세요.':'주소 하나를 누르면 일치하는 줄이 함께 접혀요.'
  page.innerHTML=`${head()}${draft()}${credit(c)}${c.id==='incheon'?`<p class="minor host-rule">${hostRule}</p>`:''}
  <section class="scanner">${counts()}<div class="task"><div><h2>${instruction()}</h2>
    <p id="message" role="status">${esc(state.message||desc)}</p></div>
    ${clear?'':`<button data-do="hint" class="hint">${icon('hint')}${state.hint?'힌트 끄기':'힌트'}</button>`}</div>
  ${canBatch?`<button class="batch" data-do="batch">${batchLabel} ${icon('fold')}</button>`:''}
  ${clear&&c.id==='daegu'?unitChoices(c):''}
  ${clear&&(c.id!=='daegu'||state.unit)?`<button class="primary wide" data-do="edit">제목 교정하기 ${icon('edit')}</button>`:''}</section>
  <div class="bar"><h2>${icon('bag')} 인용 영수증</h2><div>
  ${folded.length||state.empty?`<button data-do="undo">${icon('undo')} 되돌리기</button>`:''}
  ${!clear?'<button data-do="none">중복 없음</button>':''}
  </div></div>
  ${receiptRows()}
  <div class="endtools"><button data-do="raw">${icon('view')} 영수증 원본 보기</button><button data-do="invite">${icon('link')} 친구 초대</button></div>
  <p class="minor">인용 건수는 그대로 두고, 같은 항목을 접을 때마다 남은 줄을 표시합니다. 대조가 끝나면 확정된 수가 나옵니다.</p>
  ${credit(c)}`
}
function refresh(resetScroll=false){
  const pos=window.scrollY
  work()
  window.scrollTo(0,pos)
  if(resetScroll)window.scrollTo(0,0)
  if(isClear()){
    window.scrollTo(0,0)
    page.querySelector('[data-do=edit],[data-do=unit]').focus({preventScroll:true})
  }
}
function message(text){
  const el=page.querySelector('#message')
  el.classList.add('warn');el.textContent=text
}
async function applyFold(matches){
  if(state.busy||!matches.length||!matches.every(t=>eligible().includes(t)))return
  const current=state
  current.busy=true
  const list=entries(current.c)
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
  if(motion){
    for(const btn of page.querySelectorAll('.clip')){
      const item=list[Number(btn.dataset.i)]
      if(matches.some(t=>item[t.field]===t.key))btn.parentElement.classList.add('folding')
    }
    await new Promise(resolve=>setTimeout(resolve,390))
    if(current!==state)return
  }
  const before=remaining(state.c,state.folded).length
  state.folded.push(...matches)
  const after=remaining(state.c,state.folded).length
  const f=matches[0]
  state.hint=false
  const urlDone=f.field==='url'&&eligible()[0]?.field==='domain'
  const reason=foldReason(state.c,f,before-after)
  state.message=reason+' · '+before+'줄 → '+after+'줄'+(urlDone?' · URL 대조 완료':'')
  refresh(urlDone)
  const meter=page.querySelector('.counts')
  meter.classList.add('punch')
  current.busy=false

}
function pick(item){
  if(isClear())return detail(item)
  const f=eligible().find(t=>item[t.field]===t.key)
  if(f&&state.c.id==='ulsan')return askCount(f)
  if(f&&state.c.id==='jeju')return pair(item,f)
  if(f)return applyFold([f])
  const previous=state.folded.some(t=>t.key===item[t.field])
  if(previous)return detail(item)
  const sameDomain=entries(state.c).filter(i=>i.domain===item.domain)
  if(!state.tasks.length)return message('이 주소는 한 번 나와요. 다른 줄도 살펴보고 중복 없음을 선택할 수 있어요.')
  if(eligible()[0].field==='url')return message('이 URL 번호는 한 번만 나와요. 도메인이 같아도 URL 번호가 다를 수 있어요.')
  if(sameDomain.length===1)return message('이 도메인은 한 번만 나와요. 같은 철자의 다른 줄을 찾아보세요.')
  message('이미 한 줄로 묶인 주소예요. 다른 줄을 살펴보세요.')
}
function showRows(items){
  return items.map(i=>`<li><b>${esc(i.ai)} · ${esc(i.domain)}</b>${i.url?`<span>URL ${pad(i.number)}</span><a href="${esc(i.url)}" rel="noopener noreferrer" target="_blank">${esc(i.url)} ${icon('open')}</a>`:'<span>저장본에 URL 없음 · 미확인</span>'}</li>`).join('')
}
function detail(item){
  const group=state.folded.findLast(t=>item[t.field]===t.key)
  openDialog('인용 상세',`<ol class="original">${showRows(group?.items||[item])}</ol>${credit(state.c)}`)
}
function corrected(c){return stories[c.id].corrected}
function edit(){
  if(state.stage!=='work'||!isClear()||state.prediction===null)return
  const {story,c}=state
  const rescue=c.id==='daegu'
  if(rescue&&!state.unit)return
  const words=rescue?['AI 두 곳이','인용 '+summarize(c).total+'건으로',...story.words.slice(2)]:story.words
  state.stage='edit'
  state.marked=new Set()
  page.className='editor'
  page.innerHTML=`${head()}${counts(true)}${credit(c)}
    <section class="proof"><h1>과장된 표현을 지워 주세요</h1>
    <p>${rescue?'인용 건수는 살렸어요. 인용 기록만으로 알 수 없는 표현을 눌러 지우세요.':'아래 초안에서 기록과 맞지 않거나 확인할 수 없는 부분을 모두 누르세요.'}</p>
    <div class="cutline">${words.map((word,i)=>`<button data-do="mark" data-option="${i}" aria-pressed="false">${esc(word)}</button>`).join(' ')}</div>
    <p id="message" role="status">${story.targets.length}곳을 찾아보세요.</p>
    <div id="replacement"></div></section>
    <button class="plain" data-do="work">${icon('back')} 대조한 영수증 보기</button>`
  topPage()
}
function mark(button){
  const {c,story,marked}=state
  const i=Number(button.dataset.option)
  if(!story.targets.includes(i)){
    message('이 부분은 기록과 일치해요. 숫자와 단정적인 표현을 다시 살펴보세요.')
    return
  }
  if(marked.has(i))marked.delete(i)
  else marked.add(i)
  button.setAttribute('aria-pressed',String(marked.has(i)))
  const ready=marked.size===story.targets.length
  const feedback=page.querySelector('#message')
  feedback.classList.remove('warn')
  feedback.textContent=ready?story.why:`${marked.size}곳을 지웠어요. ${story.targets.length-marked.size}곳 더 찾아보세요.`
  page.querySelector('#replacement').innerHTML=ready?`<h2>이 제목으로 교정할까요?</h2>
    <button class="choice" data-do="choose"><strong>${esc(corrected(c))}</strong>${icon('check')}</button>`:''
}
function trace(){
  const {c,folded}=state
  const {total,domains,urls}=summarize(c)
  let lines=total
  const rows=[]
  function add(label,n){
    lines-=n
    rows.push(`<li><span>${label}</span><b>${lines}줄</b></li>`)
  }
  if(c.id==='incheon'){
    add('같은 URL '+(total-urls)+'건 접기',total-urls)
    add('같은 도메인 '+(urls-domains)+'줄 접기',urls-domains)
  }else if(!folded.length)add('중복 없음 · 그대로 유지',0)
  else for(const group of folded){
    const n=group.items.length-1
    add(esc(group.key)+' · '+foldReason(c,group,n),n)
  }
  return `<section class="trace"><h2>인용 ${total}건 → 도메인 ${domains}개</h2><ol>${rows.join('')}</ol></section>`
}
function teaser(c,next){
  if(!next){
    const left=data.find(x=>!done.has(x.id))
    return left?`<a class="primary wide" href="/case/${left.id}">남은 사건 · ${stories[left.id].name} ${icon('arrow')}</a>`:''
  }
  const preview=catalog[c.id].preview(c,next)
  const order=['','두 번째','세 번째','네 번째','마지막']
  return `<section class="trail"><p>${esc(preview)}</p><a class="primary wide" href="/case/${next.id}">${order[data.indexOf(next)]} 사건 · ${stories[next.id].name} ${icon('arrow')}</a></section>`
}
const complete=()=>data.length>0&&data.every(c=>done.has(c.id))
const wrapLink=()=>complete()?`<a class="primary wide wraplink" href="#edition">교정 제목 ${data.length}개와 완주 카드 보기 ${icon('arrow')}</a>`:''
function editionPage(){
  state={stage:'edition',c:data[0]}
  document.title='완주 특집 · AI 인용 탐정'
  page.className='editor'
  page.innerHTML=`<div class="crumb"><a href="/">${icon('back')} 사건 목록</a><span>최종 교정본</span></div>
    <section class="edition"><div class="seal">${icon('check')} ${done.size} / ${data.length} 완주</div>
    <h1>다섯 편의 제목을 고쳤습니다</h1>
    <ol>${data.map((c,i)=>`<li><b>${pad(i+1)}</b><span>${esc(corrected(c))}</span></li>`).join('')}</ol>
    ${credit()}${checkLinksLink(true)}
    <button class="primary wide" data-do="finish">${icon('share')} 완주 인증 카드</button>
    <div class="duo"><button class="outline" data-do="challenge">${icon('link')} 친구 도전 카드</button>
      <a class="outline replay" href="/case/${data[0].id}">처음부터 다시 풀기</a></div>
    ${compareCases(data)}</section>`
}
function askCount(f){
  state.countGroup=f
  openDialog('울산 · 등장 횟수',`<p class="ask"><b>${esc(f.key)}</b><br>두 영수증을 합쳐 몇 번 등장했나요?</p>
    <div class="answers">${[2,3,4].map(n=>`<button class="outline" data-do="guess" data-n="${n}">${n}번</button>`).join('')}</div>
    <p role="status" class="minor">같은 AI 안에서 반복된 줄도 모두 세세요.</p>
    <button class="plain wide" data-do="close">영수증 다시 보기</button>`)
}
function pair(item,f){
  const first=state.first
  page.querySelector('#message').classList.remove('warn')
  if(!first){
    state.first=item
    page.querySelectorAll('.clip').forEach(btn=>btn.setAttribute('aria-pressed',String(entries(state.c)[btn.dataset.i].id===item.id)))
    page.querySelector('#message').textContent='URL '+pad(item.number)+' · '+item.domain+'과 도메인이 같은 다른 번호를 누르세요.'
    return
  }
  if(first.id===item.id){
    state.first=null
    page.querySelectorAll('.clip').forEach(btn=>btn.removeAttribute('aria-pressed'))
    page.querySelector('#message').textContent='선택을 취소했어요. 다른 주소를 골라 보세요.'
    return
  }
  if(first.domain!==item.domain||first.url===item.url)return message(first.domain+'과 도메인이 같은 다른 URL을 찾아보세요.')
  state.first=null
  return applyFold([f])
}
function result(){
  const {story,c}=state
  done.add(c.id)
  state.stage='result'
  const next=data[data.indexOf(c)+1]
  page.className='editor'
  page.innerHTML=`${head()}<section class="result">
    <div class="seal">${icon('check')} 교정 완료</div><del>${story.draft}</del>
    ${counts(true)}${credit(c)}${trace()}
    <p class="comparison">내 예상 ${state.prediction}개 · 실제 도메인 ${summarize(c).domains}개</p>
    <h1 class="final-title">${esc(state.chosen)}</h1>${wrapLink()}${teaser(c,next)}
    <button class="challenge" data-do="challenge">${icon('share')} 정답 숨긴 친구 도전 카드</button>
    <p class="reason">${story.why} 근거가 서로 독립적인지는 인용 목록만으로 판단할 수 없어요.</p></section>
    <div class="copybox"><h2>원고에 쓸 문장</h2><p>${esc(fact(c))}</p>
    ${credit(c)}
    <button class="primary wide" data-do="copy">${icon('copy')} 교정문과 출처 복사</button></div>
    <button class="outline wide" data-do="invite">${icon('link')} 친구 초대 링크 복사</button>
    <p class="minor centered">초대 링크에는 정답이 보이지 않아요.</p>
    <div class="endtools"><button data-do="raw">${icon('view')} 원본 확인</button>
    <a href="/">사건 목록 ${icon('arrow')}</a></div>`
  try{localStorage.setItem(storeKey,JSON.stringify([...done]))}catch{}
  topPage()
}
async function copy(value,msg){
  try{await navigator.clipboard.writeText(value);notify(msg)}
  catch{
    openDialog('직접 복사하기','<p>아래 내용을 길게 누르거나 복사 단축키를 사용하세요.</p><textarea readonly rows="6"></textarea>')
    const input=dialog.querySelector('textarea');input.value=value;input.select()
  }
}
async function card(kind){
  const {c}=state
  const link=location.origin+'/case/'+c.id+'#invite/'+c.id
  const heading={finish:'완주 인증 카드',challenge:'친구 도전 카드'}[kind]
  openDialog(heading,'<p role="status">카드를 만들고 있어요.</p>')
  try{
    const blob=await makeCard(c,{kind,link,cases:data})
    if(!dialog.open||state?.c!==c||!dialog.querySelector('[role=status]'))return
    cardURL=URL.createObjectURL(blob)
    const file=new File([blob],kind==='finish'?'citation-finish.png':'citation-challenge-'+c.id+'.png',{type:'image/png'})
    const native=navigator.canShare?.({files:[file]})
    openDialog(heading,`<div id="cardImage"></div>
      <div class="duo"><a class="primary" download="${file.name}" href="${cardURL}">${icon('download')} PNG 저장</a>
      ${native?'<button class="outline" id="send">공유하기</button>':'<button class="outline" data-do="invite">초대 링크 복사</button>'}</div>
      ${kind==='challenge'&&native?'<button class="plain wide" data-do="invite">직접 수사 링크 복사</button>':''}`)
    const img=new Image()
    img.alt=heading
    img.className='preview'
    img.src=cardURL
    dialog.querySelector('#cardImage').append(img)
    if(native)dialog.querySelector('#send').onclick=async()=>{
      try{await navigator.share({files:[file],title,...(kind==='challenge'?{text:'직접 수사하기 '+link}:{})})}catch(e){if(e.name!=='AbortError')notify('PNG 저장을 이용해 주세요.')}
    }
  }catch{openDialog(heading,'<p>카드를 만들지 못했어요. 창을 닫고 다시 시도하거나 교정문을 복사하세요.</p>')}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]')
  if(!button)return
  const action=button.dataset.do
  if(action==='close')return dialog.close()
  if(action==='retry')return load()
  if(!state||state.busy)return
  const {c}=state, item=entries(c)[Number(button.dataset.i)]
  switch(action){
    case 'guess':{
      const f=state.countGroup
      if(Number(button.dataset.n)!==f.items.length){
        dialog.querySelector('[role=status]').textContent='다시 세어 보세요. 두 영수증에서 주소가 같은 줄만 세면 돼요.'
        return
      }
      dialog.close()
      return applyFold([f])
    }
    case 'finish':if(complete())return card('finish');break
    case 'challenge':return card('challenge')
    case 'pick':return pick(item)
    case 'detail':return detail(item)
    case 'raw':return openDialog('영수증 원본',`<ol class="original">${showRows(entries(c))}</ol>${credit(c)}`)
    case 'none':
      if(state.tasks.length)return message('아직 겹치는 주소가 있어요. 힌트를 누르면 접을 줄을 표시해 드려요.')
      state.empty=true;state.message='중복 없음 · 도메인이 모두 달라 '+summarize(c).total+'줄을 그대로 유지했어요.';return refresh()
    case 'unit':{
      if(c.id!=='daegu'||!isClear()||state.stage!=='work')return
      const {total,domains}=summarize(c)
      if(button.dataset.option!=='0')return message(button.dataset.option==='1'
        ?'도메인은 실제 '+domains+'개예요. 처음 영수증에서 센 항목을 골라 보세요.'
        :'URL 수는 자료가 없어 확인 불가예요. 기록으로 알 수 있는 항목을 고르세요.')
      state.unit=true
      state.message='맞아요! '+total+'은 두 AI의 인용 건수예요.'
      return refresh(true)
    }
    case 'undo':
      state.unit=false
      state.first=null;state.folded.pop();state.empty=false;state.hint=false
      state.message='되돌리기 · 현재 '+remaining(c,state.folded).length+'줄'
      return refresh()
    case 'hint':{
      state.first=null;state.hint=!state.hint
      state.message=state.hint?eligible().length?'표시된 줄 중 하나를 눌러 보세요.':'모든 도메인이 한 번씩만 나와요. 중복 없음을 눌러 보세요.':''
      refresh()
      if(state.hint)page.querySelector('.guide .clip')?.focus({preventScroll:true})
      if(state.hint&&page.querySelector('.guide')&&(page.querySelector('.guide').getBoundingClientRect().top>innerHeight-65||page.querySelector('.guide').getBoundingClientRect().top<page.querySelector('.scanner').getBoundingClientRect().bottom))page.querySelector('.guide').scrollIntoView({block:'center'})
      break
    }
    case 'batch':return applyFold(eligible())
    case 'work':state.stage='work';work();return topPage()
    case 'edit':return edit()
    case 'mark':return mark(button)
    case 'choose':
      state.chosen=button.querySelector('strong').textContent
      return result()
    case 'copy':return copy(copyText(c),'교정문과 측정 주, 원문 링크, 출처를 복사했어요.')
    case 'invite':
      dialog.close()
      return copy(location.origin+'/case/'+c.id+'#invite/'+c.id,'정답이 숨겨진 초대 링크를 복사했어요.')
  }
})
// Discard the textarea, its undo history and displayed groups before a back/forward cache snapshot.
window.addEventListener('pagehide',()=>{if(page.classList.contains('link-check'))page.replaceChildren()})
window.addEventListener('pageshow',e=>{if(e.persisted&&page.classList.contains('link-check'))route()})
window.addEventListener('hashchange',route)
let loading=false
async function load(){
  page.className='home'
  if(!page.querySelector('h1'))page.innerHTML='<p class="waiting" role="status">원고를 불러오는 중입니다.</p>'
  if(loading)return
  loading=true
  const slow=setTimeout(()=>{
    if(!isLinkCheck())page.innerHTML='<p class="waiting" role="status">원고가 늦게 도착하고 있어요. 잠시만 기다려 주세요.</p>'
  },2100)
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),10000)
  try{
    const response=await fetch('/cases.json',{signal:controller.signal})
    if(!response.ok)throw Error('load')
    data=validate(await response.json())
    stories=Object.fromEntries(data.map(c=>[c.id,storyFor(c)]))
    if(!isLinkCheck())route()
  }catch{
    data=[]
    if(isLinkCheck())return
    page.innerHTML=`<section class="failure"><h1>원고를 열 수 없어요</h1><p>인용 기록을 확인할 수 없어 숫자를 표시하지 않았습니다. 연결을 확인하고 다시 시도해 주세요.</p><button data-do="retry" class="primary">다시 불러오기</button>${credit()}</section>`
  }finally{loading=false;clearTimeout(slow);clearTimeout(timeout)}
}
route()
