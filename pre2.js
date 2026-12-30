/* 짐승 모형(beast.js)이 기대는 자리 */
const MT=[],MMAT={};var makeMount=()=>null,mAnim=()=>{},mAttach=()=>{};
function mMat(id,p){const k=p+id;if(MMAT[k])return MMAT[k];const d=MT[id]||{};return MMAT[k]=p==='horn'?new T.MeshStandardMaterial({color:d.horn||0x2a2420,roughness:.35}):p==='gold'?pbr('gold'):new T.MeshStandardMaterial({color:d.fin||0x3a2a20,roughness:.6,side:T.DoubleSide})}