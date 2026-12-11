document.addEventListener("DOMContentLoaded", () => {
  // --- INISIALISASI VARIABEL GLOBAL & STATE ---
  let currentCategory = "semua";
  let currentDifficulty = "semua";
  let currentLight = "semua";
  let searchQuery = "";
  let sortOrder = "default";

  // DOM Elements - Katalog
  const plantsGrid = document.getElementById("plants-grid");
  const resultsCount = document.getElementById("results-count");
  const searchInput = document.getElementById("search-input");
  const searchClearBtn = document.getElementById("search-clear-btn");
  const categoryPills = document.querySelectorAll(".category-pill");
  const filterDifficulty = document.getElementById("filter-difficulty");
  const filterLight = document.getElementById("filter-light");
  const sortSelect = document.getElementById("sort-select");

  // DOM Elements - Modal
  const modalOverlay = document.getElementById("plant-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalImg = document.getElementById("modal-img");
  const modalTitle = document.getElementById("modal-title");
  const modalScientific = document.getElementById("modal-scientific");
  const modalTagline = document.getElementById("modal-tagline");
  const modalPhilosophy = document.getElementById("modal-philosophy");
  const modalWatering = document.getElementById("modal-watering");
  const modalLight = document.getElementById("modal-light");
  const modalSoil = document.getElementById("modal-soil");
  const modalHumidity = document.getElementById("modal-humidity");
  const modalTroubleshoot = document.getElementById("modal-troubleshoot");
  const modalTabBtns = document.querySelectorAll(".modal-tab-btn");
  const modalTabPanes = document.querySelectorAll(".modal-tab-pane");

  // DOM Elements - Tema Dark/Light
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeIcon = document.getElementById("theme-icon");

  // DOM Elements - Navigasi Mobile
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const navLinks = document.getElementById("nav-links");

  // DOM Elements - Toast & Back to Top
  const toast = document.getElementById("toast-notification");
  const toastMsg = document.getElementById("toast-message");
  const backToTopBtn = document.getElementById("back-to-top");

  // DOM Elements - Quote of the Day
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteShuffleBtn = document.getElementById("quote-shuffle-btn");

  /*1. SISTEM TEMA GELAP / TERANG (DARK MODE) */
  const savedTheme = localStorage.getItem("florapedia_theme") || "light";
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const activeTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(activeTheme);
      localStorage.setItem("florapedia_theme", activeTheme);
      showToast(`Beralih ke mode ${activeTheme === "dark" ? "malam tropis" : "siang cerah"}`);
    });
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (themeIcon) themeIcon.textContent = "☀️";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeIcon) themeIcon.textContent = "🌙";
    }
  }

  /* 2. RENDERING KATALOG TANAMAN & PENYARINGAN (FILTER & SEARCH)*/
  function filterAndRenderPlants() {
    let filtered = plantsData.filter((plant) => {
      // Filter Kategori
      const matchesCategory = currentCategory === "semua" || plant.category === currentCategory;
      // Filter Tingkat Kesulitan
      const matchesDifficulty = currentDifficulty === "semua" || plant.difficulty === currentDifficulty;
      // Filter Kebutuhan Cahaya
      const matchesLight = currentLight === "semua" || plant.light === currentLight || plant.light === "semua";
      // Filter Pencarian Teks
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        plant.name.toLowerCase().includes(q) ||
        plant.scientificName.toLowerCase().includes(q) ||
        plant.summary.toLowerCase().includes(q) ||
        plant.philosophy.toLowerCase().includes(q);

      return matchesCategory && matchesDifficulty && matchesLight && matchesSearch;
    });

    // Pengurutan (Sorting)
    if (sortOrder === "name-asc") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === "name-desc") {
      filtered.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortOrder === "difficulty") {
      const order = { "sangat-mudah": 1, mudah: 2, menengah: 3, mahir: 4 };
      filtered.sort((a, b) => (order[a.difficulty] || 99) - (order[b.difficulty] || 99));
    }

    renderPlantsList(filtered, plantsGrid);

    // Update Counter Jumlah Hasil
    if (resultsCount) {
      resultsCount.textContent = `Menampilkan ${filtered.length} dari ${plantsData.length} tanaman`;
    }
  }

  function renderPlantsList(plantsArray, targetContainer) {
    if (!targetContainer) return;

    if (plantsArray.length === 0) {
      targetContainer.innerHTML = `
        <div class="empty-state">
          <h3>Tidak Ada Tanaman yang Cocok</h3>
          <p>Coba gunakan kata kunci lain atau ubah filter kategori pencarian Anda.</p>
          <button class="btn btn-primary" id="btn-reset-filter">Reset Filter</button>
        </div>
      `;
      const resetBtn = document.getElementById("btn-reset-filter");
      if (resetBtn) {
        resetBtn.addEventListener("click", resetAllFilters);
      }
      return;
    }

    targetContainer.innerHTML = plantsArray
      .map((plant) => {
        const difficultyClass = `badge-diff-${plant.difficulty}`;

        return `
          <article class="plant-card" data-id="${plant.id}">
            <div class="plant-card-media">
              <img
                src="${plant.image}"
                alt="${plant.name}"
                loading="lazy"
                onerror="this.onerror=null; this.src='med/plant-fallback.svg';"
              />
              <div class="plant-card-badges">
                <span class="badge-tag badge-category">${plant.categoryLabel}</span>
                <span class="badge-tag ${difficultyClass}">${plant.difficultyLabel}</span>
              </div>
            </div>
            
            <div class="plant-card-body">
              <h3 class="plant-card-name">${plant.name}</h3>
              <p class="plant-card-scientific">${plant.scientificName}</p>
              
              <div class="plant-philosophy-preview">
                <p><strong>Filosofi:</strong> ${plant.philosophy}</p>
              </div>

              <div class="plant-specs-row">
                <div class="spec-chip">
                  <span>☀️</span>
                  <span>${plant.lightLabel}</span>
                </div>
                <div class="spec-chip">
                  <span>💧</span>
                  <span>${plant.waterLabel}</span>
                </div>
              </div>

              
              <div class="plant-card-footer">
                <button class="btn-detail" data-detail-id="${plant.id}">
                  <span>Pelajari Filosofi & Rawat</span> ➔
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");


    attachCardListeners(targetContainer);
  }

  function attachCardListeners(container) {
    // Tombol Detail Modal
    const detailBtns = container.querySelectorAll("[data-detail-id]");
    detailBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-detail-id");
        openPlantModal(id);
      });
    });
  }

  function resetAllFilters() {
    currentCategory = "semua";
    currentDifficulty = "semua";
    currentLight = "semua";
    searchQuery = "";
    sortOrder = "default";

    if (searchInput) searchInput.value = "";
    if (searchClearBtn) searchClearBtn.style.display = "none";
    if (filterDifficulty) filterDifficulty.value = "semua";
    if (filterLight) filterLight.value = "semua";
    if (sortSelect) sortSelect.value = "default";

    categoryPills.forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-category") === "semua");
    });

    filterAndRenderPlants();
    showToast("Filter berhasil di-reset");
  }

 
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      if (searchClearBtn) {
        searchClearBtn.style.display = searchQuery.length > 0 ? "block" : "none";
      }
      filterAndRenderPlants();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchQuery = "";
      searchInput.value = "";
      searchClearBtn.style.display = "none";
      filterAndRenderPlants();
      searchInput.focus();
    });
  }

  categoryPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      categoryPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      currentCategory = pill.getAttribute("data-category");
      filterAndRenderPlants();
    });
  });


  if (filterDifficulty) {
    filterDifficulty.addEventListener("change", (e) => {
      currentDifficulty = e.target.value;
      filterAndRenderPlants();
    });
  }

  if (filterLight) {
    filterLight.addEventListener("change", (e) => {
      currentLight = e.target.value;
      filterAndRenderPlants();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      sortOrder = e.target.value;
      filterAndRenderPlants();
    });
  }

  


  function openPlantModal(plantId) {
    const plant = plantsData.find((p) => p.id === plantId);
    if (!plant || !modalOverlay) return;

    modalImg.src = plant.image;
    modalImg.alt = plant.name;
    modalTitle.textContent = plant.name;
    modalScientific.textContent = plant.scientificName;
    modalTagline.textContent = plant.tagline;

    modalPhilosophy.textContent = plant.philosophy;

    // Reset tab ke tab pertama (Filosofi)
    modalTabBtns.forEach((btn, idx) => btn.classList.toggle("active", idx === 0));
    modalTabPanes.forEach((pane, idx) => pane.classList.toggle("active", idx === 0));

    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden"; // Cegah scroll saat modal terbuka
  }

  function closePlantModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closePlantModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) {
        closePlantModal();
      }
    });
  }

  // Keyboard Escape untuk menutup modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay && modalOverlay.classList.contains("active")) {
      closePlantModal();
    }
  });

  // Tab Switching di dalam Modal
  modalTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");

      modalTabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      modalTabPanes.forEach((pane) => {
        pane.classList.toggle("active", pane.id === `tab-${targetTab}`);
      });
    });
  });


  let currentQuoteIndex = 0;
  function showQuote(index) {
    if (!quoteText || !quoteAuthor || plantQuotes.length === 0) return;
    const q = plantQuotes[index];
    quoteText.textContent = `“${q.quote}”`;
    quoteAuthor.textContent = `— ${q.author} (${q.plantRef})`;
  }

  if (quoteShuffleBtn) {
    quoteShuffleBtn.addEventListener("click", () => {
      currentQuoteIndex = (currentQuoteIndex + 1) % plantQuotes.length;
      showQuote(currentQuoteIndex);
    });
  }
  showQuote(currentQuoteIndex);


  let toastTimer;
  function showToast(message, duration = 3000) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, duration);
  }

  // Back to Top Button
  window.addEventListener("scroll", () => {
    if (!backToTopBtn) return;
    if (window.scrollY > 400) {
      backToTopBtn.classList.add("show");
    } else {
      backToTopBtn.classList.remove("show");
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // hmbr mobile
  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });

    // ttp nav
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
      });
    });
  }

  /* 5. FORM PEMESANAN TANAMAN (KATALOG) */
  function initOrderForm() {
    const orderForm = document.getElementById("pemesanan-form");
    if (!orderForm) return;

    const namaInput = document.getElementById("nama");
    const jenisSelect = document.getElementById("jenis");
    const ukuranSelect = document.getElementById("ukuran");
    const jumlahInput = document.getElementById("jumlah");
    const catatanInput = document.getElementById("catatan");

    const hasilNama = document.getElementById("hasil-nama");
    const hasilJenis = document.getElementById("hasil-jenis");
    const hasilUkuran = document.getElementById("hasil-ukuran");
    const hargaSatuanEl = document.getElementById("harga-satuan");
    const hasilJumlah = document.getElementById("hasil-jumlah");
    const totalEl = document.getElementById("total");
    const btnWhatsapp = document.getElementById("btn-whatsapp");

    const basePrices = {
      "Monstera Deliciosa": 85000,
      "Lidah Mertua": 35000,
      "Bambu Rejeki": 40000,
      "Melati Putih": 45000,
      "Anggrek Bulan": 120000,
      "Jade Plant": 50000,
      "Pucuk Merah": 30000,
      "Aglonema": 65000,
      "Pucuk Ungu": 35000,
      "Cabang Dara": 40000
    };

    const sizeMultipliers = {
      "Stekan": 0.6,
      "Polybag 25": 1.0,
      "Polybag 35": 1.5,
      "Karung 25": 2.2
    };

    const formatRupiah = (amount) =>
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
      }).format(amount);

    let lastOrder = null;

    function calculateOrder() {
      const nama = namaInput.value.trim();
      const jenis = jenisSelect.value;
      const ukuran = ukuranSelect.value;
      const jumlah = parseInt(jumlahInput.value, 10) || 0;
      const catatan = catatanInput ? catatanInput.value.trim() : "";

      if (!nama || !jenis || !ukuran || jumlah < 1) {
        return false;
      }

      const base = basePrices[jenis] || 40000;
      const multiplier = sizeMultipliers[ukuran] || 1.0;
      const hargaSatuan = Math.round((base * multiplier) / 1000) * 1000;
      const totalHarga = hargaSatuan * jumlah;

      hasilNama.textContent = nama;
      hasilJenis.textContent = jenis;
      hasilUkuran.textContent = ukuran;
      hargaSatuanEl.textContent = formatRupiah(hargaSatuan);
      hasilJumlah.textContent = `${jumlah} tanaman`;
      totalEl.textContent = formatRupiah(totalHarga);

      lastOrder = { nama, jenis, ukuran, jumlah, hargaSatuan, totalHarga, catatan };
      return true;
    }

    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (calculateOrder()) {
        showToast("Rincian pemesanan berhasil dihitung!");
      }
    });

    if (btnWhatsapp) {
      btnWhatsapp.addEventListener("click", () => {
        if (!lastOrder && !calculateOrder()) {
          showToast("Lengkapi form pemesanan terlebih dahulu");
          orderForm.reportValidity();
          return;
        }

        const lines = [
          "Halo Kang Maman Plants, saya ingin memesan tanaman:",
          `- Nama: ${lastOrder.nama}`,
          `- Tanaman: ${lastOrder.jenis}`,
          `- Ukuran: ${lastOrder.ukuran}`,
          `- Jumlah: ${lastOrder.jumlah} tanaman`,
          `- Harga Satuan: ${formatRupiah(lastOrder.hargaSatuan)}`,
          `- Total Harga: ${formatRupiah(lastOrder.totalHarga)}`
        ];
        if (lastOrder.catatan) {
          lines.push(`- Catatan: ${lastOrder.catatan}`);
        }

        const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      });
    }
  }

  // Inisialisasi tampilan awal
  filterAndRenderPlants();
  initOrderForm();
});