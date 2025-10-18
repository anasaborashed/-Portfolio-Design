// -----------------------------
// Helpers & globals
// -----------------------------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* set year */
if (document.getElementById('year')) {
  document.getElementById('year').textContent = new Date().getFullYear();
}

// -----------------------------
// Theme: toggle + persist
// -----------------------------
const body = document.body;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function applyTheme(name){
  if(name === 'light') body.classList.add('light-theme');
  else body.classList.remove('light-theme');

  // icon
  if(name === 'light') themeIcon.className = 'fa-solid fa-sun';
  else themeIcon.className = 'fa-solid fa-moon';
  localStorage.setItem('site-theme', name);
}

// init theme from localStorage or prefers-color-scheme
const saved = localStorage.getItem('site-theme');
if(saved) applyTheme(saved);
else {
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  applyTheme(prefersLight ? 'light' : 'dark');
}

themeToggle && themeToggle.addEventListener('click', () => {
  const isLight = body.classList.contains('light-theme');
  applyTheme(isLight ? 'dark' : 'light');
});

// -----------------------------
// AOS init (scroll animations)
// -----------------------------
AOS.init({
  duration: 800,
  easing: 'ease-out-cubic',
  once: true,
  offset: 120
});

// -----------------------------
// GSAP (polish & parallax)
// -----------------------------
if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);

  // header entrance (subtle)
  gsap.from('.brand', { y: -8, opacity: 0, duration: 0.6, ease: 'power3.out', delay: 0.06 });
  gsap.from('.nav li', { y: -6, opacity: 0, duration: 0.6, stagger: 0.05, delay: 0.12 });

  // hero left stagger on load
  gsap.from('.hero-left > *', { x: -18, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.18 });

  // parallax for photo rectangle
  gsap.to('.photo-frame-rect', {
    y: -30,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.6
    }
  });

  // subtle loops
  gsap.to('.photo-glow', { x: 8, y: -6, duration: 3.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.floating-code', { y: -8, duration: 4.2, repeat: -1, yoyo: true, ease: 'sine.inOut', opacity: 0.98 });

  // project cards entrance
  gsap.utils.toArray('.project').forEach((card, i) => {
    gsap.from(card, {
      y: 20, opacity: 0,
      duration: 0.8, ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
      delay: i * 0.05
    });
  });
}

// -----------------------------
// Typing animation
// -----------------------------
const typingEl = document.querySelector('.typing');
const phrases = [
  'Front-end Developer.',
  'Graphic Designer.',
  'Ui/Ux.',
  
];

let pIndex = 0, cIndex = 0, deleting = false;
function typingTick(){
  if (!typingEl) return;
  const current = phrases[pIndex];
  if(!deleting){
    cIndex++;
    typingEl.textContent = current.slice(0, cIndex);
    if(cIndex === current.length){
      deleting = true;
      setTimeout(typingTick, 1100);
      return;
    }
  } else {
    cIndex--;
    typingEl.textContent = current.slice(0, cIndex);
    if(cIndex === 0){
      deleting = false;
      pIndex = (pIndex + 1) % phrases.length;
      setTimeout(typingTick, 300);
      return;
    }
  }
  setTimeout(typingTick, deleting ? 50 : 90 + Math.random()*30);
}
document.addEventListener('DOMContentLoaded', ()=> setTimeout(typingTick, 300));

// -----------------------------
// Mobile nav toggle (menu button stays visible because header is fixed)
// -----------------------------
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
menuBtn && menuBtn.addEventListener('click', ()=>{
  const isOpen = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});

// close mobile nav when a link clicked
document.querySelectorAll('.nav-link').forEach(a=>{
  a.addEventListener('click', ()=> {
    if(nav.classList.contains('open')) nav.classList.remove('open');
  });
});

// -----------------------------
// Smooth scroll offset for sticky header
// -----------------------------
const headerHeight = () => document.querySelector('.site-header')?.offsetHeight || 72;
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if(href.length > 1){
      e.preventDefault();
      const target = document.querySelector(href);
      if(target){
        const y = target.getBoundingClientRect().top + window.pageYOffset - headerHeight() - 12;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  });
});

// -----------------------------
// Back to top button
// -----------------------------
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  if(window.scrollY > 600) toTop.style.display = 'flex';
  else toTop.style.display = 'none';
});
toTop && toTop.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));

// -----------------------------
// Respect prefers-reduced-motion
// -----------------------------
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
if(prefersReduced && prefersReduced.matches){
  AOS.init({ disable: true });
  if (window.gsap) gsap.globalTimeline.timeScale(0.001);
}

// -----------------------------
// EmailJS: contact form (no backend)
// -----------------------------
/*
  Instructions:
  1) Create account at https://www.emailjs.com/ , add an Email Service and a Template.
  2) Replace below placeholders: SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY.
  3) Template should use fields: from_name, reply_to, phone, message
*/
(function(){
  if (!window.emailjs) {
    console.warn('EmailJS SDK not loaded. Form will show demo message until you add keys.');
    return;
  }

  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  form && form.addEventListener('submit', function(evt){
    evt.preventDefault();

    // TODO: replace these with your EmailJS values
    const SERVICE_ID = 'YOUR_SERVICE_ID';
    const TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
    const PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

    if ([SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY].some(v => v.startsWith('YOUR_'))){
      status.textContent = 'Demo mode: add EmailJS IDs in script.js to enable sending.';
      status.style.color = '#b36';
      return;
    }

    // init emailjs
    if (emailjs && typeof emailjs.init === 'function') {
      emailjs.init(PUBLIC_KEY);
    }

    status.textContent = 'Sending...';
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form)
      .then(() => {
        status.textContent = 'Message sent — thank you!';
        status.style.color = '#178a5b';
        form.reset();
        submitBtn.disabled = false;
      }, (err) => {
        console.error('EmailJS error:', err);
        status.textContent = 'Sending failed. Try again later.';
        status.style.color = '#c33';
        submitBtn.disabled = false;
      });
  });
})();
