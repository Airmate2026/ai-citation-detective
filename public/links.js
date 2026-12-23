import {icon} from './art.js'
import {esc} from './views.js'

export const exampleLinks=[
  'https://a.example/post1',
  'https://a.example/post1',
  'https://a.example/post2',
  'https://b.example/post3'
].join('\n')

function parseLine(line){
  // Don't let the URL parser silently repair a missing host, backslash or pasted prose.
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

export function checkLinks(text){
  const hosts=new Map(),unread=[]
  let lines=0,urls=0
  for(const [i,raw] of text.split(/\r\n?|\n/).entries()){
    const line=raw.trim()
    if(!line)continue
    const parsed=parseLine(line)
    if(!parsed){unread.push(i+1);continue}
    const {host,key}=parsed
    if(!hosts.has(host))hosts.set(host,{count:0,byURL:new Map()})
    const group=hosts.get(host)
    if(!group.byURL.has(key)){
      group.byURL.set(key,[])
      urls++
    }
    group.byURL.get(key).push(i+1)
    group.count++
    lines++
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
    <div class="link-tools"><label for="draft-links">참고 링크 <span>한 줄에 하나씩</span></label>
      <button type="button" id="example-links">예시 넣기</button></div>
    <textarea id="draft-links" rows="4" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" translate="no" aria-describedby="link-format" placeholder="http:// 또는 https://로 시작하는 주소를 붙여 넣으면 바로 계산합니다."></textarea>
    <div role="status" aria-atomic="true">
      <p class="unread" hidden></p>
      <div class="counts">
        <div><span>링크</span><strong id="line-total"></strong></div>
        <div><span>서로 다른 URL</span><strong id="url-total"></strong></div>
        <div><span>도메인</span><strong id="host-total"></strong></div>
      </div>
    </div>
    <section class="safe-copy" hidden>
      <div class="link-tools"><h2>원고에 쓸 문장</h2><button type="button" id="copy-links">${icon('copy')} 문장 복사</button></div>
      <p id="link-sentence"></p>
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
  function update(){
    const {lines,urls,domains,unread,groups,sentence}=checkLinks(field.value)
    example.textContent=field.value?'비우기':'예시 넣기'
    unreadNote.hidden=!unread.length
    unreadNote.textContent=unread.length?`읽지 못한 줄 ${unread.length}개 · ${unread.join(', ')}번 줄 제외`:''
    page.querySelector('#line-total').textContent=lines+'줄'
    page.querySelector('#url-total').textContent=urls+'개'
    page.querySelector('#host-total').textContent=domains+'개'
    page.querySelector('.safe-copy').hidden=!lines
    sentenceBox.textContent=sentence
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
