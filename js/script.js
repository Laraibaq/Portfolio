const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rig=document.getElementById('rig'),say=document.getElementById('say'),scene=document.getElementById('scene');
const clamp=n=>Math.max(-1,Math.min(1,n));
addEventListener('pointermove',e=>{
  if(calm)return;
  const r=scene.getBoundingClientRect();
  const x=clamp((e.clientX-r.left-r.width/2)/(r.width*.8)),y=clamp((e.clientY-r.top-r.height*.4)/(r.height*.8));
  rig.style.transform=`rotateY(${x*14}deg) rotateX(${-y*9}deg)`;
  document.querySelectorAll('.eye').forEach(p=>p.style.transform=`translate(${x*8}px,${y*7}px)`);
});
let t;
function wave(text){
  say.textContent=text;rig.classList.remove('wave');void rig.offsetWidth;rig.classList.add('wave');
  clearTimeout(t);t=setTimeout(()=>rig.classList.remove('wave'),1900);
}
document.getElementById('hello').onclick=()=>wave('Nice to meet you!');
document.querySelectorAll('.card').forEach(c=>c.onclick=()=>{
  document.querySelectorAll('.card').forEach(o=>o.setAttribute('aria-pressed',o===c));
  document.querySelectorAll('.item').forEach(i=>i.classList.toggle('on',i.id===c.dataset.i));
  wave(c.dataset.say);
});
setTimeout(()=>wave('Hello!'),600);

// story lights up word by word as you scroll
if(!calm){
  const tale=document.getElementById('tale');
  [...tale.childNodes].filter(n=>n.nodeType===3).forEach(n=>{
    const f=document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(w=>{
      if(!w.trim()){f.append(w);return}
      const s=document.createElement('span');s.textContent=w;f.append(s);
    });
    n.replaceWith(f);
  });
  tale.classList.add('live');
  const light=()=>{
    const r=tale.getBoundingClientRect(),p=(innerHeight*.9-r.top)/(r.height+innerHeight*.05);
    const parts=[...tale.children];
    parts.forEach((el,i)=>el.classList.toggle('on',i<p*parts.length));
  };
  addEventListener('scroll',light,{passive:true});addEventListener('resize',light);light();
}

const $id=i=>document.getElementById(i);
const arena=$id('arena'),score=$id('score'),mockBtn=$id('mockBtn');
let timer,reply;
const games={
  interactive(){
    score.textContent='';mockBtn.textContent='Start';arena.innerHTML='';
    mockBtn.onclick=()=>{
      clearInterval(timer);let n=0,left=15;
      const bug=document.createElement('button');bug.className='bug';bug.textContent='🐛';bug.setAttribute('aria-label','Squash the bug');
      const move=()=>{bug.style.left=Math.random()*(arena.clientWidth-52)+'px';bug.style.top=Math.random()*(arena.clientHeight-52)+'px'};
      const show=()=>score.textContent='Squashed: '+n+'  Time: '+left+'s';
      arena.replaceChildren(bug);move();show();mockBtn.textContent='Restart';
      bug.onclick=()=>{n++;move();show()};
      timer=setInterval(()=>{
        left--;if(left%2===0)move();show();
        if(!left){clearInterval(timer);bug.remove();score.textContent='Time! You squashed '+n+' bugs.'}
      },1000);
    };
  },
  aesthetic(){
    let n=0;arena.innerHTML='';score.textContent='';mockBtn.textContent='Clear garden';
    const plant=(x,y)=>{
      const f=document.createElement('span');f.className='flower';f.textContent=['🌸','🌷','🌼','🌻','🌺'][n%5];
      f.style.left=x+'px';f.style.top=y+'px';arena.append(f);n++;
      score.textContent=n+(n>1?' flowers':' flower')+' in your garden';
    };
    arena.onclick=e=>{const r=arena.getBoundingClientRect();
      e.detail?plant(e.clientX-r.left,e.clientY-r.top):plant(30+Math.random()*(r.width-60),30+Math.random()*(r.height-60))};
    mockBtn.onclick=()=>{n=0;arena.innerHTML='';score.textContent=''};
  },
  professional(){
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let cells=Array(9).fill(''),over=false;
    const board=document.createElement('div');board.className='board';
    const keys=cells.map((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Square '+(i+1));b.onclick=()=>turn(i);board.append(b);return b});
    arena.replaceChildren(board);score.textContent='Your turn';mockBtn.textContent='New game';
    mockBtn.onclick=()=>games.professional();
    const put=(i,m)=>{cells[i]=m;keys[i].textContent=m;keys[i].setAttribute('aria-label','Square '+(i+1)+' '+m)};
    const ended=()=>{
      const w=wins.find(l=>cells[l[0]]&&l.every(i=>cells[i]===cells[l[0]]));
      if(w)score.textContent=cells[w[0]]==='X'?'You win!':'Computer wins.';
      else if(cells.every(c=>c))score.textContent='Draw.';
      return over=!!w||cells.every(c=>c);
    };
    // computer: win, else block, else centre, else random; sometimes slips so it can be beaten
    const best=m=>{for(const l of wins){const e=l.filter(i=>!cells[i]);if(e.length===1&&l.filter(i=>cells[i]===m).length===2)return e[0]}};
    let busy=false;
    function turn(i){
      if(over||busy||cells[i])return;
      put(i,'X');if(ended())return;
      busy=true;
      reply=setTimeout(()=>{
        const free=cells.map((c,n)=>c?-1:n).filter(n=>n>=0);
        let m=best('O');if(m===undefined&&Math.random()<.7)m=best('X');
        if(m===undefined)m=!cells[4]&&Math.random()<.6?4:free[Math.random()*free.length|0];
        put(m,'O');busy=false;ended();
      },350);
    }
  }
};
function play(name){clearInterval(timer);clearTimeout(reply);arena.onclick=null;games[name]()}
document.querySelectorAll('.look').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.look').forEach(o=>o.setAttribute('aria-pressed',o===b));
  $id('mock').className=b.dataset.look;
  $id('mockTitle').textContent=b.dataset.title;
  $id('mockText').textContent=b.dataset.text;
  play(b.dataset.look);
});
play('interactive');

const msg=document.getElementById('msg');
const chips=[...document.querySelectorAll('.chip:not(.look)')];
const mail=document.getElementById('mail');
function link(){
  mail.href='mailto:laraibq76@gmail.com?subject='+encodeURIComponent('Project enquiry')+'&body='+encodeURIComponent(msg.value);
}
function pick(i){
  chips.forEach((c,n)=>c.setAttribute('aria-pressed',n===i));
  msg.value=chips[i].dataset.msg;link();
}
chips.forEach((c,i)=>c.onclick=()=>pick(i));
document.querySelectorAll('.card').forEach((c,i)=>c.addEventListener('click',()=>pick(i)));
msg.oninput=link;
link();
