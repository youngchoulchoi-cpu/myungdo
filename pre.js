/* 파천에서 가져온 캐릭터·효과 파일이 기대는 자리 */
var LG={m:()=>1,u:()=>1,tc:()=>null,t:()=>0,c:()=>'',k:()=>'',look:()=>({}),eq:()=>({}),chk:()=>0,gk:()=>'',wk:()=>''};
/* 4등급 옷의 색표: m 바탕, t 쇠장식, d 어두운 가죽, s 천, g·gem 옥돌, gr 빛남(0 이면 빛나지 않음). 물들인 천과 묵은 놋쇠처럼 가라앉힌 색.
   이것이 없으면 4등급 재질을 만들다 멈춰 살결 그림이 옷에 그대로 발림 */
{const TC=[[0x6e1f18,0xb08a4a,0x2a1712,0x7a2a20,0xa03a2a],[0x8d949c,0xc2c6ca,0x23272d,0x3e4c60,0x7fa0b8],[0x2f5a48,0xb0905a,0x1c2621,0x3a6450,0x5a9a7a],[0x2a2a30,0x9a8a66,0x17171a,0x34343c,0x6a6a80],[0x7c1c14,0xb8924c,0x24140f,0x5e1a16,0x4f8f78]];LG.tcOf=c=>{const q=TC[(c&31)%TC.length];return{m:q[0],t:q[1],d:q[2],s:q[3],g:q[4],gem:q[4],gr:0,th:(c&31)%TC.length}}}
var now=0,sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.3,140),R=null,P={x:0,z:0},units=[],started=false,hgt=()=>0;
var clampv=0,st={},auto=false;
function tri(g,s){const p=g.attributes.position,u=new Float32Array(p.count*2);const a=V(),b=V(),c=V(),n=V();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);[a,b,c].forEach((v,k)=>{let U,W;if(ay>.75){U=v.x;W=v.z}else{const L=Math.hypot(n.x,n.z)||1;U=(v.x*n.z-v.z*n.x)/L;W=-v.y}u[(i+k)*2]=U/s;u[(i+k)*2+1]=W/s})}g.setAttribute('uv',new T.BufferAttribute(u,2))}
var auraTick=()=>{},charAt=()=>{};function geoTri(){}
function ss(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
