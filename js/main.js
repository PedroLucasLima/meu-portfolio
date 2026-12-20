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
    up:base+'pedro-alto.webp',
    down:base+'pedro-baixo.webp',
    left:base+'pedro-esquerda.webp',
    leftUp:base+'pedro-esquerda-alta.webp.png',
    leftDown:base+'pedro-esquerda-baixa.webp'
  };

  // Normaliza o conteúdo visível de cada arquivo em uma tela quadrada comum.
  // Assim, transparências/margens diferentes não fazem o personagem parecer
  // maior, menor ou deslocado quando a direção muda.
  const imageCache=new Map();
  const preload=src=>{
    if(!imageCache.has(src)){
      imageCache.set(src,new Promise((resolve,reject)=>{
        const candidate=new Image();
        candidate.onload=async()=>{
          try{
            if(candidate.decode) await candidate.decode();
            const width=candidate.naturalWidth;
            const height=candidate.naturalHeight;
            const sourceCanvas=document.createElement('canvas');
            sourceCanvas.width=width;
            sourceCanvas.height=height;
            const sourceContext=sourceCanvas.getContext('2d',{willReadFrequently:true});
            sourceContext.drawImage(candidate,0,0);
            const pixels=sourceContext.getImageData(0,0,width,height).data;
            let minX=width,minY=height,maxX=-1,maxY=-1;
            for(let y=0;y<height;y++){
              for(let x=0;x<width;x++){
                if(pixels[(y*width+x)*4+3]>24){
                  if(x<minX)minX=x;
                  if(x>maxX)maxX=x;
                  if(y<minY)minY=y;
                  if(y>maxY)maxY=y;
                }
              }
            }
            if(maxX<minX||maxY<minY){resolve(src);return;}
            const boxWidth=maxX-minX+1;
            const boxHeight=maxY-minY+1;
            const canvasSize=Math.max(width,height);
            const targetSize=canvasSize*.84;
            const scale=targetSize/Math.max(boxWidth,boxHeight);
            const output=document.createElement('canvas');
            output.width=canvasSize;
            output.height=canvasSize;
            const context=output.getContext('2d');
            const drawWidth=width*scale;
            const drawHeight=height*scale;
            const drawX=(canvasSize-boxWidth*scale)/2-minX*scale;
            const drawY=(canvasSize-boxHeight*scale)/2-minY*scale;
            context.drawImage(candidate,drawX,drawY,drawWidth,drawHeight);
            resolve(output.toDataURL('image/png'));
          }catch(error){reject(error);}
        };
        candidate.onerror=()=>reject(new Error('Não foi possível carregar '+src));
        candidate.src=src;
        if(candidate.complete&&candidate.naturalWidth>0){
          candidate.onload();
        }
      }));
    }
    return imageCache.get(src);
  };
  Object.values(directions).forEach(src=>{preload(src).catch(()=>{});});

  // Duas camadas permitem uma transição gradual entre as direções,
  // sem esconder o personagem enquanto a próxima imagem é preparada.
  const nextImage=document.createElement('img');
  nextImage.className='portrait-image portrait-image-layer';
  nextImage.alt='';
  nextImage.setAttribute('aria-hidden','true');
  nextImage.style.opacity='0';
  nextImage.style.pointerEvents='none';
  nextImage.style.transition=reduced?'none':'opacity 180ms ease, transform 220ms ease-out';
  image.style.opacity='1';
  image.style.transition=reduced?'none':'opacity 180ms ease, transform 220ms ease-out';
  portrait.appendChild(nextImage);

  let activeImage=image;
  let inactiveImage=nextImage;
  let currentDirection='right';
  preload(directions.right).then(normalized=>{
    if(currentDirection==='right')activeImage.src=normalized;
  }).catch(()=>{});
  let requestId=0;
  const setDirection=direction=>{
    if(direction===currentDirection)return;
    const id=++requestId;
    preload(directions[direction]).then(normalized=>{
      if(id!==requestId)return;
      inactiveImage.src=normalized;
      requestAnimationFrame(()=>{
        if(id!==requestId)return;
        inactiveImage.style.opacity='1';
        activeImage.style.opacity='0';
        const previous=activeImage;
        activeImage=inactiveImage;
        inactiveImage=previous;
        currentDirection=direction;
      });
    }).catch(()=>{
      // Mantém a última imagem válida; nunca esconde o personagem.
    });
  };
  const resetPortrait=()=>{
    setDirection('right');
    [activeImage,inactiveImage].forEach(layer=>{
      layer.style.setProperty('--portrait-x','0px');
      layer.style.setProperty('--portrait-y','0px');
    });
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
    else if(angle>=-112.5&&angle< -67.5)direction='up';
    else direction='rightUp';
    setDirection(direction);
    if(!reduced){
      const x=Math.max(-1,Math.min(1,dx/Math.max(rect.width,1)));
      const y=Math.max(-1,Math.min(1,dy/Math.max(rect.height,1)));
      const offsetX=`${x*3}px`;
      const offsetY=`${y*3}px`;
      activeImage.style.setProperty('--portrait-x',offsetX);
      activeImage.style.setProperty('--portrait-y',offsetY);
      inactiveImage.style.setProperty('--portrait-x',offsetX);
      inactiveImage.style.setProperty('--portrait-y',offsetY);
    }
  };
  window.addEventListener('pointermove',followPointer,{passive:true});
  window.addEventListener('blur',resetPortrait);
  document.addEventListener('mouseleave',resetPortrait);
}
