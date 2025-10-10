
// Function to update cart count
function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.getElementById("cart-count").innerText = cart.length;
}
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const cartCountEl = document.getElementById("nav-cart-count");

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
  }

  function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cartCountEl.textContent = cart.length;
  }
  updateCartCount();


  // Add to Cart buttons
  const addToCartButtons = document.querySelectorAll(".add-to-cart");
  addToCartButtons.forEach(button => {
    button.addEventListener("click", () => {
      const name = button.getAttribute("data-name");
      const price = button.getAttribute("data-price");

      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      let existing = cart.find(item => item.name === name);

      if (!existing) {
        // Add to cart
        cart.push({ name, price, quantity: 1 });
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartCount();
        if (typeof showCartPopup === 'function') {
          showCartPopup(`${name} added to cart!`, "add");
        }
        button.classList.remove("bg-yellow-400", "hover:bg-green-500", "text-white");
        button.classList.add("bg-gradient-to-r", "from-white", "to-yellow-400", "text-gray-900", "font-bold", "border", "border-yellow-400");
        button.textContent = "REMOVE";
      } else {
        // Remove from cart
        cart = cart.filter(item => item.name !== name);
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartCount();
        if (typeof showCartPopup === 'function') {
          showCartPopup(`ITEM REMOVED`, "remove");
        }
        button.classList.remove("bg-gradient-to-r", "from-white", "to-yellow-400", "text-gray-900", "font-bold", "border", "border-yellow-400");
        button.classList.add("bg-yellow-400", "hover:bg-green-500", "text-white");
        button.textContent = "ADD TO CART";
      }
    });
  });

  // Buy Now buttons for single-item checkout
  const buyNowButtons = document.querySelectorAll(".buy-now");
  buyNowButtons.forEach(button => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      const name = button.getAttribute("data-name");
      const price = button.getAttribute("data-price");
      // Save single product for checkout
      localStorage.setItem("buyNowProduct", JSON.stringify({ name, price, quantity: 1 }));
      window.location.href = "checkout.html";
    });
  });
});
// Handle Buy Now buttons
const buyNowButtons = document.querySelectorAll(".buy-now");
buyNowButtons.forEach(button => {
  button.addEventListener("click", (e) => {
    e.preventDefault();

    const name = button.getAttribute("data-name");
    const price = button.getAttribute("data-price");

    // Save this product for checkout
    const product = { name, price, quantity: 1 };
    localStorage.setItem("buyNowProduct", JSON.stringify(product));

    // Redirect to checkout page
    window.location.href = "checkout.html";
  });
});
