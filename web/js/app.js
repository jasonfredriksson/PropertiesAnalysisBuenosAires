const COLORS = ["#1d2bff", "#00c2ff", "#b6ff3b", "#ffe600", "#ff2bd6"];
const MISSING_COLOR = "#3a4168";
const CHART_COLORS = ["#ff2bd6", "#00e7ff", "#ffe600", "#b6ff3b", "#7d8cff"];

const FIGURE_LABELS = {
  caba_listings: "CABA listings",
  caba_mean_usd_per_m2: "CABA mean",
  caba_change_2006_2026_pct: "CABA change, 2006–2026",
  north_2016_usd_per_m2: "North, 2016",
  north_2026_usd_per_m2: "North, 2026",
  north_change_2016_2026_pct: "North change, 2016–2026",
  south_2016_usd_per_m2: "South, 2016",
  south_2026_usd_per_m2: "South, 2026",
  south_change_2016_2026_pct: "South change, 2016–2026",
  north_south_ratio_2026: "North / south ratio, 2026",
  mean_usd_per_m2: "Mean asking price",
  mean_lot_usd: "Mean lot price",
  change_vs_october_2026_pct: "Change versus October 2026",
  change_vs_january_2026_pct: "Change versus January 2026",
  change_vs_november_2025_pct: "Change versus November 2025",
  "2024_mean_incidencia": "2024 mean incidencia",
  "2024_n": "2024 sample",
  "2024_palermo": "Palermo, 2024",
  "2024_villa_lugano": "Villa Lugano, 2024",
  "2025_n": "2025 sample",
  "2025_note": "2025 note",
  "2026_mean_incidencia": "2026 mean incidencia",
  "2026_prior_year_mean_incidencia": "Prior-year mean incidencia",
  "2026_n": "2026 sample",
  "2026_change_pct": "2026 change",
  "2026_belgrano": "Belgrano, 2026",
  "2026_recoleta": "Recoleta, 2026",
  "2026_chacarita": "Chacarita, 2026",
  "2026_colegiales": "Colegiales, 2026",
  listings: "Listings",
  barrios_with_value: "Barrios with a published value",
  city_median_usd_per_m2_lot: "City median, USD per m² of lot",
  city_median_incidencia: "City median incidencia",
};

const state = {
  land: null,
  apartments: null,
  context: null,
  geo: null,
  basis: "nominal",
  series: "land",
  year: 2020,
  quarterKey: "2026-2",
  selected: [],
  compareMode: false,
  map: null,
  layer: null,
  priceChart: null,
  sampleChart: null,
  breaks: [],
};

