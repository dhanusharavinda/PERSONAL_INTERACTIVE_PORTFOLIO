import { portfolioData } from './story-data.js';
import { createInkBackdrop } from './ink-canvas.js';
import { createRelicStage } from './relic-stage.js';
import { createAmbientAudio } from './audio-engine.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const numFmt = new Intl.NumberFormat('en-IE');

// Enable progressive reveal animations safely
if (!reducedMotion.matches) {
  document.documentElement.classList.add('js-motion');
}

// =========================================================================
// 1. PRELOADER UNVEIL
// =========================================================================
const loader = document.getElementById('loader');
const loaderFill = document.getElementById('loader-fill');

function finishLoader() {
  if (!loader) return;
  if (loaderFill) loaderFill.style.transform = 'scaleX(1)';
  window.setTimeout(() => {
    loader.classList.add('is-done');
  }, reducedMotion.matches ? 0 : 180);
}

if (loaderFill) loaderFill.style.transform = 'scaleX(0.75)';
window.setTimeout(finishLoader, reducedMotion.matches ? 0 : 320);

// =========================================================================
// 2. WEBGL INK-RIPPLE BACKDROP & AMBIENT SOUND ENGINE
// =========================================================================
const inkBackdrop = createInkBackdrop(document.getElementById('ink-webgl'));
const ambientAudio = createAmbientAudio();

const audioToggle = document.getElementById('audio-toggle');
audioToggle?.addEventListener('click', () => {
  const playing = ambientAudio.toggle();
  audioToggle.setAttribute('aria-pressed', String(playing));
});

// =========================================================================
// 3. HEADER, MOBILE DRAWER & CHAPTER SCRUBBER RAIL
// =========================================================================
const siteHeader = document.getElementById('site-header');
const progressBar = document.getElementById('progress-bar');
const chapterRail = document.getElementById('chapter-rail');
const navLinks = [...document.querySelectorAll('.nav-pill a')];

if (chapterRail) {
  chapterRail.innerHTML = portfolioData.storyChapters
    .map(
      (ch) =>
        `<a href="#${ch.id}" title="${ch.label}" aria-label="Jump to ${ch.label}" data-chapter="${ch.id}"></a>`
    )
    .join('');
}
const railLinks = [...document.querySelectorAll('.chapter-rail a')];

// Mobile Drawer
const menuToggle = document.getElementById('menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
const drawerClose = document.getElementById('drawer-close');

function setDrawer(open) {
  if (!mobileDrawer || !menuToggle) return;
  mobileDrawer.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) drawerClose?.focus();
  else menuToggle.focus();
}

menuToggle?.addEventListener('click', () => setDrawer(true));
drawerClose?.addEventListener('click', () => setDrawer(false));
mobileDrawer?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setDrawer(false));
});

// Scroll synchronization: progress rail, header separation, active chapter & WebGL theme morph
const themedSections = [...document.querySelectorAll('[data-theme]')];

function syncScroll() {
  const scrollY = window.scrollY;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));

  if (progressBar) {
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  siteHeader?.classList.toggle('is-scrolled', scrollY > 40);

  // Determine active section around 38% viewport height
  const probeY = window.innerHeight * 0.38;
  let activeSection = themedSections[0];
  for (const sec of themedSections) {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= probeY) activeSection = sec;
  }

  if (activeSection) {
    const theme = activeSection.dataset.theme || 'dark';
    document.body.dataset.theme = theme;
    inkBackdrop.setTheme(theme === 'parchment' ? 1.0 : 0.0);

    const id = activeSection.id;
    railLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.chapter === id));
    navLinks.forEach((a) => {
      const target = a.getAttribute('href')?.slice(1);
      const isMatch =
        target === id ||
        (target === 'dublin' && ['dublin', 'serving'].includes(id)) ||
        (target === 'room' && ['room', 'events', 'google', 'planet'].includes(id));
      a.classList.toggle('is-active', isMatch);
    });
  }
}

