// ─── UTILITY ───────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

// Password Toggle Logic
document.querySelectorAll('.password-toggle').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const targetId = btn.getAttribute('data-target');
    const input = document.getElementById(targetId);
    if (!input) return;
    
    if (input.type === 'password') {
      input.type = 'text';
      btn.innerHTML = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22"/></svg>`;
    } else {
      input.type = 'password';
      btn.innerHTML = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    }
  });
});
const show = (el, cls = 'show') => el && el.classList.add(cls);
const hide = (el, cls = 'show') => el && el.classList.remove(cls);

function setAlert(el, type, msg) {
  if (!el) return;
  el.className = `alert alert-${type} show`;
  el.innerHTML = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
    ${type === 'success'
      ? '<path d="M20 6L9 17l-5-5"/>'
      : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
  </svg> ${msg}`;
  el.style.display = 'flex';
}

function clearAlert(el) {
  if (!el) return;
  el.className = 'alert';
  el.style.display = 'none';
  el.innerHTML = '';
}

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

function setLoading(btn, loading, text = 'Loading...') {
  if (!btn) return;
  if (loading) {
    btn._origText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:7px">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
        style="animation:spin 0.8s linear infinite">
        <path d="M21 12a9 9 0 11-6.219-8.56"/>
      </svg>${text}</span>`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn._origText;
  }
}

const style = document.createElement('style');
style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
document.head.appendChild(style);

// ─── SIGNUP ─────────────────────────────────────────────────────────────────
const signupForm = $('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async e => {
    e.preventDefault();
    const alert = $('signupAlert');
    const btn = $('signupBtn');
    const usernameInput = $('su-username') || $('username');
    const passwordInput = $('su-password') || $('password');
    const username = usernameInput ? usernameInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    clearAlert(alert);

    if (!username || !password) {
      setAlert(alert, 'error', 'Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setAlert(alert, 'error', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(btn, true, 'Creating account...');

    try {
      const data = await post('/signup', { username, password });
      if (data.success) {
        setAlert(alert, 'success', 'Account created! Signing you in...');
        
        // If we're on the combined page, slide the panel
        const authContainer = document.getElementById('authContainer');
        if (authContainer) {
          setTimeout(() => {
            authContainer.classList.remove('active');
            setLoading(btn, false);
            // Pre-fill the login form with the newly created username
            const loginUser = $('username');
            if(loginUser && usernameInput) { loginUser.value = usernameInput.value; }
          }, 1400);
        } else {
          setTimeout(() => window.location.href = '/login', 1200);
        }
      } else {
        setAlert(alert, 'error', data.error || 'Signup failed.');
        setLoading(btn, false);
      }
    } catch {
      setAlert(alert, 'error', 'Network error. Try again.');
      setLoading(btn, false);
    }
  });
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
const loginForm = $('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const alert = $('loginAlert');
    const btn = $('loginBtn');
    const username = $('username').value.trim();
    const password = $('password').value;

    clearAlert(alert);

    if (!username || !password) {
      setAlert(alert, 'error', 'Please fill in all fields.');
      return;
    }

    setLoading(btn, true, 'Authenticating...');

    try {
      const data = await post('/login', { username, password });
      if (data.success) {
        setAlert(alert, 'success', 'Login successful. Redirecting...');
        setTimeout(() => window.location.href = data.redirect || '/dashboard', 800);
      } else {
        setAlert(alert, 'error', data.error || 'Invalid credentials.');
        setLoading(btn, false);
        $('password').value = '';
        $('password').focus();
      }
    } catch {
      setAlert(alert, 'error', 'Network error. Try again.');
      setLoading(btn, false);
    }
  });
}

