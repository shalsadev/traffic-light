const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const names = {utara:"Utara",timur:"Timur",selatan:"Selatan",barat:"Barat"};
const phases = [
  {name:"Lampu Hijau",color:"green",dirs:["utara"],desc:"Kendaraan dari arah Utara dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["utara"],desc:"Kendaraan arah Utara bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum giliran berikutnya."},
  {name:"Lampu Hijau",color:"green",dirs:["timur"],desc:"Kendaraan dari arah Timur dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["timur"],desc:"Kendaraan arah Timur bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum giliran berikutnya."},
  {name:"Lampu Hijau",color:"green",dirs:["selatan"],desc:"Kendaraan dari arah Selatan dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["selatan"],desc:"Kendaraan arah Selatan bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum giliran berikutnya."},
  {name:"Lampu Hijau",color:"green",dirs:["barat"],desc:"Kendaraan dari arah Barat dapat melaju."},
  {name:"Lampu Kuning",color:"yellow",dirs:["barat"],desc:"Kendaraan arah Barat bersiap berhenti."},
  {name:"All-Red",color:"red",dirs:[],desc:"Semua arah berhenti sebelum siklus kembali."}
];
let phaseIndex=0, remaining=10, running=true, speed=1, mode="tanpa", cycle=1, cars=[];
let lastFrameTime=0, uiElapsed=0;
const durations={green:10,yellow:3,red:2};
const colors=["redcar","goldcar","van","moto"];
const durationOf=p=>durations[p.color];
const activeDirs=()=>phases[phaseIndex].dirs.slice(0,1);
function waitForGreen(dir){if(activeDirs().includes(dir))return Math.ceil(remaining);let total=remaining;for(let n=1;n<=phases.length;n++){const p=phases[(phaseIndex+n)%phases.length];if(p.color==="green"&&p.dirs[0]===dir)return Math.ceil(total);total+=durationOf(p)}return Math.ceil(total)}
function setPhase(index){const target=(index+phases.length)%phases.length,old=phaseIndex;if(old%3===2&&phases[target].color==="green"&&junctionIsOccupied()){remaining=.1;updateUI();return false}phaseIndex=target;if(old===phases.length-1&&phaseIndex===0)cycle++;remaining=durationOf(phases[phaseIndex]);updateUI();return true}
function nextPhase(){setPhase(phaseIndex+1)}
function carLength(car){return car.el.offsetHeight/$("#intersection").clientHeight*100}
function carWidth(car){return car.el.offsetWidth/$("#intersection").clientWidth*100}
function stopLines(){const scene=$("#intersection").getBoundingClientRect(),north=$(".stop-top").getBoundingClientRect(),south=$(".stop-bottom").getBoundingClientRect(),east=$(".stop-right").getBoundingClientRect(),west=$(".stop-left").getBoundingClientRect();return{utara:(north.top-scene.top)/scene.height*100,selatan:(south.bottom-scene.top)/scene.height*100,timur:(east.right-scene.left)/scene.width*100,barat:(west.left-scene.left)/scene.width*100}}
function junctionIsOccupied(){return mode==="mobil"&&cars.some(car=>car.passed&&(car.dir==="utara"?car.y<71:car.dir==="selatan"?car.y+carLength(car)>29:car.dir==="timur"?car.x+carWidth(car)>32:car.x<68))}
function waitingCount(dir){return mode==="mobil"?cars.filter(car=>car.dir===dir&&!car.passed).length:0}
function updateUI(){
 const p=phases[phaseIndex],active=activeDirs();
 $("#phaseChip").textContent=active.length?names[active[0]].toUpperCase():"SEMUA ARAH BERHENTI";
 $("#cycle").textContent=`Siklus #${cycle}`;
 $$(".signal").forEach(el=>{const dir=el.dataset.dir,color=active.includes(dir)?p.color:"red",bulbs=el.querySelectorAll(".bulbs i");bulbs.forEach(b=>b.className="");bulbs[color==="red"?0:color==="yellow"?1:2].classList.add(`on-${color}`);el.querySelector(".count").textContent=`${waitForGreen(dir)}s`});
 Object.keys(names).forEach(dir=>{const color=active.includes(dir)?p.color:"red",card=$(`.direction-card[data-dir="${dir}"]`),word=color==="green"?"Hijau":color==="yellow"?"Kuning":"Merah";card.classList.toggle("active",active.includes(dir));card.querySelector(`#state-${dir}`).textContent=word;card.querySelector(`#time-${dir}`).textContent=`${waitForGreen(dir)}s`;card.querySelector(".mini-light").className=`mini-light ${color}`;card.querySelector("small").textContent=`${waitingCount(dir)} antre`});
 $("#playBtn").textContent=running?"Ⅱ Jeda":"▶ Lanjut";
 renderCars();
}
function tick(now){if(!lastFrameTime)lastFrameTime=now;const delta=Math.min((now-lastFrameTime)/1000,.05);lastFrameTime=now;if(running){remaining-=delta*speed;let changed=false;if(remaining<=0){if(phases[phaseIndex].color==="red"&&junctionIsOccupied())remaining=.1;else{nextPhase();changed=true}}moveCars(delta*speed);uiElapsed+=delta;if(changed||uiElapsed>=.1){updateUI();uiElapsed=0}}requestAnimationFrame(tick)}
function setMode(m){const changed=mode!==m;mode=m;$("#modeLabel").textContent=m==="mobil"?"Mode dengan mobil":"Mode tanpa mobil";$("#cars").style.display=m==="mobil"?"block":"none";$$(".mode-btn").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));const url=new URL(location.href);url.searchParams.set("mode",m);history.replaceState({},"",url);if(m==="mobil"&&(changed||!cars.length))createCars();renderCars()}
function createCars(){const root=$("#cars");root.innerHTML="";cars=[];const paths={utara:[[44,8],[44,-23],[44,-54]],selatan:[[54,92],[54,123],[54,154]],timur:[[92,44],[123,44],[154,44]],barat:[[8,56],[-23,56],[-54,56]]};let i=0;Object.entries(paths).forEach(([dir,points])=>points.forEach(([x,y])=>{const el=document.createElement("div");el.className=`car dir-${dir} ${dir==="timur"||dir==="barat"?"horizontal":""} ${colors[i%colors.length]}`;el.innerHTML='<i class="wheel w1"></i><i class="wheel w2"></i><i class="wheel w3"></i><i class="wheel w4"></i><i class="window"></i><i class="headlight h1"></i><i class="headlight h2"></i>';root.appendChild(el);cars.push({el,dir,x,y,passed:false,speed:.8});i++}))}
function renderCars(){cars.forEach(c=>{c.el.style.left=`${c.x}%`;c.el.style.top=`${c.y}%`})}
function moveCars(delta){
 if(mode!=="mobil")return;
 const gap=3.5;
 const lines=stopLines(),lanes={utara:{axis:"y",sign:1,stop:c=>lines.utara-carLength(c)-.8,line:lines.utara},timur:{axis:"x",sign:-1,stop:lines.timur+.8,line:lines.timur},selatan:{axis:"y",sign:-1,stop:lines.selatan+.8,line:lines.selatan},barat:{axis:"x",sign:1,stop:c=>lines.barat-carWidth(c)-.8,line:lines.barat}};
 Object.entries(lanes).forEach(([dir,lane])=>{
  const group=cars.filter(car=>car.dir===dir),active=activeDirs().includes(dir)&&phases[phaseIndex].color==="green",extent=car=>lane.axis==="y"?carLength(car):carWidth(car),coord=car=>car[lane.axis];
  const moving=group.filter(car=>active||car.passed);
  moving.forEach(car=>{const amount=car.speed*10*delta;car[lane.axis]+=lane.sign*amount;if(active&&(lane.sign>0?coord(car)+extent(car)>=lane.line:coord(car)<=lane.line))car.passed=true;if(lane.sign>0&&coord(car)>105){car[lane.axis]-=120;car.passed=false}else if(lane.sign<0&&coord(car)<-5){car[lane.axis]+=120;car.passed=false}});
  if(active)return;
  const queue=group.filter(car=>!car.passed).sort((a,b)=>lane.sign>0?coord(b)-coord(a):coord(a)-coord(b));
  let leader=null;
  queue.forEach(car=>{const old=coord(car),limit=typeof lane.stop==="function"?lane.stop(car):lane.stop;let next=lane.sign>0?Math.min(old+car.speed*10*delta,limit):Math.max(old-car.speed*10*delta,limit);
   if(leader){const safe=lane.sign>0?coord(leader)-extent(car)-gap:coord(leader)+extent(leader)+gap;next=lane.sign>0?Math.min(next,safe):Math.max(next,safe)}
   car[lane.axis]=next;leader=car;
  });
 });
 renderCars();
}
$("#playBtn").onclick=()=>{running=!running;updateUI()};
$("#nextBtn").onclick=nextPhase;
$("#resetBtn").onclick=()=>{running=true;cycle=1;phaseIndex=-1;setPhase(0);if(mode==="mobil")createCars();updateUI()};
$$(".mode-btn").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$("[data-speed]").forEach(b=>b.onclick=()=>{speed=Number(b.dataset.speed);$$('[data-speed]').forEach(x=>x.classList.toggle("selected",x===b))});
const inputs={green:"#greenDuration",yellow:"#yellowDuration",red:"#redDuration"};
function updateDuration(color,value){durations[color]=Number(value);$(`#${color}Value`).textContent=`${value}s`;if(phases[phaseIndex].color===color)remaining=Math.min(remaining,durations[color]);updateUI()}
Object.entries(inputs).forEach(([color,selector])=>$(selector).addEventListener("input",e=>updateDuration(color,e.target.value)));
const presets={cepat:{green:5,yellow:3,red:2},normal:{green:10,yellow:3,red:2},padat:{green:18,yellow:4,red:3}};
$$('[data-preset]').forEach(b=>b.onclick=()=>{$$('[data-preset]').forEach(x=>x.classList.toggle("selected",x===b));Object.entries(presets[b.dataset.preset]).forEach(([color,value])=>{durations[color]=value;$(inputs[color]).value=value;$(`#${color}Value`).textContent=`${value}s`});remaining=Math.min(remaining,durationOf(phases[phaseIndex]));updateUI()});
$$('.direction-card,.signal').forEach(el=>el.addEventListener("click",()=>{const dir=el.dataset.dir;if(!dir)return;const target={utara:0,timur:3,selatan:6,barat:9}[dir],active=activeDirs()[0];if(active&&active!==dir)setPhase(phaseIndex-phaseIndex%3+2);else setPhase(target)}));
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark-theme");$("#themeBtn").textContent=document.body.classList.contains("dark-theme")?"☀️":"🌙"};
const initial=new URLSearchParams(location.search).get("mode");setMode(initial==="tanpa"?"tanpa":"mobil");updateUI();
requestAnimationFrame(tick);
