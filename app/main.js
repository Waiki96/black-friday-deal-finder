// Bargain Radar — boot, search, filters and sort.
// Hash routes: #/ is the board, #/deal/<id> is one deal.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

const app = document.getElementById("app");
const searchBox = document.getElementById("search");
const categoryBar = document.getElementById("categories");
const storePick = document.getElementById("store");
const discountPick = document.getElementById("discount");
const sortPick = document.getElementById("sort");
const countLine = document.getElementById("count");

const SIGNAL_RANK = { "new-low": 0, strong: 1, good: 2, routine: 3 };

const state = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "best"
};

function categories() {
  const seen = [];
  DEALS.forEach(function (d) {
    if (seen.indexOf(d.category) === -1) seen.push(d.category);
  });
  return ["All"].concat(seen.sort());
}

function stores() {
  const seen = [];
  DEALS.forEach(function (d) {
    if (seen.indexOf(d.store) === -1) seen.push(d.store);
  });
  return ["All"].concat(seen.sort());
}

function fillSelect(select, values) {
  select.innerHTML = values.map(function (v) {
    return '<option value="' + v + '">' + v + "</option>";
  }).join("");
}

function fillCategories() {
  categoryBar.innerHTML = categories().map(function (c) {
    const on = c === state.category ? ' aria-pressed="true" class="chip on"' : ' class="chip"';
    return '<button type="button"' + on + ' data-cat="' + c + '">' + c + "</button>";
  }).join("");
}

function matches(deal) {
  if (state.category !== "All" && deal.category !== state.category) return false;
  if (state.store !== "All" && deal.store !== state.store) return false;
  if (discountPct(deal) < state.minDiscount) return false;
  if (state.q) {
    const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
    if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
  }
  return true;
}

function sortDeals(list) {
  const copy = list.slice();
  if (state.sort === "best") {
    copy.sort(function (a, b) {
      const bySignal = SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal];
      if (bySignal !== 0) return bySignal;
      return discountPct(b) - discountPct(a);
    });
  } else if (state.sort === "discount") {
    copy.sort(function (a, b) { return discountPct(b) - discountPct(a); });
  } else if (state.sort === "low") {
    copy.sort(function (a, b) { return a.price - b.price; });
  } else if (state.sort === "high") {
    copy.sort(function (a, b) { return b.price - a.price; });
  } else if (state.sort === "az") {
    copy.sort(function (a, b) { return a.title.localeCompare(b.title); });
  }
  return copy;
}

function signalCounts() {
  const counts = { "new-low": 0, strong: 0, good: 0, routine: 0 };
  DEALS.forEach(function (d) { counts[d.signal] += 1; });
  return counts;
}

function renderBoard() {
  document.title = "Bargain Radar — Black Friday 2026";
  const shown = sortDeals(DEALS.filter(matches));
  const counts = signalCounts();
  countLine.textContent =
    shown.length + " of " + DEALS.length + " deals · " +
    counts["new-low"] + " new lows · " + counts.strong + " strong · " +
    counts.good + " good · " + counts.routine + " routine";
  app.innerHTML = dealRows(shown);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = DEALS.find(function (d) { return d.id === decodeURIComponent(match[1]); });
    document.title = (found ? found.title : "Not found") + " | Bargain Radar";
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

searchBox.addEventListener("input", function () {
  state.q = searchBox.value.trim();
  renderBoard();
});

categoryBar.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  state.category = btn.getAttribute("data-cat");
  fillCategories();
  renderBoard();
});

storePick.addEventListener("change", function () {
  state.store = storePick.value;
  renderBoard();
});

discountPick.addEventListener("change", function () {
  state.minDiscount = Number(discountPick.value);
  renderBoard();
});

sortPick.addEventListener("change", function () {
  state.sort = sortPick.value;
  renderBoard();
});

fillSelect(storePick, stores());
fillCategories();
window.addEventListener("hashchange", render);
render();
