const $=id=>document.getElementById(id),audio=$('audio')
const icons={
play:'M7 4v16l13-8z',pause:'M6 4h4v16H6zm8 0h4v16h-4z',prev:'M5 5h2v14H5zm14 0v14L8 12z',next:'M17 5h2v14h-2zM5 5v14l11-7z',
loop:'M5 5h12V2l5 4-5 4V7H5a1 1 0 0 0-1 1v5H2V8a3 3 0 0 1 3-3zm14 14H7v3l-5-4 5-4v3h12a1 1 0 0 0 1-1v-5h2v5a3 3 0 0 1-3 3z',
mute:'M2 9h4l6-5v16l-6-5H2zm13 0 1.4-1.4 2.6 2.8 2.6-2.8L23 9l-2.6 2.8 2.6 2.8-1.4 1.4-2.6-2.8-2.6 2.8-1.4-1.4 2.6-2.8z',
sound:'M2 9h4l6-5v16l-6-5H2zm12-1q4 4 0 8l1.5 1.5q5.5-5.5 0-11zm3-3q7 7 0 14l1.5 1.5q8.5-8.5 0-17z'}
function icon(id){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>'}
const categories=['全部','游戏配乐','声音设计','录音混音']
const tracks=[
['day','田野 · 白昼','Fields by Day',1,'Lo-fi Jazz','为农场的白天创作的主题曲。作曲、编曲与混音。','#29554b'],
['night','田野 · 入夜','Fields at Night',1,'Lo-fi Jazz','同一片田野的夜间配乐。作曲、编曲与混音。','#293862'],
['foley','农场拟音','Farm Foley',2,'Foley','锄地、播种、伐木、采矿和拾取金币的动作音效选段。','#52452a'],
['space','Last Recording','Binaural Mix',3,'双耳混音','空间录音、编曲与全景声混音。建议戴耳机听。','#482c59'],
['piano','夜曲 Op. 9 No. 2','Piano Recording',3,'古典钢琴','肖邦钢琴夜曲。负责话筒摆位、录音、剪辑与混音。','#573d30'],
['home','小屋','Home',1,'Lo-fi Jazz','生活模拟游戏的室内场景配乐。作曲、编曲与混音。','#623f37'],
['town','小镇','Town',1,'Lo-fi Jazz','小镇街区的场景配乐。作曲、编曲与混音。','#273d58'],
['bar','酒馆','Tavern',1,'Lo-fi Jazz','酒馆场景配乐。作曲、编曲与混音。','#602839'],
['shop','杂货铺','Shop',1,'Lo-fi Jazz','商店场景配乐。作曲、编曲与混音。','#315053'],
['wild','旷野','Wilderness',1,'Lo-fi Jazz','野外探索时的场景配乐。作曲、编曲与混音。','#404b31']
].map(([id,name,en,cat,style,desc,glow])=>({id,name,en,cat,style,desc,glow,...waves[id]}))
const media=(id,ext)=>window.assets?.[id+'.'+ext]||id+'.'+ext
let current=tracks.find(t=>t.id===location.hash.slice(1))||tracks[0],filter=0,bars=[],serial=0
const time=t=>Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2)
const visible=()=>tracks.filter(t=>!filter||t.cat===filter)
function setBtn(el,type,label){el.innerHTML=icon(type);el.title=label;el.setAttribute('aria-label',label)}
function render(){
 $('count').textContent=visible().length+' 首'
 $('list').replaceChildren()
 Array.from($('filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
 visible().forEach((t,i)=>{
  const el=document.createElement('button');el.className='row';el.dataset.track=t.id
  el.innerHTML='<span class="num">'+String(i+1).padStart(2,'0')+'</span><img alt="" loading="lazy" src="'+media(t.id,'jpg')+'"><span class="name">'+t.name+'<span class="en">'+t.en+'</span></span><span class="type">'+categories[t.cat]+'</span><span class="time">'+time(t.duration)+'</span><span class="action"></span>'
  el.onclick=()=>t===current?toggle():select(t,true)
  $('list').append(el)
 })
 sync()
}
function sync(){
 const on=!audio.paused&&!audio.ended
 document.body.classList.toggle('playing',on)
 setBtn($('play'),on?'pause':'play',on?'暂停':'播放')
 for(const el of $('list').children){
 const active=el.dataset.track===current.id,playing=active&&on
 el.setAttribute('aria-current',active)
 el.querySelector('.action').innerHTML=icon(playing?'pause':'play')
 el.setAttribute('aria-label',(playing?'暂停':'播放')+el.querySelector('.name').firstChild.textContent)
 }
}
function progress(){
 const p=Math.max(0,Math.min(1,audio.currentTime/current.duration||0));$('now').textContent=time(audio.currentTime||0)
 $('seek').value=p*1000;$('seek').setAttribute('aria-valuetext',time(audio.currentTime||0)+' / '+time(current.duration))
 $('wave').style.setProperty('--pct',p*100+'%');bars.forEach((e,i)=>e.classList.toggle('on',i<p*bars.length))
}
function select(t,start){
 serial++;current=t;$('notice').textContent='';audio.pause();audio.src=media(t.id,'mp3')
 $('cover').src=media(t.id,'jpg');$('title').textContent=t.name;$('genre').textContent=categories[t.cat]+'  /  '+t.style
 $('desc').textContent=t.desc;$('end').textContent=time(t.duration)
 document.body.style.setProperty('--glow',t.glow)
 bars.forEach(e=>e.remove());bars=t.amp.map(n=>{const b=document.createElement('b');b.style.height=Math.max(5,n)+'%';$('wave').append(b);return b})
 if(start){try{history.replaceState(null,'','#'+t.id)}catch(e){};playAudio()}
 progress();sync()
}
function playAudio(){const id=serial;$('notice').textContent='';audio.play().catch(e=>{if(id===serial&&e.name!=='AbortError')$('notice').textContent='音频暂时无法播放，请再次点击播放。';sync()})}
function toggle(){if(audio.paused)playAudio();else audio.pause()}
function step(d){const a=visible(),i=a.indexOf(current);select(a[i===-1?(d>0?0:a.length-1):(i+d+a.length)%a.length],true)}
categories.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{filter=i;render()};$('filters').append(b)})
for(const [id,label] of [['prev','上一首'],['next','下一首'],['loop','单曲循环']])setBtn($(id),id,label)
$('play').onclick=toggle;$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('loop').onclick=()=>{$('loop').setAttribute('aria-pressed',audio.loop=!audio.loop)}
$('seek').oninput=()=>{audio.currentTime=+$('seek').value*current.duration/1000;progress()}
function volume(){const mute=audio.muted||!audio.volume;setBtn($('mute'),mute?'mute':'sound',mute?'取消静音':'静音');$('vol').value=mute?0:audio.volume*100}
$('vol').oninput=()=>{audio.muted=false;audio.volume=+$('vol').value/100;volume()}
$('mute').onclick=()=>{if(!audio.volume){audio.volume=.85;audio.muted=false}else audio.muted=!audio.muted;volume()}
audio.volume=.85;volume();audio.onvolumechange=volume;audio.onplay=sync;audio.onpause=sync;audio.ontimeupdate=progress;audio.onended=()=>step(1)
$('bio').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close()
$('up').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});$('play').focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body&&!$('about').open){e.preventDefault();toggle()}})
render();select(current,false)
