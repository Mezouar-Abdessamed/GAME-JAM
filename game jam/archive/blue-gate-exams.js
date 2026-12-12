const subjects = [
  { name:'Algorithms', spell:'Predict Attack', xp:100, time:95, tasks:[
    { order:['Start','Read A and B','Sum = A + B','Print Sum','End'], hint:'Read the inputs before using them.' },
    { order:['Start','Read n','Set total = 0','Add 1 through n to total','Print total','End'], hint:'Initialize the accumulator before adding to it.' },
    { order:['Start','Read x and y','If x > y, set max = x','Otherwise set max = y','Print max','End'], hint:'Check the first branch before the otherwise branch.' }
  ]},
  { name:'Programming', spell:'Debug Strike', xp:150, time:85, tasks:[
    { ask:'Predict the output.', code:'int n = 4;\nprintf("%d", n * 2 + 1);', choices:['8','9','10'], answer:1, hint:'Multiplication happens before addition.' },
    { ask:'Fix the condition so it compares a with 5.', code:'if (a = 5) { puts("equal"); }', choices:['a != 5','a == 5','a += 5'], answer:1, hint:'A single equals sign assigns a value.' },
    { ask:'Complete the loop to print 0, 1, 2.', code:'for (int i = 0; ___; i++) {\n    printf("%d ", i);\n}', choices:['i < 3','i <= 3','i > 3'], answer:0, hint:'The loop must stop when i first reaches 3.' }
  ]},
  { name:'Computer Networks', spell:'Firewall', xp:200, time:80, tasks:[
    { size:4, blocks:[5,6,10], end:15, hint:'Try going along the top edge.' },
    { size:5, blocks:[1,6,8,11,13,16,18], end:24, hint:'Go down the left edge before turning.' },
    { size:5, blocks:[2,3,6,7,8,11,13,16,18], end:4, hint:'Circle around the bottom and come back up the right edge.' }
  ]}
];
let exam;

function startExam(index, remedial = false) {
  const subject = subjects[index];
  exam = { index, remedial, tasks:remedial ? subject.tasks.slice(0,1) : subject.tasks,
    time:remedial ? 55 : subject.time, step:0, correct:0, hint:false };
  loadTask();
  renderExam();
}

function loadTask() {
  exam.task = exam.tasks[exam.step];
  exam.order = [];
  exam.path = [0];
  exam.hint = false;
  exam.feedback = '';
  exam.pool = exam.task?.order?.map((_, i) => i) || [];
  for (let i = exam.pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [exam.pool[i], exam.pool[j]] = [exam.pool[j], exam.pool[i]];
  }
  if (exam.pool.length && exam.pool.every((v,i) => v === i)) exam.pool.push(exam.pool.shift());
}

function answerExam(correct, detail) {
  if (exam.feedback) return;
  exam.correct += Number(correct);
  exam.feedback = (correct ? 'Correct. ' : 'Incorrect. ') + detail;
  sound(correct ? 'right' : 'wrong');
  renderExam();
}

function nextTask() {
  exam.step++;
  if (exam.step === exam.tasks.length) return finishExam(false);
  loadTask();
  renderExam();
}