// ─── HONEYPOT ADMIN LOGIN ─────────────────────────────────────────────────
const adminForm = $('adminForm');
if (adminForm) {
  let honeypotAttempts = 0;

  adminForm.addEventListener('submit', async e => {
    e.preventDefault();
    const alert = $('adminAlert');
    const btn = $('adminBtn');
    const username = $('username').value.trim();
    const password = $('password').value;

    clearAlert(alert);
    honeypotAttempts++;
    setLoading(btn, true, 'Verifying...');

    try {
      const data = await post('/admin-login', { username, password });

      setTimeout(() => {
        setLoading(btn, false);

        if (honeypotAttempts >= 3) {
          setAlert(alert, 'error', '⚠ Multiple failed attempts detected. This session has been flagged.');
        } else if (honeypotAttempts >= 2) {
          setAlert(alert, 'warning', 'Access denied. Warning: repeated attempts are being logged.');
        } else {
          setAlert(alert, 'error', data.error || 'Access denied. Invalid credentials.');
        }

        $('password').value = '';
      }, 900 + Math.random() * 400);

    } catch {
      setLoading(btn, false);
      setAlert(alert, 'error', 'Connection error. Try again.');
    }
  });
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────
if (document.getElementById('dashboardTable')) {
  let allLogs = [];
  let filterValue = 'all';
  let searchValue = '';

  const tableBody = $('tableBody');
  const searchInput = $('searchInput');
  const filterSelect = $('filterSelect');
  const alertBannerRed = $('alertBannerRed');
  const alertBannerAmber = $('alertBannerAmber');
  const statTotal = $('statTotal');
  const statHoneypot = $('statHoneypot');
  const statSuspicious = $('statSuspicious');
  const statHighly = $('statHighly');

  function renderTable(logs) {
    if (!tableBody) return;

    if (logs.length === 0) {
      tableBody.innerHTML = `
        <tr><td colspan="7" class="empty-state-cell">
          <div class="empty-state">
            <div class="empty-icon">🛡</div>
            <div class="empty-title">No threats detected</div>
            <div class="empty-text">System actively monitoring all activity</div>
          </div>
        </td></tr>`;
      return;
    }

    tableBody.innerHTML = logs.map(log => {
      const time = log.timestamp;

      const statusBadge = `<span class="badge badge-${log.status}">${
        log.status === 'highly_suspicious' ? '⚠ HIGH RISK' :
        log.status === 'suspicious' ? '⚡ SUSPICIOUS' : '✓ NORMAL'
      }</span>`;

      const typeBadge = log.type === 'honeypot'
        ? `<span class="badge badge-honeypot">🎯 Honeypot</span>`
        : log.type === 'suspicious'
        ? `<span class="badge badge-suspicious">⚡ Suspicious</span>`
        : `<span class="badge badge-normal" style="background:rgba(255,255,255,0.04);color:var(--text-dim);border-color:rgba(255,255,255,0.1)">Normal</span>`;

      const pwDisplay = log.type === 'honeypot'
        ? `<span class="td-mono" style="color:var(--red);opacity:0.8">${escHtml(log.password || '—')}</span>`
        : `<span class="td-mono" style="color:var(--text-muted)">${escHtml(log.password || '—')}</span>`;

      const flags = (log.flags || []).map(f =>
        `<span style="font-size:10px;color:var(--text-muted);font-family:'JetBrains Mono',monospace">${f}</span>`
      ).join(' ');

      return `<tr class="row-${log.status}">
        <td>${typeBadge}</td>
        <td class="td-username">${escHtml(log.username || '—')}</td>
        <td>${pwDisplay}</td>
        <td class="td-mono" style="color:var(--text-muted);font-size:11px">${escHtml(log.ip || '—')}</td>
        <td class="td-mono" style="font-size:11px;color:var(--text-muted)">${time}</td>
        <td>${flags || '<span style="font-size:11px;color:var(--text-muted)">—</span>'}</td>
        <td>${statusBadge}</td>
      </tr>`;
    }).join('');
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyFilters() {
    let logs = [...allLogs];

    if (filterValue !== 'all') {
      logs = logs.filter(l => l.status === filterValue || l.type === filterValue);
    }

    if (searchValue) {
      const q = searchValue.toLowerCase();
      logs = logs.filter(l =>
        (l.username || '').toLowerCase().includes(q) ||
        (l.ip || '').includes(q) ||
        (l.status || '').includes(q)
      );
    }

    renderTable(logs);
  }

  function updateAlerts(stats) {
    if (!alertBannerRed || !alertBannerAmber) return;

    if (stats.highly_suspicious > 0) {
      alertBannerRed.classList.add('show');
      alertBannerRed.querySelector('.alert-msg').textContent =
        `${stats.highly_suspicious} highly suspicious attempt${stats.highly_suspicious > 1 ? 's' : ''} detected — immediate review required.`;
    } else {
      alertBannerRed.classList.remove('show');
    }

    if (stats.suspicious > 0) {
      alertBannerAmber.classList.add('show');
      alertBannerAmber.querySelector('.alert-msg').textContent =
        `${stats.suspicious} suspicious login attempt${stats.suspicious > 1 ? 's' : ''} flagged in the current session.`;
    } else {
      alertBannerAmber.classList.remove('show');
    }
  }

  function animateValue(obj, end) {
    if (!obj) return;
    const start = parseInt(obj.textContent) || 0;
    if (start === end) return;
    const duration = 1000;
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      obj.textContent = Math.floor(ease * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        obj.textContent = end;
      }
    };
    window.requestAnimationFrame(step);
  }

  async function fetchLogs() {
    try {
      const res = await fetch('/logs');
      const data = await res.json();
      allLogs = data.logs || [];

      animateValue(statTotal, data.stats.total || 0);
      animateValue(statHoneypot, data.stats.honeypot || 0);
      animateValue(statSuspicious, data.stats.suspicious || 0);
      animateValue(statHighly, data.stats.highly_suspicious || 0);

      updateAlerts(data.stats);
      applyFilters();
    } catch (err) {
      if (tableBody) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted);font-size:13px">Failed to load logs.</td></tr>`;
      }
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', e => {
      searchValue = e.target.value;
      applyFilters();
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener('change', e => {
      filterValue = e.target.value;
      applyFilters();
    });
  }

  const clearBtn = $('clearLogsBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (!confirm('Clear all logs? This cannot be undone.')) return;
      await post('/clear-logs', {});
      allLogs = [];
      applyFilters();
      ['statTotal','statHoneypot','statSuspicious','statHighly'].forEach(id => {
        if ($(id)) $(id).textContent = '0';
      });
      if (alertBannerRed) alertBannerRed.classList.remove('show');
      if (alertBannerAmber) alertBannerAmber.classList.remove('show');
    });
  }

  fetchLogs();
  setInterval(fetchLogs, 8000);
}