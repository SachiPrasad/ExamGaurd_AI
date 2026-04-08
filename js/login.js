// ── ExamGuard AI: Login Logic ──

function togglePassword() {
  const pw = document.getElementById('password');
  pw.type = pw.type === 'password' ? 'text' : 'password';
}

function showError(msg) {
  const err = document.getElementById('errorMsg');
  err.textContent = msg;
  err.style.display = 'block';
  document.getElementById('loginCard').classList.add('shake');
  setTimeout(() => document.getElementById('loginCard').classList.remove('shake'), 500);
}

function setLoading(on) {
  const btn    = document.getElementById('loginBtn');
  const text   = document.getElementById('btnText');
  const loader = document.getElementById('btnLoader');
  btn.disabled = on;
  text.style.display   = on ? 'none' : 'flex';
  loader.style.display = on ? 'inline-block' : 'none';
}

async function handleLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  document.getElementById('errorMsg').style.display = 'none';

  if (!username) { showError('Please enter your Student ID or username.'); return; }
  if (!password) { showError('Please enter your password.'); return; }

  setLoading(true);

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (data.success) {
      sessionStorage.setItem('examUser', data.user);
      sessionStorage.setItem('loggedIn', 'true');
      window.location.href = 'dashboard.html';
    } else {
      setLoading(false);
      showError(data.error || 'Invalid credentials');
    }
  } catch (error) {
    setLoading(false);
    showError('Server error: Could not complete login.');
  }
}

// Enter key support
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') handleLogin();
});

// Shake animation
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)}
    60%{transform:translateX(-5px)}
    80%{transform:translateX(5px)}
  }
  .shake { animation: shake 0.4s ease; }
`;
document.head.appendChild(style);