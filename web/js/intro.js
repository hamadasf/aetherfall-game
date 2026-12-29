// The opening film. It plays while the game loads behind it; a tap skips it. Without it the logo simply stays.
const v=document.querySelector('#film'),boot=document.querySelector('#boot');let S={};try{S=JSON.parse(localStorage.getItem('aetherfall1'))||{}}catch{}
/* fetched whole and played from memory: the app serves its files without the ranges a player asks for */
export const film=async n=>{const r=await fetch('a/'+n+'.webm');if(!r.ok)throw Error(n);return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/webm'}))};
window.__intro=new Promise(done=>{let end=false;const go=()=>{if(end)return;end=true;boot.classList.add('seen');done()},late=setTimeout(go,9000);
 boot.addEventListener('pointerdown',go);
 film('v_intro').then(async u=>{if(end)return;v.src=u;v.volume=Math.max(0,Math.min(1,S.fx??.8));v.muted=S.fx===0;v.onended=()=>{clearTimeout(late);go()};v.onerror=go;v.onplaying=()=>boot.classList.add('play');try{await v.play()}catch{v.muted=true;try{await v.play()}catch{go()}}}).catch(go)});
