const user = localStorage.getItem('loggedInUser');
const loginBtn = document.getElementById('loginBtn');
const profileDropdown = document.getElementById('profileDropdown');
const logoutBtn = document.getElementById('logoutBtn');
const cartContainer = document.getElementById('cartContainer');
const cartSummary = document.getElementById('cartSummary');

if (user) {
  loginBtn.style.display = 'none';
  profileDropdown.style.display = 'inline-block';
} else {
  loginBtn.style.display = 'inline-block';
  profileDropdown.style.display = 'none';
  alert('Please login to view your cart.');
  window.location.href = 'login.html';
}

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('loggedInUser');
  window.location.href = 'index.html';
});

async function loadCart() {
  try {
    const res = await fetch('/cart?username=' + encodeURIComponent(user));
    if (!res.ok) throw new Error('Failed to fetch cart');
    const cartItems = await res.json();

    cartContainer.innerHTML = '';
    cartSummary.innerHTML = '';

    if (cartItems.length === 0) {
      cartContainer.innerHTML = '<p>Your cart is empty.</p>';
      return;
    }

    let totalPrice = 0;

    cartItems.forEach(item => {
      totalPrice += Number(item.price);

      const col = document.createElement('div');
      col.className = 'col-md-4';

      col.innerHTML = `
        <div class="card h-100">
          <img src="${item.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" class="card-img-top" alt="${item.title}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${item.title}</h5>
            <p class="card-text">${item.description}</p>
            <p class="card-text fw-bold">$${Number(item.price).toFixed(2)}</p>
            <button class="btn btn-danger mt-auto remove-btn" data-project-id="${item.id}">Remove</button>
          </div>
        </div>
      `;

      cartContainer.appendChild(col);
    });

    cartSummary.innerHTML = `<h4>Total: $${totalPrice.toFixed(2)}</h4>`;

    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const projectId = e.target.getAttribute('data-project-id');
        try {
          const res = await fetch('/remove-from-cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, projectId })
          });
          if (!res.ok) {
            const err = await res.text();
            alert('Failed to remove item: ' + err);
            return;
          }
          alert('Item removed from cart');
          loadCart(); // Refresh cart after removal
        } catch (err) {
          alert('Error removing item. Try again.');
          console.error(err);
        }
      });
    });

  } catch (err) {
    cartContainer.innerHTML = '<p>Error loading cart.</p>';
    console.error(err);
  }
}

loadCart();
