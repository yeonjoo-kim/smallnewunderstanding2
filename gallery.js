function numberedImage(folder, page, width, height, prefix = "") {
  const number = String(page).padStart(2, "0");
  return { src: `./assets/${folder}/${prefix}${number}.webp`, page, width, height };
}

function numberedImages(folder, count, width, height, { firstPage = 1, prefix = "" } = {}) {
  return Array.from({ length: count }, (_, index) =>
    numberedImage(folder, firstPage + index, width, height, prefix));
}

const bogyeomImages = numberedImages("bogyeom", 16, 1711, 2400, { prefix: "Final_Bogyeom-" });
const seoyeongImages = [
  [1080, 1486], [1302, 1772], [1415, 2102],
  [1800, 2400], [1800, 2400], [1800, 2400],
  [1697, 2400], [1697, 2400], [1695, 2400],
].map(([width, height], index) => numberedImage("seoyeong", index + 1, width, height));
const eunsangYoominImages = [
  ...numberedImages("eunsang-yoomin", 11, 2400, 1340),
  ...numberedImages("eunsang-yoomin", 6, 2400, 1340, { firstPage: 13 }),
];
const hyunseoImages = [
  [2362, 1669], [1980, 1399], [1400, 1980], [1080, 1511],
  [1492, 1980], [1980, 1400], [1400, 1980], [1980, 1399],
  [1980, 1399], [1400, 1980], [1400, 1980], [1980, 1400],
].map(([width, height], index) => numberedImage("hyunseo", index + 1, width, height));

const projects = [
  { artist: "Shinyoung Kang", title: "Moho-library", artistKo: "강신영", titleKo: "모호의 도서관", referenceX: 188, referenceOpen: true, url: "https://ssyn-tax.github.io/moho-library/" },
  { artist: "Bogyeom Kim", title: "Deco Test", artistKo: "김보겸", titleKo: "장식 실험", referenceX: 314, images: bogyeomImages, pairImages: true },
  { artist: "Yeonjoo Kim", title: "Ansan", artistKo: "김연주", titleKo: "안산", referenceX: 440, url: "https://insertansan.netlify.app/" },
  { artist: "Eunjin Kim", title: "Passing Wind", artistKo: "김은진", titleKo: "스치는 바람", referenceX: 566, images: numberedImages("eunjin", 16, 1711, 2400) },
  { artist: "Bogyeom Kim", title: "Deco Test", artistKo: "김보겸", titleKo: "장식 실험", referenceX: 692, images: bogyeomImages, pairImages: true },
  { artist: "Hyeyoung Kim", title: "Whatremains.kr", artistKo: "김혜영", titleKo: "남은 글자", referenceX: 818, url: "https://whatremains.kr/" },
  {
    artist: "Jeongeun Park", title: "Eyeverse", artistKo: "박정은", titleKo: "띠용", referenceX: 944,
    url: "https://youtube.com/shorts/1_kTwYEz2ec?feature=share",
    embedUrl: "https://www.youtube-nocookie.com/embed/1_kTwYEz2ec",
  },
  { artist: "Seoyeong Son", title: "Notation", artistKo: "손서영", titleKo: "Notation", referenceX: 1070, images: seoyeongImages },
  { artist: "Suegyeong Syn", title: "Division & Recombination of Cells", artistKo: "신수경", titleKo: "세포의 분열과 재결합", images: numberedImages("suegyeong", 16, 1748, 2400), cropInset: 90 },
  { artist: "Seungbin Yang", title: "Deep Fried Image", artistKo: "양승빈", titleKo: "열화된 이미지", images: numberedImages("seungbin", 16, 1711, 2400) },
  { artist: "Eunsang Lee&Yoomin Jun", title: "Buddha's Palm", artistKo: "이은상&전유민", titleKo: "여래신장", images: eunsangYoominImages },
  { artist: "Jaerin Lee", title: "How much human", artistKo: "이재린", titleKo: "How much human", images: numberedImages("jaerin", 16, 1711, 2400), cropInset: 27 },
  { artist: "Hyunseo Chin", title: "Whole human catalog", artistKo: "진현서", titleKo: "Whole human catalog", images: hyunseoImages },
  { artist: "Dux Choi", title: "Wire", artistKo: "최덕수", titleKo: "전선", images: numberedImages("dux", 15, 1697, 2400) },
];

