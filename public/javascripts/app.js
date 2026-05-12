const state = {
  viewMode: 'all',
  viewQuery: '',
  selectedProduct: ''
};

const elements = {
  status: document.querySelector('#status'),
  searchForm: document.querySelector('#search-form'),
  searchInput: document.querySelector('#search-input'),
  showAllButton: document.querySelector('#show-all-btn'),
  insertForm: document.querySelector('#insert-form'),
  insertDate: document.querySelector('#insert-date'),
  insertProduct: document.querySelector('#insert-product'),
  insertPrice: document.querySelector('#insert-price'),
  resultsTitle: document.querySelector('#results-title'),
  resultsMeta: document.querySelector('#results-meta'),
  resultsBody: document.querySelector('#results-body'),
  productPills: document.querySelector('#product-pills'),
  historyTitle: document.querySelector('#history-title'),
  historyMeta: document.querySelector('#history-meta'),
  historyBody: document.querySelector('#history-body'),
  trendChart: document.querySelector('#trend-chart'),
  trendEmpty: document.querySelector('#trend-empty')
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function setStatus(message, tone = 'success') {
  elements.status.textContent = message;
  elements.status.classList.remove('success', 'warning', 'error');
  if (tone === 'success') {
    elements.status.classList.add('success');
  } else if (tone === 'warning') {
    elements.status.classList.add('warning');
  } else if (tone === 'error') {
    elements.status.classList.add('error');
  }
}

function sortRows(rows) {
  return [...rows].sort((left, right) => {
    const leftDate = Number(left.date);
    const rightDate = Number(right.date);

    if (leftDate !== rightDate) {
      return leftDate - rightDate;
    }

    return Number(left.id ?? 0) - Number(right.id ?? 0);
  });
}

function uniqueProducts(rows) {
  return [...new Set(rows.map((row) => row.product))];
}

function renderPills(products) {
  elements.productPills.innerHTML = products.length
    ? products
        .map((product) => `<button class="pill" type="button" data-product="${escapeHtml(product)}">${escapeHtml(product)}</button>`)
        .join('')
    : '<span class="muted">沒有可切換的品項。</span>';
}

function renderResults(rows, title) {
  elements.resultsTitle.textContent = title;
  elements.resultsMeta.textContent = `${rows.length} 筆資料`;

  if (!rows.length) {
    elements.resultsBody.innerHTML = '<tr><td colspan="4" class="muted">沒有找到符合條件的資料。</td></tr>';
    elements.productPills.innerHTML = '<span class="muted">沒有相符的品項。</span>';
    return;
  }

  elements.resultsBody.innerHTML = rows
    .map(
      (row) => `
        <tr>
          <td>${escapeHtml(row.date)}</td>
          <td>${escapeHtml(row.product)}</td>
          <td>${escapeHtml(row.price)}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="mini-button" data-action="trend" data-product="${escapeHtml(row.product)}">趨勢</button>
              <button type="button" class="mini-button mini-button-danger" data-action="delete" data-id="${escapeHtml(row.id)}" data-product="${escapeHtml(row.product)}">刪除</button>
            </div>
          </td>
        </tr>
      `
    )
    .join('');

  renderPills(uniqueProducts(rows));
}

function clearHistory(message) {
  elements.historyTitle.textContent = '價格變化';
  elements.historyMeta.textContent = '';
  elements.historyBody.innerHTML = '<tr><td colspan="3" class="muted">請先搜尋或點選品項查看價格變化。</td></tr>';
  elements.trendChart.innerHTML = '';
  elements.trendEmpty.textContent = message;
  elements.trendEmpty.style.display = 'block';
}

function renderHistory(product, rows) {
  const sortedRows = sortRows(rows);
  elements.historyTitle.textContent = `${product} 的價格變化`;
  elements.historyMeta.textContent = `${sortedRows.length} 筆歷史資料`;

  if (!sortedRows.length) {
    elements.historyBody.innerHTML = '<tr><td colspan="3" class="muted">目前沒有這個品項的歷史資料。</td></tr>';
    clearHistory('沒有可顯示的價格走勢。');
    return;
  }

  elements.historyBody.innerHTML = sortedRows
    .map(
      (row) => `
        <tr>
          <td>${escapeHtml(row.date)}</td>
          <td>${escapeHtml(row.product)}</td>
          <td>${escapeHtml(row.price)}</td>
        </tr>
      `
    )
    .join('');

  renderTrendChart(product, sortedRows);
}

function renderTrendChart(product, rows) {
  const sortedRows = sortRows(rows);

  if (!sortedRows.length) {
    elements.trendChart.innerHTML = '';
    elements.trendEmpty.textContent = '沒有可顯示的價格走勢。';
    elements.trendEmpty.style.display = 'block';
    return;
  }

  const prices = sortedRows.map((row) => Number(row.price));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const width = 720;
  const height = 260;
  const padding = { top: 24, right: 24, bottom: 44, left: 54 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const span = Math.max(maxPrice - minPrice, 1);
  const xStep = sortedRows.length > 1 ? innerWidth / (sortedRows.length - 1) : 0;

  const points = sortedRows.map((row, index) => {
    const x = sortedRows.length > 1 ? padding.left + xStep * index : width / 2;
    const value = Number(row.price);
    const y = padding.top + innerHeight - ((value - minPrice) / span) * innerHeight;
    return { x, y, label: row.date, price: value };
  });

  const linePoints = points.map((point) => `${point.x},${point.y}`).join(' ');
  const minLabelY = padding.top + innerHeight + 18;

  elements.trendEmpty.style.display = 'none';
  elements.trendChart.innerHTML = `
    <rect x="0" y="0" width="720" height="260" rx="20" fill="transparent"></rect>
    <line x1="${padding.left}" y1="${padding.top + innerHeight}" x2="${width - padding.right}" y2="${padding.top + innerHeight}" stroke="rgba(31, 91, 66, 0.2)" stroke-width="2"></line>
    <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + innerHeight}" stroke="rgba(31, 91, 66, 0.2)" stroke-width="2"></line>
    <polyline points="${linePoints}" fill="none" stroke="#1f5b42" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${points
      .map(
        (point) => `
          <circle cx="${point.x}" cy="${point.y}" r="5.5" fill="#ffffff" stroke="#1f5b42" stroke-width="3"></circle>
          <text x="${point.x}" y="${point.y - 12}" text-anchor="middle" fill="#184734" font-size="12" font-weight="700">${point.price}</text>
          <text x="${point.x}" y="${minLabelY}" text-anchor="middle" fill="#64706a" font-size="12">${escapeHtml(point.label)}</text>
        `
      )
      .join('')}
    <text x="18" y="24" fill="#184734" font-size="16" font-weight="700">${escapeHtml(product)}</text>
    <text x="18" y="44" fill="#64706a" font-size="12">價格範圍 ${minPrice} - ${maxPrice}</text>
  `;
}

function updateViewState(mode, query = '') {
  state.viewMode = mode;
  state.viewQuery = query;
}

async function fetchJSON(url, options) {
  const response = await fetch(url, options);
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof body === 'string' ? body : body?.error || 'Request failed';
    throw new Error(message);
  }

  return body;
}

async function fetchText(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || 'Request failed');
  }

  return text;
}

