// Button bounds in each original illustration, in source pixels.
const artwork={
  AKASHA:[[581,474,525,173],[592,648,503,167]],
  "AL-KHAWARIZMI":[[597,471,483,152],[600,623,477,151]],
  LINUS:[[555,452,548,166],[563,625,538,171]]
};
const panel=document.querySelector("#death");
const buttons=[...panel.querySelectorAll("button")];
let selected=0;
function focusButton(i){
  selected=i;
  buttons.forEach((b,j)=>b.classList.toggle("selected",j===i));
  buttons[i].focus({preventScroll:true});
}
export function initDeathMenu(fx,retry,leave){
  const sound=hz=>fx.tone(hz,hz,.1,.105,0,"square");
  buttons.forEach((button,i)=>{
    button.onpointerenter=()=>{
      if(panel.hidden)return;
      focusButton(i);
      sound(440);
    };
    button.onfocus=()=>{
      if(selected!==i)focusButton(i);
    };
    button.onclick=()=>{
      sound(880);
      if(i===0)retry();
      else leave();
    };
  });
  return {
    hide(){
      panel.hidden=true;
      buttons.forEach(b=>b.classList.remove("pressed"));
    },
    show(boss){
      const img=boss.deathArt;
      panel.style.setProperty("--art","url("+img.src+")");
      artwork[boss.name].forEach(([x,y,w,h],i)=>{
        const left=x/img.naturalWidth*100,top=y/img.naturalHeight*100;
        const style=buttons[i].style;
        style.left=left+"%";style.top=top+"%";
        style.width=w/img.naturalWidth*100+"%";
        style.height=h/img.naturalHeight*100+"%";
        style.setProperty("--offset",(-left)+"cqw "+(-top)+"cqh");
      });
      panel.hidden=false;
      focusButton(0);
    },
    key(e){
      const k=e.code;
      if(k==="Space"){buttons[selected].click();return;}
      if(k==="KeyR"){buttons[0].click();return;}
      if(["ArrowDown","ArrowUp","KeyW","KeyS","Tab"].includes(k)){
        e.preventDefault();
        focusButton(1-selected);
        sound(440);
      }
    }
  };
}
