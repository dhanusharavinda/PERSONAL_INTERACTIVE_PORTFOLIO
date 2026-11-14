import { chapters } from './story.js';
import { createStage, campusStart, googlePhotoBeat } from './scene.js';
import { createButterflies } from './butterflies.js';

const canvas = document.querySelector('.stage-canvas');
const stageView = document.querySelector('.stage-view');
const butterflyField = stageView.querySelector('.butterfly-field');
const butterflies = createButterflies(butterflyField);
const flutterButton = document.querySelector('#flutter-butterflies');
const googlePhoto = stageView.querySelector('.google-photo-cut');
const googlePhotoImage = googlePhoto.querySelector('img');
const hobbyTransition = stageView.querySelector('.hobby-transition');
const stageTrack = document.querySelector('.stage-track');
const chapterBar = document.querySelector('.stage-control-track');
const poster = document.querySelector('.stage-poster');
const chapterSelect = document.querySelector('#chapter-select');
const nextChapter = document.querySelector('#next-chapter');
const progressBar = document.querySelector('.chapter-progress i');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const compactLayout = matchMedia('(max-width: 820px), (max-height: 520px) and (max-width: 960px)');
if (compactLayout.matches) poster.src = 'media/mobile-opening.webp';
document.querySelector('#initial-mobile-poster')?.remove();
const content = document.querySelector('#story-chapters');
const controls = document.querySelector('.stage-controls');
const instruction = document.querySelector('#stage-instruction');
const resetView = document.querySelector('#reset-view');
const detailedPortfolio = document.querySelector('#detailed-portfolio');
const viewer = document.querySelector('#photo-viewer');
const viewerImage = viewer.querySelector('img');
const viewerCaption = viewer.querySelector('figcaption');
const formatter = new Intl.NumberFormat('en-IE');
const resetHandlers = new Map();
const chapterPanels = new Map();
const story = document.querySelector('.story');
const header = document.querySelector('.site-header');
let stageVisible = true;
let stage;
let graphicsFailed = false;
let current = -1;
let focus = null;
let scheduled = false;
let previousFrame = '';
let previousSize = '';
let lastContext = '';
let chapterAdvance = 0;
const hobbyPanels = [...hobbyTransition.children];
let previousWipe = '';

viewer.querySelector('.photo-close').addEventListener('click', () => viewer.close());
viewerImage.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});

function element(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text) item.textContent = text;
  return item;
}

function link(text, href, className) {
  const anchor = element('a', className, text);
  anchor.href = href;
  return anchor;
}

function appendPhotos(parent, chapter) {
  const captions = {
    room: 'My Dublin setup',
    events: 'ISAI Ireland Career Event',
    google: 'Tech in a Circle at Google Dublin',
    planet: 'From my LinkedIn announcement',
  };
  const photos = [{ src: chapter.photo, alt: chapter.photoAlt, caption: chapter.photoCaption ?? captions[chapter.id] }, ...(chapter.photos ?? [])];
  const gallery = element('div', 'story-gallery');
  for (const photo of photos) {
    const figure = element('figure', 'story-media media-' + chapter.id);
    const image = element('img');
    image.src = photo.src;
    image.alt = photo.alt ?? '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const trigger = element('button', 'photo-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', 'View full photo: ' + (photo.caption ?? photo.alt));
    trigger.append(image, element('span', '', '↗'));
    trigger.lastChild.setAttribute('aria-hidden', 'true');
    trigger.addEventListener('click', () => {
      viewerImage.src = photo.src;
      viewerImage.alt = photo.alt ?? '';
      viewerCaption.textContent = photo.caption ?? '';
      viewer.showModal();
    });
    figure.append(trigger);
    if (photo.caption) figure.append(element('figcaption', '', photo.caption));
    gallery.append(figure);
  }
  parent.append(gallery);
}

function appendStats(parent, stats) {
  const list = element('dl', 'stats');
  for (const { label, value } of stats) {
    const entry = element('div');
    const number = element('dd', '', value);
    number.setAttribute('aria-label', value);
    number.dataset.final = value;
    entry.append(element('dt', '', label), number);
    list.append(entry);
  }
  parent.append(list);
}