async function showAllDrinks({ silent = false } = {}) {
  updateViewState('all');
  if (!silent) {
    setStatus('載入 2026 全部飲料資料中...', 'warning');
  }

  const rows = sortRows(await fetchJSON('/api/product'));
  renderResults(rows, '2026 目前可售飲料');
  clearHistory('顯示全部清單時，請點選任一列的「趨勢」。');

  if (!silent) {
    setStatus(`已載入 ${rows.length} 筆 2026 資料`, 'success');
  }
}

async function loadHistory(product, { silent = false } = {}) {
  state.selectedProduct = product;

  if (!silent) {
    setStatus(`載入 ${product} 的價格變化中...`, 'warning');
  }

  const rows = sortRows(await fetchJSON(`/api?product=${encodeURIComponent(product)}`));
  renderHistory(product, rows);

  if (!silent) {
    setStatus(`已顯示 ${product} 的歷史資料`, 'success');
  }
}

async function runExactSearch(query, { silent = false } = {}) {
  updateViewState('exact', query);

  if (!silent) {
    setStatus(`搜尋「${query}」中...`, 'warning');
  }

  const rows = sortRows(await fetchJSON(`/api?product=${encodeURIComponent(query)}`));
  renderResults(rows, `精準搜尋：${query}`);

  if (rows.length) {
    await loadHistory(rows[0].product, { silent: true });
    if (!silent) {
      setStatus(`找到 ${rows.length} 筆「${query}」資料`, 'success');
    }
  } else {
    state.selectedProduct = '';
    clearHistory('沒有找到相同品名的歷史資料。');
    if (!silent) {
      setStatus(`沒有找到「${query}」`, 'warning');
    }
  }
}

