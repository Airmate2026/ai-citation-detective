import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {makeCard} from '../public/card.js'
import {validate,scope,storyFor,summarize} from '../public/model.js'

const cases=validate(JSON.parse(await readFile(new URL('../public/cases.json',import.meta.url),'utf8')))
const app=await readFile(new URL('../public/app.js',import.meta.url),'utf8')

// Inspect every text operation sent to the PNG canvas, including the footer.
async function draw(c,kind){
  const lines=[]
  const noop=()=>{}
  const ctx={beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop,fillRect:noop,
    measureText:()=>({width:200}),fillText:value=>lines.push(String(value))}
  const canvas={getContext:()=>ctx,toBlob:callback=>callback({})}
  const link='https://ai-citation-detective.pages.dev/#invite/'+c.id
  globalThis.document={fonts:{load:noop},createElement:()=>canvas}
  try{
    await makeCard(c,{kind,cases,link})
  }finally{delete globalThis.document}
  assert.deepEqual([canvas.width,canvas.height],[1080,1350])
  assert.deepEqual(lines.slice(-2),['측정 주 2026-12-20','출처: GenRank.com'])
  for(const line of lines){
    if(line===link||line==='측정 주 2026-12-20')continue
    assert.doesNotMatch(line.replace('AI 6곳',''),/\d/)
    assert.ok(!cases.some(x=>line.includes(storyFor(x).corrected)))
  }
  return {lines,link}
}
test('Gate C: no result card control, default renderer or legacy result mode',async()=>{
  assert.doesNotMatch(app,/data-do="card"|결과 카드/)
  await assert.rejects(makeCard(cases[0],{kind:'result'}),/지원하지 않는/)
  await assert.rejects(makeCard(cases[0]),/지원하지 않는/)
})
test('Gate C: each challenge includes the question and only its invitation URL',async()=>{
  for(const c of cases){
    const {lines,link}=await draw(c,'challenge')
    assert.ok(lines.includes('“'+c.question+'”'))
    assert.ok(lines.some(x=>x.includes(scope(c))))
    assert.deepEqual(lines.filter(x=>x.includes('://')),[link])
  }
})
test('Gate C: certificate lists all questions in order without answers',async()=>{
  const {lines}=await draw(cases[0],'finish')
  assert.deepEqual(lines.filter(x=>cases.some(c=>c.question===x)),cases.map(c=>c.question))
  assert.deepEqual(lines.filter(x=>x==='Claude·Gemini'||x==='AI 6곳'),cases.map(scope))
})
test('Gate C: Incheon subdomains are separate hosts, as explained in the UI',()=>{
  const c=cases.find(c=>c.id==='incheon')
  const domains=new Set(c.groups.flatMap(g=>g.items.map(item=>item.domain)))
  for(const host of ['map.naver.com','blog.naver.com']){
    assert.ok(domains.has(host))
    assert.ok(app.includes(host))
  }
  assert.equal(domains.size,16)
  assert.equal(summarize(c).domains,domains.size)
  assert.match(app,/하위 도메인이 다르면 각각 별도 도메인/)
})