const masthead = document.querySelector(".masthead");
const homeLink = masthead.querySelector(".masthead-home");
const gallery = document.querySelector(".gallery");
const track = document.querySelector(".track");
const preview = document.querySelector(".preview");
const previewTitle = preview.querySelector("h2");
const previewContent = preview.querySelector(".preview-content");
const externalLink = preview.querySelector("a");
const closePreview = preview.querySelector(".preview-close");
const imageViewer = document.querySelector("#image-viewer");
const exhibitMode = document.body.classList.contains("exhibit");
const svgNamespace = "http://www.w3.org/2000/svg";
const mobileLayout = window.matchMedia("(max-width: 680px), (max-aspect-ratio: 3/4), (pointer: coarse) and (max-height: 520px)");
const mobilePreviewDelay = 320;
const horizontalWheelPause = 160;
let activeRibbon = null;
let lastClosedRibbon = null;
let previewTimer = null;
let horizontalWheelUntil = 0;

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

  button.setAttribute("aria-controls", preview.id);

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
    ${project.referenceOpen ? `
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

    // Keep 17 px per glyph and use 8 px for each space in the vertical label.
    const lines = Array.from(value, character => ({
      character,
      advance: character === " " ? 8 : 17,
    }));
    const edge = Number(label.dataset.edge);
    let top = field === "titleKo" ? edge - lines.reduce((total, { advance }) => total + advance, 0) : edge;
    for (const { character, advance } of lines) {
      if (character !== " ") {
        const line = document.createElementNS(svgNamespace, "tspan");
        line.setAttribute("x", "25");
        line.setAttribute("y", top + advance / 2);
        line.textContent = character;
        label.append(line);
      }
      top += advance;
    }
  }
  button.addEventListener("click", () => toggleRibbon(button, project));
  return button;
}

function makeSpread(earlier, later, alt) {
  const earlierHalf = earlier.width / earlier.height / 2;
  const laterHalf = later.width / later.height / 2;
  // A slight overlap prevents a light seam where the two SVG viewports meet.
  const overlap = Math.min(earlierHalf, laterHalf, 0.0025);
  const spread = document.createElementNS(svgNamespace, "svg");
  spread.setAttribute("viewBox", `0 0 ${earlierHalf + laterHalf} 1`);
  spread.setAttribute("role", "img");
  spread.setAttribute("aria-label", alt);
  spread.classList.add("image-spread");

  for (const [photo, halfWidth, x, cropStart, drawWidth] of [
    [earlier, earlierHalf, 0, earlierHalf, earlierHalf],
    [later, laterHalf, earlierHalf - overlap, 0, laterHalf + overlap],
  ]) {
    const half = document.createElementNS(svgNamespace, "svg");
    half.setAttribute("x", x);
    half.setAttribute("width", drawWidth);
    half.setAttribute("height", 1);
    half.setAttribute("viewBox", `${cropStart} 0 ${halfWidth} 1`);
    half.setAttribute("preserveAspectRatio", "none");

    const image = document.createElementNS(svgNamespace, "image");
    image.setAttribute("href", photo.src);
    image.setAttribute("width", halfWidth * 2);
    image.setAttribute("height", 1);
    half.append(image);
    spread.append(half);
  }
  return spread;
}

function makeCroppedImage(photo, inset, alt) {
  const crop = document.createElementNS(svgNamespace, "svg");
  crop.setAttribute("viewBox", `${inset} ${inset} ${photo.width - 2 * inset} ${photo.height - 2 * inset}`);
  crop.setAttribute("role", "img");
  crop.setAttribute("aria-label", alt);
  crop.classList.add("image-crop");

  const image = document.createElementNS(svgNamespace, "image");
  image.setAttribute("href", photo.src);
  image.setAttribute("width", photo.width);
  image.setAttribute("height", photo.height);
  crop.append(image);
  return crop;
}

function makeImageViewer(project) {
  const photos = project.images ?? [];
  if (!photos.length) {
    const message = document.createElement("p");
    message.className = "preview-empty";
    message.textContent = "아직 등록된 이미지가 없습니다.";
    return message;
  }

  const slides = [];
  for (const [index, photo] of photos.entries()) {
    slides.push(photo);
    const nextPhoto = photos[index + 1];
    if (project.pairImages && index % 2 === 0 && nextPhoto) {
      slides.push({
        halves: [photo, nextPhoto],
        alt: `${project.titleKo} – ${index + 1}번 오른쪽과 ${index + 2}번 왼쪽`,
      });
    }
  }

  const viewer = imageViewer.content.firstElementChild.cloneNode(true);
  const frame = viewer.querySelector(".image-frame");
  const previous = viewer.querySelector(".image-previous");
  const next = viewer.querySelector(".image-next");
  const position = viewer.querySelector("output");
  let index = 0;
  let swipeStart = null;
  function resizePanel(ratio) {
    if (!Number.isFinite(ratio) || ratio <= 0) return;
    const previousRatio = Number(preview.style.getPropertyValue("--image-ratio"));
    if (Math.abs(ratio - previousRatio) < 0.000001) return;
    preview.style.setProperty("--image-ratio", ratio);
    if (activeRibbon && !preview.hidden && !mobileLayout.matches) alignRibbon(activeRibbon);
  }

  function showImage(offset = 0) {
    index = (index + offset + slides.length) % slides.length;
    const slide = slides[index];
    const alt = slide.alt ?? `${project.titleKo} – ${slide.page ?? index + 1}번 이미지`;
    if (slide.halves) {
      const spread = makeSpread(...slide.halves, alt);
      frame.replaceChildren(spread);
      resizePanel(spread.viewBox.baseVal.width / spread.viewBox.baseVal.height);
    } else if (project.cropInset) {
      const crop = makeCroppedImage(slide, project.cropInset, alt);
      frame.replaceChildren(crop);
      resizePanel(crop.viewBox.baseVal.width / crop.viewBox.baseVal.height);
    } else {
      const image = document.createElement("img");
      image.alt = alt;
      image.draggable = false;
      if (slide.width && slide.height) {
        image.width = slide.width;
        image.height = slide.height;
      }
      image.addEventListener("load", () => {
        if (!image.isConnected) return;
        resizePanel(image.naturalWidth / image.naturalHeight);
      }, { once: true });
      image.src = slide.src;
      frame.replaceChildren(image);
      resizePanel(slide.width / slide.height);
    }
    position.textContent = `${slides.length}장 중 ${index + 1}번째 이미지`;
  }

  previous.hidden = next.hidden = slides.length === 1;
  if (slides.length > 1) {
    viewer.tabIndex = 0;
    previous.addEventListener("click", () => showImage(-1));
    next.addEventListener("click", () => showImage(1));
    viewer.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      showImage(event.key === "ArrowLeft" ? -1 : 1);
    });
    viewer.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.pointerType === "mouse" || event.target.closest("button")) return;
      swipeStart = { x: event.clientX, y: event.clientY };
    });
    viewer.addEventListener("pointerup", event => {
      if (!event.isPrimary || !swipeStart) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        requestAnimationFrame(() => {
          if (viewer.isConnected) showImage(dx > 0 ? -1 : 1);
        });
      }
    });
    viewer.addEventListener("pointercancel", () => { swipeStart = null; });
  }
  showImage();
  return viewer;
}

function alignRibbon(ribbon) {
  track.style.removeProperty("--alignment-space");
  const galleryLeft = gallery.getBoundingClientRect().left;
  const gutter = parseFloat(getComputedStyle(track).paddingInlineStart);
  const target = gallery.scrollLeft + ribbon.getBoundingClientRect().left - galleryLeft - gutter;
  const extra = Math.ceil(target - (gallery.scrollWidth - gallery.clientWidth));
  if (activeRibbon === ribbon && extra > 0) track.style.setProperty("--alignment-space", `${extra}px`);
  gallery.scrollLeft = target;
}

function placePreview(ribbon) {
  const modal = mobileLayout.matches;
  const parent = modal ? document.body : ribbon.parentElement;
  const moved = preview.parentElement !== parent;
  if (moved) parent.append(preview);
  masthead.inert = modal;
  gallery.inert = modal;
  if (modal) {
    preview.setAttribute("role", "dialog");
    preview.setAttribute("aria-modal", "true");
  } else {
    preview.removeAttribute("role");
    preview.removeAttribute("aria-modal");
  }
  return moved && modal;
}

function collapseRibbon({ align = true, restoreFocus = false } = {}) {
  if (!activeRibbon) return;

  const button = activeRibbon;
  const wasVisible = !preview.hidden;
  window.clearTimeout(previewTimer);
  previewTimer = null;
  activeRibbon = null;
  button.setAttribute("aria-expanded", "false");
  preview.hidden = true;
  masthead.inert = false;
  gallery.inert = false;
  preview.style.removeProperty("--image-ratio");
  if (exhibitMode && wasVisible) {
    document.dispatchEvent(new CustomEvent("exhibit-preview-change", { detail: null }));
  }
  previewContent.replaceChildren();
  if (align) {
    if (wasVisible) {
      lastClosedRibbon = button;
      button.classList.add("ribbon-recent");
    }
    alignRibbon(button);
  }
  if (restoreFocus) button.focus({ preventScroll: true });
}

function toggleRibbon(button, project) {
  if (activeRibbon === button) {
    collapseRibbon();
    return;
  }

  collapseRibbon({ align: false });
  lastClosedRibbon?.classList.remove("ribbon-recent");
  lastClosedRibbon = null;
  activeRibbon = button;
  button.setAttribute("aria-expanded", "true");

  if (!mobileLayout.matches) {
    showPreview(button, project);
    return;
  }

  alignRibbon(button);
  previewTimer = window.setTimeout(() => {
    previewTimer = null;
    if (activeRibbon === button) showPreview(button, project);
  }, mobilePreviewDelay);
}

function showPreview(button, project) {
  placePreview(button);

  previewTitle.textContent = project.titleKo;
  if (externalLink) {
    externalLink.hidden = !project.url;
    if (project.url) externalLink.href = project.url;
    else externalLink.removeAttribute("href");
  }
  preview.classList.toggle("preview-images", !project.url && Boolean(project.images?.length));
  let frame = null;
  if (project.url) {
    frame = document.createElement("iframe");
    const address = new URL(project.embedUrl ?? project.url);
    frame.title = `${project.artistKo} · ${project.titleKo}`;
    if (exhibitMode) {
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
      if (address.hostname === "www.youtube-nocookie.com") {
        frame.dataset.exhibitVideo = "youtube";
        address.searchParams.set("enablejsapi", "1");
        address.searchParams.set("origin", window.location.origin);
        address.searchParams.set("playsinline", "1");
        address.searchParams.set("fs", "0");
        frame.allow = "encrypted-media";
      }
    } else {
      frame.allowFullscreen = Boolean(project.embedUrl);
    }
    frame.src = address.href;
    previewContent.append(frame);
  } else {
    previewContent.append(makeImageViewer(project));
  }

  preview.hidden = false;
  alignRibbon(button);
  if (exhibitMode) document.dispatchEvent(new CustomEvent("exhibit-preview-change", { detail: frame }));
  if (mobileLayout.matches) closePreview.focus({ preventScroll: true });
}

for (const project of projects) {
  const item = document.createElement("li");
  item.className = "project";
  item.append(makeRibbon(project));
  track.append(item);
}

// Let the browser handle horizontal gestures and their momentum.
gallery.addEventListener("wheel", event => {
  if (event.ctrlKey || event.shiftKey || preview.contains(event.target)) return;
  const now = performance.now();
  if (event.deltaX) {
    horizontalWheelUntil = now + horizontalWheelPause;
    return;
  }
  if (!event.deltaY || (!mobileLayout.matches && now < horizontalWheelUntil)) return;

  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
  gallery.scrollLeft += event.deltaY * unit;
  event.preventDefault();
}, { passive: false });

closePreview.addEventListener("click", () => collapseRibbon({ restoreFocus: true }));
function resetGallery() {
  const restoreFocus = preview.contains(document.activeElement);
  collapseRibbon({ align: false });
  lastClosedRibbon?.classList.remove("ribbon-recent");
  lastClosedRibbon = null;
  track.style.removeProperty("--alignment-space");
  gallery.scrollLeft = 0;
  if (restoreFocus) homeLink.focus({ preventScroll: true });
}

homeLink.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  resetGallery();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && activeRibbon) collapseRibbon({ restoreFocus: true });
});
window.addEventListener("resize", () => {
  if (!activeRibbon) return;
  if (preview.hidden) {
    alignRibbon(activeRibbon);
    return;
  }
  const focusClose = placePreview(activeRibbon);
  alignRibbon(activeRibbon);
  if (focusClose) closePreview.focus({ preventScroll: true });
});
