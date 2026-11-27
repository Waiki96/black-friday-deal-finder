// Bargain Radar — rendering. Turns the deals in data.js into HTML.
// Every deal card shows the product, its store, the sale price, the usual
// price, the discount, the store link, when the price was checked, and the
// "is it really a deal" signal with its evidence.

function money(n) {
  const text = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return "$" + text.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

function signalLabel(signal) {
  if (signal === "new-low") return "New low";
  if (signal === "strong") return "Strong deal";
  if (signal === "good") return "Good deal";
  return "Routine sale";
}

function checkedLine(deal) {
  const when = deal.checked.slice(0, 10) + " " + deal.checked.slice(11, 16) + " UTC";
  return "Checked " + when + " · " + deal.source;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  return (
    '<article class="card signal-' + deal.signal + '">' +
    '<div class="card-top"><span class="store">' + deal.store + '</span>' +
    '<span class="category">' + deal.category + '</span></div>' +
    '<h3><a href="#/deal/' + deal.id + '">' + deal.title + '</a></h3>' +
    '<div class="prices"><span class="price">' + money(deal.price) + '</span>' +
    '<span class="was">' + money(deal.was) + '</span>' +
    '<span class="pct">-' + pct + '%</span></div>' +
    '<p class="verdict"><span class="badge">' + signalLabel(deal.signal) + '</span> ' +
    deal.signalWhy + '</p>' +
    '<div class="card-foot"><a class="buy" href="' + deal.url + '" target="_blank" rel="noopener">View at ' +
    deal.store + ' ↗</a></div>' +
    '<p class="checked">' + checkedLine(deal) + '</p>' +
    '</article>'
  );
}

function dealRows(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deals match those filters. ' +
      '<a href="#/">Clear the filters</a> and try again.</p>';
  }
  return '<div class="grid">' + deals.map(dealCard).join("") + '</div>';
}

function alsoAt(deal) {
  if (!deal.also || deal.also.length === 0) return "";
  const rows = deal.also.map(function (a) {
    return "<li>" + a.store + " — <strong>" + money(a.price) + "</strong></li>";
  }).join("");
  return '<section class="also"><h2>Same product, other stores</h2><ul>' + rows + '</ul></section>';
}

function dealPage(deal) {
  const pct = discountPct(deal);
  return (
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<article class="detail signal-' + deal.signal + '">' +
    '<div class="card-top"><span class="store">' + deal.store + '</span>' +
    '<span class="category">' + deal.category + '</span></div>' +
    '<h2>' + deal.title + '</h2>' +
    '<div class="prices big"><span class="price">' + money(deal.price) + '</span>' +
    '<span class="was">' + money(deal.was) + '</span>' +
    '<span class="pct">-' + pct + '%</span></div>' +
    '<p class="save">You save ' + money(deal.was - deal.price) + '.</p>' +
    '<p class="verdict"><span class="badge">' + signalLabel(deal.signal) + '</span> ' +
    deal.signalWhy + '</p>' +
    '<p><a class="buy big" href="' + deal.url + '" target="_blank" rel="noopener">View at ' +
    deal.store + ' ↗</a></p>' +
    '<p class="checked">' + checkedLine(deal) + '</p>' +
    alsoAt(deal) +
    '</article>'
  );
}

function missingPage() {
  return '<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>';
}
