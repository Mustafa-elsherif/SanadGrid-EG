import {english,switcher} from './locale.mjs'
import {lesson} from './wisal-en.mjs'
import {plans,replay,inflow} from './balance.mjs'
const $=id=>document.getElementById(id)
const fmt=x=>x.toFixed(2)
const text=(id,s)=>$(id).textContent=s
const actionsAr=['راحة','نزح','صيانة']
const namesAr=['نزح مبكر','منتصف النهار','ثابت تاريخي','تنبؤ الأشجار','أيام مشابهة','أقل ندم','معرفة المستقبل']
function kit(){
 const storm=[inflow.slice().sort((a,b)=>b-a),inflow,inflow.slice().reverse()][$('storm').selectedIndex]
 return {storm,panels:Number($('panels').value),capacity:Number($('capacity').value)}
}
function simulate(series,decision){return replay(series,decision,kit())}
let records,record,plan,locked=false,timer,revision=0
let action=actionsAr,names=namesAr
const [intro,hint]=[$('headline').textContent,$('hint').textContent]
function stop(){
 clearInterval(timer);timer=null;text('play',(english?'▶ Play':'▶ تشغيل'))
}
function frame(){
 bands()
 const t=Number($('hour').value)
 const f=simulate(record[locked?1:2],plan).frames[t]
 text('clock',String(9+t).padStart(2,'0')+':00 → '+(10+t)+':00')
 text('pv','PV  '+fmt(f.sun)+' kWh')
 text('soc','BAT  '+fmt(f.charge)+' / '+kit().capacity+' kWh')
 text('pump','OUT  '+fmt(f.pump)+' m³')
 text('tank','BASIN  '+fmt(f.water)+' / 24 m³')
 text('activity',action[plan[t]])
 $('flow').style.opacity=f.pump>0?'1':'0'
 $('battery').setAttribute('width',68*f.charge/kit().capacity)
 const water=$('water'),h=120*f.water/24
 water.replaceChildren()
 for(const [d,fill] of [
  ['M0 0l145 66v'+h+'l-145 -66Z','url(#liquid)'],
  ['M145 66l147 -68v'+h+'l-147 68Z','#177789'],
  ['M0 0L147 -67L292 -2L145 66Z','#51ccca']]){
   const p=document.createElementNS('http://www.w3.org/2000/svg','path')
   p.setAttribute('d',d);p.setAttribute('fill',fill)
   p.setAttribute('transform','translate(0 '+(120-h)+')')
   water.append(p)
 }
 Array.from($('slots').children).forEach((b,i)=>b.classList.toggle('active',t===i))
}
function render(){
 $('slots').replaceChildren()
 plan.forEach((a,i)=>{
  const b=document.createElement('button')
  b.dataset.a=a
  for(const [tag,value] of [['strong',String(i+9).padStart(2,'0')+':00'],['span',fmt(record[locked?1:2][i]*kit().panels*.78)],['b',action[a]],['i','+ '+kit().storm[i]+' m³']]){
   const e=document.createElement(tag);e.textContent=value;b.append(e)
  }
  b.title=(english?'Historical range 10–90% · ':'نطاق الإشعاع التاريخي 10–90% · ')+record[3][i]+' – '+record[4][i]+' kWh/m²'
  b.onclick=()=>{
    stop();$('hour').value=i
    if(locked){frame();return}
    plan[i]=(a+1)%3
    $('policy').selectedIndex=-1
    render();$('slots').children[i].focus({preventScroll:true})
  }
  $('slots').append(b)
 })
 const count=a=>plan.filter(x=>x===a).length
 $('reveal').disabled=count(1)!==3||count(2)!==1
 $('policy').disabled=locked
 $('result').hidden=!locked
 text('mode',locked?(english?'Measured replay':'إعادة تشغيل بالقياسات الفعلية'):(english?'Tree forecast':'محاكاة بتوقّع الأشجار'))
 text('unit',locked?(english?'Energy from measured irradiation · kWh':'طاقة من الإشعاع المقاس · ك.و.س'):(english?'Forecast solar energy · kWh':'طاقة شمسية متوقعة · ك.و.س'))
 text('key',locked?(english?'Select an hour to inspect':'اختار ساعة لفحصها'):(english?'Tap to cycle through idle, pump and service':'اضغط للتبديل بين راحة ونزح وصيانة'))
 text('headline',english?lesson[intro]:intro);text('hint',english?lesson[hint]:hint)
 text('reveal',locked?(english?'Try the same day again':'أعد التدريب على نفس اليوم'):(english?'Lock schedule and reveal →':'ثبّت القرار واكشف النتيجة ←'))
 text('status',english?'Pump '+count(1)+'/3 · Service '+count(2)+'/1':'نزح '+count(1)+'/3  ·  صيانة '+count(2)+'/1')
 if(locked){
   const score=simulate(record[1],plan)
   text('headline',fmt(score.loss)+(english?' loss points':' نقطة خسارة'))
   text('hint',english?
     'Overflow '+fmt(score.spill)+' m³. Water left '+fmt(score.water)+' m³. Unmet demand '+fmt(score.baseGap)+' kWh for essentials and '+fmt(score.shopGap)+' kWh for service.':
     'انسكب '+fmt(score.spill)+' م³ وتبقّى '+fmt(score.water)+' م³. عجز الأحمال الأساسية '+fmt(score.baseGap)+' ك.و.س وعجز الصيانة '+fmt(score.shopGap)+' ك.و.س.')
   text('status',(english?'Plan comparison · lower is better':'مقارنة الخطط · الأقل أفضل'))
   $('bars').replaceChildren()
   const best=Math.min(...plans.map(p=>simulate(record[1],p).loss))
   const values=[score.loss,...record[5].map(id=>simulate(record[1],plans[id]).loss),best]
   values.forEach((v,i)=>{
     const line=document.createElement('div'),label=document.createElement('span')
     label.textContent=[(english?'Your plan':'قرارك'),...names][i]
     line.append(label,fmt(v));$('bars').append(line)
   })
 }
 frame()
}
function reset(){
 stop()
 record=records[$('day').selectedIndex];locked=false
 if($('policy').selectedIndex<0)$('policy').value='4'
 plan=plans[record[5][Number($('policy').value)]].slice()
 $('hour').value=1
 render()
}
async function load(){
 stop()
 const id=++revision
 $("shuffle").disabled=true;document.querySelector(".console").inert=true;document.querySelector(".strip").inert=true
 $('day').disabled=true
 $('station').disabled=true
 const response=await fetch($('station').value+'.json')
 if(!response.ok)throw Error('dataset')
 const rows=await response.json()
 const robust=(await (await fetch('robust.json')).json())[$('station').value]
 rows.forEach((r,i)=>{r[5][5]=robust[i]})
 if(id!==revision)return
 records=rows
 $("shuffle").disabled=false;document.querySelector(".console").inert=false;document.querySelector(".strip").inert=false
 $('day').replaceChildren(...records.map(([d])=>new Option(d,d)))
 $('station').disabled=$('day').disabled=false
 reset()
}
$('hour').oninput=()=>{stop();frame()}
$('play').onclick=()=>{
 if(timer){stop();return}
 $('hour').value=0;frame();text('play',(english?'Ⅱ Pause':'Ⅱ إيقاف'))
 timer=setInterval(()=>{$('hour').stepUp();frame();if($('hour').value==='7')stop()},900)
}
for(const id of ['capacity','panels','storm'])$(id).onchange=()=>{if(record){stop();render()}}
$('policy').onchange=$('day').onchange=reset
$('station').onchange=()=>load().catch(fail)
$('shuffle').onclick=()=>{
 $('day').selectedIndex=($('day').selectedIndex+1+Math.floor(Math.random()*(records.length-1)))%records.length
 reset()
}
$('reveal').onclick=()=>{stop();locked=!locked;$('hour').value=locked?7:1;render()}
$('brief').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
$('save').onclick=()=>{
 const log={station:$('station').value,date:record[0],actions:plan.map(x=>action[x]),kit:kit(),ghi:record[1],forecast:record[2],...simulate(record[1],plan)}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json'}))
 a.download='Wisal-'+log.station+'-'+log.date+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function fail(){text('hint',(english?'Cannot load measurements. Reopen from a web server.':'تعذر تحميل القياسات. أعد فتح الصفحة من خادم الويب.'))}
switcher(lesson,()=>{
 action=english?['Idle','Pump','Service']:actionsAr
 names=english?['Early pumping','Midday','Historical fixed','Tree forecast','Similar days','Minimax regret','Perfect foresight']:namesAr
 stop()
 if(record)render()
})
load().catch(fail)
function bands(){
 const [,actual,forecast,low,high]=record
 const hit=actual.filter((v,i)=>v>=low[i]&&v<=high[i]).length
 const difference=kit().panels*.78*actual.reduce((sum,x,i)=>sum+x-forecast[i],0)
 text('debrief',english?(locked?
  'Measured solar energy minus forecast '+fmt(difference)+' kWh. '+hit+' of 8 hours fell within the band.':
  'Select an hour to inspect the forecast. Measurements stay hidden until you lock the schedule.'):locked?'طاقة الشمس المحسوبة من القياس '+(difference<0?'أقل':'أعلى')+' من التوقع بمقدار '+fmt(Math.abs(difference))+' ك.و.س. داخل النطاق '+hit+' من 8 ساعات.':'اختار ساعة لمراجعة توقعها. قراءة اليوم تفضل مخفية لحد تثبيت الجدول.')
 $('bands').replaceChildren()
 for(let t=0;t<8;t++){
   const button=document.createElement('button'),label=document.createElement('span')
   label.textContent=String(t+9).padStart(2,'0')
   button.setAttribute('aria-pressed',String(Number($('hour').value)===t))
   const info=label.textContent+':00 · '+fmt(forecast[t])+' kWh/m²'+(locked?' → '+fmt(actual[t])+' kWh/m²':'')
   button.title=info;button.setAttribute('aria-label',info)
   button.append(label)
   const mark=(tag,value)=>{
     const node=document.createElement(tag)
     node.style.bottom=(25+80*value)+'px'
     button.append(node);return node
   }
   mark('i',low[t]).style.height=80*(high[t]-low[t])+'px'
   mark('b',forecast[t])
   if(locked)mark('em',actual[t])
   button.onclick=()=>{stop();$('hour').value=t;frame();$('bands').children[t].focus({preventScroll:true});text('debrief',info)}
   $('bands').append(button)
 }
}
