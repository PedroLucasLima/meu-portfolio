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
  const image=portrait.querySelector('.portrait-image');
  const directions={
    right:import.meta.env.BASE_URL+'images/pedro-personagem.webp',
    rightUp:import.meta.env.BASE_URL+'images/pedro-direita-alta.webp',
    rightDown:import.meta.env.BASE_URL+'images/pedro-direita-baixa.webp',
    front:import.meta.env.BASE_URL+'images/pedro-frente.webp',
    down:import.meta.env.BASE_URL+'images/pedro-baixo.webp',
    left:import.meta.env.BASE_URL+'images/pedro-esquerda.webp',
    leftUp:import.meta.env.BASE_URL+'images/pedro-esquerda-alta.webp',
    leftDown:import.meta.env.BASE_URL+'images/pedro-esquerda-baixa.webp'
  };
  Object.values(directions).forEach(src=>{const preload=new Image();preload.src=src;});
  let currentDirection='right';
  let swapTimer;
  const setDirection=direction=>{
    if(direction===currentDirection)return;
    currentDirection=direction;
    window.clearTimeout(swapTimer);
    image.style.opacity='0';
    swapTimer=window.setTimeout(()=>{
      image.src=directions[direction];
      image.onload=()=>{image.style.opacity='1';};
      if(image.complete)image.style.opacity='1';
    },90);
  };
  const resetPortrait=()=>{
    setDirection('right');
    image.style.setProperty('--portrait-x','0px');
    image.style.setProperty('--portrait-y','0px');
  };
  const followPointer=e=>{
    const rect=portrait.getBoundingClientRect();
    const dx=e.clientX-(rect.left+rect.width/2);
    const dy=e.clientY-(rect.top+rect.height/2);
    const distance=Math.hypot(dx,dy);
    if(distance<55){setDirection('front');return;}
    const angle=Math.atan2(dy,dx)*180/Math.PI;
    let direction;
    if(angle>=-22.5&&angle<22.5)direction='right';
    else if(angle>=22.5&&angle<67.5)direction='rightDown';
    else if(angle>=67.5&&angle<112.5)direction='down';
    else if(angle>=112.5&&angle<157.5)direction='leftDown';
    else if(angle>=157.5||angle< -157.5)direction='left';
    else if(angle>=-157.5&&angle< -112.5)direction='leftUp';
    else if(angle>=-112.5&&angle< -67.5)direction='front';
    else direction='rightUp';
    setDirection(direction);
    if(!reduced){
      const x=Math.max(-1,Math.min(1,dx/Math.max(rect.width,1)));
      const y=Math.max(-1,Math.min(1,dy/Math.max(rect.height,1)));
      image.style.setProperty('--portrait-x',`${x*3}px`);\n      image.style.setProperty('--portrait-y',`${y*3}px`);
    }
  };
  window.addEventListener('pointermove',followPointer,{passive:true});
  window.addEventListener('blur',resetPortrait);
  document.addEventListener('mouseleave',resetPortrait);
}
