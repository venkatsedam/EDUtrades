const user = localStorage.getItem('loggedInUser');
const loginBtn = document.getElementById('loginBtn');
const profileDropdown = document.getElementById('profileDropdown');
const logoutBtn = document.getElementById('logoutBtn');
const projectsContainer = document.getElementById('projectsContainer');

if (user) {
  loginBtn.style.display = 'none';
  profileDropdown.style.display = 'inline-block';
} else {
  loginBtn.style.display = 'inline-block';
  profileDropdown.style.display = 'none';
}

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('loggedInUser');
  window.location.href = 'index.html';
});

async function loadProjects() {
  try {
    const res = await fetch('/get-projects');
    if (!res.ok) throw new Error('Failed to fetch projects');
    const projects = await res.json();

    projectsContainer.innerHTML = '';

    if (projects.length === 0) {
      projectsContainer.innerHTML = '<p>No projects found.</p>';
      return;
    }

    projects.forEach((project) => {
      const col = document.createElement('div');
      col.className = 'col-md-4';

      // Conditionally add Delete button if the project belongs to the logged-in user
      const deleteButton = user === project.username
        ? `<button class="btn btn-danger mt-2 delete-btn" data-project-id="${project.id}">Delete</button>`
        : '';

      col.innerHTML = `
        <div class="card h-100">
          <img src="${project.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" class="card-img-top" alt="${project.title}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${project.title}</h5>
            <p class="card-text">${project.description}</p>
            <p class="card-text fw-bold">$${Number(project.price).toFixed(2)}</p>
            <button class="btn btn-primary mt-auto add-to-cart-btn" data-project-id="${project.id}">Add to Cart</button>
            ${deleteButton}
          </div>
        </div>
      `;

      projectsContainer.appendChild(col);
    });

    // Add event listeners for Add to Cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        if (!user) {
          alert('Please login to add projects to your cart.');
          window.location.href = 'login.html';
          return;
        }

        const projectId = e.target.getAttribute('data-project-id');

        try {
          const res = await fetch('/add-to-cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, projectId })
          });
          if (!res.ok) {
            const errText = await res.text();
            alert('Failed to add to cart: ' + errText);
            return;
          }
          alert('Project added to cart!');
        } catch (err) {
          alert('Error adding to cart. Please try again.');
          console.error(err);
        }
      });
    });

    // Add event listeners for Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const projectId = e.target.getAttribute('data-project-id');

        if (confirm('Are you sure you want to delete this project?')) {
          try {
            const res = await fetch('/delete-project', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: user, projectId })
            });
            if (!res.ok) {
              const errText = await res.text();
              alert('Failed to delete project: ' + errText);
              return;
            }
            alert('Project deleted successfully!');
            loadProjects(); // Refresh project list
          } catch (err) {
            alert('Error deleting project. Please try again.');
            console.error(err);
          }
        }
      });
    });

  } catch (err) {
    projectsContainer.innerHTML = '<p>Error loading projects.</p>';
    console.error(err);
  }
}

loadProjects();