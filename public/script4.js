document.addEventListener('DOMContentLoaded', () => {
  const user = localStorage.getItem('loggedInUser');
  const usernameDisplay = document.getElementById('usernameDisplay');

  if (!user) {
    alert('Please login to add projects.');
    window.location.href = 'login.html';
    return;
  }

  if (usernameDisplay) {
    usernameDisplay.textContent = user;
  }

  const projectForm = document.getElementById('projectForm');
  if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);

    // Attach username to the form data
    formData.append('username', user);

    try {
      const res = await fetch('/add-project', {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        alert('Project added successfully!');
        window.location.href = 'index.html'; 
      } else {
        const err = await res.text();
        console.error(err);
      }
    } catch (err) {
      console.error(err);
    }
    });
  }
});
