// ===============================
// 🛍️ SHOP EASE MAIN.JS
// ===============================

// -------------------------------
// 🧩 Global Variables
// -------------------------------
const apiURL = "https://fakestoreapi.com/products";
let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// -------------------------------
// 📦 Fetch and Display Products (index.html)
// -------------------------------
async function fetchProducts() {
  try {
    const res = await fetch(apiURL);
    products = await res.json();
    displayProducts(products);
    populateCategories(products);
  } catch (error) {
    console.error("Error fetching products:", error);
  }
}

// 🧾 Display products dynamically
function displayProducts(list) {
  const container = document.getElementById("product-list");
  if (!container) return;

  container.innerHTML = list.map((p, i) => `
    <div class="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all p-4 animate-fadeIn"
         style="animation-delay:${i * 0.05}s">
      <img src="${p.image}" alt="${p.title}" class="w-40 h-40 mx-auto object-contain mb-4">
      <h3 class="font-semibold text-gray-800 text-sm mb-1">${p.title}</h3>
      <p class="text-indigo-600 font-bold mb-2">$${p.price}</p>
      <p class="text-gray-500 text-xs mb-3">Category: ${p.category}</p>
      <div class="flex justify-center gap-2">
        <button onclick="addToCart(${p.id})"
                class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-xl text-sm hover:from-indigo-700 hover:to-purple-700 transition-all">
          Add to Cart
        </button>
        <button onclick="showDetails(${p.id})"
                class="bg-gray-200 px-3 py-2 rounded-xl text-sm hover:bg-gray-300 transition-all">
          Details
        </button>
      </div>
    </div>
  `).join("");
}

// -------------------------------
// 🎚️ Price Range & Category Filters
// -------------------------------
function applyFilters() {
  const range = document.getElementById("price-range");
  const categorySelect = document.getElementById("category-filter");
  if (!range || !categorySelect) return;

  const maxPrice = parseFloat(range.value);
  const selectedCategory = categorySelect.value;

  const filtered = products.filter(p => {
    const priceMatch = p.price <= maxPrice;
    const categoryMatch = selectedCategory === "all" || p.category === selectedCategory;
    return priceMatch && categoryMatch;
  });

  displayProducts(filtered);
}

function populateCategories(list) {
  const select = document.getElementById("category-filter");
  if (!select) return;
  const uniqueCategories = ["all", ...new Set(list.map(p => p.category))];
  select.innerHTML = uniqueCategories
    .map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`)
    .join("");
}

// -------------------------------
// 🛒 Cart Functions
// -------------------------------
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  alert("✅ Added to cart!");
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  loadCartPage();
}

function updateQuantity(id, change) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity < 1) item.quantity = 1;
  saveCart();
  loadCartPage();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// -------------------------------
// 🧾 Cart Page Display (cart.html)
// -------------------------------
function loadCartPage() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  if (cart.length === 0) {
    container.innerHTML = `<p class="text-gray-500 text-center py-10">Your cart is empty 🛒</p>`;
    totalEl.textContent = "$0.00";
    return;
  }

  let total = 0;
  container.innerHTML = cart.map((item, i) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    return `
      <div class="flex items-center justify-between bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-all animate-fadeIn"
           style="animation-delay:${i * 0.05}s">
        <div class="flex items-center gap-4">
          <img src="${item.image}" class="w-16 h-16 object-contain">
          <div>
            <h4 class="font-medium text-gray-800">${item.title}</h4>
            <p class="text-indigo-600 font-semibold">$${item.price}</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="updateQuantity(${item.id}, -1)" class="bg-gray-200 px-3 py-1 rounded-full hover:bg-gray-300">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateQuantity(${item.id}, 1)" class="bg-gray-200 px-3 py-1 rounded-full hover:bg-gray-300">+</button>
          <button onclick="removeFromCart(${item.id})" class="text-red-600 hover:text-red-800 ml-3">🗑️</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = `$${total.toFixed(2)}`;
}

// -------------------------------
// 📦 Checkout Summary Loader (checkout.html)
// -------------------------------
function loadCheckoutSummary() {
  const orderItemsContainer = document.getElementById("order-items");
  const orderTotal = document.getElementById("order-total");
  if (!orderItemsContainer || !orderTotal) return;

  if (cart.length === 0) {
    orderItemsContainer.innerHTML = `<p class="text-gray-500 text-center py-6">No items in your order.</p>`;
    orderTotal.textContent = "$0.00";
    return;
  }

  let total = 0;
  orderItemsContainer.innerHTML = cart.map((item, i) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    return `
      <div class="flex justify-between items-center border-b pb-2 animate-fadeIn"
           style="animation-delay:${i * 0.05}s">
        <span>${item.title} × ${item.quantity}</span>
        <span class="text-gray-700">$${subtotal.toFixed(2)}</span>
      </div>`;
  }).join("");

  orderTotal.textContent = `$${total.toFixed(2)}`;
}

// -------------------------------
// 🪄 Product Details Modal (index.html)
// -------------------------------
async function showDetails(id) {
  const res = await fetch(`${apiURL}/${id}`);
  const product = await res.json();

  const modal = document.getElementById("product-modal");
  const content = document.getElementById("modal-content");
  if (!modal || !content) return;

  content.innerHTML = `
    <div class="flex flex-col md:flex-row items-center gap-6">
      <img src="${product.image}" alt="${product.title}" class="w-40 h-40 object-contain">
      <div>
        <h2 class="text-2xl font-bold mb-2">${product.title}</h2>
        <p class="text-gray-600 mb-4">${product.description}</p>
        <p class="text-indigo-600 font-semibold text-lg mb-4">$${product.price}</p>
        <button onclick="addToCart(${product.id})"
          class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all">
          Add to Cart
        </button>
      </div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("product-modal");
  if (modal) modal.classList.add("hidden");
}

// -------------------------------
// 🚀 Page Auto Init
// -------------------------------
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("product-list")) fetchProducts();
  if (document.getElementById("cart-items")) loadCartPage();
  if (document.getElementById("order-items")) loadCheckoutSummary();
});



      const form = document.getElementById("checkout-form");
      const paymentRadios = document.querySelectorAll("input[name='payment']");
      const cardDetails = document.getElementById("card-details");

      // Show/hide card fields
      paymentRadios.forEach(radio => {
        radio.addEventListener("change", () => {
          cardDetails.classList.toggle("hidden", radio.value !== "card");
        });
      });



      // //////////////////////////
      // Load cart data
      const orderItemsContainer = document.getElementById("order-items");
      const orderTotal = document.getElementById("order-total");

      function loadOrderSummary() {
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        if (cart.length === 0) {
          orderItemsContainer.innerHTML = `<p class="text-gray-500 text-center py-6">No items in your order.</p>`;
          orderTotal.textContent = "$0.00";
          return;
        }

        let total = 0;
        orderItemsContainer.innerHTML = cart.map((item, i) => {
          const subtotal = item.price * item.quantity;
          total += subtotal;
          return `
            <div class="flex justify-between items-center border-b pb-2 animate-scale" style="animation-delay:${i * 0.1}s">
              <span>${item.title} × ${item.quantity}</span>
              <span class="text-gray-700">$${subtotal.toFixed(2)}</span>
            </div>`;
        }).join("");
        orderTotal.textContent = `$${total.toFixed(2)}`;
      }

      loadOrderSummary();

      form.addEventListener("submit", e => {
        e.preventDefault();
        alert("🎉 Order Confirmed! Thank you for shopping with ShopEase!");
        localStorage.removeItem("cart");
        window.location.href = "index.html";
      });
