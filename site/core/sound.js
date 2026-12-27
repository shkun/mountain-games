// Sound effects and gentle music, both made on the spot, so there are no sound files to load.
// Browsers only allow sound after a button press, so call wake() from one.
var MG=window.MG||(window.MG={});
MG.sound=(function(){
  let audio=null,effects=true,music=false,timer=0,out=null,beat=0,next=0;
  const BEAT=.8,AHEAD=1.8;
  // Four slow chords, with soft notes picked from each. Numbers are frequencies in hertz.
  const CHORDS=[[130.81,196,329.63],[110,164.81,261.63],[87.31,174.61,261.63],[98,196,293.66]];
  const NOTES=[[523.25,659.25,783.99],[440,523.25,659.25],[440,523.25,698.46],[392,493.88,587.33]];
  function wake(){try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state=='suspended'&&!document.hidden){const p=audio.resume();if(p&&p.catch)p.catch(()=>{})}}catch(e){audio=null}if(music)start()}
  function note(f,at,len,loud,type,to,soft){const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(loud,at+soft);g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);g.connect(to);o.start(at);o.stop(at+len+.05)}
  function tones(list){if(!effects)return;wake();if(!audio)return;try{list.forEach((f,i)=>note(f,audio.currentTime+i*.13,.3,.16,'triangle',audio.destination,.01))}catch(e){}}
  function plan(){
    if(!audio||!out)return;
    if(next<audio.currentTime)next=audio.currentTime+.1;
    while(next<audio.currentTime+AHEAD){
      const bar=Math.floor(beat/8)%4,b=beat%8;
      if(b==0)CHORDS[bar].forEach(f=>note(f,next,BEAT*9,.05,'sine',out,1.6));
      if(b%2==0||Math.random()<.3)note(NOTES[bar][Math.floor(Math.random()*3)],next,2.2,.045,'sine',out,.04);
      next+=BEAT;beat++;
    }
  }
  function start(){if(!audio||out)return;try{out=audio.createGain();out.gain.value=.6;out.connect(audio.destination);next=0;plan();timer=setInterval(plan,500)}catch(e){out=null}}
  function stop(){clearInterval(timer);if(out)try{out.gain.setValueAtTime(out.gain.value,audio.currentTime);out.gain.linearRampToValueAtTime(0,audio.currentTime+.4);const o=out;setTimeout(()=>o.disconnect(),600)}catch(e){}out=null}
  document.addEventListener('visibilitychange',()=>{if(audio)try{document.hidden?audio.suspend():audio.resume()}catch(e){}});
  return{wake,tones,setEffects:v=>{effects=v},setMusic:v=>{music=v;v?start():stop()},isPlaying:()=>!!out};
})();