let scrollScheduled = false;
function onScroll() {
  if (scrollScheduled) return;
  scrollScheduled = true;
  requestAnimationFrame(() => {
    scrollScheduled = false;
    syncScroll();
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
syncScroll();

// =========================================================================
// 4. PROGRESSIVE REVEAL & COUNT-UP STATS
// =========================================================================
const revealEls = [...document.querySelectorAll('.reveal-up')];
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    }
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach((el) => revealObserver.observe(el));

// Count-up stats
const statBlocks = [...document.querySelectorAll('[data-stats]')];
const statObserver = new IntersectionObserver(
  (entries, obs) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      obs.unobserve(entry.target);
      if (reducedMotion.matches) continue;

      const counters = [...entry.target.querySelectorAll('[data-count]')];
      const start = performance.now();
      const duration = 1250;

      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        for (const el of counters) {
          const target = Number(el.dataset.count || 0);
          const suffix = el.dataset.suffix || '';
          el.textContent = numFmt.format(Math.round(target * eased)) + suffix;
        }
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  },
  { threshold: 0.45 }
);
statBlocks.forEach((block) => statObserver.observe(block));

// =========================================================================
// 5. SANTIONI HANDUI: DRAGGABLE TETHERED CIRCULAR HANDLES
// =========================================================================
const heroPortraitWrap = document.getElementById('hero-portrait-wrap');

function setupTether(layer) {
  const handle = layer.querySelector('.tether-handle');
  const line = layer.querySelector('.tether-line');
  const anchor = layer.querySelector('.tether-anchor');
  if (!handle || !line || !anchor) return;

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let dx = 0;
  let dy = 0;

  function updateLine() {
    const layerRect = layer.getBoundingClientRect();
    const handleRect = handle.getBoundingClientRect();
    if (!layerRect.width || !layerRect.height) return;

    const hx = ((handleRect.left + handleRect.width / 2 - layerRect.left) / layerRect.width) * 100;
    const hy = ((handleRect.top + handleRect.height / 2 - layerRect.top) / layerRect.height) * 100;
    line.setAttribute('x2', `${hx.toFixed(2)}%`);
    line.setAttribute('y2', `${hy.toFixed(2)}%`);
  }

  handle.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    startX = e.clientX - dx;
    startY = e.clientY - dy;
    handle.classList.add('is-dragging');
    handle.setPointerCapture?.(e.pointerId);
    inkBackdrop.pulseAt(e.clientX, e.clientY);
  });

  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rawX = e.clientX - startX;
    const rawY = e.clientY - startY;
    if (Math.hypot(rawX, rawY) > 6) moved = true;

    // Soft elastic clamp
    const maxDist = 72;
    const dist = Math.hypot(rawX, rawY);
    const clamped = dist > maxDist ? maxDist + (dist - maxDist) * 0.22 : dist;
    const angle = Math.atan2(rawY, rawX);
    dx = Math.cos(angle) * clamped;
    dy = Math.sin(angle) * clamped;

    handle.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    updateLine();

    if (layer.dataset.tether === 'hero' && heroPortraitWrap && !reducedMotion.matches) {
      heroPortraitWrap.style.transform = `translate3d(${dx * 0.14}px, ${dy * 0.12}px, 0) rotate(${dx * 0.04}deg)`;
    }
  });

  function release() {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('is-dragging');
    dx = 0;
    dy = 0;
    handle.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
    handle.style.transform = 'translate3d(0, 0, 0)';
    if (layer.dataset.tether === 'hero' && heroPortraitWrap) {
      heroPortraitWrap.style.transform = '';
    }
    const startT = performance.now();
    function settleLine(now) {
      updateLine();
      if (now - startT < 440) requestAnimationFrame(settleLine);
      else handle.style.transition = '';
    }
    requestAnimationFrame(settleLine);
  }

  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);

  handle.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      e.stopImmediatePropagation();
      moved = false;
    }
  });

  window.addEventListener('resize', updateLine, { passive: true });
  requestAnimationFrame(updateLine);
}

document.querySelectorAll('[data-tether]').forEach(setupTether);

