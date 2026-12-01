type Sound = 'tap' | 'step' | 'open' | 'close';
let audio:AudioContext|undefined;
let resuming:Promise<void>|undefined;
let lastCardSound=-Infinity;
export function unlockUiSounds(){
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended'){
   resuming??=audio.resume().catch(()=>{}).finally(()=>{resuming=undefined;});
   return resuming;
  }
 }catch{}
}
export function playUiClick(kind:Sound){
 const resume=unlockUiSounds();
 if(resume)void resume.then(()=>playUiSound(kind));
 else playUiSound(kind);
}
export function playUiSound(kind:Sound){
 if(!audio||audio.state!=='running'||document.hidden)return;
 const context=audio,now=context.currentTime;
 const card=kind==='open'||kind==='close';
 if(card){if(now-lastCardSound<.22)return;lastCardSound=now;}
 const notes=kind==='open'?[659.25,987.77]:kind==='close'?[523.25,392]:kind==='step'?[460,690]:[670];
 notes.forEach((frequency,index)=>{
  const start=now+index*(card?.029:.012),length=card?.12:kind==='step'?.048:.041;
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=card?'sine':'triangle';oscillator.frequency.setValueAtTime(frequency,start);
  oscillator.frequency.exponentialRampToValueAtTime(card?frequency*.985:frequency*.72,start+length);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(kind==='tap'?.013:kind==='open'?.012:.009,start+.005);gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start+length+.01);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
 });
}
