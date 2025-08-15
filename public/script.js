document.getElementById('signupForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  const email = document.getElementById('email').value;
  const fullName = document.getElementById('fullname').value;
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const data = { email, fullName, username, password };
  console.log('Sending signup data:', data);

  try {
    const response = await fetch('/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      
      document.getElementById('signupForm').reset();
      window.location.href = 'login.html';
    } else {
      const error = await response.text();
      alert('Signup failed: ' + error);
    }
  } catch (err) {
    console.error('Error:', err);
    alert('An error occurred. Please try again.');
  }
});
