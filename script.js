/* ═══════════════════════════════════════════════════════
   PRIYANSHI VERMA — PORTFOLIO JS (restored)
═══════════════════════════════════════════════════════ */

/* ─── LENIS SMOOTH SCROLL ─────────────────────────── */
const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
});
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
lenis.on('scroll', ScrollTrigger.update);

/* ─── CUSTOM CURSOR ───────────────────────────────── */
const cursorOuter = document.getElementById('cursorOuter');
const cursorInner = document.getElementById('cursorInner');
let mouseX = 0, mouseY = 0, outerX = 0, outerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  gsap.set(cursorInner, { x: mouseX, y: mouseY });
});
(function animateCursor() {
  outerX += (mouseX - outerX) * 0.1;
  outerY += (mouseY - outerY) * 0.1;
  gsap.set(cursorOuter, { x: outerX, y: outerY });
  requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a, button, .chip, .card, .contact-btn').forEach(el => {
  el.addEventListener('mouseenter', () => cursorOuter.classList.add('hovered'));
  el.addEventListener('mouseleave', () => cursorOuter.classList.remove('hovered'));
});

/* ─── MAGNETIC BUTTONS ────────────────────────────── */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width  / 2) * 0.35;
    const dy = (e.clientY - rect.top  - rect.height / 2) * 0.35;
    gsap.to(btn, { x: dx, y: dy, duration: 0.4, ease: 'power2.out' });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ─── TILT CARDS ──────────────────────────────────── */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 18;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -18;
    gsap.to(card, { rotateX: y, rotateY: x, transformPerspective: 1200, duration: 0.5, ease: 'power2.out' });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ─── LOADER ──────────────────────────────────────── */
(function initLoader() {
  const canvas = document.getElementById('loaderCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + .5,
    vx: (Math.random() - .5) * .4,
    vy: (Math.random() - .5) * .4,
    alpha: Math.random() * .5 + .1,
  }));

  let raf;
  function drawLoader() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,212,${p.alpha})`;
      ctx.fill();
    });
    raf = requestAnimationFrame(drawLoader);
  }
  drawLoader();

  const bar    = document.getElementById('loaderBar');
  const label  = document.getElementById('loaderLabel');
  const labels = ['Initialising lab…', 'Loading particles…', 'Building molecules…', 'Almost ready…'];
  let progress = 0, li = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 12 + 4;
    if (progress > 100) progress = 100;
    bar.style.width = progress + '%';
    const idx = Math.floor((progress / 100) * (labels.length - 1));
    if (idx !== li) { li = idx; label.textContent = labels[li]; }
    if (progress >= 100) {
      clearInterval(interval);
      label.textContent = 'Welcome.';
      setTimeout(() => {
        cancelAnimationFrame(raf);
        gsap.to('#loader', {
          opacity: 0, scale: 1.04, duration: 1, ease: 'power3.inOut',
          onComplete: () => {
            document.getElementById('loader').style.display = 'none';
            initHeroAnimations();
          }
        });
      }, 500);
    }
  }, 80);
})();

/* ─── HERO THREE.JS ───────────────────────────────── */
function initHeroThree() {
  const canvas   = document.getElementById('heroCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 8;

  scene.add(new THREE.AmbientLight(0x00f5d4, 0.3));
  const p1 = new THREE.PointLight(0x00f5d4, 2, 20); p1.position.set(5, 5, 5); scene.add(p1);
  const p2 = new THREE.PointLight(0x9b5de5, 1.5, 20); p2.position.set(-5, -3, 3); scene.add(p2);

  const wireMat = c => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.25 });
  const objects = [];
  function addObj(geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    scene.add(m);
    objects.push({ mesh: m, speed: Math.random() * .004 + .002, floatPhase: Math.random() * Math.PI * 2 });
  }
  addObj(new THREE.TorusGeometry(1.6, .04, 16, 80),   wireMat(0x00f5d4),  3.5,  .5, 0);
  addObj(new THREE.IcosahedronGeometry(.8, 1),          wireMat(0x9b5de5), -4,   1.5, -2);
  addObj(new THREE.OctahedronGeometry(.5, 0),           wireMat(0xf15bb5),  5,  -2,   1);
  addObj(new THREE.TorusGeometry(.9, .03, 12, 60),     wireMat(0x9b5de5), -4.5,-2.5,  0);

  let tRX = 0, tRY = 0, cRX = 0, cRY = 0;
  document.addEventListener('mousemove', e => {
    tRX = (e.clientY / window.innerHeight - .5) * .3;
    tRY = (e.clientX / window.innerWidth  - .5) * .3;
  });

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    cRX += (tRX - cRX) * .05; cRY += (tRY - cRY) * .05;
    camera.rotation.x = cRX; camera.rotation.y = cRY;
    objects.forEach(({ mesh, speed, floatPhase }) => {
      mesh.rotation.x += speed; mesh.rotation.y += speed * 1.3;
      mesh.position.y += Math.sin(t + floatPhase) * .001;
    });
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });
}

/* ─── MOLECULE CANVAS ─────────────────────────────── */
function initMoleculeCanvas() {
  const canvas = document.getElementById('moleculeCanvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(480, 480);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 5;
  scene.add(new THREE.AmbientLight(0x00f5d4, 0.5));
  const ptl = new THREE.PointLight(0x9b5de5, 2, 20); ptl.position.set(3, 3, 3); scene.add(ptl);

  const nodeGeo = new THREE.SphereGeometry(.12, 16, 16);
  const nodeMat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 1, metalness: .3, roughness: .2 });
  const positions = [[0,0,0],[1.2,.8,.3],[-1.2,.6,-.2],[.4,-1.3,.5],[-.5,-1.1,-.4],[1.4,-.5,-.6],[-1,1.5,.6]];
  const group = new THREE.Group();
  scene.add(group);
  positions.forEach(([x,y,z]) => { const m = new THREE.Mesh(nodeGeo, nodeMat); m.position.set(x,y,z); group.add(m); });
  const lineMat = new THREE.LineBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: .25 });
  [[0,1],[0,2],[0,3],[0,4],[1,5],[2,6],[3,4]].forEach(([a,b]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...positions[a]), new THREE.Vector3(...positions[b])]);
    group.add(new THREE.Line(geo, lineMat));
  });
  group.add(new THREE.Mesh(new THREE.TorusGeometry(2, .02, 8, 60), new THREE.MeshBasicMaterial({ color: 0x9b5de5, transparent: true, opacity: .2 })));

  (function animate() {
    requestAnimationFrame(animate);
    group.rotation.y += .003;
    renderer.render(scene, camera);
  })();
}

/* ─── PARTICLES.JS ────────────────────────────────── */
function initParticles() {
  particlesJS('particles-js', {
    particles: {
      number: { value: 70, density: { enable: true, value_area: 900 } },
      color: { value: ['#00f5d4', '#9b5de5', '#f15bb5'] },
      shape: { type: 'circle' },
      opacity: { value: .35, random: true, anim: { enable: true, speed: .5, opacity_min: .05, sync: false } },
      size: { value: 2, random: true },
      line_linked: { enable: true, distance: 120, color: '#00f5d4', opacity: .08, width: 1 },
      move: { enable: true, speed: .8, random: true, out_mode: 'out' }
    },
    interactivity: {
      detect_on: 'canvas',
      events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' } },
      modes: { grab: { distance: 140, line_linked: { opacity: .3 } }, push: { particles_nb: 3 } }
    },
    retina_detect: true
  });
}

/* ─── NAVBAR ──────────────────────────────────────── */
function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  lenis.on('scroll', ({ scroll }) => {
    navbar.classList.toggle('scrolled', scroll > 60);
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (scroll >= top && scroll < top + sec.offsetHeight) {
        links.forEach(l => l.classList.remove('active'));
        const a = document.querySelector(`.nav-link[data-section="${sec.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  });

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) lenis.scrollTo(target, { offset: -80, duration: 1.8 });
    });
  });
}

