const textarea   = document.getElementById('codeInput');
const lineNums   = document.getElementById('lineNumbers');
const charCount  = document.getElementById('charCount');
const reviewBtn  = document.getElementById('reviewBtn');
const clearBtn   = document.getElementById('clearBtn');
const langSelect = document.getElementById('language');

const placeholderState = document.getElementById('placeholderState');
const loadingState     = document.getElementById('loadingState');
const resultContent    = document.getElementById('resultContent');
const errorState       = document.getElementById('errorState');
const errorText        = document.getElementById('errorText');

// --- Line numbers & char counter ---
function updateEditor() {
  const lines = textarea.value.split('\n').length;
  lineNums.textContent = Array.from({length: lines}, (_, i) => i + 1).join('\n');
  charCount.textContent = textarea.value.length;
  charCount.style.color = textarea.value.length > 9000 ? 'var(--critical)' : '';
}

textarea.addEventListener('input', updateEditor);
textarea.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = textarea.selectionStart;
    textarea.value = textarea.value.substring(0, s) + '  ' + textarea.value.substring(textarea.selectionEnd);
    textarea.selectionStart = textarea.selectionEnd = s + 2;
    updateEditor();
  }
});

textarea.addEventListener('scroll', () => {
  lineNums.scrollTop = textarea.scrollTop;
});

// --- Clear ---
clearBtn.addEventListener('click', () => {
  textarea.value = '';
  updateEditor();
  showState('placeholder');
});

// --- Review ---
reviewBtn.addEventListener('click', async () => {
  const code = textarea.value.trim();
  if (!code) {
    textarea.focus();
    return;
  }

  reviewBtn.disabled = true;
  showState('loading');

  try {
    const res = await fetch('/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, language: langSelect.value })
    });

    const data = await res.json();

    if (data.error) {
      showError(data.error);
    } else {
      renderResult(data);
    }
  } catch (err) {
    showError('Błąd połączenia z serwerem: ' + err.message);
  } finally {
    reviewBtn.disabled = false;
  }
});

// --- State management ---
function showState(state) {
  placeholderState.style.display = 'none';
  loadingState.style.display     = 'none';
  resultContent.style.display    = 'none';
  errorState.style.display       = 'none';

  if (state === 'placeholder') placeholderState.style.display = 'flex';
  if (state === 'loading')     loadingState.style.display     = 'flex';
  if (state === 'result')      resultContent.style.display    = 'flex';
  if (state === 'error')       errorState.style.display       = 'flex';
}

function showError(msg) {
  errorText.textContent = msg;
  showState('error');
}

// --- Render result ---
function renderResult(data) {
  // Score
  const score = Math.min(10, Math.max(1, Number(data.score) || 0));
  const scoreEl = document.getElementById('scoreValue');
  scoreEl.textContent = score;
  scoreEl.style.color = score >= 7 ? 'var(--success)' : score >= 4 ? 'var(--warning)' : 'var(--critical)';

  setTimeout(() => {
    document.getElementById('scoreBar').style.width = (score * 10) + '%';
    document.getElementById('scoreBar').style.background =
      score >= 7 ? 'var(--success)' : score >= 4 ? 'var(--warning)' : 'var(--critical)';
  }, 100);

  document.getElementById('summaryText').textContent = data.summary || '—';

  // Issues
  const issues = data.issues || [];
  document.getElementById('issueCount').textContent = issues.length;
  const issuesList = document.getElementById('issuesList');
  issuesList.innerHTML = '';

  if (issues.length === 0) {
    issuesList.innerHTML = '<div class="no-items">Brak wykrytych problemów 🎉</div>';
  } else {
    issues.forEach((issue, i) => {
      const el = document.createElement('div');
      el.className = `issue-item ${issue.severity || 'info'}`;
      el.style.animationDelay = `${i * 0.07}s`;
      el.innerHTML = `
        <div class="issue-severity">${severityLabel(issue.severity)}</div>
        <div class="issue-title">${esc(issue.title || '')}</div>
        <div class="issue-desc">${esc(issue.description || '')}</div>
        ${issue.line_hint ? `<div class="issue-line">${esc(issue.line_hint)}</div>` : ''}
      `;
      issuesList.appendChild(el);
    });
  }

  // Positives
  const positives = data.positives || [];
  const positivesList = document.getElementById('positivesList');
  positivesList.innerHTML = '';

  if (positives.length === 0) {
    positivesList.innerHTML = '<div class="no-items">Brak wykrytych zalet</div>';
  } else {
    positives.forEach((p, i) => {
      const el = document.createElement('div');
      el.className = 'positive-item';
      el.style.animationDelay = `${i * 0.07}s`;
      el.textContent = p;
      positivesList.appendChild(el);
    });
  }

  // Suggestions
  const suggestions = data.suggestions || [];
  const suggestionsList = document.getElementById('suggestionsList');
  suggestionsList.innerHTML = '';

  if (suggestions.length === 0) {
    suggestionsList.innerHTML = '<div class="no-items">Brak sugestii poprawek</div>';
  } else {
    suggestions.forEach((s, i) => {
      const el = document.createElement('div');
      el.className = 'suggestion-item';
      el.style.animationDelay = `${i * 0.07}s`;
      el.innerHTML = `
        <div class="suggestion-title">${esc(s.title || '')}</div>
        <div class="code-diff">
          <div class="code-block before">
            <div class="code-block-label">PRZED</div>
            <pre>${esc(s.before || '')}</pre>
          </div>
          <div class="code-block after">
            <div class="code-block-label">PO</div>
            <pre>${esc(s.after || '')}</pre>
          </div>
        </div>
      `;
      suggestionsList.appendChild(el);
    });
  }

  showState('result');
}

function severityLabel(s) {
  return { critical: '🔴 KRYTYCZNY', warning: '🟡 OSTRZEŻENIE', info: '🔵 INFO' }[s] || s;
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Init
updateEditor();
