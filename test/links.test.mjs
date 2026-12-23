import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checkLinks,exampleLinks} from '../public/links.js'

test('예시는 링크 4줄, URL 3개, 도메인 2개이며 문장에 주소가 없다',()=>{
  const r=checkLinks(exampleLinks)
  assert.deepEqual([r.lines,r.urls,r.domains],[4,3,2])
  assert.deepEqual(r.groups,[
    {host:'a.example',count:3,rows:[[1,2],[3]]},
    {host:'b.example',count:1,rows:[[4]]}
  ])
  assert.equal(r.sentence,'참고 링크 4줄에서 서로 다른 URL 3개와 도메인 2개를 확인했습니다.')
  assert.deepEqual(r.unread,[])
})

test('빈 줄과 공백을 제외하되 읽지 못한 줄과 URL 묶음은 입력의 실제 줄 번호를 가리킨다',()=>{
  const r=checkLinks('  \r\n https://a.example/post1 \r\n제목\r\n\r\n\tHTTPS://A.EXAMPLE/post1/\t\rno.example\r\n')
  assert.deepEqual([r.lines,r.urls,r.domains],[2,1,1])
  assert.deepEqual(r.unread,[3,6])
  assert.deepEqual(r.groups[0].rows,[[2,5]])
})

test('정상 링크가 없으면 복사용 문장을 만들지 않는다',()=>{
  assert.deepEqual(checkLinks(' \t \n'),{lines:0,urls:0,domains:0,unread:[],groups:[],sentence:''})
  const bad=['a.example/post1','//a.example','https:','https:example.org','http:///missing','http://:90',
    'https://a.example hello','https://a.example/path https://b.example','https://a.example:65536',
    'mailto:me@example.test','ftp://a.example','data:text/plain,hello','javascript:void(0)','<b>example</b>']
  const r=checkLinks(bad.join('\n'))
  assert.equal(r.sentence,'')
  assert.equal(r.lines,0)
  assert.deepEqual(r.unread,bad.map((_,i)=>i+1))
})

test('기본 포트, 경로 끝 슬래시, 호스트 대소문자만 다른 주소를 합친다',()=>{
  const r=checkLinks([
    'HTTP://A.Example:80','http://a.example/',
    'https://a.example:443/One/','https://A.EXAMPLE/One',
    'https://a.example:80/One','https://a.example/one','http://a.example/One'
  ].join('\n'))
  assert.deepEqual([r.lines,r.urls,r.domains],[7,5,1])
  assert.deepEqual(r.groups[0].rows,[[1,2],[3,4],[5],[6],[7]])
})

test('서로 다른 쿼리, 순서, 추적용 매개변수, 쿼리 끝 슬래시와 프래그먼트를 보존한다',()=>{
  const paths=['/p','/p?utm_source=a','/p/?utm_source=a','/p?utm_source=b','/p?utm_source=a/',
    '/p?a=1&b=2','/p?b=2&a=1','/p#one','/p#two','/p?x=%2F','/p?x=/']
  const r=checkLinks(paths.map(s=>'https://a.example'+s).join('\n'))
  assert.deepEqual([r.lines,r.urls,r.domains],[11,10,1])
  assert.deepEqual(r.groups[0].rows[1],[2,3])
  assert(!JSON.stringify(r).includes('utm_source'))
})

test('포트 구분 없이 전체 호스트 이름으로 묶고 하위도메인을 각각 센다',()=>{
  const r=checkLinks(['https://example.org','https://a.example.org','https://b.example.org',
    'https://A.EXAMPLE.ORG:8443/path','https://www.example.org'].join('\n'))
  assert.deepEqual([r.lines,r.urls,r.domains],[5,5,4])
  assert.deepEqual(r.groups[0],{host:'a.example.org',count:2,rows:[[2],[4]]})
})

test('반환값에 원문, 사용자 정보, 경로, 쿼리와 읽지 못한 문장을 남기지 않는다',()=>{
  const r=checkLinks('https://sample-user@a.example/sample-path?q=sample-query#sample-fragment\nsample-unread')
  assert.deepEqual(r.unread,[2])
  assert.equal(r.groups[0].host,'a.example')
  assert.doesNotMatch(JSON.stringify(r),/sample-/)
})
