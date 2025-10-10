document.addEventListener("DOMContentLoaded", () => {

  let itemsContainer = document.getElementById("checkout-items");
  let totalElement = document.getElementById("checkout-total");
  let paymentSelect = document.getElementById("payment");
  let paymentDetails = document.getElementById("payment-details");

  // Check if Buy Now was used
  let buyNowProduct = JSON.parse(localStorage.getItem("buyNowProduct"));
  let cart = [];
  let isBuyNow = false;

  if (buyNowProduct) {
    isBuyNow = true;
    buyNowProduct.quantity = 1;
    cart = [buyNowProduct];
    // Do NOT remove buyNowProduct here, keep for reload
  } else {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
  }

  if (cart.length === 0) {
    itemsContainer.innerHTML = `<p class="text-red-600">Your cart is empty. <a href="index.html#products" class="underline text-green-600">Shop Now</a></p>`;
    return;
  }

  // Render items
  let total = 0;
  let productList = "";
  itemsContainer.innerHTML = "";
  cart.forEach((item, idx) => {
    let itemTotal = item.price * item.quantity;
    total += itemTotal;
    productList += `• ${item.name} (x${item.quantity}) - ₹${itemTotal}\n`;

    let div = document.createElement("div");
    div.className = "flex justify-between items-center border-b pb-2 gap-2";
    div.innerHTML = `<span>${item.name}</span> <div class="flex items-center gap-2">${isBuyNow ? `<button type='button' class='decrease bg-yellow-400 text-white px-2 py-1 rounded text-lg font-bold' data-idx='${idx}'>-</button><span class='quantity px-2'>${item.quantity}</span><button type='button' class='increase bg-green-600 text-white px-2 py-1 rounded text-lg font-bold' data-idx='${idx}'>+</button>` : `<span>x${item.quantity}</span>`} <span>₹${itemTotal}</span></div>`;
    itemsContainer.appendChild(div);
  });
  totalElement.innerText = total;

  // Quantity controls for Buy Now
  if (isBuyNow) {
    function updateBuyNowQty(newQty) {
      cart[0].quantity = newQty;
      localStorage.setItem("buyNowProduct", JSON.stringify(cart[0]));
      // Re-render
      itemsContainer.innerHTML = "";
      let item = cart[0];
      let itemTotal = item.price * item.quantity;
      totalElement.innerText = itemTotal;
      productList = `• ${item.name} (x${item.quantity}) - ₹${itemTotal}\n`;
      let div = document.createElement("div");
      div.className = "flex justify-between items-center border-b pb-2 gap-2";
      div.innerHTML = `<span>${item.name}</span> <div class="flex items-center gap-2"><button type='button' class='decrease bg-yellow-400 text-white px-2 py-1 rounded text-lg font-bold' data-idx='0'>-</button><span class='quantity px-2'>${item.quantity}</span><button type='button' class='increase bg-green-600 text-white px-2 py-1 rounded text-lg font-bold' data-idx='0'>+</button> <span>₹${itemTotal}</span></div>`;
      itemsContainer.appendChild(div);
      // Re-attach listeners
      div.querySelector('.increase').onclick = function() {
        updateBuyNowQty(item.quantity + 1);
      };
      div.querySelector('.decrease').onclick = function() {
        if (item.quantity > 1) updateBuyNowQty(item.quantity - 1);
      };
    }
    // Initial listeners
    let incBtn = itemsContainer.querySelector('.increase');
    let decBtn = itemsContainer.querySelector('.decrease');
    if (incBtn) incBtn.onclick = function() { updateBuyNowQty(cart[0].quantity + 1); };
    if (decBtn) decBtn.onclick = function() { if (cart[0].quantity > 1) updateBuyNowQty(cart[0].quantity - 1); };
  }

  // ✅ Show payment fields
  paymentSelect.addEventListener("change", () => {
    const method = paymentSelect.value;
    paymentDetails.innerHTML = "";

    if (method === "UPI") {
      paymentDetails.innerHTML = `
        <input type="text" id="upiId" placeholder="Enter your UPI ID"
          class="w-full border rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"/>
      `;
    } else if (method === "Card") {
      paymentDetails.innerHTML = `
        <input type="text" id="cardNumber" placeholder="Card Number" class="w-full border rounded px-4 py-2"/>
        <input type="text" id="expiry" placeholder="Expiry (MM/YY)" class="w-full border rounded px-4 py-2"/>
        <input type="password" id="cvv" placeholder="CVV" class="w-full border rounded px-4 py-2"/>
      `;
    } else if (method === "COD") {
      paymentDetails.innerHTML = `<p class="text-green-700 font-semibold">Cash on Delivery selected ✅</p>`;
    }
  });

  // ✅ Handle checkout submit
  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let phone = document.getElementById("phone").value;
    let address = document.getElementById("address").value;
    let payment = document.getElementById("payment").value;

    if (!payment) {
      alert("Please select a payment method.");
      return;
    }

    // ✅ Build order summary
    const orderMessage =
`🛍️ *New Order - PaanFresh*  
👤 Name: ${name}  
📞 Phone: ${phone}  
📍 Address: ${address}  

📦 Order Items:  
${productList}  
💰 Total: ₹${total}  
💳 Payment: ${payment}  

✅ Thank you for ordering with PaanFresh!`;

    // ✅ If Razorpay (for online payments)
    if (payment === "UPI" || payment === "Card") {
      let options = {
        "key": "rzp_test_xxxxxxxx", // 🔹 replace with your Razorpay key
        "amount": total * 100, // paise
        "currency": "INR",
        "name": "PaanFresh",
        "description": "Order Payment",
        "handler": function (response) {
          // On successful payment
          const successMessage = orderMessage + `\nTxn ID: ${response.razorpay_payment_id}`;
          // Send to customer
          window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(successMessage)}`, "_blank");
          // Send to owner
          window.open(`https://wa.me/919322606058?text=${encodeURIComponent(successMessage)}`, "_blank");

          localStorage.removeItem("cart");
          alert("Payment successful! Your order has been placed.");
        },
        "prefill": {
          "name": name,
          "contact": phone
        },
        "theme": { "color": "#10B981" }
      };

      let rzp = new Razorpay(options);
      rzp.open();
    }

    // ✅ If COD (no Razorpay, just WhatsApp confirm)
    if (payment === "COD") {
      window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(orderMessage)}`, "_blank");
      window.open(`https://wa.me/919322606058?text=${encodeURIComponent(orderMessage)}`, "_blank");
      localStorage.removeItem("cart");
      localStorage.removeItem("buyNowProduct");
      alert("Your COD order has been placed! We will contact you shortly.");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
    }
  });
});
