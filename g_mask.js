'use strict';
/* ── 자객 복면 자수 ──
   앞에서 본 복면 그림(ui/msk_이름.webp, 824x576, 복면 밖은 투명)을 얼굴 앞쪽에서 그대로 비추어 천에 입힘.
   실이 천에서 살짝 도드라지고, 금실만 쇠처럼 은은히 빛남. 자리(d.h.mk)는 mm/hr_ass.json 에 들어 있음.
   고른 무늬는 인물 저장의 c.msk (번호). 없으면 청룡 */
const MSKL=[{id:'cheong',n:'청룡'},{id:'dragon',n:'용'},{id:'baekho',n:'백호'},{id:'jujak',n:'주작'},{id:'hyeonmu',n:'현무'},{id:'dokkaebi',n:'도깨비'},{id:'',n:'무늬 없음'}],MSKT={};
const mskTex=i=>{const k=(MSKL[i]||MSKL[0]).id;if(!k)return null;return MSKT[k]||(MSKT[k]=new Promise(r=>new T.TextureLoader().load('ui/msk_'+k+'.webp',t=>{t.encoding=T.sRGBEncoding;t.anisotropy=TOUCH?4:8;r(t)},undefined,()=>{MSKT[k]=null;r(null)})))};
/* 점마다 그림 속 자리(u,v)와 앞을 보는 정도를 적어 둠. mk:[왼쪽 x, 아래 y, 폭, 높이] */
function mskAt(g,mk){const p=g.attributes.position,q=g.attributes.normal,n=p.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(p.getX(i)-mk[0])/mk[2];a[i*3+1]=(p.getY(i)-mk[1])/mk[3];a[i*3+2]=q.getZ(i)}g.setAttribute('mkp',new T.BufferAttribute(a,3))}
function mskMat(o,t){if(!t.hg.attributes.mkp)return t.hm;const m=t.hm.clone(),f=t.hm.onBeforeCompile,K=t.hm.customProgramCacheKey(),u=o.mkU={mkT:{value:null},mkO:{value:0},mkB:{value:9}};m.userData.mx=1;m.customProgramCacheKey=()=>K+'mk';
 m.onBeforeCompile=q=>{f(q);Object.assign(q.uniforms,u);q.vertexShader='attribute vec3 mkp;varying vec3 vMk;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMk=mkp;');
  const R_=(a,b)=>{q.fragmentShader=q.fragmentShader.replace('#include <'+a+'>','#include <'+a+'>\n'+b)};q.fragmentShader='uniform sampler2D mkT;uniform float mkO,mkB;varying vec3 vMk;float mkA=0.,mkL=0.,mkG=0.,mkF=0.;\n'+q.fragmentShader;
  R_('map_fragment','if(mkO>0.){/* mkF: 화면 점 하나에 무늬가 얼마나 몰리는지. 멀수록 실을 부드럽게 뭉쳐 점으로 깨지지 않게 */mkF=smoothstep(1.2,4.5,max(length(dFdx(vMk.xy)),length(dFdy(vMk.xy)))*512.);vec4 e=texture2D(mkT,vMk.xy,mix(-.6,-.1,mkF));float k=dot(diffuseColor.rgb,vec3(.3,.59,.11));mkA=e.a*mkO*smoothstep(.02,.22,vMk.z)*(1.-smoothstep(.10,.2,k));mkL=sqrt(dot(e.rgb,vec3(.3,.59,.11)));mkG=smoothstep(.03,.12,e.r-e.b)*mkA;/* 실만 밝게: 바탕천은 검게 두고 수놓은 데만 살려, 걸어 나온 거리에서도 무늬가 읽힘 */float th=mix(smoothstep(.10,.21,mkL),smoothstep(.07,.20,mkL),mkF);diffuseColor.rgb=mix(diffuseColor.rgb,min(e.rgb*mix(.55,mkB,th),vec3(.8)),mkA);}');
  R_('roughnessmap_fragment','roughnessFactor=mix(roughnessFactor,mix(.86,mix(.5,.8,mkF),smoothstep(.12,.34,mkL)),mkA);roughnessFactor=mix(roughnessFactor,.4,mkG);');
  R_('normal_fragment_maps','if(mkA>.01&&mkF<.98){vec3 s=-vViewPosition,a=dFdx(s),b=dFdy(s),r1=cross(b,normal),r2=cross(normal,a);float d=dot(a,r1);vec2 h=vec2(dFdx(mkL),dFdy(mkL))*.0035*mkA*(1.-mkF);normal=normalize(abs(d)*normal-sign(d)*(h.x*r1+h.y*r2));}');
  q.fragmentShader=q.fragmentShader.replace('{vec3 L=vec3(.3,.59,.11),al=','metalnessFactor=mix(metalnessFactor,.55,mkG);\n{vec3 L=vec3(.3,.59,.11),al=')};return m}
async function mskPut(o,i){if(!o||!o.mkU)return;o.mkN=i;const t=await mskTex(i);if(o.mkN!==i)return;o.mkU.mkT.value=t;o.mkU.mkO.value=t?1:0}
function mskSet(o,c,i){i=clamp(i|0,0,MSKL.length-1);if(c)c.msk=i;mskPut(o,i)}
