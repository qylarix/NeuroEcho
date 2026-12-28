(function () {
"use strict";
const root = document.documentElement;
const languageGroup = document.querySelector(".t-lang");
const choices = Array.from(languageGroup.querySelectorAll("button"));
const languageUpdates = [];
const storageKey = "neuroecho.language";
const copy = (ru, en) => root.lang === "en" ? en : ru;

Array.from(document.querySelectorAll("[data-en]")).forEach(node => {
  const ru = node.textContent;
  languageUpdates.push(() => { node.textContent = copy(ru, node.dataset.en); });
});
Array.from(document.querySelectorAll("[data-en-label]")).forEach(node => {
  const ru = node.getAttribute("aria-label");
  languageUpdates.push(() => node.setAttribute("aria-label", copy(ru, node.dataset.enLabel)));
});
function setLanguage(value) {
  root.lang = value === "en" ? "en" : "ru";
  choices.forEach(button => button.setAttribute("aria-pressed", String(root.lang === button.dataset.lang)));
  languageUpdates.forEach(update => update());
}
let preferred = "ru";
try { preferred = window.localStorage.getItem(storageKey); } catch (_) {}
setLanguage(preferred);
choices.forEach(button => button.addEventListener("click", () => {
  setLanguage(button.dataset.lang);
  try { window.localStorage.setItem(storageKey, root.lang); } catch (_) {}
  updateNavigation();
}));
languageGroup.hidden = false;
const sections = Array.from(document.querySelectorAll("main section"));
const links = Array.from(document.querySelectorAll(".t-menu__list a, .contact"));
const menu = document.querySelector("nav");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
function onPreferenceChange(handler) {
  if (reduce.addEventListener) reduce.addEventListener("change", handler);
  else if (reduce.addListener) reduce.addListener(handler);
}

const fallback = [];
function observe(element, handler) {
  if (window.IntersectionObserver) {
    new IntersectionObserver(entries => {
      entries.forEach(entry => handler(entry.intersectionRatio > 0));
    }, {threshold:[0,0.001]}).observe(element);
  } else {
    let last;
    const check = () => {
      const rect = element.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (last !== visible) { last = visible; handler(visible); }
    };
    fallback.push(check);
    check();
  }
}
function updateNavigation() {
  const edge = menu.getBoundingClientRect().bottom;
  const tops = sections.map(section => section.getBoundingClientRect().top);
  let current = "top";
  sections.forEach((section,i) => {
    if (i > 0 && tops[i] <= edge + 75) current = section.id;
  });
  root.classList.toggle("nav-compact", window.pageYOffset > 40);
  root.classList.toggle("nav-dark", tops[1] <= edge);
  if (window.location.hash === "#contact" && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) current = "contact";
  links.forEach(link => {
    const active = link.hash === "#" + current;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
  fallback.forEach(check => check());
}
window.addEventListener("scroll",updateNavigation,{passive:true});
window.addEventListener("resize",updateNavigation);
window.addEventListener("pageshow",updateNavigation);
updateNavigation();

Array.from(document.querySelectorAll(".t-cover__video, .t-about__video")).forEach(scene => {
  const video = scene.querySelector("video");
  const button = scene.querySelector("button");
  let enabled = !reduce.matches, visible = false;
  video.muted = true;
  function displayState() {
    button.textContent = video.paused ? "▶" : "❚❚";
    button.setAttribute("aria-label", video.paused ? copy("Запустить анимацию", "Play animation") : copy("Приостановить анимацию", "Pause animation"));
  }
  function sync() {
    if (video.error || !video.parentNode) return;
    if (enabled && visible && !document.hidden) {
      const result = video.play();
      if (result && result.catch) result.catch(displayState);
    } else video.pause();
  }
  languageUpdates.push(displayState);
  video.onplaying = video.onpause = displayState;
  function usePoster() {
    if (!video.parentNode) return;
    enabled = false;
    video.pause();
    button.hidden = true;
    const poster = document.createElement("img");
    poster.src = video.poster;
    const updateAlt = () => { poster.alt = video.getAttribute("aria-label"); };
    languageUpdates.push(updateAlt);
    updateAlt();
    if (video.parentNode) scene.replaceChild(poster,video);
  }
  if (video.error || !video.canPlayType("video/mp4")) { usePoster(); return; }
  video.onerror = usePoster;
  button.hidden = false;
  button.onclick = () => { enabled = video.paused; sync(); };
  onPreferenceChange(() => { enabled = !reduce.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  observe(scene,active => { visible = active; sync(); });
  displayState();
});
const trace = (d, delay = 0) => `
  <path d="${d}"/>
  <path class="lit packet" pathLength="100" style="animation-delay:${delay}s" d="${d}"/>`;
const tracks = [0,1,2,3,4].map(i => {
  const y = 28 + i * 26, pin = 56 + i * 12;
  return `<circle cx="24" cy="${y}" r="3"/>` +
    trace(`M27 ${y} H${66+i*4} L${66+i*4+Math.abs(pin-y)} ${pin} H122`, -i*.48);
}).join("");
const diagrams = [
  trace("M10 80 H40 l5 -4 5 9 6 -13 7 15 6 -7 h18 l6 -12 7 23 7 -39 7 56 7 -32 6 4 h9 l6 -19 7 50 9 -87 9 113 8 -79 8 41 6 -22 5 3 h17 l6 -8 6 16 6 -32 7 45 7 -27 7 6 h19 l6 -5 5 10 5 -5 H310", -1.1),
  `<circle cx="160" cy="80" r="63" stroke-dasharray="1 5"/>
   <path d="M56 80H264 M160 10V150" stroke="#484848"/>
   <g class="orbit">
    <ellipse cx="160" cy="80" rx="82" ry="26" transform="rotate(32 160 80)"/>
    <ellipse cx="160" cy="80" rx="82" ry="26" transform="rotate(-32 160 80)" class="lit"/>
    <circle cx="230" cy="37" r="4" class="solid"/>
   </g>
   <circle cx="160" cy="80" r="8" class="lit"/>`,
  `${tracks}<g transform="translate(320 0) scale(-1 1)">${tracks}</g>
   <rect x="122" y="42" width="76" height="76" rx="9"/>
   <rect x="130" y="50" width="60" height="60" rx="5" class="lit"/>
   <text x="160" y="85" fill="white" stroke="none" text-anchor="middle" font-family="monospace" font-size="13">ESP32</text>`,
  `<circle cx="67" cy="80" r="6" class="lit"/>
   ${[20,40,60,80,100].map((r,i)=>`<path class="lit radio" style="animation-delay:${i*.32-2}s" d="M${67+.8*r} ${80-.6*r} a${r} ${r} 0 0 1 0 ${1.2*r}"/>`).join("")}
   <rect x="201" y="19" width="64" height="122" rx="12"/><path d="M224 27h18 M225 132h16"/>
   ${trace("M210 80h10l4 -8 6 19 6 -27 6 22 5 -6h9")}`,
  `<path d="M83 43H237Q250 43 250 56V104Q250 117 237 117H104L78 134V116Q70 113 70 104V56Q70 43 83 43Z"/>
   <text x="115" y="90" fill="white" stroke="none" font-family="monospace" class="greeting" font-size="26" textLength="90" lengthAdjust="spacingAndGlyphs">${copy("Привет","Hello")}</text>
   <clipPath id="windowText"><rect x="112" y="58" width="104" height="45"/></clipPath><g clip-path="url(#windowText)"><g class="typing"><rect x="206" y="60" width="92" height="40" fill="#111" stroke="none"/>
   <path class="lit cursor" d="M207 65v30"/></g></g>`
];
const steps = [...document.querySelectorAll(".t-steps__item")];
const toggle = document.querySelector(".t-steps__toggle");
let animate = !reduce.matches;
const visibleSteps = new Set();
function refreshDiagrams() {
  toggle.textContent = animate ? copy("Приостановить анимацию", "Pause animations") : copy("Запустить анимацию", "Play animations");
  toggle.classList.toggle("paused", !animate);
  steps.forEach(step => step.classList.toggle("running", animate && visibleSteps.has(step) && !document.hidden));
}
steps.forEach((step,i) => {
  step.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 320 160" aria-hidden="true" class="diagram">
    <defs><pattern id="grid${i}" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r=".9" fill="#383838" stroke="none"/>
    </pattern></defs>
    <rect width="320" height="160" fill="url(#grid${i})" stroke="none"/>
    ${diagrams[i]}</svg>`);
  observe(step, active => {
    if (active) visibleSteps.add(step);
    else visibleSteps.delete(step);
    refreshDiagrams();
  });
});
root.classList.add("with-diagrams");
languageUpdates.push(() => {
  const greeting = document.querySelector(".greeting");
  if (greeting) greeting.textContent = copy("Привет", "Hello");
  refreshDiagrams();
});
toggle.hidden = false;
toggle.onclick = () => { animate = !animate; refreshDiagrams(); };
onPreferenceChange(() => { animate = !reduce.matches; refreshDiagrams(); });
document.addEventListener("visibilitychange", refreshDiagrams);
refreshDiagrams();
})();
