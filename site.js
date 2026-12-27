{
const $=id=>document.getElementById(id), TXT={
 en:{by:n=>`A game by ${n}`,get:n=>`Download for ${n}`,none:n=>`Not out for ${n} yet`,scan:s=>[`${s.found?s.found+" of":"None of the"} ${s.of} antivirus engines found a problem in this file.${s.malwarebytes?" Malwarebytes was among those that checked it.":""}`,"See the VirusTotal report"],exp:"experimental",trial:"This version is experimental: it has not run on a real device yet.",other:"Choose another system to download the game there.",
  facts:(v,f)=>[["Version",v.version],["Date",day(v.date)],["System",SYS[f.id].en],["Game language",v.languages.map(l=>({en:"English",pt:"Portuguese"})[l]).join(", ")],["File",f.name],["Download",mb(f.download_size)],["Size on disk",mb(f.size)],["Build",v.build],["SHA-256",f.sha256]],
  meta:(v,f)=>`${v.version}, ${day(v.date)}. ${mb(f.download_size)}.`,busy:p=>`Downloading: ${p}%`,unpack:"Preparing CinderCrypt.exe…",done:"CinderCrypt.exe is in your downloads folder. Open it to play.",started:"The download has started. It goes to your downloads folder.",
  fail:"The download did not finish. Check your connection and try again.",old:"This browser cannot unpack the game. Open the page in a recent Chrome, Edge or Firefox.",notes:"The patch notes did not load. Reload the page to try again.",
  open:{windows:["If Windows shows a warning","It appears because the game carries no digital signature. Choose “More info”, then “Run anyway”."],
   linux:["How to open it on Linux","Unpack the file, open the CinderCrypt folder and then CinderCrypt.x86_64. If it does not start, allow it to run as a program in the file’s properties."],
   mac:["If the Mac blocks the game","It happens because Apple has not checked the game. Move it to Applications first. Try to open it once, then go to System Settings, Privacy & Security, and choose “Open Anyway”."],
   android:["If Android asks for permission","It asks because the game does not come from the Play Store. Allow your browser to install apps, then open the file again."]}},
 pt:{by:n=>`Um jogo de ${n}`,get:n=>`Descarregar para ${n}`,none:n=>`Ainda não há para ${n}`,scan:s=>[`${s.found?s.found+" de":"Nenhum dos"} ${s.of} antivírus ${s.found?"encontraram":"encontrou"} um problema neste ficheiro.${s.malwarebytes?" A Malwarebytes foi um dos que o analisaram.":""}`,"Ver o relatório do VirusTotal"],exp:"experimental",trial:"Esta versão é experimental: ainda não correu num aparelho real.",other:"Escolhe outro sistema para descarregares o jogo.",
  facts:(v,f)=>[["Versão",v.version],["Data",day(v.date)],["Sistema",SYS[f.id].pt],["Língua do jogo",v.languages.map(l=>({en:"Inglês",pt:"Português"})[l]).join(", ")],["Ficheiro",f.name],["Download",mb(f.download_size)],["Espaço no disco",mb(f.size)],["Número da compilação",v.build],["SHA-256",f.sha256]],
  meta:(v,f)=>`${v.version}, ${day(v.date)}. ${mb(f.download_size)}.`,busy:p=>`A descarregar: ${p}%`,unpack:"A preparar o CinderCrypt.exe…",done:"O CinderCrypt.exe está na tua pasta de transferências. Abre-o e desce à cripta.",started:"O download começou. Vai para a tua pasta de transferências.",
  fail:"O download não chegou ao fim. Verifica a ligação e tenta de novo.",old:"Este browser não consegue desempacotar o jogo. Abre a página num Chrome, Edge ou Firefox recente.",notes:"As crónicas não carregaram. Recarrega a página para tentar de novo.",
  open:{windows:["Se o Windows mostrar um aviso","Surge porque o jogo não traz assinatura digital. Escolhe «Mais informações» e depois «Executar mesmo assim»."],
   linux:["Como abrir no Linux","Extrai o ficheiro, abre a pasta CinderCrypt e depois o CinderCrypt.x86_64. Se não arrancar, permite nas propriedades do ficheiro que ele seja executado como programa."],
   mac:["Se o Mac bloquear o jogo","Acontece porque a Apple não verificou o jogo. Move-o primeiro para as Aplicações. Tenta abri-lo uma vez, vai a Definições do Sistema, Privacidade e Segurança, e escolhe «Abrir na mesma»."],
   android:["Se o Android pedir permissão","Pede-a porque o jogo não vem da Play Store. Autoriza o teu browser a instalar aplicações e volta a abrir o ficheiro."]}}};
const SYS={windows:{n:"Windows",en:"Windows, 64-bit",pt:"Windows, 64 bits"},linux:{n:"Linux",en:"Linux, 64-bit, with OpenGL 3.3",pt:"Linux, 64 bits, com OpenGL 3.3"},mac:{n:"Mac",en:"macOS 10.12 or later on Intel, macOS 11 or later on Apple chips",pt:"macOS 10.12 ou posterior em Intel, macOS 11 ou posterior em chips Apple"},android:{n:"Android",en:"Android",pt:"Android"},iphone:{n:"iPhone",en:"iPhone and iPad",pt:"iPhone e iPad"}};
// The visitor's own system comes preselected, and Windows when it is unknown. iPadOS presents itself as a Mac with a touch screen.
const ua=navigator.userAgent, mine=/Android/.test(ua)?"android":/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?"iphone":/Macintosh/.test(ua)?"mac":/Linux/.test(ua)?"linux":"windows";
let sys=mine;
const file=()=>latest&&latest.systems.find(f=>f.id===sys);
let lang="en", latest=null, notes=null, say=null, busy=false;
const mb=n=>Math.round(n/1e6)+" MB";
// Clips play only while on screen; with reduced motion they wait for the visitor to press play.
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const see=new IntersectionObserver(es=>{for(const e of es) e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()},{threshold:.25});
const watch=v=>{if(still) v.controls=true; else see.observe(v)};
const store={get(){try{return localStorage.getItem("cc-lang")}catch{return null}},set(v){try{localStorage.setItem("cc-lang",v)}catch{}}};
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const day=iso=>{const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString(lang==="pt"?"pt-PT":"en-GB",{day:"numeric",month:"long",year:"numeric"})};
for(const e of document.querySelectorAll("[data-pt]")) e.dataset.en=e.textContent;
for(const e of document.querySelectorAll("[data-pt-label]")) e.dataset.enLabel=e.getAttribute("aria-label");
for(const e of document.querySelectorAll("[data-pt-href]")) e.dataset.enHref=e.getAttribute("href");

function status(){
  const T=TXT[lang], v=latest, f=file(), m=$("meta"), name=SYS[sys].n;
  if(m) m.textContent = say ? say(T) : !v ? "" : !f ? T.other : m.dataset.short!=null ? v.version : T.meta(v,f);
  if(m) for(const id of ["get","get2"]) if($(id)){ $(id).textContent=v&&!f?T.none(name):T.get(name); $(id).disabled=busy||!!(v&&!f); }
  if($("trial")){ $("trial").hidden=!(f&&f.experimental); $("trial").textContent=T.trial }
  $("by").hidden=!(v&&v.author); if(v&&v.author) $("by").textContent=T.by(v.author);
  if(v&&$("systems")) $("systems").hidden=mine==="windows"&&v.systems.length<2;
  if(v&&$("systems")) $("systems").replaceChildren(...Object.keys(SYS).filter(id=>id===mine||v.systems.some(f=>f.id===id)).map(id=>{
    const b=el("button",SYS[id].n); b.type="button"; if((v.systems.find(f=>f.id===id)||{}).experimental) b.append(el("small",T.exp)); b.setAttribute("aria-pressed",id===sys); b.disabled=busy;
    b.onclick=()=>{sys=id;say=null;if($("help")) $("help").hidden=true;status();$("systems").querySelector("[aria-pressed=true]").focus()}; return b}));
  const w=T.open[sys];
  if($("warning")){ $("warning").hidden=!w; if(w) $("warning").replaceChildren(el("h2",w[0]),el("p",w[1]));
    // The report belongs to this exact file, so its address is the file's own SHA-256.
    if(w&&f&&f.scan){ const [t,l]=T.scan(f.scan), p=el("p",t,"scan"), a=el("a",l); a.href="https://www.virustotal.com/gui/file/"+f.sha256; a.target="_blank"; a.rel="noopener"; p.append(" ",a); $("warning").append(p) } }
  if($("help")&&w) $("help").textContent=w[0];
  if($("details")) $("details").hidden=!f;
  if(f&&$("facts")) $("facts").replaceChildren(...T.facts(v,f).flatMap(([k,x])=>[el("dt",k),el("dd",x)]));
}
const changes=v=>{const body=el("div",null,"body");for(const g of v.groups){const c=el("div"),u=el("ul");u.append(...g[lang].map(x=>el("li",x)));c.append(el("h3",g.h[lang]),u);body.append(c)}return body};
const news=v=>{const g=el("div",null,"news");g.append(...(v.highlights||[]).map(c=>{
  const a=el("article"),x=el("video"); Object.assign(x,{src:`media/${c.clip}.mp4`,poster:`media/${c.clip}.jpg`,width:960,height:600,muted:true,loop:true,playsInline:true,preload:"none"});
  x.setAttribute("aria-label",c.title[lang]); a.append(x,el("h3",c.title[lang]),el("p",c.text[lang])); watch(x); return a})); return g};
function drawNotes(){
  const now=$("latest"), old=$("older");
  if(notes===false) for(const b of [now,old]) if(b) b.replaceChildren(el("p",TXT[lang].notes,"lead"));
  if(!notes) return;
  if(now){$("version").textContent=notes[0].version;$("name").textContent=notes[0].title[lang];now.replaceChildren(news(notes[0]),changes(notes[0]))}
  if(old){
    const was=[...old.querySelectorAll("details")].map(d=>d.open);
    old.replaceChildren(...notes.slice(1).map((v,i)=>{
      const d=el("details",null,"v"), s=el("summary"), t=el("time",day(v.date)); d.open=was.length?was[i]:i===0; t.dateTime=v.date;
      s.append(el("b",v.version),el("span",v.title[lang],"name"),t); d.append(s,changes(v)); return d}));
  }
}
function setLang(l){
  lang=l; document.documentElement.lang=l==="pt"?"pt-PT":"en";
  for(const e of document.querySelectorAll("[data-pt]")) e.textContent=e.dataset[l];
  for(const e of document.querySelectorAll("[data-pt-label]")) e.setAttribute("aria-label",l==="pt"?e.dataset.ptLabel:e.dataset.enLabel);
  $("en").setAttribute("aria-pressed",l==="en"); $("pt").setAttribute("aria-pressed",l==="pt");
  for(const e of document.querySelectorAll("[data-pt-href]")) e.href=l==="pt"?e.dataset.ptHref:e.dataset.enHref;
  status(); drawNotes();
}
for(const l of ["en","pt"]) $(l).onclick=()=>{store.set(l);setLang(l)};
const saved=store.get(), first=(navigator.languages&&navigator.languages[0]||navigator.language||"en").toLowerCase();
setLang(saved==="en"||saved==="pt"?saved:first.startsWith("pt")?"pt":"en");

const json=async f=>{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw new Error(f+" "+r.status);return r.json()};
json("version.json").then(v=>{latest=v;status()}).catch(()=>{});
if($("latest")||$("older")) json("patch-notes.json").then(n=>{notes=n;drawNotes()}).catch(()=>{notes=false;drawNotes()});

// GitHub keeps no file over 100 MB, so the game is stored compressed and becomes a plain .exe again here.
async function download(){
  const f=file(); if(busy||(latest&&!f)) return;
  const show=t=>{say=t;status()}, bar=$("bar"), save=(href,name)=>{const a=el("a");a.href=href;a.download=name;document.body.append(a);a.click();a.remove()}, help=()=>{if($("help")) $("help").hidden=!TXT[lang].open[sys]};
  if(f&&!f.packed){ save(f.file+"?v="+latest.build,f.name); show(t=>t.started); help(); return }
  busy=true;
  try{
    if(!("DecompressionStream" in window)){show(t=>t.old);return}
    latest=latest||await json("version.json"); const v=file();
    bar.hidden=false; bar.value=0; show(t=>t.busy(0));
    const r=await fetch(v.file+"?v="+latest.build); if(!r.ok) throw new Error("HTTP "+r.status);
    let got=0,last=0;
    const count=new TransformStream({transform(c,ctl){got+=c.byteLength;const p=Math.min(100,Math.floor(got/v.download_size*100));if(p!==last){last=p;bar.value=p/100;show(p<100?t=>t.busy(p):t=>t.unpack)}ctl.enqueue(c)}});
    const data=await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",data))].map(b=>b.toString(16).padStart(2,"0")).join("");
    if(hash!==v.sha256) throw new Error("The file does not match");
    const url=URL.createObjectURL(new Blob([data],{type:"application/octet-stream"})); save(url,v.name); setTimeout(()=>URL.revokeObjectURL(url),60000);
    show(t=>t.done); help();
  }catch(e){console.error(e);show(t=>t.fail)}
  finally{busy=false;bar.hidden=true;status()}
}
if($("get")) $("get").onclick=download;
if($("get2")) $("get2").onclick=()=>{scrollTo({top:0});download()};
for(const v of document.querySelectorAll("video")) watch(v);
}