const statsInView = new Set();
const statsObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= .65) statsInView.add(entry.target);
    else statsInView.delete(entry.target);
  }
  requestFrame();
}, { rootMargin: '-76px 0px -24px', threshold: .65 });

function cancelCount(list) {
  if (!list) return;
  list.dataset.counting = '';
  for (const number of list.querySelectorAll('[data-final]')) number.textContent = number.dataset.final;
}

function animateStats(list, readingTop) {
  if (!list || !statsInView.has(list) || list.dataset.counting) return;
  if (motion.matches || document.hidden || (!compactLayout.matches && story.classList.contains('in-transition'))) return;
  const bounds = list.getBoundingClientRect();
  const visible = Math.min(bounds.bottom, innerHeight - 24) - Math.max(bounds.top, readingTop);
  if (visible < bounds.height * .65) return;
  const figures = [...list.querySelectorAll('[data-final]')].map((number) => ({
    number,
    end: Number(number.dataset.final.replace(/[^0-9]/g, '')),
    suffix: number.dataset.final.endsWith('+') ? '+' : '',
  }));
  const run = String(performance.now());
  list.dataset.counting = run;
  const started = Number(run);
  const draw = (time) => {
    if (list.dataset.counting !== run) return;
    if (motion.matches || document.hidden || !statsInView.has(list)) {
      cancelCount(list);
      return;
    }
    const progress = Math.min(1, (time - started) / 1650);
    const fraction = progress * progress * (3 - 2 * progress);
    for (const { number, end, suffix } of figures) {
      number.textContent = formatter.format(Math.round(end * fraction)) + suffix;
    }
    if (progress < 1) requestAnimationFrame(draw);
  };
  draw(started);
}

function celebrate() {
  if (motion.matches) return;
  stageView.querySelector('.celebration')?.remove();
  const burst = element('div', 'celebration');
  burst.setAttribute('aria-hidden', 'true');
  const colors = ['#ffca76', '#f885cb', '#8be9db', '#a991ff', '#f9f7df'];
  for (let i = 0; i < 28; i++) {
    const fleck = element('i');
    const direction = i / 28 * Math.PI * 2;
    const distance = 80 + ((i * 47) % 260);
    fleck.style.setProperty('--flight-x', Math.round(Math.cos(direction) * distance) + 'px');
    fleck.style.setProperty('--flight-y', Math.round(Math.sin(direction) * distance + 90) + 'px');
    fleck.style.setProperty('--spin', (i * 63) + 'deg');
    fleck.style.setProperty('--confetti', colors[i % colors.length]);
    burst.append(fleck);
  }
  stageView.append(burst);
  window.setTimeout(() => burst.remove(), 1300);
}

const monitorText = {
  left: ['Application tracker', 'I sent more than 2,500 applications while building projects and looking for my first AI engineering role.'],
  center: ['Sample run: AI application builder', 'A scripted walkthrough of how I use Codex, Hermes, and Claude to turn a brief into an application.'],
  right: ['Local AI assistant', '“The demo is ready. Want to run it?”'],
};

const assistantAudio = new Audio('media/assistant.mp3');
assistantAudio.preload = 'none';

const sampleBriefs = [
  {
    label: 'Build a CRM',
    plan: 'Break the brief into contacts, deals, and a sales pipeline.',
    check: 'Test the workflow from creating a contact to moving a deal.',
  },
  {
    label: 'Build an application tracker',
    plan: 'Break the brief into saved roles, application stages, and follow-ups.',
    check: 'Test saving a role, updating its stage, and scheduling a follow-up.',
  },
  {
    label: 'Build a support dashboard',
    plan: 'Break the brief into a ticket queue, filters, and resolution history.',
    check: 'Test filtering tickets and moving one through to resolution.',
  },
];

let inspectMonitor;

