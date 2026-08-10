
const D=window.SPREADSHIT;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(1).replace(/\.0$/,'');

const messages=["Verifying deposits…","Checking decimal integrity…","Reviewing one-week contracts…","Recounting Nat's Saturday 1/8…","Consulting VAR…","Results certified. Probably."];
let ix=0; const bm=$("#bootmsg");
const bt=setInterval(()=>{ix=Math.min(ix+1,messages.length-1);bm.textContent=messages[ix]},330);
addEventListener("load",()=>setTimeout(()=>{clearInterval(bt);$("#boot").classList.add("done")},2050));

$("#grand").textContent=fmt(D.grandTotal);
$("#peopleCount").textContent=D.people.length;
$("#daysCount").textContent=D.days.length;
$("#half").textContent="0.5";

const max=Math.max(...D.leaderboard.map(p=>p.total));
D.leaderboard.forEach((p,i)=>{
 const r=document.createElement("div"); r.className="rank-row "+(i<2?"champ":"");
 r.innerHTML=`<div class="pos">${i+1}</div><div><div class="rname">${i<2?'🏆 ':((i===2||i===3)?'🥉 ':'')}${p.name}${p.loggedDays<=6?'<span class="short">ONE WEEK</span>':''}</div><div class="microbar"><i data-w="${p.total/max*100}"></i></div></div><div class="rscore">${fmt(p.total)}</div>`;
 $("#leaderboard").appendChild(r);
});

function couples(target,rows,key,dec=0){
 const mx=Math.max(...rows.map(x=>x[key]));
 rows.forEach((p,i)=>{
  const r=document.createElement("div"); r.className="rank-row "+(i===0?"champ":"");
  r.innerHTML=`<div class="pos">${i+1}</div><div><div class="rname">${p.name}${p.presenceDays<=6?'<span class="short">ONE WEEK</span>':''}</div><div class="microbar"><i data-w="${p[key]/mx*100}"></i></div></div><div class="rscore">${dec?p[key].toFixed(dec):fmt(p[key])}</div>`;
  $(target).appendChild(r);
 });
}
couples("#couplesRaw",D.couplesRaw,"total");
couples("#couplesPPD",D.couplesPPD,"ppd",2);

$$(".tab").forEach(b=>b.addEventListener("click",()=>{
 $$(".tab").forEach(x=>x.classList.remove("active")); b.classList.add("active");
 const adjusted=b.dataset.tab==="ppd";
 $("#couplesRaw").style.display=adjusted?"none":"grid";
 $("#couplesPPD").style.display=adjusted?"grid":"none";
 $("#coupleCopy").textContent=adjusted
   ?"Adjusted for actual holiday presence. The committee has finally discovered fairness."
   :"Raw totals. Excellent for bragging rights; less fair to the one-week crews.";
}));

// Player cards — finished Spreadshit trading cards
D.leaderboard.forEach(p=>{
 const c=document.createElement("article"); c.className="player badge-card";
 c.innerHTML=`<img class="badge-image" src="assets/players/${p.slug}.png" alt="${p.name} — Spreadshit 2026 player card" loading="lazy">`;
 $("#players").appendChild(c);
});

// Heat map
let hm=`<tr><th></th>${D.days.map(x=>`<th>${x}</th>`).join("")}<th>Total</th></tr>`;
D.people.forEach(p=>{
 hm+=`<tr><td class="first">${p.name}</td>`;
 p.values.forEach(v=>{
  if(v===null){hm+=`<td class="h0">—</td>`;return}
  const cls=v===0?"h0":v<=1?"h1":v<=2?"h2":v<=3?"h3":v<=4?"h4":v<=5?"h5":"h6";
  hm+=`<td class="${cls}">${fmt(v)}</td>`;
 });
 hm+=`<td><b>${fmt(p.total)}</b></td></tr>`;
});
$("#heat").innerHTML=hm;

// Daily
D.daily.forEach(d=>{
 const x=document.createElement("div"); x.className="day";
 x.innerHTML=`<strong>${fmt(d.total)}</strong><b>${d.day}</b><small>Top jobber: ${d.winners.join(" & ")} (${fmt(d.top)})</small>`;
 $("#daily").appendChild(x);
});

