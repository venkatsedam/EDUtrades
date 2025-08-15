document.getElementById('loginForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const data = { username, password };

  try {
    const response = await fetch('/check', {
      method: 'POST', 
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (response.ok) {
        localStorage.setItem('loggedInUser', username);
      alert('Login successful!');
      window.location.href = 'index.html'; 
    } else {
      const error = await response.text();
      alert('Signin failed: ' + error);
    }
  } catch (err) {
    console.error('Error:', err);
    alert('An error occurred. Please try again.');
  }
});
