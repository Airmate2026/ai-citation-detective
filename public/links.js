import {icon} from './art.js'
import {esc} from './views.js'

export const exampleLinks=[
  'https://a.example/post1',
  'https://a.example/post1',
  'https://a.example/post2',
  'https://b.example/post3'
].join('\n')

function parseAddress(line){
  // Don't let the URL parser silently repair a missing host or backslash.
  if(!/^https?:\/\/[^/?#]/i.test(line)||/[\s\\\u0000-\u001f\u007f]/u.test(line))return null
  try{
    const url=new URL(line)
    if(!url.hostname)return null
    // URL normalizes host case and default ports. Keep the original query and fragment,
    // including order, tracking parameters and any slashes in their values.
    const suffix=line.search(/[?#]/)
    url.search=''
    url.hash=''
    const href=url.href
    let end=href.length
    while(href[end-1]==='/')end--
    const key=href.slice(0,end)+(suffix<0?'':line.slice(suffix))
    return {host:url.hostname,key}
  }catch{return null}
}

// Keep balanced parentheses in paths and brackets in IPv6 hosts. Stop at the
// end of a Markdown link so another link on the same line can still be read.
function addressEnd(line,start,offset){
  const pairs={'(':')','[':']','{':'}'}
  const ends=[]
  let suffix=false
  let end=offset
  for(;end<line.length;end++){
    const ch=line[end]
    if(/[\s<>"`“”‘’「」『』【】]/u.test(ch)||(ch==="'"&&line[start-1]==="'"))break
    if(ch==='?'||ch==='#')suffix=true
    if(!suffix&&/[,，;]/.test(ch)&&/^https?:\/\//i.test(line.slice(end+1,end+9)))break
    if(pairs[ch])ends.push(pairs[ch])
    else if(ch===')'||ch===']'||ch==='}'){
      if(ends.at(-1)!==ch)break
      ends.pop()
    }
  }
  // Do not trim query values, fragments or trailing punctuation inside Markdown.
  if(!suffix&&line[end]!==')'&&line[end]!=='>'){
    while(end>offset&&/[.,!;:。、，！]/u.test(line[end-1]))end--
  }
  return end
}

function* addresses(line){
  const scheme=/https?:\/\//gi
  let match
  while((match=scheme.exec(line))){
    if(match.index&&/\w/.test(line[match.index-1]))continue
    const end=addressEnd(line,match.index,scheme.lastIndex)
    const parsed=parseAddress(line.slice(match.index,end))
    scheme.lastIndex=end
    if(parsed)yield parsed
  }
}

export function checkLinks(text){
  const hosts=new Map(),unread=[]
  let lines=0,urls=0
  for(const [i,raw] of text.split(/\r\n?|\n/).entries()){
    const line=raw.trim()
    if(!line)continue
    const row=i+1
    let found=false
    for(const {host,key} of addresses(line)){
      found=true
      if(!hosts.has(host))hosts.set(host,{count:0,lastRow:0,byURL:new Map()})
      const group=hosts.get(host)
      if(group.lastRow!==row){
        group.lastRow=row
        group.count++
      }
      if(!group.byURL.has(key)){
        group.byURL.set(key,[])
        urls++
      }
      const rows=group.byURL.get(key)
      if(rows.at(-1)!==row)rows.push(row)
    }
    if(found)lines++
    else unread.push(row)
  }
  // Only host names, line numbers and counts leave the calculation.
  const groups=Array.from(hosts,([host,{count,byURL}])=>({host,count,rows:[...byURL.values()]}))
  groups.sort((a,b)=>b.count-a.count)
  const domains=groups.length
  const sentence=lines?`참고 링크 ${lines}줄에서 서로 다른 URL ${urls}개와 도메인 ${domains}개를 확인했습니다.`:''
  return {lines,urls,domains,unread,groups,sentence}
}

function groupRows(groups){
  return groups.map(({host,count,rows})=>`<details>
    <summary><b dir="ltr" translate="no">${esc(host)}</b><span>${count}줄 · URL ${rows.length}개</span>${icon('right')}</summary>
    <ul>${rows.map((numbers,i)=>`<li><b>URL ${i+1}</b><span>${numbers.join(', ')}번 줄${numbers.length>1?' · 같은 URL':''}</span></li>`).join('')}</ul>
  </details>`).join('')
}

export function showLinkCheck(page,fromEdition,copy){
  page.className='editor link-check'
  page.innerHTML=`<div class="crumb"><a href="${fromEdition?'#edition':'#home'}">${icon('back')} ${fromEdition?'완주 화면':'사건 목록'}</a><span>이 브라우저에서만 계산</span></div>
    <h1>내 원고 링크 검산</h1>
    <p class="minor privacy">링크를 열거나 서버로 보내지 않으며 입력을 저장하지 않습니다.</p>
    <div class="link-tools"><label for="draft-links">참고 링크 <span>원고 그대로 붙여넣기</span></label>
      <button type="button" id="example-links">예시 넣기</button></div>
    <textarea id="draft-links" rows="4" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" translate="no" aria-describedby="link-format" placeholder="번호 목록, 마크다운, 설명이 섞여 있어도 http://와 https:// 주소를 찾아요."></textarea>
    <div role="status" aria-atomic="true">
      <p class="unread" hidden></p>
      <div class="counts">
        <div><span>링크</span><strong id="line-total"></strong></div>
        <div><span>서로 다른 URL</span><strong id="url-total"></strong></div>
        <div><span>도메인</span><strong id="host-total"></strong></div>
      </div>
    </div>
    <section class="link-proof" hidden aria-labelledby="practice-title">
      <h2 id="practice-title">내 원고 교정 연습</h2>
      <p id="practice-hint">예시 문장에서 단정할 수 없는 두 곳을 눌러 지우세요.</p>
      <div class="cutline" role="group" aria-describedby="practice-hint" aria-label="교정할 예시 문장">
        <button type="button" aria-pressed="false" id="site-claim"></button>
        <button type="button" aria-pressed="false" id="verified-claim">검증한</button>
        <span>정보입니다.</span>
      </div>
      <p id="practice-note" role="status"></p>
      <div class="safe-copy" hidden>
        <div class="link-tools"><h2>원고에 쓸 문장</h2><button type="button" id="copy-links">${icon('copy')} 문장 복사</button></div>
        <p id="link-sentence"></p>
      </div>
      <a class="practice-case" href="/case/daegu">대구 카페에서 같은 표현 다시 보기 ${icon('arrow')}</a>
    </section>
    <p class="link-warning">도메인 수가 곧 독립 출처 수는 아닙니다.</p>
    <p id="link-format" class="minor">호스트 이름 전체를 기준으로 하위도메인은 따로 셉니다.</p>
    <section class="host-list" hidden>
      <h2>같은 도메인 묶음</h2>
      <div id="link-groups"></div>
    </section>`

  const field=page.querySelector('#draft-links')
  const example=page.querySelector('#example-links')
  const unreadNote=page.querySelector('.unread')
  const sentenceBox=page.querySelector('#link-sentence')
  const practice=page.querySelector('.link-proof')
  const sites=page.querySelector('#site-claim')
  const verified=page.querySelector('#verified-claim')
  const note=page.querySelector('#practice-note')
  let sentence=''
  function refreshProof(){
    const a=sites.getAttribute('aria-pressed')==='true'
    const b=verified.getAttribute('aria-pressed')==='true'
    const ready=a&&b
    note.textContent=ready?'교정 완료 · 링크에서 확인한 숫자만 남겼어요.'
      :a?'링크가 있는 줄 수와 사이트 수는 셈의 기준이 달라요. 한 곳 더 지워 보세요.'
      :b?'링크만 보고 내용을 검증했는지는 알 수 없어요. 한 곳 더 지워 보세요.':''
    page.querySelector('.safe-copy').hidden=!ready
    sentenceBox.textContent=ready?sentence:''
  }
  for(const button of [sites,verified])button.onclick=()=>{
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
    refreshProof()
  }
  function update(){
    const result=checkLinks(field.value)
    const {lines,urls,domains,unread,groups}=result
    example.textContent=field.value?'비우기':'예시 넣기'
    unreadNote.hidden=!unread.length
    unreadNote.textContent=unread.length?`읽지 못한 줄 ${unread.length}개 · ${unread.join(', ')}번 줄 제외`:''
    page.querySelector('#line-total').textContent=lines+'줄'
    page.querySelector('#url-total').textContent=urls+'개'
    page.querySelector('#host-total').textContent=domains+'개'
    sentence=result.sentence
    practice.hidden=!lines
    sites.textContent=lines?lines+'개 사이트에서':''
    for(const button of [sites,verified])button.setAttribute('aria-pressed','false')
    refreshProof()
    page.querySelector('.host-list').hidden=!lines
    page.querySelector('#link-groups').innerHTML=groupRows(groups)
  }
  field.oninput=update
  example.onclick=()=>{
    field.value=field.value?'':exampleLinks
    update()
  }
  page.querySelector('#copy-links').onclick=()=>{
    if(sentenceBox.textContent)copy(sentenceBox.textContent,'숫자를 담은 문장을 복사했어요.')
  }
  update()
}