// Hero handle click scrolls smoothly into Dublin chapter
document.querySelector('[data-action="scroll-dublin"]')?.addEventListener('click', () => {
  document.getElementById('dublin')?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});

// Desk handle click smoothly scrolls to the 3-monitor workbench
document.getElementById('inspect-desk-btn')?.addEventListener('click', () => {
  const wb = document.getElementById('desk-workbench');
  wb?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
});

// =========================================================================
// 6. CHAPTER 3: INTERACTIVE 3-MONITOR WORKBENCH
// =========================================================================
const tabButtons = [...document.querySelectorAll('[role="tab"][data-monitor]')];
const tabPanels = {
  workflow: document.getElementById('panel-workflow'),
  applications: document.getElementById('panel-applications'),
  voice: document.getElementById('panel-voice'),
};

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.monitor;
    tabButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    Object.entries(tabPanels).forEach(([k, panel]) => {
      if (panel) panel.hidden = k !== key;
    });
  });
});

// Populate application tracker visual matrix (represents 2,500+ applications rhythm)
const appGrid = document.getElementById('app-grid');
if (appGrid) {
  const cells = [];
  for (let i = 0; i < 64; i++) {
    const cls = i === 63 ? 'is-hot' : (i * 7 + 3) % 5 === 0 ? 'is-dark' : (i * 11) % 13 === 0 ? 'is-hot' : '';
    cells.push(`<span class="${cls}"></span>`);
  }
  appGrid.innerHTML = cells.join('');
}

// Multi-Agent Orchestrator Scripted Demo
const demoForm = document.getElementById('demo-form');
const briefSelect = document.getElementById('brief-select');
const demoTrace = document.getElementById('demo-trace');
let activeDemoRun = 0;

function runOrchestratorDemo(briefIndex) {
  if (!demoTrace) return;
  const runId = ++activeDemoRun;
  const brief = portfolioData.sampleBriefs[briefIndex] || portfolioData.sampleBriefs[0];
  demoTrace.innerHTML = '';

  const steps = [
    ['1. Plan', brief.plan],
    ['2. Route', brief.route],
    ['3. Verify', brief.verify],
    ['4. Improve', brief.improve],
  ];

  steps.forEach(([stage, detail], idx) => {
    const append = () => {
      if (runId !== activeDemoRun) return;
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = stage;
      const span = document.createElement('span');
      span.textContent = detail;
      li.append(strong, span);
      demoTrace.append(li);
    };
    if (idx === 0 || reducedMotion.matches) append();
    else window.setTimeout(append, idx * 340);
  });
}

demoForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  runOrchestratorDemo(Number(briefSelect?.value || 0));
});
// Show initial trace on load so the workbench feels alive immediately
runOrchestratorDemo(0);

// Local AI Voice Assistant player (media/assistant.mp3)
const voiceAudio = new Audio('media/assistant.mp3');
voiceAudio.preload = 'none';
const playVoiceBtn = document.getElementById('play-voice-btn');
const voiceStatus = document.getElementById('voice-status');
const voiceWave = document.getElementById('voice-wave');

voiceAudio.addEventListener('ended', () => {
  voiceWave?.classList.remove('is-playing');
  if (playVoiceBtn) playVoiceBtn.textContent = 'Play assistant voice';
  ambientAudio.duck(false);
});

playVoiceBtn?.addEventListener('click', () => {
  if (!voiceAudio.paused) {
    voiceAudio.pause();
    voiceWave?.classList.remove('is-playing');
    playVoiceBtn.textContent = 'Play assistant voice';
    ambientAudio.duck(false);
    return;
  }
  voiceAudio.currentTime = 0;
  if (voiceStatus) voiceStatus.textContent = '';
  ambientAudio.duck(true);
  voiceAudio
    .play()
    .then(() => {
      voiceWave?.classList.add('is-playing');
      playVoiceBtn.textContent = 'Stop voice';
    })
    .catch(() => {
      ambientAudio.duck(false);
      if (voiceStatus) voiceStatus.textContent = 'Audio unavailable in this browser.';
    });
});

