// Display order and fixed-edition checks. UI totals always come from the receipts.
export const edition='2026-12-20'
export const source='GenRank.com'
const pair=['Claude','Gemini']
const six=[...pair,'GPT-6 Luna','구글 AI 개요','네이버 AI탭','네이버 AI 브리핑']
export const catalog={
  daegu:{slug:'places-cafes--daegu',name:'대구 카페',ai:pair,check:[8,null,6],targets:[2],
    preview:(c,next)=>'똑같이 '+next.groups[0].items.length+'건씩 인용했습니다. 이번에도 '+summarize(c).domains+'개일까요?',
    words:m=>['AI 두 곳이',m.total+'개 사이트에서','검증한','대구 카페'],
    why:'인용 건수와 도메인 수는 달라요. 링크를 달았다고 내용을 검증했는지는 알 수 없어요.',
    title:m=>'두 AI 답변의 인용 '+m.total+'건에 도메인 '+m.domains+'개'},
  ulsan:{slug:'services-auto-repair--ulsan',name:'울산 카센터',ai:pair,check:[8,8,5],targets:[2],
    preview:(_,next)=>{
      const {urls}=summarize(next)
      return 'URL '+urls+'개가 모두 다릅니다. 사이트도 '+urls+'개일까요?'
    },
    words:m=>['울산 카센터,','두 AI가','서로 다른 사이트 '+m.total+'곳을','인용했다'],
    why:'한 답변 안에서 반복된 도메인이 다른 답변에도 등장했어요.',
    title:m=>'두 AI의 인용 '+m.total+'건을 묶으니 도메인 '+m.domains+'개'},
  jeju:{slug:'places-campsites--jeju',name:'제주 캠핑장',ai:pair,check:[13,13,8],targets:[2],
    preview:()=>'지금까지는 항상 중복이 있었습니다. 이번에도 그럴까요?',
    words:m=>['제주 캠핑장,','두 AI가','도메인 '+m.total+'개를','인용했다'],
    why:'두 AI가 공유한 도메인은 없지만 Claude 안에서 반복이 있었어요.',
    title:m=>'공통 도메인 없이 인용 '+m.total+'건에 도메인 '+m.domains+'개'},
  busan:{slug:'services-events-florists--busan',name:'부산 꽃집',ai:pair,check:[5,5,5],targets:[2,3],
    preview:(_,next)=>'마지막 사건입니다. '+scope(next)+'이 남긴 인용 '+summarize(next).total+'건을 추적하세요.',
    words:()=>['부산 꽃집,','두 AI가','같은 사이트를','중복 인용했다'],
    why:'두 답변에서 도메인이 모두 달랐어요.',
    title:m=>'두 AI의 인용 '+m.total+'건 모두 서로 다른 도메인'},
  incheon:{slug:'services-education-driving--incheon',name:'인천 운전면허학원',ai:six,check:[43,37,16],targets:[2],
    words:(m,c)=>['인천 운전면허학원,',scope(c)+'이','서로 다른 URL '+m.total+'개를','인용했다'],
    why:'같은 URL이 여러 번 등장했고, 다른 URL도 한 도메인에 속할 수 있어요.',
    title:(m,c)=>scope(c)+'의 인용 '+m.total+'건에서 URL '+m.urls+'개 확인'}
}
export const ids=Object.keys(catalog)
export function storyFor(c){
  const {name,words,targets,why,title}=catalog[c.id]
  const m=summarize(c),parts=words(m,c)
  return {name,words:parts,targets,why,draft:parts.join(' '),corrected:name+', '+title(m,c)}
}
export function entries(c){
  const urls=new Map()
  return c.groups.flatMap(g=>g.items.map((i,k)=>{
    if(i.url&&!urls.has(i.url))urls.set(i.url,urls.size+1)
    return {...i,ai:g.name,id:g.name+'-'+k,number:urls.get(i.url)}
  }))
}
export function summarize(c){
  const list=entries(c)
  return {total:list.length,urls:list.every(i=>i.url)?new Set(list.map(i=>i.url)).size:null,domains:new Set(list.map(i=>i.domain)).size}
}
export function validate(data){
  if(!Array.isArray(data)||data.length!==ids.length)throw Error('사건 누락')
  const records=new Map(data.map(c=>[c.id,c]))
  return ids.map(id=>{
    const c=records.get(id),rule=catalog[id]
    if(!c||c.week!==edition||c.slug!==rule.slug||typeof c.question!=='string'||!c.question.trim())throw Error('측정 정보 오류')
    if(!Array.isArray(c.groups)||c.groups.length!==rule.ai.length||
      !rule.ai.every(name=>c.groups.some(g=>g.name===name)))throw Error('AI 응답 불일치')
    for(const g of c.groups){
      if(!Array.isArray(g.items)||!g.items.length)throw Error('빈 영수증')
      if((id==='daegu'||id==='ulsan')&&g.items.length!==4)throw Error('AI별 인용 건수 불일치')
      for(const item of g.items){
        if(typeof item.domain!=='string'||!/^[a-z0-9.-]+\.[a-z]+$/.test(item.domain))throw Error('도메인 오류')
        if(id==='daegu'){
          if(item.url!==null)throw Error('대구 URL 자료 불일치')
          continue
        }
        const u=new URL(item.url)
        if(!['https:','http:'].includes(u.protocol)||u.username||u.password||
          (u.hostname!==item.domain&&u.hostname!=='www.'+item.domain))throw Error('URL 오류')
      }
    }
    const {total,urls,domains}=summarize(c)
    if([total,urls,domains].some((n,i)=>n!==rule.check[i]))throw Error('고정판 집계 불일치')
    return c
  })
}
export function bucket(list,field){
  const map=new Map()
  for(const item of list){
    const v=item[field]
    if(v==null)continue
    if(!map.has(v))map.set(v,[])
    map.get(v).push(item)
  }
  return map
}
export function clusters(c,field){
  return [...bucket(entries(c),field)].filter(([,items])=>field==='url'?items.length>1:new Set(items.map(i=>i.url||i.id)).size>1)
    .map(([key,items])=>({key,field,items,shared:new Set(items.map(i=>i.ai)).size>1,within:[...bucket(items,'ai').values()].some(g=>g.length>1)}))
}
export function steps(c){
  return [...clusters(c,'url'),...clusters(c,'domain')]
}
// All groups in the current phase are valid, regardless of discovery order.
export function availableGroups(pending){
  return pending.some(t=>t.field==='url')?pending.filter(t=>t.field==='url'):pending
}
export function foldReason(c,group,removed){
  if(group.field==='url')return '같은 URL '+removed+'건 접기'
  if(c.id==='incheon')return '같은 도메인의 서로 다른 URL '+removed+'줄 접기'
  if(c.id==='jeju')return '서로 다른 URL · 같은 도메인 '+removed+'줄 접기'
  const aiCount=new Set(group.items.map(i=>i.ai)).size
  const repeated=group.items.length-aiCount
  const shared=aiCount-1
  const reasons=[]
  if(repeated)reasons.push('한 AI 안 반복 '+repeated+'건')
  if(shared)reasons.push('두 AI 공유 '+shared+'건')
  return reasons.join(' + ')+' 접기'
}
export function remaining(c,folded){
  let rows=entries(c)
  for(const f of folded){
    let first=true
    rows=rows.filter(i=>{
      if(i[f.field]!==f.key)return true
      if(first){first=false;return true}
      return false
    })
  }
  return rows
}
export const sourceLink=c=>'https://www.genrank.com/ko-kr/q/'+c.slug
export const scope=c=>c.groups.length===2?'Claude·Gemini':'AI '+c.groups.length+'곳'
export function evidence(c){
  const list=entries(c)
  const groups=clusters(c,'domain')
  const shared=groups.find(g=>g.shared)
  switch(c.id){
    case 'daegu':
      return '두 답변의 인용 목록에 모두 '+shared.key+'이 등장했다.'
    case 'ulsan':
      return shared.key+' 인용은 '+c.groups.map(g=>g.name+' '+shared.items.filter(i=>i.ai===g.name).length+'건').join(', ')+'이었다.'
    case 'jeju':
      return '두 AI가 함께 인용한 도메인은 없었다. Claude 답변 안에서 '+groups.map(g=>g.key+' '+g.items.length+'건').join(', ')+'이 확인됐다.'
    case 'incheon': {
      const repeated=clusters(c,'url').find(g=>g.items.length===list.filter(i=>i.domain===g.items[0].domain).length&&new Set(g.items.map(i=>i.ai)).size>=3)
      return repeated?'AI '+new Set(repeated.items.map(i=>i.ai)).size+'곳이 '+repeated.items[0].domain+'의 같은 URL을 인용했다.':'같은 URL이 여러 답변에 등장했다.'
    }
    case 'busan':return '두 답변에 반복된 도메인은 없었다.'
  }
}
export function fact(c){
  const {total,urls,domains}=summarize(c)
  return '“'+c.question+'”에 대한 '+scope(c)+' 답변에서 인용 '+total+'건을 확인했다. '+(urls===null?'':'서로 다른 URL은 '+urls+'개, ')+'도메인은 '+domains+'개였다. '+evidence(c)
}
export function copyText(c){
  return fact(c)+'\n측정 주 '+c.week+' · 출처: '+source+'\n'+sourceLink(c)
}
