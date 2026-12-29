(() => {
  const galleryIdleTime = 2 * 60 * 1000;
  const embeddedIdleTime = 5 * 60 * 1000;

  let idleTimer;
  let currentFrame = null;
  let videoPlayer = null;
  let videoPlaying = false;
  let youtubeApi;
  let wakeLock = null;
  let requestingWakeLock = false;

  function restartIdleTimer() {
    window.clearTimeout(idleTimer);
    if (document.hidden || videoPlaying) return;

    idleTimer = window.setTimeout(returnToStart, currentFrame ? embeddedIdleTime : galleryIdleTime);
  }

  function returnToStart() {
    resetGallery();
    window.clearTimeout(idleTimer);
  }

  async function keepScreenAwake() {
    if (!navigator.wakeLock || document.hidden || wakeLock || requestingWakeLock) return;

    requestingWakeLock = true;
    try {
      const lock = await navigator.wakeLock.request("screen");
      wakeLock = lock;
      lock.addEventListener("release", () => {
        if (wakeLock === lock) wakeLock = null;
      }, { once: true });
    } catch {
      // The iPad's Auto-Lock setting also applies when Wake Lock is unavailable.
    } finally {
      requestingWakeLock = false;
    }
  }

  function loadYouTubeApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!youtubeApi) {
      youtubeApi = new Promise((resolve, reject) => {
        window.onYouTubeIframeAPIReady = () => resolve(window.YT);
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.addEventListener("error", () => {
          script.remove();
          youtubeApi = null;
          reject(new Error("Unable to load the YouTube player API."));
        }, { once: true });
        document.head.append(script);
      });
    }
    return youtubeApi;
  }

  async function watchVideo(frame) {
    try {
      const api = await loadYouTubeApi();
      if (currentFrame !== frame) return;

      function updatePlayback(state) {
        if (currentFrame !== frame) return;
        videoPlaying = state === api.PlayerState.PLAYING || state === api.PlayerState.BUFFERING;
        restartIdleTimer();
      }

      videoPlayer = new api.Player(frame, {
        events: {
          onReady: event => updatePlayback(event.target.getPlayerState()),
          onStateChange: event => updatePlayback(event.data),
          onError: () => updatePlayback(null),
        },
      });
    } catch {
      // Use the embedded artwork timeout if playback events are unavailable.
    }
  }

  document.addEventListener("exhibit-preview-change", event => {
    const oldPlayer = videoPlayer;
    currentFrame = event.detail;
    videoPlayer = null;
    videoPlaying = false;
    oldPlayer?.destroy();
    restartIdleTimer();
    if (currentFrame?.dataset.exhibitVideo === "youtube") watchVideo(currentFrame);
  });

  for (const button of document.querySelectorAll("[data-exhibit-reset]")) {
    button.addEventListener("click", returnToStart);
  }

  for (const event of ["pointerdown", "keydown", "wheel", "scroll"]) {
    document.addEventListener(event, restartIdleTimer, { capture: true, passive: true });
  }

  window.addEventListener("blur", () => {
    if (!currentFrame) return;
    setTimeout(() => {
      if (currentFrame && document.activeElement === currentFrame) restartIdleTimer();
    }, 0);
  });

  document.addEventListener("visibilitychange", () => {
    restartIdleTimer();
    keepScreenAwake();
  });
  document.addEventListener("pointerdown", keepScreenAwake);
  window.addEventListener("pageshow", keepScreenAwake);
  keepScreenAwake();
})();
