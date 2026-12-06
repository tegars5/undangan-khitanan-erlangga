(function () {
  "use strict";

  const EVENT_START_ISO = "2026-12-26T09:00:00+07:00";
  const EVENT_END_ISO = "2026-12-26T15:00:00+07:00";
  const EVENT_TITLE = "Khitanan Erlangga Prabu Mubarak";
  const EVENT_LOCATION =
    "Jati Mulya, Kec. Sepatan Tim., Kab. Tangerang, Banten 15520";
  const EVENT_DESCRIPTION =
    "Undangan Khitanan Erlangga Prabu Mubarak, putra dari Bapak Dodi Wahyudi & Ibu Dhiah Yuliawati Indah Sari.";

  const invitation = document.getElementById("invitation");
  const openBtn = document.getElementById("openInvitationBtn");
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const autoScrollToggle = document.getElementById("autoScrollToggle");
  const toastEl = document.getElementById("toast");

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");
  const cdStatus = document.getElementById("countdownStatus");

  const calendarBtn = document.getElementById("calendarBtn");
  const calendarMenu = document.getElementById("calendarMenu");
  const gcalLink = document.getElementById("gcalLink");
  const icsDownloadBtn = document.getElementById("icsDownloadBtn");

  const guestBox = document.getElementById("guestBox");
  const guestName = document.getElementById("guestName");

  let toastTimer = null;
  let isOpened = false;

  function initGuestName() {
    const params = new URLSearchParams(window.location.search);
    const to = params.get("to") || params.get("kepada");
    if (to && to.trim()) {
      guestName.textContent = to.trim();
      guestBox.classList.remove("is-hidden");
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function setMusicState(isPlaying) {
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute(
      "aria-label",
      isPlaying ? "Jeda musik latar" : "Putar musik latar"
    );
  }

  function playMusic() {
    if (!bgMusic) return;
    bgMusic.loop = true;
    bgMusic.muted = false;
    bgMusic.volume = 1;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => setMusicState(true))
        .catch(() => setMusicState(false));
    } else {
      setMusicState(true);
    }
  }

  function setupContinuousMusic() {
    if (!bgMusic) return;
    bgMusic.addEventListener("ended", () => {
      bgMusic.currentTime = 0;
      playMusic();
    });
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      playMusic();
    } else {
      bgMusic.pause();
      setMusicState(false);
    }
  }

  const AUTO_SCROLL_PX_PER_SEC = 48;
  let autoScrollRaf = null;
  let autoScrollActive = false;
  let lastFrameTime = null;
  let scrollAccumulator = 0;

  function setAutoScrollState(active) {
    autoScrollActive = active;
    if (!autoScrollToggle) return;
    autoScrollToggle.classList.toggle("is-scrolling", active);
    autoScrollToggle.setAttribute(
      "aria-label",
      active ? "Jeda gulir otomatis" : "Aktifkan gulir otomatis"
    );
  }

  function stopAutoScroll(silent = true) {
    if (autoScrollRaf !== null) {
      window.cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
    lastFrameTime = null;
    scrollAccumulator = 0;
    if (autoScrollActive) {
      setAutoScrollState(false);
      if (!silent) {
        showToast("Gulir otomatis dijeda.");
      }
    }
  }

  function stepAutoScroll(timestamp) {
    if (!autoScrollActive) return;

    if (lastFrameTime === null) {
      lastFrameTime = timestamp;
    }

    const dtSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.1);
    lastFrameTime = timestamp;
    scrollAccumulator += AUTO_SCROLL_PX_PER_SEC * dtSeconds;

    if (scrollAccumulator >= 1) {
      const stepY = Math.floor(scrollAccumulator);
      scrollAccumulator -= stepY;
      window.scrollTo({
        top: window.scrollY + stepY,
        behavior: "instant",
      });
    }

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxScroll - 2) {
      stopAutoScroll(true);
      return;
    }

    autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
  }

  function startAutoScroll() {
    if (autoScrollActive) return;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxScroll - 4) {
      window.scrollTo({ top: invitation.offsetTop, behavior: "instant" });
    }

    setAutoScrollState(true);
    lastFrameTime = null;
    scrollAccumulator = 0;
    autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
  }

  function toggleAutoScroll() {
    if (autoScrollActive) {
      stopAutoScroll(false);
    } else {
      startAutoScroll();
      showToast("Gulir otomatis aktif.");
    }
  }

  function setupAutoScrollInterrupts() {
    const pauseOnUserScroll = () => {
      if (autoScrollActive) {
        stopAutoScroll(true);
      }
    };

    window.addEventListener("wheel", pauseOnUserScroll, { passive: true });
    window.addEventListener("touchstart", pauseOnUserScroll, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (
        ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End"].includes(
          e.code
        )
      ) {
        pauseOnUserScroll();
      }
    });
  }

  function openInvitation() {
    playMusic();

    if (!isOpened) {
      isOpened = true;
      document.body.classList.remove("is-locked");
      invitation.classList.remove("is-hidden");
      invitation.setAttribute("aria-hidden", "false");
      musicToggle.classList.remove("is-hidden");
      autoScrollToggle.classList.remove("is-hidden");
      initRevealObserver();
    }

    stopAutoScroll(true);
    invitation.scrollIntoView({ behavior: "smooth", block: "start" });

    window.setTimeout(() => {
      startAutoScroll();
    }, 850);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  let lastSecond = null;

  function triggerTick(el) {
    el.classList.remove("is-tick");
    void el.offsetWidth;
    el.classList.add("is-tick");
  }

  function updateCountdown() {
    const targetMs = new Date(EVENT_START_ISO).getTime();
    const nowMs = Date.now();
    const diff = targetMs - nowMs;

    if (diff <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMinutes.textContent = "00";
      cdSeconds.textContent = "00";
      cdStatus.textContent = "Acara khitanan telah tiba / berlangsung.";
      cdStatus.classList.remove("is-hidden");
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);

    if (lastSecond !== null && lastSecond !== seconds) {
      triggerTick(cdSeconds);
    }
    lastSecond = seconds;
  }

  function toUtcStamp(isoStr) {
    return new Date(isoStr)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  }

  function setupCalendar() {
    const startUtc = toUtcStamp(EVENT_START_ISO);
    const endUtc = toUtcStamp(EVENT_END_ISO);

    const gcalUrl = new URL("https://calendar.google.com/calendar/render");
    gcalUrl.searchParams.set("action", "TEMPLATE");
    gcalUrl.searchParams.set("text", EVENT_TITLE);
    gcalUrl.searchParams.set("dates", `${startUtc}/${endUtc}`);
    gcalUrl.searchParams.set("details", EVENT_DESCRIPTION);
    gcalUrl.searchParams.set("location", EVENT_LOCATION);
    gcalLink.href = gcalUrl.toString();

    calendarBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      calendarMenu.classList.toggle("is-hidden");
    });

    document.addEventListener("click", (e) => {
      if (!calendarMenu.classList.contains("is-hidden")) {
        if (!calendarMenu.contains(e.target) && e.target !== calendarBtn) {
          calendarMenu.classList.add("is-hidden");
        }
      }
    });

    icsDownloadBtn.addEventListener("click", () => {
      const icsLines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Undangan Khitanan//Erlangga Prabu Mubarak//ID",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:khitanan-erlangga-20261226@undangan-digital",
        `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
        `DTSTART:${startUtc}`,
        `DTEND:${endUtc}`,
        `SUMMARY:${EVENT_TITLE}`,
        `DESCRIPTION:${EVENT_DESCRIPTION}`,
        `LOCATION:${EVENT_LOCATION}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");

      const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "khitanan-erlangga-prabu-mubarak.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      calendarMenu.classList.add("is-hidden");
      showToast("File kalender (.ics) berhasil diunduh.");
    });
  }

  function setupCopyButtons() {
    const cards = document.querySelectorAll(".gift-card[data-copy]");
    cards.forEach((card) => {
      card.addEventListener("click", async () => {
        const value = card.getAttribute("data-copy");
        const bank = card.getAttribute("data-bank") || "Rekening";
        if (!value) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement("textarea");
            temp.value = value;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
          }
          showToast(`Nomor ${bank} (${value}) berhasil disalin!`);
        } catch {
          showToast(`Silakan salin manual: ${value}`);
        }
      });
    });
  }

  function initRevealObserver() {
    const targets = document.querySelectorAll(".reveal, .reveal-stagger");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -30px 0px", threshold: 0.06 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  initGuestName();
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  setupCalendar();
  setupCopyButtons();
  setupContinuousMusic();
  setupAutoScrollInterrupts();

  openBtn.addEventListener("click", openInvitation);
  musicToggle.addEventListener("click", toggleMusic);
  if (autoScrollToggle) {
    autoScrollToggle.addEventListener("click", toggleAutoScroll);
  }
})();
