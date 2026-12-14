import {cue} from "./game-sound.js";

const lines = [
  ["Stern, alert", "Halt! Where do you think you're going?"],
  ["Confused", "I'm looking for my friend. He came here last night, but he never returned."],
  ["Suspicious", "Another one... They all come looking for someone. None of them come back."],
  ["Worried", "What happened to them? What's inside?"],
  ["Serious", "Three curses took control of this department. Everyone who enters becomes their prisoner."],
  ["Shocked", "Curses?! What are you talking about?"],
  ["Grim", "They were born from the darkest feelings of three professors. Now, they hunt students who cannot survive their trials."],
  ["Curious", "But how am I supposed to fight them?"],
  ["Mysterious", "The aura surrounding this department grants magical abilities to those who approach it. You may have powers you never knew existed."],
  ["Surprised", "So... I can use magic?"],
  ["Serious", "Perhaps. But don't get too confident. Your abilities will be tested against the three curses."],
  ["Determined", "I don't care. I'm going in to find my friend!"],
  ["Warning", "Foolish kid... Once you enter, there's no turning back."],
  ["Confident", "Then I'll just have to survive."],
  ["Dark, mysterious", "Very well... Welcome to the Department of Computer Science, where students either PASS... OR PERISH."]
];

export function talkToGuard(hero, name, done) {
  const dialog=document.createElement("dialog");
  dialog.id="guard-talk";
  dialog.setAttribute("aria-label","The Department Guard");
  dialog.innerHTML=`
    <div class="gt-place">Computer Science Department Entrance</div>
    <section>
      <div class="gt-face gt-guard"><img src="guide_idle/frame_00.png" alt=""></div>
      <div class="gt-body">
        <header><strong></strong><i></i><small></small></header>
        <p aria-hidden="true"></p><span class="gt-read" aria-live="polite"></span>
        <footer><button class="gt-skip">Skip <kbd>Esc</kbd></button>
          <button class="gt-next" autofocus><kbd>E</kbd> <b></b> &#x25BE;</button></footer>
      </div>
      <div class="gt-face gt-player"><img alt=""></div>
    </section>`;
  const get=sel=>dialog.querySelector(sel);
  const art=hero==="abdesamed-new"?"corazon":hero;
  const image=get(".gt-player img");
  image.src="menu/select/assets/hero-"+art+".png";
  image.style.left=({corazon:-80,manar:-75,yasser:-74,anaghim:-69})[art]+"%";
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const text=get("p");
  let index=0, timer, count;
  function reveal(n){
    const sentence=lines[index][1];
    count=n;
    const current=sentence.slice(0,n);
    text.replaceChildren();
    for(const part of current.split(/(Three curses|magical abilities|no turning back|PASS\.\.\.|OR PERISH\.)/g)){
      if(!part)continue;
      const piece=document.createElement(/^(Three curses|magical abilities|no turning back|PASS\.\.\.|OR PERISH\.)$/.test(part)?"em":"span");
      piece.textContent=part;
      text.append(piece);
    }
    if(n===sentence.length){
      get("b").textContent=index===lines.length-1?"Finish":"Next";
      dialog.classList.add("ready");
      return;
    }
    const delay=current.endsWith("...")?390:/[!?.,]$/.test(current)?105:24;
    timer=setTimeout(()=>reveal(n+1),delay);
  }
  function show(){
    const player=index%2===1;
    const [mood,sentence]=lines[index];
    dialog.className=player?"speaking-player":"speaking-guard";
    dialog.dataset.tone=[4,6,12,14].includes(index)?"danger":index===8?"magic":"";
    get("strong").textContent=player?name:"GUARD";
    get("i").textContent=mood;
    get("small").textContent=String(index+1).padStart(2,"0")+" / "+lines.length;
    get(".gt-read").textContent=get("strong").textContent+". "+sentence;
    get("b").textContent="Reveal";
    if(index===0 || index===5 || index===14){
      cue("shock",.12,.82);
      if(!reduced)get("section").animate([0,-5,4,-2,0].map(x=>({transform:"translateX("+x+"px)"})),230);
    }
    if(index===8)cue("bloom",.21);
    if(index===4 || index===12)cue("warp",.14,.8);
    reveal(reduced?sentence.length:1);
  }
  function close(){
    clearTimeout(timer);
    dialog.close();
    dialog.remove();
    done();
  }
  function next(){
    clearTimeout(timer);
    if(count<lines[index][1].length)return reveal(lines[index][1].length);
    if(++index===lines.length)return close();
    show();
  }
  get(".gt-skip").onclick=close;
  get(".gt-next").onclick=next;
  dialog.addEventListener("click",e=>{if(!e.target.closest("button") && e.target!==dialog)next()});
  dialog.oncancel=e=>{e.preventDefault();close()};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key.toLowerCase()==="e" || (["Enter"," "].includes(e.key) && !e.target.closest(".gt-skip"))){
      e.preventDefault();
      if(!e.repeat)next();
    }
  };
  document.body.append(dialog);
  dialog.showModal();
  show();
}
