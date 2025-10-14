document.addEventListener("DOMContentLoaded", () => {
  renderCart();
});

// Function to update cart count
function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartCountEl = document.getElementById("nav-cart-count");
  if (cartCountEl) {
    cartCountEl.textContent = cart.length;
  }
}

// Function to render cart items
function renderCart() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartItemsContainer = document.getElementById("cart-items");
  const emptyCartMsg = document.getElementById("empty-cart");
  const cartSummary = document.getElementById("cart-summary");
  const cartTotal = document.getElementById("cart-total");
  
  updateCartCount();

  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    emptyCartMsg.classList.remove("hidden");
    cartSummary.classList.add("hidden");
    return;
  }

  emptyCartMsg.classList.add("hidden");
  cartSummary.classList.remove("hidden");

  let total = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const div = document.createElement("div");
    div.className = "flex justify-between items-center border-b pb-2 gap-2";
    div.innerHTML = `<span>${item.name}</span> <div class="flex items-center gap-2"><button type='button' class='decrease bg-yellow-400 text-white px-2 py-1 rounded text-lg font-bold' data-index='${index}'>-</button><span class='quantity px-2'>${item.quantity}</span><button type='button' class='increase bg-green-600 text-white px-2 py-1 rounded text-lg font-bold' data-index='${index}'>+</button> <span>₹${itemTotal}</span></div>`;

    cartItemsContainer.appendChild(div);
  });

  cartTotal.textContent = total;

  // Attach listeners for quantity buttons
  document.querySelectorAll(".increase").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.getAttribute("data-index");
      cart[index].quantity++;
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
      updateCartCount();
    });
  });

  document.querySelectorAll(".decrease").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.getAttribute("data-index");
      if (cart[index].quantity > 1) {
        cart[index].quantity--;
      } else {
        cart.splice(index, 1);
      }
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
      updateCartCount();
    });
  });
}
