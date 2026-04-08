// ── ExamGuard AI: Results Engine ──

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');

  if (!id) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const res = await fetch(`/api/result/${id}`);
    const data = await res.json();
    
    if (!data.success) {
      alert('Result not found.');
      window.location.href = 'dashboard.html';
      return;
    }
    
    const result = data.result;

    // Populate fields
    document.getElementById('candidateName').textContent = result.user || 'Student001';
    document.getElementById('certDate').textContent = new Date(result.date).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const certId = 'EG-' + new Date().getFullYear() + '-' + String(result.id).padStart(5, '0');
    document.getElementById('certId').textContent = certId;

    const pass = result.percent >= 50 && result.integrity >= 40;

    // Banner — fail state
    if (!pass) {
      document.getElementById('statusBanner').classList.add('fail');
      const icon = document.getElementById('statusIcon');
      icon.classList.add('fail');
      icon.textContent = '✗';
      document.getElementById('statusTitle').textContent    = 'Exam Failed';
      document.getElementById('statusSubtitle').textContent = 'Review Report';
    }

    // Animate score ring
    const scoreNum     = document.getElementById('scoreNum');
    const circle       = document.getElementById('scoreCircle');
    const circumference = 377;
    let displayed = 0;

    const ringInterval = setInterval(() => {
      if (displayed >= result.correct) { clearInterval(ringInterval); return; }
      displayed++;
      scoreNum.textContent = displayed;
      const offset = circumference - (displayed / result.total) * circumference;
      circle.style.strokeDashoffset = offset;
      circle.style.stroke = result.percent >= 70 ? '#00E5A0' : result.percent >= 50 ? '#ff9a3c' : '#ff5252';
    }, 100);

    // Score breakdown
    document.getElementById('bdCorrect').textContent = result.correct;
    document.getElementById('bdWrong').textContent   = result.wrong;
    document.getElementById('bdSkipped').textContent = result.skipped;
    document.getElementById('bdPercent').textContent = result.percent + '%';
    document.getElementById('bdPercent').className   = 'bd-val ' + (result.percent >= 70 ? 'green' : result.percent >= 50 ? '' : 'red');

    // Integrity bars (animated)
    setTimeout(() => {
      document.getElementById('ibIntegrity').style.width  = result.integrity + '%';
      document.getElementById('ibIntegrityVal').textContent = result.integrity + '%';

      const facePct = Math.min(100, (result.faceAlerts / 10) * 100);
      document.getElementById('ibFace').style.width  = facePct + '%';
      document.getElementById('ibFaceVal').textContent = result.faceAlerts;

      const tabPct = Math.min(100, (result.tabSwitches / 5) * 100);
      document.getElementById('ibTab').style.width  = tabPct + '%';
      document.getElementById('ibTabVal').textContent = result.tabSwitches;
    }, 400);

    // Verdict
    const verdictBadge = document.getElementById('verdictBadge');
    const verdictDiv   = document.getElementById('finalVerdict');
    const verdictMsg   = document.getElementById('verdictMsg');

    if (pass) {
      verdictBadge.textContent = 'PASS';
      verdictMsg.textContent   = result.integrity >= 70
        ? 'Excellent! You passed with high integrity. Your certificate is ready.'
        : 'You passed the exam. Note: some integrity violations were recorded.';
    } else {
      verdictDiv.classList.add('fail');
      verdictBadge.textContent = 'FAIL';
      verdictBadge.classList.add('fail');
      verdictMsg.textContent   = result.percent < 50
        ? 'You did not meet the minimum passing score of 50%. Please try again.'
        : 'Your integrity score fell below the acceptable threshold. Please contact your examiner.';
    }
  } catch (err) {
    console.error('Error fetching result', err);
    alert('Failed to load result. Check connection.');
  }
});

function printCertificate() { window.print(); }