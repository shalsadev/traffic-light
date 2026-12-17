const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const names = {utara:"Utara",timur:"Timur",selatan:"Selatan",barat:"Barat"};
const phases = [
  {name:"Lampu Hijau",color:"green",dirs:["utara","selatan"],desc:"Kendaraan arah Utara–Selatan dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["utara","selatan"],desc:"Kendaraan arah Utara–Selatan bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum arah berikutnya berjalan."},
  {name:"Lampu Hijau",color:"green",dirs:["timur","barat"],desc:"Kendaraan arah Timur–Barat dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["timur","barat"],desc:"Kendaraan arah Timur–Barat bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum siklus kembali."}
];
let phaseIndex=0, remaining=4, running=true, speed=1, mode="tanpa", cycle=1, cars=[];
const durations={green:4,yellow:2,red:1};
const waitCounts={utara:2,timur:3,selatan:4,barat:5};
const colors=["redcar","goldcar","van","moto"];
const durationOf=p=>durations[p.color];
const activeDirs=()=>phases[phaseIndex].dirs;
function waitForGreen(dir){if(activeDirs().includes(dir))return Math.ceil(remaining);let total=remaining;for(let n=1;n<=phases.length;n++){const p=phases[(phaseIndex+n)%phases.length];if(p.color==="green"&&p.dirs.includes(dir))return Math.ceil(total);total+=durationOf(p)}return Math.ceil(total)}
function setPhase(index){const old=phaseIndex;phaseIndex=(index+phases.length)%phases.length;if(old===5&&phaseIndex===0)cycle++;remaining=durationOf(phases[phaseIndex]);updateUI()}
function nextPhase(){setPhase(phaseIndex+1)}
function updateUI(){
 const p=phases[phaseIndex],active=activeDirs();
 $("#phaseChip").textContent=active.length?`${names[active[0]].toUpperCase()} – ${names[active[1]].toUpperCase()}`:"SEMUA ARAH BERHENTI";
 $("#cycle").textContent=`Siklus #${cycle}`;
 $$(".signal").forEach(el=>{const dir=el.dataset.dir,color=active.includes(dir)?p.color:"red",bulbs=el.querySelectorAll(".bulbs i");bulbs.forEach(b=>b.className="");bulbs[color==="red"?0:color==="yellow"?1:2].classList.add(`on-${color}`);el.querySelector(".count").textContent=`${waitForGreen(dir)}s`});
 Object.keys(names).forEach(dir=>{const color=active.includes(dir)?p.color:"red",card=$(`.direction-card[data-dir="${dir}"]`),word=color==="green"?"Hijau":color==="yellow"?"Kuning":"Merah";card.classList.toggle("active",active.includes(dir));card.querySelector(`#state-${dir}`).textContent=word;card.querySelector(`#time-${dir}`).textContent=`${waitForGreen(dir)}s`;card.querySelector(".mini-light").className=`mini-light ${color}`;card.querySelector("small").textContent=`${waitCounts[dir]} antre`});
 $("#playBtn").textContent=running?"Ⅱ Jeda":"▶ Lanjut";
 renderCars();
}
function tick(){if(!running)return;remaining-=.1*speed;if(remaining<=0)nextPhase();else updateUI();moveCars()}
setInterval(tick,100);
function setMode(m){mode=m;$("#modeLabel").textContent=m==="mobil"?"Mode dengan mobil":"Mode tanpa mobil";$("#cars").style.display=m==="mobil"?"block":"none";$$(".mode-btn").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));const url=new URL(location.href);url.searchParams.set("mode",m);history.replaceState({},"",url);if(m==="mobil"&&!cars.length)createCars();renderCars()}
function createCars(){const root=$("#cars");root.innerHTML="";cars=[];const paths={utara:[[44,10],[54,-20],[44,-50]],selatan:[[54,90],[44,120],[54,150]],timur:[[90,44],[120,56],[150,44]],barat:[[10,56],[-20,44],[-50,56]]};let i=0;Object.entries(paths).forEach(([dir,points])=>points.forEach(([x,y])=>{const el=document.createElement("div");el.className=`car ${dir==="timur"||dir==="barat"?"horizontal":""} ${colors[i%colors.length]}`;root.appendChild(el);cars.push({el,dir,x,y,speed:.24+(i%3)*.035});i++}))}
function renderCars(){cars.forEach(c=>{c.el.style.left=`${c.x}%`;c.el.style.top=`${c.y}%`})}
function moveCars(){if(mode!=="mobil")return;cars.forEach(c=>{const go=activeDirs().includes(c.dir)&&phases[phaseIndex].color==="green",d=c.speed*speed;switch(c.dir){case"utara":c.y=go?c.y+d:Math.min(32,c.y+d);if(c.y>105)c.y=-15;break;case"selatan":c.y=go?c.y-d:Math.max(68,c.y-d);if(c.y< -5)c.y=115;break;case"timur":c.x=go?c.x-d:Math.max(68,c.x-d);if(c.x< -5)c.x=115;break;case"barat":c.x=go?c.x+d:Math.min(32,c.x+d);if(c.x>105)c.x=-15;break}});renderCars()}
$("#playBtn").onclick=()=>{running=!running;updateUI()};
$("#nextBtn").onclick=nextPhase;
$("#resetBtn").onclick=()=>{running=true;cycle=1;phaseIndex=-1;setPhase(0);if(mode==="mobil")createCars();updateUI()};
$$(".mode-btn").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$("[data-speed]").forEach(b=>b.onclick=()=>{speed=Number(b.dataset.speed);$$('[data-speed]').forEach(x=>x.classList.toggle("selected",x===b))});
const inputs={green:"#greenDuration",yellow:"#yellowDuration",red:"#redDuration"};
function updateDuration(color,value){durations[color]=Number(value);$(`#${color}Value`).textContent=`${value}s`;if(phases[phaseIndex].color===color)remaining=Math.min(remaining,durations[color]);updateUI()}
Object.entries(inputs).forEach(([color,selector])=>$(selector).addEventListener("input",e=>updateDuration(color,e.target.value)));
const presets={cepat:{green:4,yellow:2,red:1},normal:{green:10,yellow:3,red:2},padat:{green:18,yellow:4,red:3}};
$$('[data-preset]').forEach(b=>b.onclick=()=>{$$('[data-preset]').forEach(x=>x.classList.toggle("selected",x===b));Object.entries(presets[b.dataset.preset]).forEach(([color,value])=>{durations[color]=value;$(inputs[color]).value=value;$(`#${color}Value`).textContent=`${value}s`});remaining=Math.min(remaining,durationOf(phases[phaseIndex]));updateUI()});
$$('.direction-card,.signal').forEach(el=>el.addEventListener("click",()=>{const dir=el.dataset.dir;if(!dir)return;const target=dir==="utara"||dir==="selatan"?0:3;if(activeDirs().length&&((activeDirs()[0]==="utara")!==(target===0))){setPhase(target===0?5:2)}else setPhase(target)}));
$("#themeBtn").onclick=()=>document.body.classList.toggle("light-theme");
const initial=new URLSearchParams(location.search).get("mode");setMode(initial==="tanpa"?"tanpa":"mobil");updateUI();
