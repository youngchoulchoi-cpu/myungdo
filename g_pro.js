'use strict';
/* 프롤로그 영상: 새 인물로 처음 길을 떠날 때 한 번 나옴(첫 화면의 「이야기 보기」로 다시 볼 수 있음).
   영상·소리는 pro/pro.mp4, 자막은 pro/cap.json([시작초, 끝초, 글, 말한 이]). 둘 다 tools/pro 로 만들고 mk.js 가 표식과 자막을 채움.
   영상을 못 받거나 오래 걸리면 바로 게임으로 넘어감. */
const PRO={v:/*PRV*/'',cap:/*PRC*/[],on:0,el:null,vid:null};
function proVid(){if(!PRO.v)return null;if(!PRO.vid){const v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.disablePictureInPicture=true;v.preload='auto';v.src='pro/pro.mp4?v='+PRO.v;PRO.vid=v}return PRO.vid}
function proPlay(done){const v=proVid();if(!v||PRO.on)return done();PRO.on=1;if(AU.cur)musPlay(null);
 const el=document.createElement('div');el.id='pro';el.innerHTML='<div class="pf"></div><p class="pc" aria-live="polite"></p><p class="pw">이야기를 불러오는 중</p><div class="pt"><h1 class="lg">귀문<small> 저승이 열린 밤</small></h1></div><button class="px">건너뛰기</button>';el.querySelector('.pf').append(v);document.body.append(el);PRO.el=el;
 const pc=el.querySelector('.pc'),pw=el.querySelector('.pw'),pt=el.querySelector('.pt');let ck=-1,last=-1,lt=performance.now(),over=0,tm=0;
 const end=()=>{if(over)return;over=1;clearInterval(tm);removeEventListener('keydown',key,true);v.pause();el.classList.add('bye');try{localStorage.setItem('mdo.pro','1')}catch{}setTimeout(()=>{el.remove();PRO.vid=null;v.removeAttribute('src');v.load();PRO.on=0;PRO.el=null},500);done()};
 /* 영상이 도는 동안 자판이 뒤의 창으로 새지 않게 함 */const key=e=>{e.stopPropagation();if(/^(Escape|Enter| )$/.test(e.key)){e.preventDefault();if(!e.repeat)end()}};addEventListener('keydown',key,true);
 el.querySelector('.px').onclick=end;v.onended=end;v.onerror=end;
 tm=setInterval(()=>{const t=v.currentTime,n=performance.now();if(t!==last){last=t;lt=n;pw.hidden=true}else if(document.hidden)lt=n;else{if(n-lt>700)pw.hidden=false;/* 소리 막힘·느린 통신: 붙잡지 않고 넘어감 */if(n-lt>9000)return end();if(v.paused&&n-lt>400){const q=v.play();q&&q.catch(()=>{})}}
  let k=-1;PRO.cap.forEach((c,i)=>{if(t>=c[0]&&t<c[1])k=i});if(k!==ck){ck=k;const c=PRO.cap[k];pc.className='pc'+(c&&c[3]?' say':'')+(c&&c[3]==='title'?' no':'');pc.innerHTML=c&&c[3]!=='title'?(c[3]?`<b>${c[3]}</b>`:'')+c[2]:'';pt.classList.toggle('on',!!(c&&c[3]==='title'))}},80);
 v.currentTime=0;v.volume=Math.min(1,Math.max(AU.vm,AU.vs)*1.25);v.muted=AU.vm<=0&&AU.vs<=0;const q=v.play();q&&q.catch(()=>{/* 소리 때문에 막히면 소리 없이라도 보여 줌 */v.muted=true;const r=v.play();r&&r.catch(end)})}
/* 이미 본 사람은 새 인물을 만들어도 다시 나오지 않음 */
const proOnce=done=>{let s=0;try{s=localStorage.getItem('mdo.pro')}catch{}s?done():proPlay(done)};
{const f=musicTick;musicTick=function(dt){if(PRO.on)return;f(dt)}}
