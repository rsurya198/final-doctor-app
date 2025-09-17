// Redirect if not logged in
if (!localStorage.getItem('doctor_logged_in')) {
  window.location.href = 'Login.html';
}

// Navigation
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
navLinks.forEach(link => {
  if (!link.getAttribute('data-section')) return; // allow href links
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    link.classList.add('active');
    const id = link.getAttribute('data-section');
    document.getElementById(id).classList.add('active');
    if (id === 'queue') renderUpcoming();
    if (id === 'completed') renderCompleted();
    if (id === 'home') renderStatsAndCurrent();
  });
});

function showNotification(msg) {
  const n = document.getElementById('notification');
  n.textContent = msg; n.classList.add('show');
  setTimeout(() => n.classList.remove('show'), 2500);
}

function logout() {
  localStorage.removeItem('doctor_logged_in');
  window.location.href = 'Login.html';
}

function getQueueLocal() { return JSON.parse(localStorage.getItem('doctor_queue') || 'null'); }
function setQueueLocal(q) { localStorage.setItem('doctor_queue', JSON.stringify(q)); }

async function fetchQueue() { /* disabled backend fetch for static demo */ }

function renderStatsAndCurrent() {
  const q = getQueueLocal();
  if (!q) return;
  const total = (q.upcoming?.length || 0) + (q.completed?.length || 0) + (q.currentPatient ? 1 : 0);
  const completed = q.completed?.length || 0;
  const pending = (q.upcoming?.length || 0) + (q.currentPatient ? 1 : 0);
  const nextTime = q.currentPatient?.appointmentTime || '—';
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statCompleted').textContent = completed;
  document.getElementById('statPending').textContent = pending;
  document.getElementById('statNext').textContent = nextTime;
  renderCurrentPatient();
}

