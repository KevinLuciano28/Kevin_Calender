const $=id=>document.getElementById(id);
const DAY=864e5;
const pd=s=>{const[a,b,c]=s.split("-").map(Number);return Date.UTC(a,b-1,c)/DAY};
const fd=n=>new Date(n*DAY);
const fmt=n=>fd(n).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const nowD=new Date();const todayN=Date.UTC(nowD.getFullYear(),nowD.getMonth(),nowD.getDate())/DAY;
let st={entries:[],cycle:28,period:5};
try{const r=localStorage.getItem("haid-v1");if(r){const o=JSON.parse(r);if(o&&Array.isArray(o.entries))st=Object.assign(st,o)}}catch(e){}
const save=()=>{try{localStorage.setItem("haid-v1",JSON.stringify(st))}catch(e){}};
let view=(()=>{const d=nowD;return{y:d.getFullYear(),m:d.getMonth()}})();

function sorted(){return [...st.entries].sort((a,b)=>a-b)}
function avgCycle(){
  const s=sorted(),d=[];
  for(let i=1;i<s.length;i++){const x=s[i]-s[i-1];if(x>=15&&x<=60)d.push(x)}
  return d.length?Math.round(d.reduce((a,b)=>a+b,0)/d.length):st.cycle;
}
function model(){
  const s=sorted();if(!s.length)return null;
  const cyc=avgCycle(),last=s[s.length-1],pred=[];
  for(let k=1;k<=18;k++)pred.push(last+k*cyc);
  const all=[...s,...pred];
  const ovu=all.slice(1).map(x=>x-14);
  return{s,cyc,last,pred,ovu};
}
function cls(n,M){
  if(!M)return "";
  let c=[];
  if(M.s.some(x=>n>=x&&n<x+st.period))c.push("per");
  else if(M.pred.some(x=>n>=x&&n<x+st.period))c.push("prd");
  if(M.ovu.some(o=>n===o))c.push("ovu");
  if(M.ovu.some(o=>n>=o-5&&n<=o+1)&&!c.includes("per"))c.push("fer");
  if(n===todayN)c.push("tdy");
  return c.join(" ");
}
function renderCal(){
  const M=model(),first=Date.UTC(view.y,view.m,1)/DAY;
  const dim=new Date(Date.UTC(view.y,view.m+1,0)).getUTCDate();
  $("mt").textContent=fd(first).toLocaleDateString("id-ID",{month:"long",year:"numeric",timeZone:"UTC"});
  let h=["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(w=>`<div class="w">${w}</div>`).join("");
  const off=(fd(first).getUTCDay()+6)%7;
  for(let i=0;i<off;i++)h+="<div></div>";
  for(let d=0;d<dim;d++){const n=first+d;h+=`<div class="d ${cls(n,M)}">${d+1}</div>`}
  $("cal").innerHTML=h;
}
function renderStat(){
  const M=model(),el=$("stat");
  if(!M){el.innerHTML='<div style="grid-column:1/-1"><span>Belum ada catatan. Isi tanggal mulai haid untuk melihat prediksi.</span></div>';return}
  const nxt=M.pred.find(x=>x>=todayN)||M.pred[0];
  const diff=nxt-todayN;
  const ov=M.ovu.find(o=>o>=todayN);
  const dayN=todayN-M.last+1;
  el.innerHTML=
   `<div><b>${M.cyc} hari</b><span>Rata-rata siklus</span></div>
    <div><b>${dayN>0?"Hari ke-"+dayN:"–"}</b><span>Siklus saat ini</span></div>
    <div><b>${fmt(nxt)}</b><span>Haid berikutnya (${diff>0?diff+" hari lagi":diff===0?"hari ini":Math.abs(diff)+" hari lalu"})</span></div>
    <div><b>${ov?fmt(ov):"–"}</b><span>Perkiraan ovulasi</span></div>`;
}
function renderHist(){
  const s=sorted(),el=$("hist");
  if(!s.length){el.innerHTML='<li><small>Belum ada riwayat.</small></li>';return}
  el.innerHTML=s.map((x,i)=>{
    const gap=i>0?`<small> · siklus ${x-s[i-1]} hari</small>`:"";
    return `<li><span>${fmt(x)}${gap}</span><button class="ghost" data-d="${x}">Hapus</button></li>`;
  }).reverse().join("");
}
function renderAll(){renderStat();renderCal();renderHist()}
$("save").onclick=()=>{
  const v=$("start").value;
  if(!v){alert("Pilih tanggal mulai haid dulu.");return}
  const n=pd(v);
  if(!st.entries.includes(n))st.entries.push(n);
  st.cycle=Math.min(45,Math.max(20,+$("cyc").value||28));
  st.period=Math.min(10,Math.max(2,+$("per").value||5));
  save();
  const d=fd(n);view={y:d.getUTCFullYear(),m:d.getUTCMonth()};
  renderAll();
};
$("hist").onclick=e=>{
  const b=e.target.closest("button[data-d]");if(!b)return;
  st.entries=st.entries.filter(x=>x!==+b.dataset.d);save();renderAll();
};
$("prev").onclick=()=>{view.m--;if(view.m<0){view.m=11;view.y--}renderCal()};
$("next").onclick=()=>{view.m++;if(view.m>11){view.m=0;view.y++}renderCal()};
$("cyc").value=st.cycle;$("per").value=st.period;
renderAll();