async function runFuzzySearch(query, { silent = false } = {}) {
  updateViewState('fuzzy', query);

  if (!silent) {
    setStatus(`模糊搜尋「${query}」中...`, 'warning');
  }

  const rows = sortRows(await fetchJSON(`/api/search?product=${encodeURIComponent(query)}`));
  renderResults(rows, `模糊搜尋：${query}`);

  if (rows.length) {
    const products = uniqueProducts(rows);
    await loadHistory(products[0], { silent: true });
    if (!silent) {
      setStatus(`找到 ${rows.length} 筆相符資料，已顯示第一個品項的趨勢`, 'success');
    }
  } else {
    state.selectedProduct = '';
    clearHistory('沒有符合條件的品項。');
    if (!silent) {
      setStatus(`沒有找到包含「${query}」的資料`, 'warning');
    }
  }
}

async function refreshCurrentView() {
  if (state.viewMode === 'exact') {
    await runExactSearch(state.viewQuery, { silent: true });
    return;
  }

  if (state.viewMode === 'fuzzy') {
    await runFuzzySearch(state.viewQuery, { silent: true });
    return;
  }

  await showAllDrinks({ silent: true });
}

async function insertDrink(event) {
  event.preventDefault();

  const date = elements.insertDate.value.trim();
  const product = elements.insertProduct.value.trim();
  const price = Number(elements.insertPrice.value);

  if (!date || !product || Number.isNaN(price)) {
    setStatus('請完整填寫年份、商品與價格。', 'warning');
    return;
  }

  setStatus('正在新增飲料資料...', 'warning');

  try {
    const message = await fetchText('/api/insert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ date, product, price })
    });

    setStatus(message, 'success');
    elements.insertForm.reset();
    elements.insertDate.focus();
    await refreshCurrentView();
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

async function deleteDrink(id, product) {
  const confirmed = window.confirm(`確定要刪除「${product}」這筆資料嗎？`);
  if (!confirmed) {
    return;
  }

  setStatus(`正在刪除「${product}」...`, 'warning');

  try {
    const message = await fetchText(`/api/delete/${id}`, {
      method: 'DELETE'
    });

    setStatus(message, 'success');

    if (state.selectedProduct === product) {
      await loadHistory(product, { silent: true });
    }

    await refreshCurrentView();
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

elements.searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = elements.searchInput.value.trim();
  const mode = event.submitter?.dataset.mode || 'exact';

  if (!query) {
    setStatus('請先輸入飲料名稱。', 'warning');
    return;
  }

  try {
    if (mode === 'fuzzy') {
      await runFuzzySearch(query);
    } else {
      await runExactSearch(query);
    }
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

elements.showAllButton.addEventListener('click', async () => {
  try {
    await showAllDrinks();
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

elements.insertForm.addEventListener('submit', insertDrink);

elements.productPills.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-product]');
  if (!button) {
    return;
  }

  try {
    await loadHistory(button.dataset.product);
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

elements.resultsBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const action = button.dataset.action;

  try {
    if (action === 'trend') {
      await loadHistory(button.dataset.product);
      return;
    }

    if (action === 'delete') {
      await deleteDrink(button.dataset.id, button.dataset.product);
    }
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

elements.searchInput.focus();

showAllDrinks().catch((error) => {
  setStatus(error.message, 'error');
});