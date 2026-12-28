const projects = [
  { artist: "Shinyoung Kang", title: "Moho-library", artistKo: "강신영", titleKo: "모호의 도서관", referenceX: 188, preview: true },
  { artist: "Bogyeom Kim", title: "Deco Test", artistKo: "김보겸", titleKo: "장식 실험", referenceX: 314 },
  { artist: "Yeonjoo Kim", title: "Ansan", artistKo: "김연주", titleKo: "안산", referenceX: 440 },
  { artist: "Eunjin Kim", title: "Passing Wind", artistKo: "김은진", titleKo: "스치는 바람", referenceX: 566 },
  { artist: "Bogyeom Kim", title: "Deco Test", artistKo: "김보겸", titleKo: "장식 실험", referenceX: 692 },
  { artist: "Hyeyoung Kim", title: "Whatremains.kr", artistKo: "김혜영", titleKo: "남은 글자", referenceX: 818 },
  { artist: "Jeongeun Park", title: "Eyeverse", artistKo: "박정은", titleKo: "띠용", referenceX: 944 },
  { artist: "Seoyeong Son", title: "Notation", artistKo: "손서영", titleKo: "Notation", referenceX: 1070 },
  { artist: "Suegyeong Syn", title: "Division & Recombination of Cells", artistKo: "신수경", titleKo: "세포의 분열과 재결합" },
  { artist: "Seungbin Yang", title: "Deep Fried Image", artistKo: "양승빈", titleKo: "열화된 이미지" },
  { artist: "Eunsang Lee&Yoomin Jun", title: "Buddha's Palm", artistKo: "이은상&전유민", titleKo: "여래신장" },
  { artist: "Jaerin Lee", title: "How much human", artistKo: "이재린", titleKo: "How much human" },
  { artist: "Hyunseo Chin", title: "Whole human catalog", artistKo: "진현서", titleKo: "Whole human catalog" },
  { artist: "Dux Choi", title: "Wire", artistKo: "최덕수", titleKo: "전선" },
];

const gallery = document.querySelector(".gallery");
const track = document.querySelector(".track");
const preview = document.querySelector(".preview");
const externalLink = preview.querySelector("a");
const closePreview = preview.querySelector(".preview-close");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeRibbon = null;

function referenceImage(file) {
  return `<image href="./assets/${file}" width="1194" height="834"/>`;
}

function labels(project, right) {
  if (project.referenceX !== undefined) {
    const x = project.referenceX + (right ? 44 : 0);
    return `<svg y="115" width="44" height="556" viewBox="${x} 141 44 556">${referenceImage("Home.svg")}</svg>`;
  }

  const suffix = right ? "Ko" : "";
  const artist = project[`artist${suffix}`];
  const title = project[`title${suffix}`];
  return [
    ["artist", artist, 153, 153],
    ["title", title, 635, 633],
  ].map(([field, value, y, latinY]) => {
    if (right && /\p{Script=Hangul}/u.test(value)) {
      return `<text class="upright-label" lang="ko" data-label="${field}Ko" data-edge="${y}"></text>`;
    }
    return `<text lang="en" data-label="${field}${suffix}" x="29" y="${latinY}" transform="rotate(-90 29 ${latinY})" ${field === "artist" ? 'text-anchor="end"' : ""}></text>`;
  }).join("");
}

function ribbonLeg(project, right) {
  return `<g class="ribbon-leg ${right ? "leg-right" : "leg-left"}">
    <rect class="ribbon-paper closed-sheet" x="0.1" y="0.1" width="43.8" height="785.8"/>
    <path class="ribbon-paper open-sheet" d="M.1 .1H43.9V785.9L22 764L.1 785.9Z"/>
    <path class="ribbon-crease ribbon-guides" d="M17.1 115V671M28.1 115V671"/>
    ${labels(project, right)}
    <path class="ribbon-crease" d="M.1 114.85H43.9M.1 671.15H43.9"/>
  </g>`;
}

function makeRibbon(project) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ribbon";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", `${project.artistKo} · ${project.titleKo} / ${project.artist} · ${project.title}`);

  if (project.preview) {
    button.setAttribute("aria-controls", preview.id);
  }

  button.innerHTML = `
    <svg class="ribbon-drawing" viewBox="0 0 225 834" aria-hidden="true">
      ${ribbonLeg(project, false)}
      ${ribbonLeg(project, true)}
      <g class="ribbon-tip">
        <rect x="62" y="22" width="102" height="47" fill="#ececec"/>
        <path class="ribbon-paper" d="M112.7 25L159.7 69H64.7Z"/>
      </g>
    </svg>
    ${project.referenceX === undefined ? "" : `
      <svg class="reference-closed" viewBox="${project.referenceX} 0 88 834" aria-hidden="true">
        ${referenceImage("Home.svg")}
      </svg>`}
    ${project.preview ? `
      <svg class="reference-open" viewBox="188 0 225 834" aria-hidden="true">
        ${referenceImage("Home_Click.svg")}
      </svg>` : ""}
  `;

  for (const label of button.querySelectorAll("[data-label]")) {
    const field = label.dataset.label;
    const value = project[field];
    if (!label.dataset.edge) {
      label.textContent = value;
      continue;
    }

    // Explicit baselines match the 17 px line height in the stacked Korean text.
    const characters = Array.from(value);
    const edge = Number(label.dataset.edge);
    const start = field === "titleKo" ? edge - 8.5 - (characters.length - 1) * 17 : edge + 8.5;
    characters.forEach((character, index) => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      line.setAttribute("x", "25");
      line.setAttribute("y", start + index * 17);
      line.textContent = character;
      label.append(line);
    });
  }
  button.addEventListener("click", () => toggleRibbon(button));
  return button;
}

function collapseRibbon(restoreFocus = false) {
  if (!activeRibbon) return;

  const button = activeRibbon;
  activeRibbon = null;
  button.setAttribute("aria-expanded", "false");

  if (button.hasAttribute("aria-controls")) {
    preview.hidden = true;
    preview.querySelector("iframe")?.remove();
  }
  if (restoreFocus) button.focus();
}

function toggleRibbon(button) {
  if (activeRibbon === button) {
    collapseRibbon();
    return;
  }

  collapseRibbon();
  activeRibbon = button;
  button.setAttribute("aria-expanded", "true");

  if (button.hasAttribute("aria-controls")) {
    const frame = document.createElement("iframe");
    frame.title = "강신영 · 모호의 도서관";
    frame.src = externalLink.href;
    preview.append(frame);
    preview.hidden = false;
  }

  // Reveal the full ribbon after its width transition when it opens near an edge.
  const reveal = () => {
    if (activeRibbon !== button) return;
    const card = button.parentElement;
    const target = card.getBoundingClientRect().width <= gallery.clientWidth ? card : button;
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
  };

  const widthTransition = button.getAnimations().find(animation => animation.transitionProperty === "width");
  if (widthTransition) widthTransition.finished.then(reveal, () => {});
  else reveal();
}

for (const project of projects) {
  const item = document.createElement("li");
  item.className = "project";
  item.append(makeRibbon(project));
  if (project.preview) item.append(preview);
  track.append(item);
}

// A vertical mouse wheel can browse the same horizontal track as a swipe or trackpad.
gallery.addEventListener("wheel", event => {
  if (event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
  gallery.scrollLeft += event.deltaY * unit;
  event.preventDefault();
}, { passive: false });

closePreview.addEventListener("click", () => collapseRibbon(true));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && activeRibbon) collapseRibbon(true);
});
