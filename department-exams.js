import {cue} from "./game-sound.js";
﻿export const exams = {
  LINUS: {
    title: "The OS Lord", subject: "Operating Systems", color:"#83dbff",
    question:"Two threads share a counter. In what order should one thread use a mutex to update it safely?",
    choices:["Lock the mutex", "Update the shared counter", "Unlock the mutex"],
    explanation:"Lock before accessing the counter. Unlock after the update."
  },
  "AL-KHAWARIZMI": {
    title:"The King of Algorithms", subject:"Algorithms", color:"#ffbd7b",
    question:"Arrange the Python lines to read two integers, add them and print the sum.",
    choices:["a, b = map(int, input().split())", "total = a + b", "print(total)"],
    explanation:"Read both numbers first, then add them and print the result."
  },
  AKASHA: {
    title:"The Queen of Pain", subject:"English", color:"#e8aaff",
    question:"She ___ to class every day.",
    choices:["goes","go","going","gone"], single:true,
    explanation:"Use “goes” with “she” in the simple present."
  }
};

export function grade(exam,answer){
  return answer.length===(exam.single?1:exam.choices.length) &&
    answer.every((value,i)=>value===i);
}

export function takeExam(name){
  const exam=exams[name];
  const dialog=document.createElement("dialog");
  dialog.id="exam";
  dialog.setAttribute("aria-labelledby","exam-title");
  dialog.style.setProperty("--ink",exam.color);
  dialog.innerHTML=`
    <header><small></small><h2 id="exam-title"></h2><strong></strong></header>
    <section>
      <h3></h3>
      <p class="instruction"></p>
      <div class="choices"></div>
      <p class="grade" role="status"></p>
      <footer>
        <button class="later">Not now</button>
        <button class="clear">Clear</button>
        <button class="submit" disabled>Submit</button>
      </footer>
    </section>`;
  const find=selector=>dialog.querySelector(selector);
  find("small").textContent=exam.subject+"  /  Exam";
  find("h2").textContent=name;
  find("strong").textContent=exam.title;
  find("h3").textContent=exam.question;
  find(".instruction").textContent=exam.single?"Choose the correct verb.":"Select each step in order. Select again to remove it.";
  const order=exam.choices.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  if(!exam.single && grade(exam,order))order.push(order.shift());
  let answer=[],submitted=false;
  const buttons=order.map(id=>{
    const button=document.createElement("button");
    const badge=document.createElement("b");
    button.append(badge,document.createTextNode(exam.choices[id]));
    find(".choices").append(button);
    button.onclick=()=>{
      if(exam.single)answer=[id];
      else if(answer.includes(id))answer=answer.filter(n=>n!==id);
      else answer.push(id);
      refresh();
    };
    return button;
  });
  function refresh(){
    buttons.forEach((button,i)=>{
      const rank=answer.indexOf(order[i]);
      button.setAttribute("aria-pressed",String(rank>=0));
      button.firstChild.textContent=rank<0?"":exam.single?"✓":rank+1;
    });
    find(".submit").disabled=answer.length!==(exam.single?1:buttons.length);
  }
  refresh();
  find(".clear").hidden=!!exam.single;
  find(".clear").onclick=()=>{answer=[];refresh();buttons[0].focus();};
  find(".later").onclick=()=>dialog.close("cancel");
  dialog.oncancel=e=>{if(submitted)e.preventDefault();};
  dialog.onkeydown=e=>{
    if(e.repeat && ["Space","Enter"].includes(e.code))e.preventDefault();
    if(submitted)return;
    const i=buttons.indexOf(document.activeElement);
    if(i>=0 && ["ArrowUp","ArrowDown"].includes(e.code)){
      e.preventDefault();
      buttons[(i+buttons.length+(e.code==="ArrowUp"?-1:1))%buttons.length].focus();
    }
  };
  find(".submit").onclick=()=>{
    if(submitted)return;
    submitted=true;
    const passed=grade(exam,answer);
    if(!passed)cue("shock",.24,.72);
    dialog.querySelectorAll("button").forEach(b=>b.disabled=true);
    find("footer").hidden=true;
    const result=find(".grade");
    result.style.color=passed?"#98f5cb":"#ff9fa9";
    result.textContent=passed?"Passed!  ·  "+exam.explanation:"Failed!  ·  "+exam.explanation+" Get ready to fight.";
    setTimeout(()=>dialog.close(passed?"pass":"fight"),passed?1500:2600);
  };
  return new Promise(resolve=>{
    dialog.onclose=()=>{
      dialog.remove();
      resolve(dialog.returnValue||"cancel");
    };
    document.body.append(dialog);
    dialog.showModal();
    buttons[0].focus();
  });
}
