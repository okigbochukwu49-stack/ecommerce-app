let allProducts = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let currentCategory = "all";
let searchText = "";

// 1. FETCH API - Get products from DummyJSON API
async function fetchProducts() {
  try {
    const res = await fetch("https://dummyjson.com/products?limit=30");
    const data = await res.json();
    allProducts = data.products;
    // Convert $ to Naira for Jumia feel
    allProducts = allProducts.map(p => ({ ...p, price: p.price * 1500 }));
    renderProducts();
  } catch (error) {
    document.getElementById("loading").textContent = "Failed to load products. Check internet.";
  }
}

// 2. RENDER + SEARCH + FILTER
function renderProducts() {
  const list = document.getElementById("productList");
  document.getElementById("loading").style.display = "none";

  let filtered = allProducts.filter(p => {
    const matchCategory = currentCategory === "all" || p.category === currentCategory;
    const matchSearch = p.title.toLowerCase().includes(searchText.toLowerCase());
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    list.innerHTML = "<p>No products found.</p>";
    return;
  }

  list.innerHTML = filtered.map(p => `
    <div class="product-card">
      <img src="${p.thumbnail}" alt="${p.title}">
      <h4>${p.title}</h4>
      <p class="price">₦${p.price.toLocaleString()}</p>
      <p class="old-price">₦${(p.price * 1.3).toFixed(0).toLocaleString()}</p>
      <p>⭐ ${p.rating} | ${p.category}</p>
      <button class="add-btn" onclick="addToCart(${p.id})">ADD TO CART</button>
    </div>
  `).join("");
}

// 3. CART + LOCALSTORAGE
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartUI();
}

function addToCart(id) {
  const product = allProducts.find(p => p.id === id);
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  alert(`${product.title} added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function changeQty(id, amount) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += amount;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
}

function updateCartUI() {
  const cartItems = document.getElementById("cartItems");
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = total.toLocaleString();

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty</p>";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.thumbnail}">
      <div style="flex:1">
        <p>${item.title}</p>
        <p>₦${item.price.toLocaleString()} x ${item.qty}</p>
        <p><b>₦${(item.price * item.qty).toLocaleString()}</b></p>
      </div>
      <button onclick="changeQty(${item.id}, -1)">-</button>
      <span>${item.qty}</span>
      <button onclick="changeQty(${item.id}, 1)">+</button>
      <button onclick="removeFromCart(${item.id})">🗑️</button>
    </div>
  `).join("");
}

// Events
document.getElementById("searchInput").addEventListener("input", (e) => {
  searchText = e.target.value;
  renderProducts();
});

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

document.getElementById("cartBtn").addEventListener("click", () => {
  document.getElementById("cartDrawer").classList.remove("hidden");
});
document.getElementById("closeCart").addEventListener("click", () => {
  document.getElementById("cartDrawer").classList.add("hidden");
});
document.getElementById("clearCart").addEventListener("click", () => {
  cart = [];
  saveCart();
});
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return alert("Cart is empty");
  alert("Order placed! Total: ₦" + document.getElementById("cartTotal").textContent);
  cart = [];
  saveCart();
});

fetchProducts();
updateCartUI();
