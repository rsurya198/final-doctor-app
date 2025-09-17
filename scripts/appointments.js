(function() {
  const listEl = document.getElementById('appointmentsList');
  const form = document.getElementById('createApptForm');

  async function fetchAppointments() {
    try {
      const res = await fetch('/api/appointments');
      const data = await res.json();
      renderAppointments(data.appointments || []);
    } catch (e) {
      listEl.innerHTML = '<div class="meta">Unable to load appointments. Is the backend running?</div>';
    }
  }

  function renderAppointments(appts) {
    if (!appts.length) {
      listEl.innerHTML = '<div class="meta">No appointments yet.</div>';
      return;
    }
    listEl.innerHTML = '';
    appts.slice().reverse().forEach(a => {
      const row = document.createElement('div');
      row.className = 'appt-row';
      row.innerHTML = `
        <div>
          <div style="font-weight:600; color:#1a365d;">${a.name} (${a.gender}, ${a.age ?? '-'} )</div>
          <div class="meta">${a.reason}</div>
        </div>
        <div class="meta">${a.time}</div>
      `;
      listEl.appendChild(row);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('apptName').value;
    const age = parseInt(document.getElementById('apptAge').value || '0', 10) || null;
    const gender = document.getElementById('apptGender').value;
    const reason = document.getElementById('apptReason').value;
    const time = document.getElementById('apptTime').value;

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age, gender, reason, time })
      });
      if (!res.ok) throw new Error('Failed to create');
      form.reset();
      fetchAppointments();
      alert('Appointment created and added to queue.');
    } catch (e) {
      alert('Failed to create appointment. Make sure backend is running.');
    }
  });

  fetchAppointments();
})();
