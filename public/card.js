import {scope,source} from './model.js'

// The exported image uses its own fixed layout so browser controls and safe areas cannot crop it.
export async function makeCard(c,{kind,link,cases}={}){
  if(kind!=='challenge'&&kind!=='finish')throw Error('지원하지 않는 카드 형식')
  await Promise.all([document.fonts.load('750 48px EditorSans','편집'),document.fonts.load('500 35px EditorSans','근거'),document.fonts.load('900 70px EditorSerif','인용')])
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1350
  const ctx=canvas.getContext('2d')
  const ink='#152d39',paper='#faf8ef',red='#bf391d'
  function box(x,y,w,h,color=ink){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function label(s,x,y,size,{color=ink,serif=false,align='left',max=920,weight=750}={}){
    ctx.fillStyle=color;ctx.textAlign=align
    do{ctx.font=`${serif?900:weight} ${size--}px ${serif?'EditorSerif,serif':'EditorSans,sans-serif'}`}while(ctx.measureText(s).width>max&&size>24)
    ctx.fillText(s,x,y,max)
  }
  box(0,0,1080,1350,paper);box(0,0,1080,22,ink)
  label('AI 인용 탐정',76,126,52,{serif:true})
  label(kind==='challenge'?'친구 도전장':'전 사건 완주',1000,124,38,{align:'right',color:red})
  box(76,163,928,4)
  if(kind==='challenge'){
    const prompts={
      daegu:['두 AI가 함께 인용한','도메인을 찾을 수 있나요?'],
      ulsan:['두 영수증에 같은 주소가','몇 번 등장했을까요?'],
      jeju:['서로 다른 URL 속에','같은 도메인이 있을까요?'],
      busan:['꽃집을 추천한 두 답변,','겹치는 도메인이 있을까요?'],
      incheon:['같은 URL과 같은 도메인,','어떻게 구분할까요?']
    }
    const [one,two]=prompts[c.id]
    label('“'+c.question+'”',76,285,46,{color:red})
    label(one,76,436,83,{serif:true})
    label(two,76,550,83,{serif:true})
    label(scope(c)+' 인용 영수증',76,682,43)
    box(76,790,928,252,ink)
    label('직접 수사하기 →',540,898,54,{align:'center',color:paper})
    label(link,540,976,38,{align:'center',color:paper,max:865})
  }else{
    label('편집장 완주 인증서',76,332,94,{serif:true})
    label('모든 기사 제목 교정 완료',76,436,62,{color:red})
    cases.forEach((x,i)=>{
      const y=538+i*108
      box(76,y,928,2)
      ctx.beginPath();ctx.moveTo(86,y+48);ctx.lineTo(99,y+62);ctx.lineTo(128,y+29)
      ctx.lineWidth=7;ctx.strokeStyle=red;ctx.stroke()
      label(x.question,175,y+68,40,{max:586})
      label(scope(x),1000,y+68,32,{align:'right',max:225})
    })
    label('인용 건수와 출처 수를 구분하고 과장된 표현을 고쳤습니다.',76,1110,34)
  }
  box(76,1160,928,3)
  label('측정 주 '+c.week,76,1255,39,{max:444})
  label('출처: '+source,1004,1255,39,{align:'right',max:454})
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/png'))
}
