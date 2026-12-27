const COLORS = ["#f2e2b8", "#e2b15a", "#d06a32", "#c81d25", "#6d1016"];
const MISSING_COLOR = "#5c564f";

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
};

function money(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "Missing";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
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

function colorFor(value, values) {
  if (value === null || value === undefined) return MISSING_COLOR;
  const present = values.filter((item) => item !== null && item !== undefined);
  if (!present.length) return MISSING_COLOR;
  const min = Math.min(...present);
  const max = Math.max(...present);
  if (max === min) return COLORS[2];
  const t = (value - min) / (max - min);
  const index = Math.min(COLORS.length - 1, Math.floor(t * COLORS.length));
  return COLORS[index];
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

function renderLegend(values) {
  const present = values.filter((item) => item !== null);
  const legend = document.getElementById("legend");
  if (!present.length) {
    legend.innerHTML = "<span style='background:#5c564f;color:#f3eadb'>No published values</span>";
    return;
  }
  const min = Math.min(...present);
  const max = Math.max(...present);
  legend.innerHTML = COLORS.map((color, index) => {
    const start = min + ((max - min) * index) / COLORS.length;
    const dark = index >= 3 ? " dark" : "";
    return `<span class="${dark.trim()}" style="background:${color}">${money(start)}</span>`;
  }).join("");
}

function styleFeature(feature) {
  const barrio = feature.properties.barrio;
  const values = state.land.barrio_catalog.map((item) => currentValue(item.id));
  const selected = state.selected.includes(barrio);
  return {
    color: selected ? "#f0c14b" : "#1a100e",
    weight: selected ? 3 : 1,
    fillColor: colorFor(currentValue(barrio), values),
    fillOpacity: 0.86,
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
      const sampleText = sample === null ? "" : ` · n=${sample}`;
      layer.setTooltipContent(`${barrioName(barrio)}: ${money(value)}${sampleText}`);
    });
  }
  renderLegend(state.land.barrio_catalog.map((item) => currentValue(item.id)));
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
      borderColor: ["#c81d25", "#c8962e", "#f3eadb", "#7aa2c8", "#d06a32"][index % 5],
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
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#f3eadb" } } },
      scales: {
        x: { ticks: { color: "#d9cbb8" }, grid: { color: "#3a2a24" } },
        y: { ticks: { color: "#d9cbb8" }, grid: { color: "#3a2a24" } },
      },
    },
  });
  }

  const sampleCanvas = document.getElementById("sample-chart");
  if (state.sampleChart) state.sampleChart.destroy();
  if (state.series === "land") {
    const sampleSets = selectedOrCity().map((barrio, index) => ({
      label: barrio === "CABA" ? "City listings" : `${barrioName(barrio)} listings`,
      data: landSeriesFor(barrio).map((row) => row.n),
      backgroundColor: ["#c81d25", "#c8962e", "#f3eadb", "#7aa2c8"][index % 4],
    }));
    state.sampleChart = new Chart(sampleCanvas, {
      type: "bar",
      data: { labels: state.land.official_years, datasets: sampleSets },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: "#f3eadb" } } },
        scales: {
          x: { ticks: { color: "#d9cbb8" }, grid: { color: "#3a2a24" } },
          y: { ticks: { color: "#d9cbb8" }, grid: { color: "#3a2a24" } },
        },
      },
    });
    document.getElementById("chart-note").textContent =
      "Gaps stay empty when a barrio has no published land listings that year.";
  } else {
    sampleCanvas.hidden = true;
    document.getElementById("sample-note").hidden = false;
    document.getElementById("chart-note").textContent =
      "IDECBA publishes the apartment average and marks thin samples as missing. Listing counts are not in this table.";
  }
  if (state.series === "land") {
    sampleCanvas.hidden = false;
    document.getElementById("sample-note").hidden = true;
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
      ["Citywide listings", String(city.n_listings)],
    ];
    state.selected.forEach((barrio) => {
      const row = landRow(barrio, state.year);
      rows.push([barrioName(barrio), row ? `${money(row[priceField()])} · n=${row.n_listings}` : "Missing"]);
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
            return series && series.n !== null ? series.n : "—";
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

function renderContext() {
  const root = document.getElementById("context-cards");
  root.innerHTML = state.context.land_context
    .map((item) => {
      const figures = Object.entries(item.figures)
        .map(([key, value]) => {
          const real = item.real_figures && item.real_figures[key];
          const shown =
            state.basis === "real" && real !== undefined
              ? `${money(real)} <span class="note">(${money(value)} nominal)</span>`
              : typeof value === "number"
                ? String(value)
                : value;
          return `<li><strong>${key.replaceAll("_", " ")}</strong>: ${shown}</li>`;
        })
        .join("");
      return `<article class="context-card">
        <h3>${item.source}</h3>
        <p>${item.date}. ${item.unit}.</p>
        <p>${item.methodology}</p>
        <ul>${figures}</ul>
        <p>${item.limitations}</p>
        <p>${item.cpi_label || ""}</p>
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
  syncControls();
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
