document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const sections = document.querySelectorAll(".reveal");

  sections.forEach((el) => el.classList.add("js-hidden"));

  const reveal = (el) => {
    el.classList.remove("js-hidden");
    el.classList.add("js-visible");
    observer.unobserve(el);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) reveal(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
  );

  sections.forEach((el) => observer.observe(el));

  // Lompatan scroll melewati elemen tanpa memicu observer; elemen di dasar halaman juga
  // tak pernah melewati ambangnya.
  let ticking = false;
  const sweep = () => {
    ticking = false;
    const atEnd =
      Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2;

    sections.forEach((el) => {
      if (!el.classList.contains("js-hidden")) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || (atEnd && rect.top < window.innerHeight)) reveal(el);
    });
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sweep);
    },
    { passive: true }
  );

  // Posisi scroll yang dipulihkan browser tidak memicu event, jadi yang sudah di layar dibuka langsung.
  if (window.scrollY > 0) {
    sections.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) reveal(el);
    });
  }
}

// Easter egg: Dota 2
const dotaModal = document.getElementById("dota-modal");

if (dotaModal && typeof dotaModal.showModal === "function") {
  const copyBtn = dotaModal.querySelector("[data-dota-copy]");
  const copyLabel = dotaModal.querySelector("[data-dota-copy-label]");
  const status = dotaModal.querySelector(".dota-status");
  const friendId = document.getElementById("dota-id").textContent.trim();
  let resetTimer;

  const resetCopy = () => {
    clearTimeout(resetTimer);
    copyBtn.classList.remove("is-copied");
    copyLabel.textContent = "Copy ID";
    status.textContent = "";
  };

  document.querySelectorAll("[data-dota-open]").forEach((btn) =>
    btn.addEventListener("click", () => {
      resetCopy();
      dotaModal.showModal();
    })
  );

  dotaModal.querySelector("[data-dota-close]").addEventListener("click", () => dotaModal.close());

  // Klik di luar card (di backdrop) menutup modal
  dotaModal.addEventListener("click", (e) => {
    if (e.target === dotaModal) dotaModal.close();
  });

  const fallbackCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    dotaModal.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  };

  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(friendId);
      ok = true;
    } catch {
      ok = fallbackCopy(friendId);
    }

    clearTimeout(resetTimer);
    if (ok) {
      copyBtn.classList.add("is-copied");
      copyLabel.textContent = "Copied!";
      status.textContent = "Friend ID copied. See you in the lobby.";
    } else {
      status.textContent = "Copy failed. Select the ID above manually.";
    }
    resetTimer = setTimeout(resetCopy, 2400);
  });
} else if (dotaModal) {
  // Browser tanpa <dialog>: sembunyikan trigger agar tidak jadi tombol mati
  document.querySelectorAll("[data-dota-open]").forEach((btn) => (btn.hidden = true));
}