function renderCurrentPatient() {
  const q = getQueueLocal();
  const box = document.getElementById('currentPatientBox');
  const p = q?.currentPatient;
  if (!p) {
    box.innerHTML = '<div class="patient-meta">No patient currently assigned. Select from queue.</div>';
    document.getElementById('consultFormWrap').style.display = 'none';
    return;
  }
  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; gap:16px; flex-wrap:wrap;">
      <div>
        <div class="patient-name">${p.name} (${p.gender}, ${p.age})</div>
        <div class="patient-meta">Reason: ${p.reason}</div>
        <div class="patient-meta">Time: ${p.appointmentTime}</div>
      </div>
      <div>
        <div class="patient-meta">Vitals</div>
        <div class="patient-meta">Temp: ${p.vitals?.temp || '—'}</div>
        <div class="patient-meta">Pulse: ${p.vitals?.pulse || '—'}</div>
        <div class="patient-meta">BP: ${p.vitals?.bp || '—'}</div>
      </div>
    </div>
  `;
}

function renderUpcoming() {
  const q = getQueueLocal();
  const container = document.getElementById('upcomingList');
  container.innerHTML = '';
  if (!q?.upcoming?.length) {
    container.innerHTML = '<div class="patient-meta">No patients in queue.</div>';
    return;
  }
  q.upcoming.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'patient-row';
    row.innerHTML = `
      <div>
        <div class="patient-name">${p.name} (${p.gender}, ${p.age})</div>
        <div class="patient-meta">${p.reason} • ${p.appointmentTime}</div>
      </div>
      <div class="patient-meta">Queue ID: ${p.id}</div>
    `;
    container.appendChild(row);
  });
}

function renderCompleted() {
  const q = getQueueLocal();
  const container = document.getElementById('completedList');
  container.innerHTML = '';
  if (!q?.completed?.length) {
    container.innerHTML = '<div class="patient-meta">No completed consultations yet.</div>';
    return;
  }
  q.completed.slice().reverse().forEach((c) => {
    const row = document.createElement('div');
    row.className = 'patient-row';
    row.innerHTML = `
      <div>
        <div class="patient-name">${c.patient.name}</div>
        <div class="patient-meta">Diagnosis: ${c.diagnosis}</div>
      </div>
      <div class="patient-meta">Time: ${c.time}</div>
    `;
    container.appendChild(row);
  });
}

// Call overlay preview
let currentStream = null;
let callStartAt = null;
let timerInterval = null;
let isVideoEnabled = true;
let isAudioEnabled = true;

async function startCall(options) {
  try {
    const constraints = {
      audio: true,
      video: options.video === true ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    currentStream = stream;
    isAudioEnabled = true;
    isVideoEnabled = !!constraints.video;
    document.getElementById('btnToggleVideo').textContent = isVideoEnabled ? 'Video Off' : 'Video On';
    document.getElementById('btnMute').textContent = 'Mute';
    const videoEl = document.getElementById('localVideo');
    const audioEl = document.getElementById('localAudio');
    videoEl.srcObject = null;
    audioEl.srcObject = null;
    if (constraints.video) {
      videoEl.style.display = 'block';
      videoEl.srcObject = stream;
      videoEl.onloadedmetadata = () => {
        videoEl.play().catch(err => console.warn("Video play blocked:", err));
      };
    } else {
      videoEl.style.display = 'none';
      audioEl.srcObject = stream;
      audioEl.onloadedmetadata = () => {
        audioEl.play().catch(err => console.warn("Audio play blocked:", err));
      };
    }
    document.getElementById('callTitle').textContent = constraints.video ? 'Video Call (Local Preview)' : 'Voice Call (Local Preview)';
    openOverlay();
  } catch (err) {
    console.error(err);
    showNotification('Microphone/Camera permission denied');
  }
}

function stopCall() {
  if (currentStream) {
    currentStream.getTracks().forEach(t => t.stop());
    currentStream = null;
  }
  closeOverlay();
}

function openOverlay() {
  document.getElementById('callOverlay').style.display = 'flex';
  callStartAt = Date.now();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const secs = Math.floor((Date.now() - callStartAt) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    document.getElementById('callTimer').textContent = `${mm}:${ss}`;
  }, 1000);
}
function closeOverlay() {
  document.getElementById('callOverlay').style.display = 'none';
  if (timerInterval) clearInterval(timerInterval);
  document.getElementById('callTimer').textContent = '00:00';
}

document.getElementById('btnStartConsult').addEventListener('click', () => {
  const q = getQueueLocal();
  if (!q?.currentPatient) { showNotification('No current patient'); return; }
  document.getElementById('consultFormWrap').style.display = 'block';
  showNotification('Consultation started. Fill the form after the call.');
});
document.getElementById('btnVoiceCall').addEventListener('click', () => startCall({ video: false }));
document.getElementById('btnVideoCall').addEventListener('click', () => startCall({ video: true }));
document.getElementById('btnEndCall').addEventListener('click', stopCall);
document.getElementById('btnMute').addEventListener('click', () => {
  if (!currentStream) return;
  currentStream.getAudioTracks().forEach(t => t.enabled = !t.enabled);
  isAudioEnabled = !isAudioEnabled;
  document.getElementById('btnMute').textContent = isAudioEnabled ? 'Mute' : 'Unmute';
});
document.getElementById('btnToggleVideo').addEventListener('click', () => {
  if (!currentStream) return;
  const videoTracks = currentStream.getVideoTracks();
  if (videoTracks.length === 0) return;
  const enabled = videoTracks[0].enabled;
  videoTracks[0].enabled = !enabled;
  isVideoEnabled = !enabled;
  document.getElementById('btnToggleVideo').textContent = isVideoEnabled ? 'Video Off' : 'Video On';
});

// Submit consultation: try backend first, fallback to local
const consultForm = document.getElementById('consultForm');
consultForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = getQueueLocal();
  const p = q?.currentPatient;
  if (!p) { showNotification('No current patient'); return; }
  const payload = {
    diagnosis: document.getElementById('diagnosis').value,
    notes: document.getElementById('notes').value,
    prescription: document.getElementById('prescription').value,
    followup: document.getElementById('followup').value || null
  };
  try {
    const res = await fetch('/api/queue/complete', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      setQueueLocal(data.queue);
    } else {
      throw new Error('backend failed');
    }
  } catch {
    // fallback local
    q.completed = q.completed || [];
    q.completed.push({ patient: p, ...payload, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    q.currentPatient = q.upcoming.shift() || null;
    setQueueLocal(q);
  }
  consultForm.reset();
  document.getElementById('consultFormWrap').style.display = 'none';
  renderStatsAndCurrent();
  renderUpcoming();
  renderCompleted();
  showNotification('Consultation saved. Moved next patient to current.');
});

// Utils for scheduling
function timeToMinutes(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }
function isWithin(nowMin, start, end) { return nowMin >= start && nowMin <= end; }

function seedDummyQueue() {
  const today = new Date();
  const d = today.toISOString().split('T')[0];
  const base = [
    { id: 'ON001', name: 'Aarav', age: 28, gender: 'Male', reason: 'Fever', appointmentTime: `${d} 09:15`, mode: 'online' },
    { id: 'ON002', name: 'Meera', age: 34, gender: 'Female', reason: 'Migraine', appointmentTime: `${d} 09:30`, mode: 'online' },
    { id: 'ON003', name: 'Karan', age: 22, gender: 'Male', reason: 'Allergy', appointmentTime: `${d} 10:00`, mode: 'online' },
    { id: 'ON004', name: 'Priya', age: 29, gender: 'Female', reason: 'Skin rash', appointmentTime: `${d} 10:20`, mode: 'online' },
    { id: 'ON005', name: 'Vikram', age: 45, gender: 'Male', reason: 'Chest pain review', appointmentTime: `${d} 10:40`, mode: 'online' },
    { id: 'OF001', name: 'Sita', age: 40, gender: 'Female', reason: 'BP Check', appointmentTime: `${d} 11:00`, mode: 'offline' },
    { id: 'OF002', name: 'Ramesh', age: 55, gender: 'Male', reason: 'Diabetes review', appointmentTime: `${d} 11:20`, mode: 'offline' },
    { id: 'OF003', name: 'Anita', age: 31, gender: 'Female', reason: 'Back pain', appointmentTime: `${d} 12:00`, mode: 'offline' },
    { id: 'OF004', name: 'Mahesh', age: 62, gender: 'Male', reason: 'Arthritis', appointmentTime: `${d} 12:20`, mode: 'offline' },
    { id: 'OF005', name: 'Leena', age: 37, gender: 'Female', reason: 'Thyroid follow-up', appointmentTime: `${d} 12:40`, mode: 'offline' }
  ];
  const current = { id: 'PX001', name: 'Demo Patient', age: 30, gender: 'Male', reason: 'General checkup', appointmentTime: `${d} 09:00`, vitals: { temp: '98.6°F', pulse: 76, bp: '118/76' } };
  setQueueLocal({ currentPatient: current, upcoming: base, completed: [] });
}

function promoteDueAppointmentsByHours() {
  const hours = JSON.parse(localStorage.getItem('doctor_hours') || 'null');
  const q = getQueueLocal();
  if (!hours || !q) return;
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const onlineStart = timeToMinutes(hours.online?.start || '00:00');
  const onlineEnd = timeToMinutes(hours.online?.end || '00:00');
  const offlineStart = timeToMinutes(hours.offline?.start || '00:00');
  const offlineEnd = timeToMinutes(hours.offline?.end || '00:00');

  function appointmentToMinutes(a) { const t = a.appointmentTime.split(' ')[1]; return timeToMinutes(t); }

  // If within online hours, pick the earliest online appointment whose time <= now
  if (isWithin(nowMin, onlineStart, onlineEnd)) {
    const idx = q.upcoming.findIndex(a => a.mode === 'online' && appointmentToMinutes(a) <= nowMin);
    if (idx !== -1) {
      if (q.currentPatient) q.upcoming.push(q.currentPatient);
      q.currentPatient = q.upcoming.splice(idx, 1)[0];
      setQueueLocal(q);
      return;
    }
  }
  // Else if within offline hours, pick earliest offline appointment whose time <= now
  if (isWithin(nowMin, offlineStart, offlineEnd)) {
    const idx = q.upcoming.findIndex(a => a.mode === 'offline' && appointmentToMinutes(a) <= nowMin);
    if (idx !== -1) {
      if (q.currentPatient) q.upcoming.push(q.currentPatient);
      q.currentPatient = q.upcoming.splice(idx, 1)[0];
      setQueueLocal(q);
      return;
    }
  }
}

// Initialize queue locally from backend if possible; if empty, seed richer local and promote by hours
(async function init() {
  // Always load static dummy data for now
  seedDummyQueue();
  promoteDueAppointmentsByHours();
  renderStatsAndCurrent();
  renderUpcoming();
})();

// Demo controls removed for static mode