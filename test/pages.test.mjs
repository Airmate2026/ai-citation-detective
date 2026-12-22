import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {validate,edition,scope,sourceLink,storyFor} from '../public/model.js'
import {front,brief} from '../public/views.js'

const file=name=>readFile(new URL('../public/'+name,import.meta.url))
const cases=validate(JSON.parse(await file('cases.json')))
test('대구 제목에서 숫자를 보존하고 검증 표현만 직접 삭제',()=>{
  const s=storyFor(cases[0])
  assert.equal(s.draft,'AI 두 곳이 8개 사이트에서 검증한 대구 카페')
  assert.deepEqual(s.targets.map(i=>s.words[i]),['검증한'])
  assert.equal(s.corrected,'대구 카페, 두 AI 답변의 인용 8건에 도메인 6개')
  assert.match(front(cases),/8을 살려 보기/)
  assert.doesNotMatch(front(cases),/도메인 6개/)
})
test('검색 허용과 정적 원문, 고유한 정답 비공개 미리보기',async()=>{
  const titles=new Set(),descriptions=new Set()
  assert.doesNotMatch(String(await file('_headers')),/noindex/i)
  await assert.rejects(file('robots.txt'),{code:'ENOENT'})
  for(const c of [null,...cases]){
    const path=c?'case/'+c.id:'index'
    const html=String(await file(path+'.html'))
    assert.ok(html.includes(c?brief(c):front(cases)))
    assert.doesNotMatch(html,/noindex|undefined/i)
    const title=html.match(/<title>(.+?)<\/title>/)[1]
    const desc=html.match(/name="description" content="(.+?)"/)[1]
    titles.add(title); descriptions.add(desc)
    const og=html.match(/property="og:image" content="https:\/\/ai-citation-detective\.pages\.dev\/(og\/[a-z]+\.png)"/)[1]
    assert.equal(og,'og/'+(c?.id||'home')+'.png')
    const png=await file(og)
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630])
    assert.doesNotMatch(title+desc+html.match(/<meta property="og:.*>/g).join(''),/\d/)
    if(c)for(const token of [sourceLink(c),edition,c.question,scope(c)])assert.ok(html.includes(token))
  }
  assert.equal(titles.size,6);assert.equal(descriptions.size,6)
})