// =========================================================================
// 7. CHAPTER 5: GOOGLE HQ ART <-> REAL PHOTO TOGGLE
// =========================================================================
const googleStage = document.getElementById('google-stage');
const googleToggleBtn = document.getElementById('google-toggle-btn');
const googleToggleLabel = document.getElementById('google-toggle-label');

googleToggleBtn?.addEventListener('click', () => {
  if (!googleStage) return;
  const showingReal = googleStage.dataset.mode === 'real';
  const nextReal = !showingReal;
  googleStage.dataset.mode = nextReal ? 'real' : 'art';
  googleToggleBtn.setAttribute('aria-pressed', String(nextReal));
  if (googleToggleLabel) {
    googleToggleLabel.textContent = nextReal ? 'Stage' : 'Photo';
  }
});

// =========================================================================
// 8. CHAPTER 7: 3D RELIC FLAGSHIP PROJECTS SHOWCASE
// =========================================================================
const relicStage = createRelicStage(document.getElementById('relic-canvas'));
const projects = portfolioData.flagshipProjects;
let projectIndex = 0;

const flankLeft = document.getElementById('project-flank-left');
const flankRight = document.getElementById('project-flank-right');
const projectNameEl = document.getElementById('project-name');
const projectImpactEl = document.getElementById('project-impact');
const projectSummaryEl = document.getElementById('project-summary');
const projectStackEl = document.getElementById('project-stack');
const projectCtaEl = document.getElementById('project-cta');
const celebrateBtn = document.getElementById('celebrate-btn');
const celebrationLayer = document.getElementById('celebration-layer');
const showcaseDots = document.getElementById('showcase-dots');

if (showcaseDots) {
  showcaseDots.innerHTML = projects
    .map(
      (p, i) =>
        `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="Show ${p.name}" data-idx="${i}"></button>`
    )
    .join('');
}
const dotButtons = [...document.querySelectorAll('#showcase-dots button')];

function renderProject(idx) {
  projectIndex = ((idx % projects.length) + projects.length) % projects.length;
  const p = projects[projectIndex];

  if (flankLeft) flankLeft.textContent = p.shortLeft;
  if (flankRight) flankRight.textContent = p.shortRight;
  if (projectNameEl) projectNameEl.textContent = p.name;
  if (projectImpactEl) projectImpactEl.textContent = p.impact;
  if (projectSummaryEl) projectSummaryEl.textContent = p.summary;
  if (projectStackEl) projectStackEl.textContent = `Built with: ${p.stack}`;

  if (projectCtaEl) {
    const isExternal = p.ctaUrl.startsWith('http');
    projectCtaEl.href = p.ctaUrl;
    projectCtaEl.textContent = isExternal ? `${p.ctaLabel} ↗` : p.ctaLabel;
    if (isExternal) {
      projectCtaEl.target = '_blank';
      projectCtaEl.rel = 'noopener';
    } else {
      projectCtaEl.removeAttribute('target');
      projectCtaEl.removeAttribute('rel');
    }
  }

  if (celebrateBtn) {
    celebrateBtn.hidden = !p.canCelebrate;
  }

  dotButtons.forEach((b, i) => b.setAttribute('aria-selected', String(i === projectIndex)));
  relicStage.setProject(projectIndex);
}

document.getElementById('project-prev')?.addEventListener('click', () => renderProject(projectIndex - 1));
document.getElementById('project-next')?.addEventListener('click', () => renderProject(projectIndex + 1));
dotButtons.forEach((b) => b.addEventListener('click', () => renderProject(Number(b.dataset.idx))));

// Touch swipe support on mobile showcase
const showcaseTheater = document.getElementById('showcase-theater');
let swipeStartX = null;
showcaseTheater?.addEventListener(
  'touchstart',
  (e) => {
    swipeStartX = e.changedTouches[0]?.clientX ?? null;
  },
  { passive: true }
);
showcaseTheater?.addEventListener(
  'touchend',
  (e) => {
    if (swipeStartX === null) return;
    const diff = (e.changedTouches[0]?.clientX ?? swipeStartX) - swipeStartX;
    swipeStartX = null;
    if (Math.abs(diff) > 48) {
      renderProject(projectIndex + (diff < 0 ? 1 : -1));
    }
  },
  { passive: true }
);