function attachAction(button, panel, chapter) {
  let runningDemo = 0;
  const close = () => {
    runningDemo++;
    if (chapter.id === 'room') assistantAudio.pause();
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.textContent = chapter.action;
    focus = null;
    requestFrame();
  };
  resetHandlers.set(chapter.id, close);
  const status = element('div');
  status.setAttribute('aria-live', 'polite');
  panel.append(status);
  const appendDemo = () => {
    const form = element('form', 'demo-form');
    const field = element('div', 'demo-field');
    const label = element('label', '', 'Sample brief');
    const select = element('select');
    select.id = 'sample-request';
    label.htmlFor = select.id;
    for (const [index, brief] of sampleBriefs.entries()) {
      const option = element('option', '', brief.label);
      option.value = index;
      select.append(option);
    }
    field.append(label, select);
    const run = element('button', 'demo-submit', 'Run sample');
    run.type = 'submit';
    form.append(field, run);
    const list = element('ol', 'demo-trace');
    list.setAttribute('aria-live', 'polite');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      list.replaceChildren();
      const runId = ++runningDemo;
      const brief = sampleBriefs[Number(select.value)];
      const steps = [
        ['Plan', brief.plan],
        ['Route', 'Pick the best fit for each task across Codex, Hermes, and Claude.'],
        ['Verify', brief.check],
        ['Improve', 'Feed failed checks back into the loop, revise the build, and run the checks again.'],
      ];
      steps.forEach(([title, text], index) => {
        const appendStep = () => {
          if (runningDemo !== runId) return;
          const step = element('li');
          step.append(element('strong', '', title), element('span', '', text));
          list.append(step);
        };
        if (!index || motion.matches) appendStep();
        else window.setTimeout(appendStep, 360 * index);
      });
    });
    status.append(form, list);
  };
  const showMonitor = (key) => {
    runningDemo++;
    assistantAudio.pause();
    focus = key;
    button.textContent = 'Close desk view';
    status.replaceChildren(element('p', '', monitorText[key][0]), element('p', '', monitorText[key][1]));
    if (key === 'center') appendDemo();
    if (key === 'right') {
      const play = element('button', 'voice-action', 'Play assistant voice');
      const audioStatus = element('span', 'audio-status');
      play.type = 'button';
      play.addEventListener('click', () => {
        assistantAudio.currentTime = 0;
        audioStatus.textContent = '';
        assistantAudio.play().catch(() => {
          audioStatus.textContent = 'Audio is unavailable.';
        });
      });
      status.append(play, audioStatus);
    }
    for (const control of panel.querySelectorAll('[data-monitor]')) {
      control.setAttribute('aria-pressed', String(control.dataset.monitor === key));
    }
    requestFrame();
  };
  if (chapter.id === 'room') {
    const controls = element('div', 'monitor-controls');
    controls.setAttribute('aria-label', 'Desk monitors');
    const options = [['left', 'Applications'], ['center', 'AI workflow'], ['right', 'Local AI']];
    for (const [key, title] of options) {
      const control = element('button', '', title);
      control.type = 'button';
      control.dataset.monitor = key;
      control.setAttribute('aria-pressed', 'false');
      control.addEventListener('click', () => inspectMonitor(key));
      controls.append(control);
    }
    panel.prepend(controls);
    inspectMonitor = (key) => {
      if (!panel.hidden && focus === key) {
        close();
        return;
      }
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      showMonitor(key);
    };
  }
  button.addEventListener('click', () => {
    if (!panel.hidden) {
      close();
      return;
    }
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    button.textContent = chapter.id === 'google' ? 'Return to the audience' : 'Close product view';
    if (chapter.id === 'room') showMonitor('center');
    if (chapter.id === 'google') {
      focus = 'present';
      status.replaceChildren(
        element('p', '', 'Tech in a Circle · Google HQ Dublin'),
        element('p', '', 'From the presenter’s side of the room. The demo is on the display and the audience is waiting for your first words.'),
      );
    }
    if (chapter.id === 'tailorly') {
      focus = 'present';
      status.replaceChildren(
        element('p', '', 'Tailorly is free to use.'),
        link('Open Tailorly AI ↗', 'https://tailorlyai.pro/'),
      );
      celebrate();
    }
    requestFrame();
  });
}