// Title race SVG
function drawRace(){
 const svg=$("#raceChart"), W=1000,H=440,pad={l:54,r:24,t:20,b:54}, w=W-pad.l-pad.r,h=H-pad.t-pad.b;
 const names=["Dan Dan","Nat","Laura","Jo","Greg","Michelle"];
 const colors={"Dan Dan":"#ffd24b","Nat":"#ff2f68","Laura":"#00a4ff","Jo":"#8d7dff","Greg":"#44d17e","Michelle":"#ff963b"};
 const maxY=Math.ceil(Math.max(...D.race.map(d=>Math.max(...names.map(n=>d[n]))))/5)*5;
 let s="";
 for(let y=0;y<=maxY;y+=5){
   const py=pad.t+h-(y/maxY)*h;
   s+=`<line x1="${pad.l}" y1="${py}" x2="${pad.l+w}" y2="${py}" stroke="#243149" stroke-width="1"/><text x="${pad.l-10}" y="${py+4}" text-anchor="end" fill="#8190aa" font-size="12">${y}</text>`;
 }
 D.days.forEach((d,i)=>{
   const x=pad.l+(i/(D.days.length-1))*w;
   s+=`<text x="${x}" y="${H-22}" text-anchor="middle" fill="#8190aa" font-size="11">${d.replace(" 2","²")}</text>`;
 });
 names.forEach(n=>{
   const pts=D.race.map((d,i)=>{
     const x=pad.l+(i/(D.race.length-1))*w, y=pad.t+h-(d[n]/maxY)*h;
     return `${x},${y}`;
   }).join(" ");
   s+=`<polyline points="${pts}" fill="none" stroke="${colors[n]}" stroke-width="${n==="Dan Dan"||n==="Nat"?5:3}" stroke-linejoin="round" stroke-linecap="round"/>`;
   const last=D.race[D.race.length-1], x=pad.l+w, y=pad.t+h-(last[n]/maxY)*h;
   s+=`<circle cx="${x}" cy="${y}" r="5" fill="${colors[n]}"/><text x="${x-8}" y="${y-10}" text-anchor="end" fill="${colors[n]}" font-size="12" font-weight="800">${n} ${fmt(last[n])}</text>`;
 });
 svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.innerHTML=s;
 const lg=$("#legend");
 names.forEach(n=>{lg.innerHTML+=`<span><i style="background:${colors[n]}"></i>${n}</span>`});
}
drawRace();

// animate bars
const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.querySelectorAll(".microbar i").forEach(i=>i.style.width=i.dataset.w+"%")}),{threshold:.1});
$$(".table").forEach(t=>ob.observe(t));

let sound=false;
$("#sound").addEventListener("click",()=>{sound=!sound;$("#sound").textContent=sound?"🔊 Sound FX on":"🔇 Sound FX off";beep(340,.14)});
function beep(freq=200,dur=.3){
 if(!sound)return;
 const A=window.AudioContext||window.webkitAudioContext, ac=new A(),o=ac.createOscillator(),g=ac.createGain();
 o.connect(g);g.connect(ac.destination);o.frequency.value=freq;g.gain.value=.055;o.start();g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.stop(ac.currentTime+dur);
}
function egg(card,name){
 card.classList.remove("flash");void card.offsetWidth;card.classList.add("flash");
 const c=card.querySelector(".comment"),old=c.textContent;
 if(name==="Michelle")c.textContent="VAR CHECK COMPLETE: 2.5 stands. Nobody volunteered to inspect the evidence.";
 if(name==="Nat"){c.textContent="EIGHT. The Department would like to remind viewers this is not a target.";beep(85,.55)}
 if(name==="Greg")c.textContent="HEADBAND MODE ACTIVATED: focus, discipline, regularity.";
 if(name==="Dan Dan")c.textContent="LIVE PICTURE: a man who has just learned his wife has caught him on 41.";
 if(name==="Laura")c.textContent="TEAM DAN UPDATE: carrier status officially confirmed.";
 if(name==="Jo")c.textContent="SOLO MODE: partner not required.";
 setTimeout(()=>c.textContent=old,4300);
}
$("#reveal").addEventListener("click",()=>{$("#winner").classList.add("show");$("#reveal").textContent="RESULT DECLARED";beep(620,.45)});
