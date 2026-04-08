// ── ExamGuard AI: Dashboard Logic ──

// Auth guard
const user = sessionStorage.getItem('examUser') || 'Student';
if (!sessionStorage.getItem('loggedIn')) {
  window.location.href = 'index.html';
}

document.getElementById('dashUser').textContent = user;
document.getElementById('greetUser').textContent = user.charAt(0).toUpperCase() + user.slice(1);

function logout() {
  sessionStorage.clear();
  window.location.href = 'index.html';
}

function runSystemChecks() {
  const browserOk = !!(window.fetch && window.Promise);
  setCheck('check-browser', browserOk, 'Browser Compatibility');

  const fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  setCheck('check-fullscreen', fsOk, 'Fullscreen Supported');

  const camEl = document.getElementById('check-camera');
  camEl.innerHTML = `<span class="check-icon pending">⏳</span> Checking Camera...`;

  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      stream.getTracks().forEach(t => t.stop());
      setCheck('check-camera', true, 'Camera Access');
    })
    .catch(() => setCheck('check-camera', false, 'Camera Access'));
}

function setCheck(id, pass, label) {
  const el = document.getElementById(id);
  el.innerHTML = `<span class="check-icon ${pass ? 'pass' : 'fail'}">${pass ? '✔' : '✘'}</span> ${label}`;
}

// Auto-run checks after 800ms
setTimeout(runSystemChecks, 800);