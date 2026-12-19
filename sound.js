// Small original, event-driven score. The AudioContext exists only after an explicit gesture.
export function soundTrack(btn){
 let ctx,bus,air,enabled=false,chapter=0,seq=0,timer
 const notes=[73.42,110,146.83,164.81,220,293.66,329.63,440]
 function tone(freq,length,level,attack=.07,pitch=null,kind='sine'){
  const now=ctx.currentTime
  const o=ctx.createOscillator(),gain=ctx.createGain()
  o.frequency.setValueAtTime(freq,now);o.type=kind
  if(pitch)o.frequency.exponentialRampToValueAtTime(pitch,now+length*.87)
  gain.gain.setValueAtTime(.00001,now)
  gain.gain.exponentialRampToValueAtTime(level,now+attack)
  gain.gain.exponentialRampToValueAtTime(.00001,now+length)
  o.connect(gain).connect(bus);o.start();o.stop(now+length)
 }
 function score(){
  if(!enabled)return
  let chord=[0,0,1,0,2,1][chapter]
  if(seq%8===0){
   for(const n of [0,1,2,4])tone(notes[n+chord]*(n===0?.5:1),6,.105,.95)
  }
  if(seq%4===0)tone(98,.52,.19,.018,39)
  if(seq%2===0||seq%7===0)tone(notes[[2,4,3,6,2,5,3,4][seq%8]+chord%2],2.7,.06,.017)
  seq++
 }
 function cue(n){
  chapter=n
  if(!enabled)return
  const t=ctx.currentTime
  tone(44,1.9,.16,.035,29)
  tone(65,2.6,.055,.45,128,'triangle')
  const f=ctx.createBiquadFilter(),v=ctx.createGain(),source=ctx.createBufferSource()
  source.buffer=air;source.loop=true;f.type='bandpass'
  f.Q.value=.58;f.frequency.setValueAtTime(160,t)
  f.frequency.exponentialRampToValueAtTime(n===2?4400:1000,t+.55)
  f.frequency.exponentialRampToValueAtTime(260,t+2)
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(n===2?.22:.115,t+.46);v.gain.exponentialRampToValueAtTime(.0001,t+(n===2?4:2))
  source.connect(f).connect(v).connect(bus);source.start();source.stop(t+4)
 }
 function suspend(){
  if(!enabled)return
  enabled=false;clearInterval(timer)
  bus.gain.setTargetAtTime(0,ctx.currentTime,.035)
  btn.setAttribute('aria-label','Ativar trilha sonora');btn.setAttribute('aria-pressed','false');btn.lastElementChild.textContent='Som off'
  setTimeout(()=>{if(!enabled)ctx.suspend()},250)
 }
 if(!window.AudioContext)btn.hidden=true
 btn.onclick=async()=>{
  if(enabled){suspend();return}
  try{
   if(!ctx){
    ctx=new AudioContext();bus=ctx.createGain()
    bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
    air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const a=air.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   }
   await ctx.resume();bus.gain.setTargetAtTime(.64,ctx.currentTime,.015)
   enabled=true;seq=0;cue(chapter);score();timer=setInterval(score,390)
   btn.setAttribute('aria-label','Desativar trilha sonora');btn.setAttribute('aria-pressed','true');btn.lastElementChild.textContent='Som on'
  }catch{btn.hidden=true}
 }
 return {cue,suspend}
}