stageView.addEventListener('click', (event) => {
  if (event.target === flutterButton) {
    butterflies?.scatter();
    return;
  }
  if (event.target === canvas) {
    const monitor = stage?.pickMonitor?.(event.clientX, event.clientY);
    if (monitor === 'portfolio') {
      detailedPortfolio.click();
      return;
    }
    if (monitor) {
      inspectMonitor?.(monitor);
      return;
    }
    if (focus && focus !== 'depart' && focus !== 'handoff') {
      resetHandlers.get(chapters[current]?.id)?.();
      return;
    }
  }
  const rect = stageView.getBoundingClientRect();
  butterflies?.scatter(event.clientX - rect.left, event.clientY - rect.top);
});

canvas.addEventListener('pointermove', (event) => {
  const monitor = stage?.pickMonitor?.(event.clientX, event.clientY);
  const zoomed = focus && focus !== 'depart' && focus !== 'handoff';
  canvas.style.cursor = monitor === 'portfolio' ? 'pointer' : monitor && monitor !== focus ? 'zoom-in' : zoomed ? 'zoom-out' : '';
});

stageView.addEventListener('pointermove', (event) => {
  if (!butterflies || event.pointerType === 'touch') return;
  const rect = stageView.getBoundingClientRect();
  butterflies.point(event.clientX - rect.left, event.clientY - rect.top);
}, { passive: true });
stageView.addEventListener('pointerleave', () => butterflies?.point());

function returnToWideView() {
  const chapter = chapters[current];
  if (!chapter || !focus || focus === 'depart' || focus === 'handoff') return;
  resetHandlers.get(chapter.id)?.();
  sections[current].querySelector('.chapter-actions button')?.focus({ preventScroll: true });
}

resetView.addEventListener('click', returnToWideView);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !viewer.open && !event.defaultPrevented) returnToWideView();
});

for (const [index, chapter] of chapters.entries()) {
  if (index === 0) continue;
  const section = element('section', 'chapter chapter-' + chapter.id);
  section.id = chapter.id;
  const inner = element('div', 'chapter-content');
  const title = element('h2', '', chapter.title);
  title.id = chapter.id + '-title';
  section.setAttribute('aria-labelledby', title.id);
  inner.append(title);
  for (const paragraph of chapter.copy.split('\n').filter(Boolean)) inner.append(element('p', 'chapter-copy', paragraph));
  if (chapter.note) inner.append(element('p', 'chapter-note', chapter.note));
  if (chapter.flight) {
    const campusCopy = inner.querySelector('.chapter-copy');
    const flightCopy = element('p', 'chapter-copy flight-copy', chapter.flight.copy);
    flightCopy.hidden = true;
    campusCopy.after(flightCopy);
    chapterPanels.set(chapter.id, { title, campusCopy, flightCopy });
  }
  if (chapter.id === 'room') inner.append(element('p', 'chapter-note', 'Choose a monitor to explore. Select it again to return to the wide view.'));
  if (chapter.id === 'hobbies') {
    const hobbies = element('ul', 'hobby-labels');
    for (const label of ['Gym', 'Guitar', 'Dance']) hobbies.append(element('li', '', label));
    inner.append(hobbies);
  }
  if (chapter.stats?.length) appendStats(inner, chapter.stats);

  const actions = element('div', 'chapter-actions');
  const panel = element('div', 'interaction');
  if (chapter.id === 'now') {
    const finalPortfolio = detailedPortfolio.cloneNode(true);
    finalPortfolio.id = 'final-portfolio';
    finalPortfolio.className = 'button';
    actions.append(finalPortfolio);
  }
  if (chapter.action) {
    const button = element('button', 'button', chapter.action);
    button.type = 'button';
    panel.id = chapter.id + '-interaction';
    panel.hidden = true;
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', 'false');
    attachAction(button, panel, chapter);
    actions.append(button);
  }
  if (chapter.next && chapters[index + 1]) {
    const next = link(chapter.next + ' ↓', '#' + chapters[index + 1].id, chapter.action ? 'secondary' : 'button');
    const cue = chapter.id === 'room' ? 'depart' : chapter.id === 'events' ? 'handoff' : '';
    next.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (cue && !motion.matches && !graphicsFailed && current === index) {
        clearTimeout(chapterAdvance);
        focus = cue;
        requestFrame();
        chapterAdvance = window.setTimeout(() => {
          goToChapter(chapters[index + 1].id);
        }, cue === 'handoff' ? 460 : 280);
      } else {
        goToChapter(chapters[index + 1].id);
      }
    });
    actions.append(next);
  }
  if (actions.childElementCount) inner.append(actions);
  if (chapter.action) inner.append(panel);
  if (chapter.photo) appendPhotos(inner, chapter);
  if (chapter.projects?.length) {
    const projects = element('div', 'projects');
    for (const project of chapter.projects) {
      const item = link('', project.url);
      item.append(element('strong', '', project.title + ' ↗'), element('span', '', project.description));
      projects.append(item);
    }
    inner.append(projects);
  }
  section.append(inner);
  content.append(section);
}