/* ─── HERO ANIMATIONS ─────────────────────────────── */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.name-line',     { y: 0, opacity: 1, duration: 1.2, stagger: .15 })
    .to('.hero-eyebrow',  { opacity: 1, duration: 1 }, '-=0.7')
    .to('.hero-sub',      { opacity: 1, duration: .9 }, '-=0.6')
    .to('.hero-quote',    { opacity: 1, duration: .9 }, '-=0.6')
    .to('.hero-cta',      { opacity: 1, duration: .9 }, '-=0.5')
    .to('.hero-badge',    { opacity: 1, scale: 1, duration: .9 }, '-=0.4')
    .to('.scroll-cue',    { opacity: 1, duration: .8 }, '-=0.2');
}

/* ─── SCROLL ANIMATIONS ───────────────────────────── */
function initScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Section labels
  gsap.utils.toArray('.reveal-tag').forEach(el => {
    gsap.fromTo(el, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // About paragraphs
  gsap.utils.toArray('.about-bio').forEach((el, i) => {
    gsap.fromTo(el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: i * .15, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // About heading
  gsap.fromTo('.about-heading', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.about-heading', start: 'top 85%' } });

  // Stats counter
  gsap.utils.toArray('.stat').forEach((el, i) => {
    const numEl  = el.querySelector('.stat-num');
    const target = parseInt(numEl.dataset.target);
    ScrollTrigger.create({
      trigger: el, start: 'top 90%',
      onEnter: () => {
        gsap.fromTo(el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, delay: i * .1, ease: 'expo.out' });
        gsap.to(numEl, { innerHTML: target, duration: 1.5, delay: i * .1, ease: 'power2.out', snap: { innerHTML: 1 } });
      }
    });
  });

  // Experience cards
  gsap.utils.toArray('.card').forEach((card, i) => {
    gsap.to(card, { y: 0, opacity: 1, duration: 1, delay: i * .12, ease: 'expo.out',
      scrollTrigger: { trigger: card, start: 'top 88%' } });
  });

  // Chips
  gsap.from('.chip', { scale: .85, opacity: 0, duration: .5, stagger: .06, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.skill-chips', start: 'top 90%' } });

  // Contact
  gsap.fromTo('.contact-heading', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-heading', start: 'top 85%' } });

  gsap.fromTo('.contact-sub', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-sub', start: 'top 90%' } });

  gsap.from('.contact-btn', { x: -30, opacity: 0, duration: .9, stagger: .12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-links', start: 'top 88%' } });

  // Parallax blobs
  gsap.to('.blob-1', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 2 }, y: -200, x: -50 });
  gsap.to('.blob-2', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 2 }, y: -150, x: 60 });

  // Hero content fade on scroll
  gsap.to('.hero-content', {
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
    y: 120, opacity: .4
  });
}

/* ─── BOOT ────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  initHeroThree();
  initMoleculeCanvas();
  initParticles();
  initNavbar();
  initScrollAnimations();
});

window.addEventListener('resize', () => ScrollTrigger.refresh());