function money(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "Missing";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function count(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function percent(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}%`;
}

function priceField() {
  return state.basis === "real" ? "mean_usd_per_m2_real" : "mean_usd_per_m2";
}

function apartmentPriceField() {
  return state.basis === "real" ? "usd_per_m2_real" : "usd_per_m2";
}

function barrioName(id) {
  const item = state.land.barrio_catalog.find((row) => row.id === id);
  return item ? item.name : id;
}

function landRow(barrio, year) {
  return state.land.barrios.find((row) => row.barrio === barrio && row.year === year) || null;
}

function apartmentRow(barrio, year, quarter, seriesId = "2_ambientes_usados") {
  return (
    state.apartments.series.find(
      (row) =>
        row.series_id === seriesId &&
        row.barrio === barrio &&
        row.year === year &&
        row.quarter === quarter
    ) || null
  );
}

function currentValue(barrio) {
  if (state.series === "land") {
    const row = landRow(barrio, state.year);
    return row ? row[priceField()] : null;
  }
  const [year, quarter] = state.quarterKey.split("-").map(Number);
  const row = apartmentRow(barrio, year, quarter);
  if (!row || row.usd_per_m2 === null) return null;
  return row[apartmentPriceField()];
}

function currentSample(barrio) {
  if (state.series !== "land") return null;
  const row = landRow(barrio, state.year);
  return row ? row.n_listings : null;
}

function seriesValues() {
  if (state.series === "land") {
    return state.land.barrios
      .map((row) => row[priceField()])
      .filter((value) => value !== null && value !== undefined);
  }
  return state.apartments.series
    .filter(
      (row) =>
        row.series_id === "2_ambientes_usados" &&
        row.barrio !== "CABA" &&
        row.usd_per_m2 !== null
    )
    .map((row) => row[apartmentPriceField()]);
}

function quantile(sorted, p) {
  if (!sorted.length) return null;
  const index = (sorted.length - 1) * p;
  const low = Math.floor(index);
  const high = Math.ceil(index);
  if (low === high) return sorted[low];
  return sorted[low] + (sorted[high] - sorted[low]) * (index - low);
}

function fixedBreaks() {
  const sorted = seriesValues().slice().sort((a, b) => a - b);
  return [0.2, 0.4, 0.6, 0.8].map((p) => quantile(sorted, p));
}

function colorFor(value) {
  if (value === null || value === undefined) return MISSING_COLOR;
  const index = state.breaks.findIndex((edge) => value <= edge);
  return COLORS[index === -1 ? COLORS.length - 1 : index];
}

function setSelection(barrio, additive, restoreListFocus) {
  const add = additive || state.compareMode;
  if (!add) {
    state.selected = [barrio];
  } else if (state.selected.includes(barrio)) {
    state.selected = state.selected.filter((item) => item !== barrio);
  } else {
    state.selected = [...state.selected, barrio];
  }
  render(restoreListFocus ? barrio : null);
}

function renderLegend() {
  const legend = document.getElementById("legend");
  if (!state.breaks.length) {
    legend.innerHTML = "<span class='light' style='background:#3a4168'>No published values</span>";
    return;
  }
  const edges = [null, ...state.breaks, null];
  legend.innerHTML = COLORS.map((color, index) => {
    const start = index === 0 ? "under" : money(edges[index]);
    const end = index === COLORS.length - 1 ? "and up" : money(edges[index + 1]);
    const label = index === 0 ? `${end} or less` : index === COLORS.length - 1 ? `${start} ${end}` : `${start}–${end}`;
    const tone = index === 0 ? " light" : " dark";
    return `<span class="${tone.trim()}" style="background:${color}">${label}</span>`;
  }).join("") + `<span class="light" style="background:${MISSING_COLOR}">Missing</span>`;
}

function styleFeature(feature) {
  const barrio = feature.properties.barrio;
  const selected = state.selected.includes(barrio);
  return {
    color: selected ? "#ffffff" : "#05060d",
    weight: selected ? 4 : 1,
    fillColor: colorFor(currentValue(barrio)),
    fillOpacity: 0.88,
  };
}

function renderMap() {
  if (!state.layer) {
    state.layer = L.geoJSON(state.geo, {
      style: styleFeature,
      onEachFeature(feature, layer) {
        const barrio = feature.properties.barrio;
        layer.bindTooltip(barrioName(barrio));
        layer.on("click", (event) => {
          setSelection(barrio, event.originalEvent.shiftKey, false);
        });
        layer.on("add", () => {
          const path = layer.getElement && layer.getElement();
          if (path) {
            path.setAttribute("tabindex", "-1");
            path.setAttribute("role", "button");
            path.setAttribute("aria-label", barrioName(barrio));
            path.addEventListener("keydown", (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setSelection(barrio, event.shiftKey, false);
              }
            });
          }
        });
      },
    }).addTo(state.map);
    state.map.fitBounds(state.layer.getBounds(), { padding: [12, 12] });
  } else {
    state.layer.setStyle(styleFeature);
    state.layer.eachLayer((layer) => {
      const barrio = layer.feature.properties.barrio;
      const value = currentValue(barrio);
      const sample = currentSample(barrio);
      const sampleText = sample === null ? "" : ` · n=${count(sample)}`;
      layer.setTooltipContent(`${barrioName(barrio)}: ${money(value)}${sampleText}`);
    });
  }
  renderLegend();
}

function renderList(focusBarrio) {
  const query = document.getElementById("barrio-search").value.trim().toLowerCase();
  const list = document.getElementById("barrio-list");
  const activeId = focusBarrio || document.activeElement?.dataset?.barrio;
  list.innerHTML = "";
  state.land.barrio_catalog
    .filter((item) => item.name.toLowerCase().includes(query) || item.id.toLowerCase().includes(query))
    .forEach((item) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.barrio = item.id;
      button.dataset.testid = `barrio-${item.id}`;
      button.setAttribute("aria-pressed", state.selected.includes(item.id) ? "true" : "false");
      const value = currentValue(item.id);
      button.textContent = `${item.name} · ${money(value)}`;
      button.addEventListener("click", (event) =>
        setSelection(item.id, event.shiftKey || event.metaKey || event.ctrlKey, true)
      );
      li.appendChild(button);
      list.appendChild(li);
    });
  if (activeId) {
    const restore = list.querySelector(`[data-barrio="${activeId}"]`);
    if (restore) restore.focus();
  }
}

function selectedOrCity() {
  return state.selected.length ? state.selected : ["CABA"];
}

function landSeriesFor(barrio) {
  if (barrio === "CABA") {
    return state.land.citywide.map((row) => ({
      year: row.year,
      value: row[priceField()],
      n: row.n_listings,
    }));
  }
  return state.land.official_years.map((year) => {
    const row = landRow(barrio, year);
    return {
      year,
      value: row ? row[priceField()] : null,
      n: row ? row.n_listings : null,
    };
  });
}

function apartmentSeriesFor(barrio) {
  return state.apartments.series
    .filter((row) => row.series_id === "2_ambientes_usados" && row.barrio === barrio)
    .map((row) => ({
      year: row.year + (row.quarter - 1) / 4,
      label: `${row.year} Q${row.quarter}`,
      value: row.usd_per_m2 === null ? null : row[apartmentPriceField()],
    }));
}

function chartOptions() {
  return {
    responsive: true,
    plugins: { legend: { labels: { color: "#f7f8ff" } } },
    scales: {
      x: { ticks: { color: "#c5cbe6" }, grid: { color: "#2a3358" } },
      y: { ticks: { color: "#c5cbe6" }, grid: { color: "#2a3358" } },
    },
  };
}

function renderCharts() {
  const labels =
    state.series === "land"
      ? state.land.official_years
      : apartmentSeriesFor("CABA").map((row) => row.label);
  const datasets = selectedOrCity().map((barrio, index) => {
    const series =
      state.series === "land"
        ? landSeriesFor(barrio)
        : apartmentSeriesFor(barrio === "CABA" ? "CABA" : barrio);
    return {
      label: barrio === "CABA" ? "City of Buenos Aires" : barrioName(barrio),
      data: series.map((row) => row.value),
      borderColor: CHART_COLORS[index % CHART_COLORS.length],
      backgroundColor: "transparent",
      spanGaps: false,
      tension: 0.15,
    };
  });

  const priceCanvas = document.getElementById("price-chart");
  const emptyNote = document.getElementById("chart-empty");
  const hasValue = datasets.some((set) => set.data.some((value) => value !== null && value !== undefined));
  emptyNote.hidden = hasValue;
  priceCanvas.hidden = !hasValue;
  if (state.priceChart) state.priceChart.destroy();
  if (!hasValue) {
    state.priceChart = null;
  } else {
    state.priceChart = new Chart(priceCanvas, {
      type: "line",
      data: { labels, datasets },
      options: chartOptions(),
    });
  }

  const sampleCanvas = document.getElementById("sample-chart");
  if (state.sampleChart) state.sampleChart.destroy();
  if (state.series === "land") {
    const sampleSets = selectedOrCity().map((barrio, index) => ({
      label: barrio === "CABA" ? "City listings" : `${barrioName(barrio)} listings`,
      data: landSeriesFor(barrio).map((row) => row.n),
      backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
    }));
    state.sampleChart = new Chart(sampleCanvas, {
      type: "bar",
      data: { labels: state.land.official_years, datasets: sampleSets },
      options: chartOptions(),
    });
    document.getElementById("chart-note").textContent =
      "Gaps stay empty when a barrio has no published land listings that year.";
    sampleCanvas.hidden = false;
    document.getElementById("sample-note").hidden = true;
  } else {
    sampleCanvas.hidden = true;
    document.getElementById("sample-note").hidden = false;
    document.getElementById("chart-note").textContent =
      "IDECBA publishes the apartment average and marks thin samples as missing. Listing counts are not in this table.";
  }
}

function renderSnapshot() {
  const snapshot = document.getElementById("snapshot");
  const basis = state.basis === "real" ? "November 2026 dollars" : "nominal USD";
  if (state.series === "land") {
    const city = state.land.citywide.find((row) => row.year === state.year);
    const rows = [
      ["Series", "Official land asking price"],
      ["Year", String(state.year)],
      ["Basis", basis],
      ["Citywide mean", money(city[priceField()])],
      ["Citywide listings", count(city.n_listings)],
    ];
    state.selected.forEach((barrio) => {
      const row = landRow(barrio, state.year);
      rows.push([
        barrioName(barrio),
        row ? `${money(row[priceField()])} · n=${count(row.n_listings)}` : "Missing",
      ]);
    });
    snapshot.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  } else {
    const [year, quarter] = state.quarterKey.split("-").map(Number);
    const city = apartmentRow("CABA", year, quarter);
    const rows = [
      ["Series", "IDECBA 2-ambiente used apartments"],
      ["Quarter", `${year} Q${quarter}`],
      ["Basis", basis],
      ["Citywide mean", city && city.usd_per_m2 !== null ? money(city[apartmentPriceField()]) : "Missing"],
    ];
    state.selected.forEach((barrio) => {
      const row = apartmentRow(barrio, year, quarter);
      rows.push([
        barrioName(barrio),
        row && row.usd_per_m2 !== null ? money(row[apartmentPriceField()]) : "Missing",
      ]);
    });
    snapshot.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  }
}

function renderTable() {
  const table = document.getElementById("compare-table");
  const names = selectedOrCity();
  if (state.series === "land") {
    table.tHead.innerHTML = `<tr><th>Year</th>${names
      .map((barrio) => `<th>${barrio === "CABA" ? "City" : barrioName(barrio)}</th>`)
      .join("")}<th>Sample</th></tr>`;
    table.tBodies[0].innerHTML = state.land.official_years
      .map((year) => {
        const cells = names.map((barrio) => {
          const series = landSeriesFor(barrio).find((row) => row.year === year);
          return `<td>${series && series.value !== null ? money(series.value) : "<span class='missing'>Missing</span>"}</td>`;
        });
        const sample = names
          .map((barrio) => {
            const series = landSeriesFor(barrio).find((row) => row.year === year);
            return series && series.n !== null ? count(series.n) : "—";
          })
          .join(" / ");
        return `<tr><td>${year}</td>${cells.join("")}<td>${sample}</td></tr>`;
      })
      .join("");
  } else {
    const labels = apartmentSeriesFor("CABA");
    table.tHead.innerHTML = `<tr><th>Quarter</th>${names
      .map((barrio) => `<th>${barrio === "CABA" ? "City" : barrioName(barrio)}</th>`)
      .join("")}</tr>`;
    table.tBodies[0].innerHTML = labels
      .map((item) => {
        const [year, quarter] = item.label.replace(" Q", "-").split("-").map(Number);
        const cells = names.map((barrio) => {
          const row = apartmentRow(barrio === "CABA" ? "CABA" : barrio, year, quarter);
          return `<td>${
            row && row.usd_per_m2 !== null ? money(row[apartmentPriceField()]) : "<span class='missing'>Missing</span>"
          }</td>`;
        });
        return `<tr><td>${item.label}</td>${cells.join("")}</tr>`;
      })
      .join("");
  }
}

function figureLabel(key) {
  return FIGURE_LABELS[key] || key.replaceAll("_", " ");
}

function formatFigure(key, value, real) {
  if (typeof value !== "number") return value;
  if (state.basis === "real" && real !== undefined) {
    return `${money(real)} <span class="note">(${money(value)} nominal)</span>`;
  }
  if (key.endsWith("_pct")) return percent(value);
  if (key.endsWith("_ratio_2026") || key.includes("ratio")) return `${value}×`;
  if (
    key.includes("listings") ||
    key.endsWith("_n") ||
    key === "listings" ||
    key === "barrios_with_value" ||
    key === "caba_listings"
  ) {
    return count(value);
  }
  if (key.includes("usd") || key.includes("incidencia") || key.includes("palermo") || key.includes("lugano") || key.includes("belgrano") || key.includes("recoleta") || key.includes("chacarita") || key.includes("colegiales") || key.includes("mean")) {
    return money(value);
  }
  return count(value);
}

function contextById(id) {
  return state.context.land_context.find((item) => item.id === id);
}

function shownPrice(item, key) {
  const nominal = item.figures[key];
  const real = item.real_figures && item.real_figures[key];
  if (state.basis === "real" && real !== undefined) {
    return `${money(real)}<em>${money(nominal)} nominal</em>`;
  }
  return money(nominal);
}

function renderLand2026() {
  const root = document.getElementById("land-2026-figures");
  const tejido = contextById("tejido_urbano_2026");
  const properati = contextById("properati_2026_11");
  const fmv = contextById("fmv_brokers_2026_12");
  const reporte = contextById("reporte_inmobiliario_incidencia");
  root.innerHTML = [
    {
      source: "Tejido Urbano, January 2026",
      value: shownPrice(tejido, "caba_mean_usd_per_m2"),
      unit: "City mean, USD per m² of land",
    },
    {
      source: "Properati, November 2026",
      value: shownPrice(properati, "mean_usd_per_m2"),
      unit: "City mean, USD per m² of land",
    },
    {
      source: "FMV Brokers, December 2026",
      value: shownPrice(fmv, "city_median_usd_per_m2_lot"),
      unit: "City median, USD per m² of lot",
    },
    {
      source: "Reporte Inmobiliario, June 2026",
      value: shownPrice(reporte, "2026_mean_incidencia"),
      unit: "City mean incidencia, USD per m² vendible",
    },
  ]
    .map(
      (card) => `<article class="land-2026-card">
        <span>${card.source}</span>
        <strong>${card.value}</strong>
        <em>${card.unit}</em>
      </article>`
    )
    .join("");
}

function renderContext() {
  const root = document.getElementById("context-cards");
  root.innerHTML = state.context.land_context
    .map((item) => {
      const figures = Object.entries(item.figures)
        .map(([key, value]) => {
          const real = item.real_figures && item.real_figures[key];
          return `<li><strong>${figureLabel(key)}</strong>: ${formatFigure(key, value, real)}</li>`;
        })
        .join("");
      const links = (item.urls || [])
        .map((url) => `<a href="${url}">${url}</a>`)
        .join("<br />");
      return `<article class="context-card">
        <h3>${item.source}</h3>
        <p>${item.date}. ${item.unit.replaceAll("m2", "m²")}.</p>
        <p>${item.methodology}</p>
        <ul>${figures}</ul>
        <p>${item.limitations}</p>
        <p>${item.cpi_label || ""}</p>
        <p>${links}</p>
      </article>`;
    })
    .join("");
}

function updateStatus() {
  const status = document.getElementById("selection-status");
  if (!state.selected.length) {
    status.textContent =
      state.series === "land"
        ? "No barrio selected. Showing the citywide land series."
        : "No barrio selected. Showing the citywide apartment series.";
    return;
  }
  status.textContent = `Selected: ${state.selected.map(barrioName).join(", ")}.`;
}

function syncControls() {
  const yearControl = document.querySelector(".year-control");
  const quarterControl = document.querySelector(".quarter-control");
  const slider = document.getElementById("year-slider");
  if (state.series === "land") {
    yearControl.hidden = false;
    quarterControl.hidden = true;
    slider.min = "2001";
    slider.max = "2020";
    slider.value = String(state.year);
    document.getElementById("year-label").textContent = String(state.year);
    document.getElementById("year-note").textContent =
      "Official land files end in 2020. Later years are not filled in.";
  } else {
    yearControl.hidden = true;
    quarterControl.hidden = false;
  }
}

function render(focusBarrio) {
  state.breaks = fixedBreaks();
  syncControls();
  renderLand2026();
  renderMap();
  renderList(focusBarrio);
  renderCharts();
  renderSnapshot();
  renderTable();
  renderContext();
  updateStatus();
}

function fillQuarterSelect() {
  const select = document.getElementById("quarter-select");
  const keys = [
    ...new Set(
      state.apartments.series
        .filter((row) => row.series_id === "2_ambientes_usados" && row.barrio === "CABA")
        .map((row) => `${row.year}-${row.quarter}`)
    ),
  ];
  select.innerHTML = keys
    .map((key) => {
      const [year, quarter] = key.split("-");
      return `<option value="${key}">${year} Q${quarter}</option>`;
    })
    .join("");
  select.value = state.quarterKey;
}

async function boot() {
  const [land, apartments, context, geo] = await Promise.all([
    fetch("data/land.json").then((response) => response.json()),
    fetch("data/apartments.json").then((response) => response.json()),
    fetch("data/context.json").then((response) => response.json()),
    fetch("data/barrios.geojson").then((response) => response.json()),
  ]);
  state.land = land;
  state.apartments = apartments;
  state.context = context;
  state.geo = geo;
  state.map = L.map("map", { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  }).addTo(state.map);

  document.querySelectorAll("input[name='dollar-basis']").forEach((input) => {
    input.addEventListener("change", () => {
      state.basis = input.value;
      render();
    });
  });
  document.querySelectorAll("input[name='map-series']").forEach((input) => {
    input.addEventListener("change", () => {
      state.series = input.value;
      render();
    });
  });
  document.getElementById("year-slider").addEventListener("input", (event) => {
    state.year = Number(event.target.value);
    render();
  });
  document.getElementById("quarter-select").addEventListener("change", (event) => {
    state.quarterKey = event.target.value;
    render();
  });
  document.getElementById("barrio-search").addEventListener("input", renderList);
  document.getElementById("clear-selection").addEventListener("click", () => {
    state.selected = [];
    render();
  });
  document.getElementById("compare-mode").addEventListener("change", (event) => {
    state.compareMode = event.target.checked;
  });
  fillQuarterSelect();
  render();
}

boot();