function renderExam() {
  const { task, index } = exam;
  open('exam', (exam.remedial ? 'Remedial · ' : '') + subjects[index].name, '');
  const head = element('div','exam-head',`Challenge ${exam.step+1}/${exam.tasks.length} · ${exam.correct} correct`);
  const clock = element('span','','');
  clock.id = 'timer';
  head.append(clock);
  panel.append(head);
  updateTimer();
  if (task.order) {
    panel.append(element('p','','Select the algorithm steps in execution order.'));
    const list = element('ol','order');
    exam.order.forEach(i => list.append(element('li','',task.order[i])));
    panel.append(list);
    if (!exam.feedback) {
      const options = element('div','answers');
      for (const i of exam.pool.filter(i => !exam.order.includes(i))) {
        options.append(button(task.order[i], () => { exam.order.push(i); renderExam(); }));
      }
      panel.append(options);
      actions(['Undo',() => { exam.order.pop(); renderExam(); }],
        ['Check order',() => answerExam(exam.order.every((v,i) => v===i), task.order.join(' → ')), exam.order.length !== task.order.length]);
    }
  } else if (task.choices) {
    panel.append(element('p','',task.ask), element('pre','',task.code));
    if (!exam.feedback) {
      const choices = element('div','answers');
      task.choices.forEach((choice,i) => choices.append(button(choice,() =>
        answerExam(i === task.answer, 'Answer: ' + task.choices[task.answer] + '. ' + task.hint))));
      panel.append(choices);
    }
  } else {
    panel.append(element('p','','Route the PC to the server one adjacent tile at a time. Corrupted nodes break the connection.'));
    const grid = element('div','grid');
    grid.style.gridTemplateColumns = `repeat(${task.size},1fr)`;
    for (let i=0; i<task.size**2; i++) {
      const blocked = task.blocks.includes(i);
      const label = i === 0 ? 'PC' : i === task.end ? 'SRV' : blocked ? '×' : exam.path.includes(i) ? '●' : '·';
      const last = exam.path.at(-1);
      const adjacent = Math.abs(i % task.size - last % task.size) + Math.abs(Math.floor(i/task.size)-Math.floor(last/task.size)) === 1;
      const node = button(label, () => {
        if (blocked) return answerExam(false,'The packet touched a corrupted node.');
        exam.path.push(i);
        if (i === task.end) return answerExam(true,'Connection established.');
        renderExam();
      }, !!exam.feedback || !adjacent || exam.path.includes(i));
      node.className = blocked ? 'blocked' : exam.path.includes(i) ? 'visited' : i === task.end ? 'end' : '';
      node.setAttribute('aria-label',`Row ${Math.floor(i/task.size)+1}, column ${i%task.size+1}: ${label}`);
      grid.append(node);
    }
    panel.append(grid);
    if (!exam.feedback) actions(['Undo route',() => { exam.path.pop(); renderExam(); },exam.path.length===1]);
  }
  if (exam.hint) panel.append(element('div','feedback',task.hint));
  if (exam.feedback) {
    panel.append(element('div','feedback',exam.feedback));
    actions([exam.step+1 === exam.tasks.length ? 'See result' : 'Next challenge',nextTask,false,true]);
  } else {
    actions([`Notebook ×${p.items.notebook}`,() => { p.items.notebook--; exam.hint=true; renderExam(); },!p.items.notebook || exam.hint],
      [`Extra Time ×${p.items.extra_time}`,() => { p.items.extra_time--; exam.time+=25; renderExam(); },!p.items.extra_time]);
  }
  actions(['Restart exam',() => open('exam-confirm','Restart examination?','This clears your score and resets the clock.',
    ['Resume',renderExam],['Restart',() => startExam(index,exam.remedial),false,true])]);
}

function updateTimer() {
  const clock = $('timer');
  if (clock) clock.textContent = Math.max(0,Math.ceil(exam.time)) + ' s';
}

function finishExam(timedOut) {
  const { index, correct, tasks, remedial } = exam;
  const subject = subjects[index];
  const pass = correct >= Math.ceil(tasks.length * 2/3);
  const score = `${correct}/${tasks.length} · ${Math.round(correct/tasks.length*100)}%${timedOut ? ' · Time expired' : ''}`;
  if (pass) {
    p.passed++;
    p.score += Math.round(correct/tasks.length*100);
    p.credits += 3;
    p.coins += remedial ? 6 : 12;
    p.stress = Math.max(0,p.stress-20);
    p.hp = maxHp();
    p.focus = 100;
    gainXP(subject.xp);
    p.spell = [0,1,2][index];
    clearArena();
    burst(p.x,p.y,'#f8de8c',24);
    sound('victory');
    open('result','Exam passed',`${score} · +${subject.xp} Knowledge · +3 credits · ${subject.spell} unlocked.`,
      ['Return to the faculty',close,false,true]);
  } else {
    p.stress = Math.min(100,p.stress+30);
    sound('wrong');
    open('result',remedial ? 'Remedial exam failed' : 'The room is corrupted',score,
      [remedial ? 'Retry remedial exam' : 'Face the curse',() => {
        if (remedial) startExam(index,true);
        else { close(); startArena(index,'remedial'); }
      },false,true]);
  }
}