const sections = chapters.map(({ id }) => document.getElementById(id));
const chapterStats = sections.map((section) => section.querySelector('.stats'));
chapterStats.filter(Boolean).forEach((list) => statsObserver.observe(list));
const preloaded = new Set();
chapterSelect.replaceChildren(...chapters.map((chapter, index) => {
  const option = element('option', '', index ? chapter.place : 'The first desk');
  option.value = chapter.id;
  return option;
}));
function storyReadingTop() {
  return header.offsetHeight + (compactLayout.matches ? chapterBar.offsetHeight + stageTrack.offsetHeight : 0);
}

function goToChapter(id) {
  clearTimeout(chapterAdvance);
  const target = document.getElementById(id);
  if (!target) return;
  const hash = '#' + target.id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  const top = Math.ceil(target.getBoundingClientRect().top + window.scrollY - storyReadingTop());
  window.scrollTo({ top, behavior: motion.matches ? 'instant' : 'smooth' });
}

function scrollToContact(behavior) {
  const contact = document.getElementById('contact');
  const top = contact.getBoundingClientRect().top + window.scrollY - header.offsetHeight;
  window.scrollTo({ top, behavior });
}

chapterSelect.addEventListener('change', () => goToChapter(chapterSelect.value));
nextChapter.addEventListener('click', (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  goToChapter(nextChapter.hash.slice(1));
});
document.querySelector('.contact-link').addEventListener('click', (event) => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (location.hash !== '#contact') history.pushState(null, '', '#contact');
  scrollToContact(motion.matches ? 'instant' : 'smooth');
});

const reveal = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const parts = [...entry.target.children].slice(0, 5);
    if (!motion.matches) {
      parts.forEach((part, index) => {
        part.style.setProperty('--entrance-delay', index * 55 + 'ms');
        part.classList.add('entering');
      });
    }
    observer.unobserve(entry.target);
  }
}, { threshold: .2 });
sections.forEach((section) => reveal.observe(section.querySelector('.chapter-content')));

function posterPath(chapter) {
  const prefix = compactLayout.matches ? 'media/mobile-' : 'media/scene-';
  return chapter.stagePhoto ?? prefix + chapter.id + '.webp';
}

function preloadPoster(chapter) {
  if (!chapter) return;
  const path = posterPath(chapter);
  if (preloaded.has(path)) return;
  preloaded.add(path);
  const image = new Image();
  image.src = path;
}

function showPoster(chapter) {
  const path = posterPath(chapter);
  if (poster.getAttribute('src') !== path) poster.src = path;
  poster.alt = chapter.stagePhotoAlt ?? '';
  poster.hidden = false;
  canvas.classList.remove('is-ready');
}

function initializeStage() {
  if (motion.matches || graphicsFailed || stage) return;
  try {
    stage = createStage(canvas);
    canvas.classList.add('is-ready');
    poster.hidden = true;
  } catch {
    graphicsFailed = true;
  }
}

function stopGraphics() {
  graphicsFailed = true;
  stage?.dispose();
  stage = undefined;
  requestFrame();
}

