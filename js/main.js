import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  const lenis = new Lenis({lerp:.09,smoothWheel:true});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
  gsap.from('.hero h1 span',{y:80,opacity:0,duration:1,stagger:.14,ease:'power4.out'});
  gsap.utils.toArray('.kicker,.about-grid,.skill-row,.project-card,.experience-item,.statement h2').forEach(el=>{
    gsap.from(el,{y:28,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
}
// Vídeo de apresentação: permanece pausado e muda apenas por busca de frames.
const hero=document.querySelector('.hero-video');
const video=document.querySelector('#cursorVideo');
if(hero&&video){
  const percentLabel=document.querySelector('#timelinePercent');
  const progressBar=document.querySelector('#timelineProgress');
  const directionLabel=document.querySelector('#timelineDirection');
  const errorMessage=document.querySelector('#videoError');
  const frameRate=60;
  const totalFrames=600;
  let targetFrame=0;
  let lastAppliedFrame=-1;
  let rafId=0;
  let duration=10;

  video.pause();
  video.addEventListener('play',()=>video.pause());
  video.addEventListener('loadedmetadata',()=>{
    duration=Number.isFinite(video.duration)&&video.duration>0?video.duration:10;
    video.pause();
    applyFrame(0);
  },{once:true});
  video.addEventListener('error',()=>{
    if(errorMessage)errorMessage.hidden=false;
  });
  video.addEventListener('loadeddata',()=>video.pause(),{once:true});

  function applyFrame(frame){
    const safeFrame=Math.max(0,Math.min(totalFrames-1,frame));
    if(safeFrame===lastAppliedFrame||video.readyState<1)return;
    lastAppliedFrame=safeFrame;
    video.pause();
    video.currentTime=Math.min(safeFrame/frameRate,Math.max(0,duration-0.001));
    const percentage=Math.round((safeFrame/(totalFrames-1))*100);
    if(percentLabel)percentLabel.textContent=String(percentage).padStart(2,'0')+'%';
    if(progressBar)progressBar.style.width=percentage+'%';
    if(directionLabel)directionLabel.textContent=percentage<48?'OLHANDO À DIREITA':percentage>52?'OLHANDO À ESQUERDA':'OLHANDO À FRENTE';
  }

  function renderFrame(){
    rafId=0;
    applyFrame(targetFrame);
  }
  function setFromPointer(event){
    const bounds=hero.getBoundingClientRect();
    const horizontal=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width));
    targetFrame=Math.round((1-horizontal)*(totalFrames-1));
    if(!rafId)rafId=requestAnimationFrame(renderFrame);
  }
  hero.addEventListener('pointermove',setFromPointer,{passive:true});
  hero.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch')setFromPointer(event);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{
    // Mantém o último quadro; não reinicia nem reproduz o vídeo.
  });
  video.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    targetFrame=Math.max(0,Math.min(totalFrames-1,targetFrame+(event.key==='ArrowRight'?1:-1)));
    if(!rafId)rafId=requestAnimationFrame(renderFrame);
  });
  window.addEventListener('pagehide',()=>{if(rafId)cancelAnimationFrame(rafId);video.pause();});
}
