// TV remotes, keyboards and pointers. The app says which buttons are live; this file moves between them and presses them.
var MG=window.MG||(window.MG={});
MG.remote=function(o){ // o: root() the live area, press(id), back() returns true if it was used, digit(n)
  const all=()=>[].slice.call(o.root().querySelectorAll('button:not([disabled])'));
  const button=e=>{let b=e.target;while(b&&b.tagName!='BUTTON')b=b.parentNode;return b&&b.id&&!b.disabled?b:null};
  // Arrow keys: go to the closest button in that direction.
  function move(dx,dy){
    const list=all(),cur=document.activeElement;if(list.indexOf(cur)<0){if(list[0])list[0].focus();return}
    const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},m=mid(cur);let best=null,score=1e9;const far=dy?.6:3; // left and right stay in the same row
    list.forEach(b=>{const p=mid(b),x=p[0]-m[0],y=p[1]-m[1],fwd=x*dx+y*dy,side=Math.abs(x*dy)+Math.abs(y*dx);if(b!=cur&&fwd>4&&(dy||side<fwd)&&fwd+side*far<score){score=fwd+side*far;best=b}});
    if(best){best.focus();if(best.scrollIntoView)best.scrollIntoView({block:'nearest'})}
  }
  // TVs name their keys differently, so check the key's name first and its number second.
  const NAMED={ArrowLeft:37,Left:37,ArrowUp:38,Up:38,ArrowRight:39,Right:39,ArrowDown:40,Down:40,Enter:13,Select:13,OK:13,GoBack:27,BrowserBack:27,XF86Back:27,Escape:27,Backspace:27};
  const BACK=[27,8,461,10009,166,4],ARROWS={37:[-1,0],38:[0,-1],39:[1,0],40:[0,1]};
  let backAt=0;
  function goBack(){if(Date.now()-backAt<400)return true;const used=o.back();if(used)backAt=Date.now();return used}
  document.addEventListener('keydown',e=>{
    const k=NAMED[e.key]||e.keyCode||e.which;
    if(ARROWS[k]){e.preventDefault();move(ARROWS[k][0],ARROWS[k][1])}
    else if(BACK.indexOf(k)>=0){if(goBack())e.preventDefault()}
    else if(k==13){const b=document.activeElement;e.preventDefault();if(!e.repeat&&all().indexOf(b)>=0)o.press(b.id)}
    else{const d=k>=96&&k<=105?k-96:k-48;if(d>=1&&d<=9)o.digit(d)}
  });
  document.addEventListener('click',e=>{const b=button(e);if(b)o.press(b.id)});
  // Remotes with a pointer, such as LG's Magic Remote: the button under the pointer lights up.
  // Only a pointer that really moved counts, so one resting on the screen can't steal the highlight when the buttons change.
  let px=null,py=null;
  document.addEventListener('mousemove',e=>{if(e.screenX==px&&e.screenY==py)return;px=e.screenX;py=e.screenY;const b=button(e);if(b&&document.activeElement!=b)b.focus()});
  // Many TV browsers keep Back for themselves and leave the page. A spare history step catches that during a game.
  const guard=()=>{try{if(!history.state||!history.state.game)history.pushState({game:1},'')}catch(e){}};
  window.addEventListener('popstate',()=>{if(goBack())guard()});
  return{guard};
};