function paintHobbyTransition(id, progress, enabled) {
  let amount = 0;
  let exiting = false;
  if (enabled) {
    if (id === 'tailorly') amount = (progress - .81) / .16;
    if (id === 'hobbies') {
      exiting = progress > .5;
      amount = exiting ? (progress - .78) / .19 : 1 - (progress - .035) / .205;
    }
    if (id === 'now') {
      exiting = true;
      amount = 1 - (progress - .035) / .205;
    }
  }
  const coverage = Math.max(0, Math.min(1, amount));
  const wipe = coverage ? coverage + ':' + exiting : '';
  if (wipe === previousWipe) return;
  previousWipe = wipe;
  hobbyTransition.toggleAttribute('data-active', coverage > 0);
  hobbyPanels.forEach((panel, index) => {
    const delay = (exiting ? 2 - index : index) * .09;
    const step = Math.max(0, Math.min(1, (coverage - delay) / .82));
    const eased = step * step * (3 - 2 * step);
    const direction = (index === 1 ? -1 : 1) * (exiting ? -1 : 1);
    panel.style.transform = 'translateY(' + (100 * (1 - eased) * direction) + '%)';
  });
}

function paintGooglePhoto(id, progress, enabled) {
  const [, fade, hold, leave, end] = googlePhotoBeat;
  const amount = enabled && id === 'google' && googlePhotoImage.complete && googlePhotoImage.naturalWidth
    ? Math.max(0, Math.min(1, (progress - fade) / (hold - fade), (end - progress) / (end - leave)))
    : 0;
  const opacity = amount * amount * (3 - 2 * amount);
  googlePhoto.toggleAttribute('data-active', opacity > 0);
  googlePhoto.style.opacity = opacity;
}

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  stopGraphics();
});

