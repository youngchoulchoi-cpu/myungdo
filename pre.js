/* 파천에서 가져온 캐릭터·효과 파일이 기대는 자리 */
var LG={m:()=>1,u:()=>1,tc:()=>null,t:()=>0,c:()=>'',k:()=>'',look:()=>({}),eq:()=>({}),chk:()=>0,gk:()=>'',wk:()=>''};
var now=0,sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.3,140),R=null,P={x:0,z:0},units=[],started=false,hgt=()=>0;
var clampv=0,st={},auto=false;
function tri(g,s){const p=g.attributes.position,u=new Float32Array(p.count*2);const a=V(),b=V(),c=V(),n=V();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);[a,b,c].forEach((v,k)=>{let U,W;if(ay>.75){U=v.x;W=v.z}else{const L=Math.hypot(n.x,n.z)||1;U=(v.x*n.z-v.z*n.x)/L;W=-v.y}u[(i+k)*2]=U/s;u[(i+k)*2+1]=W/s})}g.setAttribute('uv',new T.BufferAttribute(u,2))}
var auraTick=()=>{},charAt=()=>{};function geoTri(){}
function ss(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
