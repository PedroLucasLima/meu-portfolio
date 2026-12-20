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
  const base=import.meta.env.BASE_URL+'images/';
  const directions={
    right:base+'pedro-personagem.webp',
    rightUp:base+'pedro-direita-alta.webp',
    rightDown:base+'pedro-direita-baixa.webp',
    front:base+'pedro-frente.webp',
    down:base+'pedro-baixo.webp',
    left:base+'pedro-esquerda.webp',
    // A imagem esquerda-alta no repositório está inválida; usa a imagem esquerda
    // como alternativa segura até o arquivo correto ser publicado.
    leftUp:base+'pedro-esquerda.webp',
    leftDown:base+'pedro-esquerda-baixa.webp'
  };

  // Carrega e decodifica cada direção antes de trocar a imagem visível.
  // Se algum arquivo falhar, a imagem atual permanece na tela.
  const imageCache=new Map();
  const preload=src=>{
    if(!imageCache.has(src)){
      imageCache.set(src,new Promise((resolve,reject)=>{
        const candidate=new Image();
        candidate.onload=async()=>{
          try{
            if(candidate.decode) await candidate.decode();
            resolve(src);
          }catch(error){reject(error);}
        };
        candidate.onerror=()=>reject(new Error('Não foi possível carregar '+src));
        candidate.src=src;
        if(candidate.complete&&candidate.naturalWidth>0){
          if(candidate.decode) candidate.decode().then(()=>resolve(src)).catch(reject);
          else resolve(src);
        }
      }));
    }
    return imageCache.get(src);
  };
  Object.values(directions).forEach(src=>{preload(src).catch(()=>{});});

  let currentDirection='right';
  let requestId=0;
  const setDirection=direction=>{
    if(direction===currentDirection)return;
    const id=++requestId;
    const src=directions[direction];
    preload(src).then(()=>{
      if(id!==requestId)return;
      image.src=src;
      currentDirection=direction;
    }).catch(()=>{
      // Mantém a última imagem válida; nunca esconde o personagem.
    });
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
      image.style.setProperty('--portrait-x',`${x*3}px`);
      image.style.setProperty('--portrait-y',`${y*3}px`);
    }
  };
  window.addEventListener('pointermove',followPointer,{passive:true});
  window.addEventListener('blur',resetPortrait);
  document.addEventListener('mouseleave',resetPortrait);
}
