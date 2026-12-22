import {test} from 'node:test'
import {relative,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {validate,steps,entries,summarize,remaining,copyText,edition,clusters,source,storyFor,scope,availableGroups,foldReason,catalog} from '../public/model.js'

const root=new URL('../public/',import.meta.url)
const cases=JSON.parse(await readFile(new URL('cases.json',root),'utf8'))
const expected={
  daegu:[8,null,6],ulsan:[8,8,5],jeju:[13,13,8],incheon:[43,37,16],busan:[5,5,5]
}
test('edition and evidence validation',()=>{
  validate(cases)
  for(const corrupt of [a=>a.pop(),a=>a[0].week='2026-12-13',a=>a[1].groups[0].items=[],a=>a[3].groups.pop(),a=>a[4].groups[0].items[0].url='javascript:void(0)']){
    const changed=structuredClone(cases);corrupt(changed)
    assert.throws(()=>validate(changed))
  }
})
for(const c of cases)test(c.id+' totals, grouping, source and copy',()=>{
  const values=Object.values(summarize(c))
  assert.deepEqual(values,expected[c.id])
  const folded=[]
  let before=entries(c).length
  for(const t of steps(c)){
    const after=remaining(c,[...folded,t]).length
    assert.ok(after<before)
    before=after;folded.push(t)
  }
  assert.equal(before,values[2])
  if(values[1]!==null)assert.equal(remaining(c,folded.filter(t=>t.field==='url')).length,values[1])
  const text=copyText(c)
  for(const token of [edition,'출처: GenRank.com','https://www.genrank.com/ko-kr/q/'+c.slug])assert.ok(text.includes(token))
  assert.ok(!text.includes('undefined'))
})
test('Five case distinctions',()=>{
  const [d,u,j,b,i]=validate(cases)
  assert.equal(steps(d).find(t=>t.shared).key,'idaegu.com')
  assert.equal(steps(u).find(t=>t.within&&t.shared).key,'carstation.co.kr')
  assert.ok(steps(j).every(t=>!t.shared))
  assert.equal(clusters(i,'url').length,4)
  assert.equal(clusters(i,'domain').length,6)
  assert.equal(steps(b).length,0)
})
test('No secrets or server scripts in public output',async()=>{
  for(const item of await readdir(root,{recursive:true,withFileTypes:true})){
    if(item.isDirectory()){
      assert.ok(['case','og'].includes(item.name))
      continue
    }
    assert.ok(item.isFile())
    const f=relative(fileURLToPath(root),join(item.parentPath,item.name)).replaceAll('\\','/')
    assert.match(f,/^(?:[\w-]+\.(?:html|js|json|css|svg|txt|woff2)|case\/[a-z]+\.html|og\/[a-z]+\.png|_headers)$/)
    const text=await readFile(new URL(f,root),'utf8')
    assert.ok(!/grk_[A-Za-z0-9_-]{12,}|GENRANK_API_KEY|Authorization: Bearer|key\.dpapi/.test(text))
  }
})
test('Gate A: order, edition, source and exact AI membership',()=>{
  assert.equal(edition,'2026-12-20')
  assert.equal(source,'GenRank.com')
  const ordered=validate([...cases].reverse())
  assert.deepEqual(ordered.map(c=>c.id),['daegu','ulsan','jeju','busan','incheon'])
  for(const c of ordered){
    const ai=['Claude','Gemini']
    if(c.id==='incheon')ai.push('GPT-6 Luna','구글 AI 개요','네이버 AI탭','네이버 AI 브리핑')
    assert.deepEqual(c.groups.map(g=>g.name).sort(),ai.sort())
    assert.equal(scope(c),c.id==='incheon'?'AI 6곳':'Claude·Gemini')
    assert.equal(c.week,edition)
    assert.deepEqual(Object.values(summarize(c)),expected[c.id])
    assert.ok(storyFor(c).corrected.startsWith(storyFor(c).name))
    assert.ok(copyText(c).includes('출처: '+source))
  }
  assert.doesNotMatch(copyText(ordered[0]),/URL/)
})
test('Gate A: reject wrong totals, URL count, domains, AI and edition metadata',()=>{
  const bad=[
    a=>a.daegu.groups[0].items.pop(),
    a=>a.daegu.groups[0].items[0].url='https://news.jkn.co.kr/',
    a=>a.daegu.groups[0].items[0].domain='new.example',
    a=>a.ulsan.groups[0].items[1].url=a.ulsan.groups[0].items[0].url,
    a=>a.jeju.groups[1].name='Other',
    a=>a.busan.groups[0].items.push(a.busan.groups[0].items[0]),
    a=>a.incheon.groups[2].name='Other',
    a=>a.incheon.week='2026-12-13',
    a=>a.busan.slug='other--busan',
    a=>a.ulsan.id='daegu'
  ]
  for(const mutate of bad){
    const data=structuredClone(cases)
    mutate(Object.fromEntries(data.map(c=>[c.id,c])))
    assert.throws(()=>validate(data))
  }
})
test('Gate B: either domain can be folded first, with no double subtraction',()=>{
  for(const c of validate(cases).slice(0,3)){
    const tasks=steps(c)
    for(const first of tasks){
      const folded=[]
      assert.ok(availableGroups(tasks).includes(first))
      const left=availableGroups(tasks.filter(t=>t!==first))
      assert.ok(!left.includes(first))
      for(const t of [first,...left]){
        const before=remaining(c,folded).length
        folded.push(t)
        const delta=before-remaining(c,folded).length
        assert.equal(delta,t.items.length-1)
        const reason=foldReason(c,t,delta)
        if(t.shared)assert.match(reason,/두 AI 공유 1건/)
        if(t.within&&c.id!=='jeju')assert.match(reason,/한 AI 안 반복 1건/)
        if(c.id==='jeju')assert.match(reason,/서로 다른 URL/)
      }
      assert.equal(remaining(c,folded).length,summarize(c).domains)
    }
  }
})
test('Gate B: Busan keeps all rows, Incheon compares URLs before domains',()=>{
  const [,,,b,i]=validate(cases)
  assert.equal(remaining(b,[]).length,5)
  assert.equal(availableGroups(steps(b)).length,0)
  const tasks=steps(i)
  const first=availableGroups(tasks)
  assert.ok(first.every(t=>t.field==='url'))
  const second=availableGroups(tasks.filter(t=>!first.includes(t)))
  assert.ok(second.every(t=>t.field==='domain'))
  assert.deepEqual([[],first,[...first,...second]].map(f=>remaining(i,f).length),[43,37,16])
})
test('Gate B: each teaser omits the next domain answer',()=>{
  const list=validate(cases)
  const lines=list.slice(0,-1).map((c,i)=>{
    const next=list[i+1],line=catalog[c.id].preview(c,next)
    assert.ok(!line.includes(summarize(next).domains+'개'))
    return line
  })
  assert.deepEqual(lines,[
    '똑같이 4건씩 인용했습니다. 이번에도 6개일까요?',
    'URL 13개가 모두 다릅니다. 사이트도 13개일까요?',
    '지금까지는 항상 중복이 있었습니다. 이번에도 그럴까요?',
    '마지막 사건입니다. AI 6곳이 남긴 인용 43건을 추적하세요.'
  ])
})
