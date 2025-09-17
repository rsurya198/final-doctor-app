document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const errorMessage = document.getElementById('errorMessage');

  // Backend login
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error('Invalid credentials');
    const data = await res.json();
    localStorage.setItem('doctor_logged_in', 'true');
    localStorage.setItem('doctor_user', JSON.stringify(data.user));

    // Seed backend queue for demo
    await fetch('/api/queue/seed', { method: 'POST' });

    window.location.href = 'Home.html';
  } catch (err) {
    // fallback to local demo creds
    if (username === 'demo' && password === 'demo') {
      localStorage.setItem('doctor_logged_in', 'true');
      localStorage.setItem('doctor_user', JSON.stringify({ id: 'u1', name: 'Dr. Demo', role: 'doctor' }));
      window.location.href = 'Home.html';
      return;
    }
    errorMessage.style.display = 'block';
  }
});

// REGISTER FORM HANDLER
document.getElementById('registerForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const name = document.getElementById('fullName').value;
  const email = document.getElementById('email').value;
  const username = document.getElementById('registerUsername').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const specialization = document.getElementById('specialization').value;
  const errorDiv = document.getElementById('registerError');
  const successDiv = document.getElementById('registerSuccess');

  errorDiv.textContent = '';
  successDiv.textContent = '';

  if (password !== confirmPassword) {
    errorDiv.textContent = 'Passwords do not match.';
    return;
  }

  try {
    const res = await fetch('/api/auth/register/doctor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, username, password, specialization })
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText);
    }
    const data = await res.json();
    successDiv.textContent = 'Registration successful!';
    document.getElementById('registerForm').reset();
  } catch (err) {
    errorDiv.textContent = err.message || 'Registration failed.';
  }
});