// Crimson Ember Celebration for Tailorly AI free launch
celebrateBtn?.addEventListener('click', () => {
  relicStage.burst();
  if (!celebrationLayer || reducedMotion.matches) return;
  celebrationLayer.innerHTML = '';
  const colors = ['#c82924', '#ffffff', '#f2ede3', '#e03a34'];
  for (let i = 0; i < 32; i++) {
    const el = document.createElement('span');
    el.className = 'ember-fleck';
    const angle = (i / 32) * Math.PI * 2;
    const dist = 90 + ((i * 53) % 140);
    el.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    el.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
    el.style.setProperty('--c', colors[i % colors.length]);
    celebrationLayer.append(el);
  }
  window.setTimeout(() => {
    celebrationLayer.innerHTML = '';
  }, 1000);
});

renderProject(0);

// =========================================================================
// 9. POPULATE MILESTONES LEDGER, HOBBIES TRIPTYCH & NOW SPREAD
// =========================================================================
const ledgerList = document.getElementById('ledger-list');
if (ledgerList) {
  ledgerList.innerHTML = portfolioData.milestones
    .map(
      (m) => `
      <li>
        <div class="ledger-main">
          <strong>${m.title}</strong>
          <span>${m.detail}</span>
        </div>
        <span class="ledger-meta">${m.meta}</span>
      </li>`
    )
    .join('');
}

const hobbyTriptych = document.getElementById('hobby-triptych');
if (hobbyTriptych) {
  hobbyTriptych.innerHTML = portfolioData.hobbies
    .map(
      (h) => `
      <article class="triptych-item">
        <h3>${h.title}</h3>
        <img src="${h.art}" alt="${h.alt}" loading="lazy" width="480" height="480">
        <p>${h.caption}</p>
      </article>`
    )
    .join('');
}

// Live "Now" spread from now.js
const nowTitleEl = document.getElementById('now-title');
const nowParagraphsEl = document.getElementById('now-paragraphs');
const nowProjectsEl = document.getElementById('now-projects');
const nowChapter = portfolioData.now;

if (nowTitleEl && nowChapter.title) nowTitleEl.textContent = nowChapter.title;
if (nowParagraphsEl && nowChapter.copy) {
  nowParagraphsEl.innerHTML = nowChapter.copy
    .split('\n')
    .filter(Boolean)
    .map((p) => `<p>${p}</p>`)
    .join('');
}
if (nowProjectsEl && Array.isArray(nowChapter.projects)) {
  nowProjectsEl.innerHTML = nowChapter.projects
    .map(
      (proj) => `
      <a class="now-project-link" href="${proj.url}" target="_blank" rel="noopener">
        <strong>${proj.title} ↗</strong>
        <span>${proj.description}</span>
      </a>`
    )
    .join('');
}

// =========================================================================
// 10. ARCHIVAL PHOTO LIGHTBOX (<dialog>)
// =========================================================================
const photoDialog = document.getElementById('photo-dialog');
const dialogImg = document.getElementById('dialog-img');
const dialogCaption = document.getElementById('dialog-caption');
const dialogClose = document.getElementById('dialog-close');

document.querySelectorAll('.photo-open').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const src = trigger.dataset.photo;
    const caption = trigger.dataset.caption || '';
    if (!photoDialog || !dialogImg || !src) return;
    dialogImg.src = src;
    dialogImg.alt = caption;
    if (dialogCaption) dialogCaption.textContent = caption;
    photoDialog.showModal();
  });
});

dialogClose?.addEventListener('click', () => photoDialog?.close());
dialogImg?.addEventListener('click', () => photoDialog?.close());
photoDialog?.addEventListener('click', (e) => {
  if (e.target === photoDialog) photoDialog.close();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileDrawer && !mobileDrawer.hidden) {
    setDrawer(false);
  }
});
