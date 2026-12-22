import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {summarize,validate,edition as pinned,catalog} from '../public/model.js'

const snapshot=fileURLToPath(new URL('../public/cases.json',import.meta.url))

// Only this offline server-side task can contact GenRank. Never re-fetch the fixed edition.
async function readResponse(root,week,slug) {
  const dir=join(root,'sample-'+week), file=join(dir,slug+'.json')
  try{return JSON.parse(await readFile(file,'utf8'))}
  catch(e){if(e.code!=='ENOENT')throw e}
  if(week===pinned || !process.argv.includes('--fetch-missing')) throw Error('저장된 응답이 필요합니다. '+slug)
  const key=process.env.GENRANK_API_KEY
  if(!key)throw Error('서버 인증 설정이 필요합니다.')
  const endpoint='https://www.genrank.com/api/v2/questions/'+slug+'/results?language=ko&week='+week
  const r=await fetch(endpoint,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(12000),redirect:'error'})
  if(!r.ok)throw Error('GenRank HTTP '+r.status)
  const {week_start,question,models,responses,meta}=await r.json()
  if(week_start!==week || question?.slug!==slug || !responses?.length || meta?.partial?.length) throw Error('응답 불완전')
  const cache={week_start,question:{slug,text:question.text,region_id:question.region_id},
    models:models.map(({name,model_id})=>({name,model_id})),
    responses:responses.map(({model_id,week_start,status,citations})=>({model_id,week_start,status,citations:citations?.map(({domain,url})=>({domain,url}))}))}
  const text=JSON.stringify(cache)
  if(text.includes(key))throw Error('응답 저장 불가')
  await mkdir(dir,{recursive:true})
  await writeFile(file,text,{flag:'wx'})
  return cache
}
const aliases={'Google AI Overviews':'구글 AI 개요','Naver AI Tab':'네이버 AI탭','Naver AI Briefing':'네이버 AI 브리핑'}
function project(raw,id,slug,week){
  if(raw.week_start!==week || raw.question.slug!==slug || !raw.question.region_id)throw Error('질문 정보 불일치')
  const names=new Map(raw.models.map(m=>[m.model_id,m.name]))
  const groups=[]
  for (const row of raw.responses){
    const model=names.get(row.model_id)
    if(!model)throw Error('AI 정보 누락')
    const name=model.startsWith('Claude')?'Claude':model.startsWith('Gemini')?'Gemini':aliases[model]||model
    if(id!=='incheon'&&!['Claude','Gemini'].includes(name))continue
    if(row.status!=='ok'||row.week_start!==week||!Array.isArray(row.citations))throw Error('응답 불완전')
    groups.push({name,items:row.citations.map(({domain,url})=>({domain,url}))})
  }
  return {id,slug,week,question:raw.question.text,groups}
}
async function build(){
  const root=process.env.GENRANK_CACHE_DIR
  if(!root){
    const data=JSON.parse(await readFile(snapshot,'utf8'))
    return validate(data)
  }
  const week=process.env.SAMPLE_WEEK||pinned
  if(!/^\d{4}-\d{2}-\d{2}$/.test(week))throw Error('측정 주 형식 오류')
  const data=[]
  for(const [id,{slug}] of Object.entries(catalog)){
    if(id==='daegu'&&week===pinned){
      const old=JSON.parse(await readFile(join(root,'daegu-20261221-112643758.json'),'utf8'))
      if(old.week!==week||old.question!==slug)throw Error('대구 기록 확인 필요')
      data.push({id,slug,week,question:'대구 카페 추천해 줘',groups:old.services.map(s=>({name:s.service,items:s.domains.map(domain=>({domain,url:null}))}))})
    }else data.push(project(await readResponse(root,week,slug),id,slug,week))
  }
  if(week!==pinned){console.log('추가 주차는 별도 검토용 캐시에만 저장됩니다.');return data}
  validate(data)
  const generated=JSON.stringify(data,null,2)+'\n'
  try{await writeFile(snapshot,generated,{flag:'wx'})}
  catch(e){
    if(e.code!=='EEXIST'||JSON.stringify(validate(JSON.parse(await readFile(snapshot,'utf8'))))!==JSON.stringify(data))throw e
  }
  return data
}
try{
  for(const c of await build())console.log(c.id, summarize(c))
}catch(e){console.error('자료 준비 중단. 기존 공개본은 유지됩니다.',e.code||e.name);process.exitCode=1}
