/* 黄 사진을 黃으로 고침: 윗부분을 올리고 닫는 획과 돌 틈을 넣음 */
(async()=>{const sq=o=>{const a=cv(512,512),y=a.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(o,0,0,512,512);return a};const s=sq(P.HG[3]),b=sq(P.HG[10]),o=cv(512,512),x=o.getContext('2d',{willReadFrequently:true});x.drawImage(s,0,0);
const pa=(src,sx,sy,w,h,dx,dy,f,flt)=>{const m=cv(w,h),q=m.getContext('2d');q.filter=`blur(${f}px)`;q.fillRect(f*1.6,f*1.6,w-f*3.2,h-f*3.2);q.globalCompositeOperation='source-in';q.filter=flt||'none';q.drawImage(src,-sx,-sy);x.drawImage(m,dx,dy)};
const U=26;pa(s,95,58,325,124,95,58-U,4);
pa(b,150,300,210,36,150,151,3,'brightness(.97)');
pa(b,300,300,56,34,356,122,3);/* 닫는 획: 가로획 가운데 토막 */pa(s,214,112,70,36,214,124,2);
/* 세로획 밑의 빛 받은 턱 */pa(s,95,193,62,17,172,145,2);pa(s,100,193,62,17,268,145,2);pa(s,95,193,56,17,222,145,2);
window.C3=(()=>{const a=cv(512,512);a.getContext('2d').drawImage(o,8,8,496,496,0,0,512,512);return a})();
const c=cv(1540,520),z=c.getContext('2d');z.drawImage(s,0,0);z.drawImage(C3,514,0);z.imageSmoothingQuality='high';z.drawImage(C3,1040,0,500,500);await put('zz.png',c)})()