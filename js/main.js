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
const portrait=document.querySelector('.portrait-placeholder');
if(portrait){
  const mark=portrait.querySelector('.portrait-mark');
  portrait.addEventListener('pointermove',e=>{
    if(reduced)return;
    const r=portrait.getBoundingClientRect();
    const x=(e.clientX-r.left-r.width/2)/r.width;
    const y=(e.clientY-r.top-r.height/2)/r.height;
    mark.style.transform=`translate(${x*9}px,${y*9}px)`;
  });
  portrait.addEventListener('pointerleave',()=>{mark.style.transform='translate(0,0)'});
}
// O rastreamento facial será conectado quando os frames do retrato estiverem prontos.