function updateFrame() {
  scheduled = false;
  const stageBounds = stageView.getBoundingClientRect();
  const line = storyReadingTop();
  const bounds = sections.map((section) => section.getBoundingClientRect());
  let index = bounds.findLastIndex((rect) => rect.top <= line + 2);
  index = Math.max(index, 0);
  const chapter = chapters[index];
  const boundsNow = bounds[index];
  const travel = line - boundsNow.top;
  const progress = Math.max(0, Math.min(1, travel / Math.max(boundsNow.height, 1)));
  const shotProgress = compactLayout.matches && chapter.flight
    ? Math.min(1, progress / .79)
    : progress;
  const sceneProgress = Math.round(shotProgress * 210) / 210;
  const changed = index !== current;

  if (changed) {
    if (current >= 0) {
      const previous = chapters[current];
      resetHandlers.get(previous.id)?.();
      if (previous.flight) chapterSelect.options[current].textContent = previous.place;
      cancelCount(chapterStats[current]);
      sections[current].classList.remove('current-chapter');
    }
    current = index;
    sections[index].classList.add('current-chapter');
    story.classList.add('is-interactive');
    focus = null;
    stageView.dataset.scene = chapter.id;
    chapterSelect.value = chapter.id;
    const next = chapters[index + 1];
    nextChapter.href = next ? '#' + next.id : '#opening';
    nextChapter.replaceChildren(
      document.createTextNode(next ? 'Next chapter ' : 'Back to the start '),
      element('span', '', next ? '↓' : '↑'),
    );
    nextChapter.lastChild.setAttribute('aria-hidden', 'true');
    const matchCut = ['dublin', 'room', 'events', 'google', 'planet', 'tailorly', 'hobbies', 'now'].includes(chapter.id);
    if (!matchCut && !motion.matches && !graphicsFailed && lastContext === chapters[index - 1]?.id) {
      const curtain = document.querySelector('.scene-curtain');
      curtain.getAnimations().forEach((animation) => animation.cancel());
      curtain.animate([{ opacity: .25 }, { opacity: 0 }], { duration: 350, easing: 'ease-out' });
    }
    lastContext = chapter.id;
  }
  const zoomed = Boolean(focus && focus !== 'depart' && focus !== 'handoff');
  if (changed) canvas.style.cursor = '';
  stageView.dataset.focus = zoomed || '';
  const isTransition = !motion.matches && !graphicsFailed && !zoomed && (
    chapter.id === 'opening' && progress > .76 ||
    chapter.id === 'serving' && progress > .84 ||
    chapter.id === 'room' && (progress < .13 || progress > .90) ||
    chapter.id === 'events' && (focus === 'handoff' || progress > .74) ||
    chapter.id === 'google' && progress < .20 ||
    chapter.id === 'planet' && progress > .78 ||
    chapter.id === 'tailorly' && (progress < .20 || progress > .82) ||
    chapter.id === 'hobbies' && (progress < .23 || progress > .79) ||
    chapter.id === 'now' && progress < .23
  );
  story.classList.toggle('in-transition', Boolean(isTransition));
  story.classList.toggle('focused', Boolean(zoomed));
  animateStats(chapterStats[index], line);

  if (!chapter.stagePhoto) initializeStage();
  const showStageEffects = Boolean(stage) && !motion.matches && !graphicsFailed && !zoomed && !chapter.stagePhoto;
  instruction.hidden = !showStageEffects || !(chapter.id === 'room' || chapter.id === 'now' && !isTransition);
  if (!instruction.hidden) {
    instruction.textContent = chapter.id === 'now'
      ? 'Click or tap the monitor to open my portfolio'
      : 'Click or tap a monitor to explore';
  }
  resetView.hidden = !zoomed;
  controls.hidden = instruction.hidden && resetView.hidden;
  paintHobbyTransition(chapter.id, sceneProgress, showStageEffects);
  paintGooglePhoto(chapter.id, sceneProgress, showStageEffects);
  const flight = chapter.flight && stage && !motion.matches && !graphicsFailed && sceneProgress < campusStart;
  if (chapter.flight) {
    const { title, campusCopy, flightCopy } = chapterPanels.get(chapter.id);
    if (flightCopy.hidden !== !flight) {
      title.textContent = flight ? chapter.flight.title : chapter.title;
      campusCopy.hidden = Boolean(flight);
      flightCopy.hidden = !flight;
    }
    const option = chapterSelect.selectedOptions[0];
    const label = flight ? chapter.flight.place : chapter.place;
    if (option.textContent !== label) option.textContent = label;
  }
  stageView.dataset.shot = flight ? 'flight' : '';
  const backdropVisible = stageVisible && !document.hidden && stageBounds.bottom > header.offsetHeight &&
    stageBounds.top < innerHeight && !flight && !chapter.stagePhoto && Number(googlePhoto.style.opacity) < 1;
  butterflies?.update(stageBounds.width, stageBounds.height, backdropVisible, motion.matches);
  butterflyField.hidden = !butterflies || !backdropVisible;
  flutterButton.hidden = !butterflies || !backdropVisible;
  if (motion.matches || graphicsFailed || chapter.stagePhoto) {
    showPoster(chapter);
    stage?.setActive?.(false);
    preloadPoster(chapters[index + 1]);
  } else {
    stage?.setActive?.(stageVisible && !document.hidden);
    const size = stageBounds.width + 'x' + stageBounds.height;
    const frameKey = [chapter.id, sceneProgress, focus, size].join('|');
    if (frameKey !== previousFrame) {
      try {
        if (previousSize !== size) {
          stage.resize();
          previousSize = size;
        }
        stage.render(chapter.id, sceneProgress, focus);
        previousFrame = frameKey;
        canvas.classList.add('is-ready');
        poster.hidden = true;
      } catch {
        stopGraphics();
        showPoster(chapter);
      }
    }
  }
  progressBar.style.transform = 'scaleX(' + ((index + progress) / chapters.length) + ')';
}

function requestFrame() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateFrame);
}

motion.addEventListener('change', () => {
  previousFrame = '';
  requestFrame();
});
window.addEventListener('scroll', requestFrame, { passive: true });
googlePhotoImage.addEventListener('load', requestFrame);
window.addEventListener('resize', requestFrame);
document.addEventListener('visibilitychange', requestFrame);
const stageObserver = new IntersectionObserver(([entry]) => {
  stageVisible = entry.isIntersecting;
  requestFrame();
});
stageObserver.observe(story);
const layout = new ResizeObserver(requestFrame);
layout.observe(stageView);
layout.observe(header);
layout.observe(content);

const deepLink = sections.find((section) => '#' + section.id === location.hash);
if (deepLink) deepLink.scrollIntoView({ behavior: 'instant' });
else if (location.hash === '#contact') scrollToContact('instant');
else if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
requestFrame();
