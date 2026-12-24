import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced) {
  const lenis = new Lenis({ lerp: .09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.from('.hero h1 > span', { y: 80, opacity: 0, duration: 1, stagger: .14, ease: 'power4.out' });
  gsap.utils.toArray('.kicker,.about-grid,.skill-row,.project-card,.experience-item,.statement h2').forEach(element => {
    gsap.from(element, {
      y: 28,
      opacity: 0,
      duration: .8,
      ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  });
}

const video = document.querySelector('.hero-video');
const emptyState = document.querySelector('.video-empty');
const timeline = document.querySelector('.timeline-range');
const currentTime = document.querySelector('.time-current');
const durationTime = document.querySelector('.time-duration');
const mediaStatus = document.querySelector('.media-status');
const videoCaption = document.querySelector('.video-caption-label');
const mediaInteraction = document.querySelector('.media-interaction');

if (video && emptyState && timeline && currentTime && durationTime && mediaStatus && videoCaption && mediaInteraction) {
  const videoPath = `${import.meta.env.BASE_URL}videos/pedro-cursor.mp4`;
  const rangeMax = Number(timeline.max);

  const formatTime = seconds => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainingSeconds}`;
  };

  const updateTimeline = () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    const progress = video.currentTime / video.duration;
    timeline.value = Math.round(progress * rangeMax).toString();
    currentTime.value = formatTime(video.currentTime);
    timeline.setAttribute('aria-valuetext', `${currentTime.value} de ${durationTime.value}`);
    timeline.style.setProperty('--timeline-progress', `${progress * 100}%`);
  };

  const showEmptyState = () => {
    video.hidden = true;
    emptyState.hidden = false;
    timeline.disabled = true;
    mediaStatus.classList.remove('is-ready');
    videoCaption.textContent = 'PREVIEW AGUARDANDO ARQUIVO';
    mediaInteraction.textContent = 'TIMELINE DESATIVADA';
  };

  const showVideo = () => {
    video.hidden = false;
    emptyState.hidden = true;
    timeline.disabled = false;
    mediaStatus.classList.add('is-ready');
    videoCaption.textContent = 'ARRASTE PARA EXPLORAR';
    mediaInteraction.textContent = 'INTERAÇÃO COM O CURSOR';
    updateTimeline();
  };

  timeline.addEventListener('input', () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = (Number(timeline.value) / rangeMax) * video.duration;
    updateTimeline();
  });
  video.addEventListener('loadedmetadata', () => {
    durationTime.value = formatTime(video.duration);
    timeline.disabled = false;
    updateTimeline();
  });
  video.addEventListener('timeupdate', updateTimeline);
  video.addEventListener('canplay', showVideo);
  video.addEventListener('error', showEmptyState);

  fetch(videoPath, { method: 'HEAD' })
    .then(response => {
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) return;
      video.src = videoPath;
      video.load();
      video.play().catch(() => {});
    })
    .catch(() => {
      showEmptyState();
    });
}
