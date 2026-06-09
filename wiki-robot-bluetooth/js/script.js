const storageKeys = {
  log: "robotBluetoothWiki.bitacora",
  task: "robotBluetoothWiki.task."
};

const taskInputs = Array.from(document.querySelectorAll(".task"));
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const bitacora = document.getElementById("bitacoraTexto");
const clearLogBtn = document.getElementById("clearLogBtn");
const copyLogBtn = document.getElementById("copyLogBtn");
const topBtn = document.getElementById("topBtn");
const sections = Array.from(document.querySelectorAll(".searchable"));
const navLinks = Array.from(document.querySelectorAll(".sidebar-nav a"));

function updateProgress() {
  const completed = taskInputs.filter((task) => task.checked).length;
  const total = taskInputs.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  if (progressBar) {
    progressBar.style.width = `${percent}%`;
    progressBar.textContent = `${percent}%`;
    progressBar.setAttribute("aria-valuenow", String(percent));
  }

  if (progressText) {
    progressText.textContent = `${completed} de ${total} tareas completadas`;
  }
}

taskInputs.forEach((task, index) => {
  task.checked = localStorage.getItem(`${storageKeys.task}${index}`) === "true";
  task.addEventListener("change", () => {
    localStorage.setItem(`${storageKeys.task}${index}`, String(task.checked));
    updateProgress();
  });
});

updateProgress();

if (bitacora) {
  bitacora.value = localStorage.getItem(storageKeys.log) || "";
  bitacora.addEventListener("input", () => {
    localStorage.setItem(storageKeys.log, bitacora.value);
  });
}

if (clearLogBtn && bitacora) {
  clearLogBtn.addEventListener("click", () => {
    bitacora.value = "";
    localStorage.removeItem(storageKeys.log);
  });
}

if (copyLogBtn && bitacora) {
  copyLogBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(bitacora.value);
      copyLogBtn.innerHTML = '<i class="bi bi-check2"></i> Copiado';
      setTimeout(() => {
        copyLogBtn.innerHTML = '<i class="bi bi-clipboard"></i> Copiar';
      }, 1400);
    } catch {
      bitacora.select();
      document.execCommand("copy");
    }
  });
}

function runSearch(value) {
  const query = value.trim().toLowerCase();

  sections.forEach((section) => {
    const matches = !query || section.innerText.toLowerCase().includes(query);
    section.classList.toggle("search-hidden", !matches);
  });
}

["searchInput", "mobileSearchInput"].forEach((id) => {
  const input = document.getElementById(id);
  if (!input) return;

  input.addEventListener("input", () => {
    runSearch(input.value);
    const otherInput = document.getElementById(id === "searchInput" ? "mobileSearchInput" : "searchInput");
    if (otherInput && otherInput.value !== input.value) {
      otherInput.value = input.value;
    }
  });
});

function updateActiveNav() {
  const visibleSections = sections.filter((section) => !section.classList.contains("search-hidden"));
  const current = visibleSections
    .filter((section) => section.getBoundingClientRect().top <= 120)
    .pop();

  navLinks.forEach((link) => {
    link.classList.toggle("active", current && link.getAttribute("href") === `#${current.id}`);
  });

  if (topBtn) {
    topBtn.style.display = window.scrollY > 450 ? "inline-flex" : "none";
  }
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);
updateActiveNav();

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const openCanvas = document.querySelector(".offcanvas.show");
    if (!openCanvas || !window.bootstrap) return;
    window.bootstrap.Offcanvas.getInstance(openCanvas)?.hide();
  });
});

if (topBtn) {
  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
