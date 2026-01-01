/* global setTimeout */
/* eslint-env browser */

// Cart state management
let cart = {}; // { coffeeId: { coffee, quantity } }
let coffees = [];

// Load available coffees on page load
document.addEventListener("DOMContentLoaded", () => {
  applyFeatureFlagUI();
  loadCoffees();
});

async function applyBetaUI() {
  const flags = await fetch("/flags").then((r) => r.json());
  if (flags.enableBetaMenuUI) {
    document.body.classList.add("beta-ui");
  }
}

async function applyFeatureFlagUI() {
  const flags = await fetch("/flags").then((r) => r.json());

  // ORDER HISTORY LINK VISIBILITY
  const histLink = document.getElementById("orderHistoryLink");
  if (histLink && flags.enableOrderHistory) {
    histLink.style.display = "inline-block";
  }

  // BETA MENU BANNER
  const betaBanner = document.getElementById("betaBanner");
  if (betaBanner && flags.enableBetaMenuUI) {
    betaBanner.style.display = "block";
  }
}

document.addEventListener("DOMContentLoaded", applyBetaUI);

function loadCoffees() {
  axios
    .get("/coffees")
    .then((response) => {
      coffees = response.data;
      renderCoffeeList();
    })
    .catch(() => {
      showMessage("Error loading coffees. Please refresh the page.", "error");
    });
}

function renderCoffeeList() {
  const coffeeList = document.getElementById("coffeeList");
  coffeeList.innerHTML = "";

  coffees.forEach((coffee) => {
    const listItem = document.createElement("li");
    listItem.className = "coffee-item";

    const coffeeInfo = document.createElement("div");
    coffeeInfo.className = "coffee-info";
    coffeeInfo.innerHTML = `<strong>${
      coffee.name
    }</strong> - $${coffee.price.toFixed(2)}`;

    const controls = document.createElement("div");
    controls.className = "coffee-controls";

    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.value = cart[coffee.id] ? cart[coffee.id].quantity : "1";
    quantityInput.id = `qty-${coffee.id}`;

    const addButton = document.createElement("button");
    addButton.textContent = "Add to Cart";
    addButton.onclick = () =>
      addToCart(coffee.id, parseInt(quantityInput.value, 10) || 1);

    controls.appendChild(quantityInput);
    controls.appendChild(addButton);

    listItem.appendChild(coffeeInfo);
    listItem.appendChild(controls);
    coffeeList.appendChild(listItem);
  });
}

function addToCart(coffeeId, quantity) {
  if (quantity <= 0) {
    showMessage("Quantity must be greater than 0", "error");
    return;
  }

  const coffee = coffees.find((c) => c.id === coffeeId);
  if (!coffee) {
    showMessage("Coffee Not Found", "error");
    return;
  }

  if (cart[coffeeId]) {
    cart[coffeeId].quantity += quantity;
  } else {
    cart[coffeeId] = { coffee, quantity };
  }

  updateCartDisplay();
  showMessage(`Added ${quantity} ${coffee.name}(s) to cart`, "success");
}

function removeFromCart(coffeeId) {
  delete cart[coffeeId];
  updateCartDisplay();
}

function updateCartQuantity(coffeeId, newQuantity) {
  if (Number.isNaN(newQuantity) || newQuantity <= 0) {
    removeFromCart(coffeeId);
    return;
  }
  if (cart[coffeeId]) {
    cart[coffeeId].quantity = newQuantity;
    updateCartDisplay();
  }
}

function updateCartDisplay() {
  const cartDiv = document.getElementById("cart");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkout-btn");

  const cartEntries = Object.values(cart);

  if (cartEntries.length === 0) {
    cartDiv.style.display = "none";
    return;
  }

  cartDiv.style.display = "block";
  cartItems.innerHTML = "";

  let total = 0;

  cartEntries.forEach(({ coffee, quantity }) => {
    const itemTotal = coffee.price * quantity;
    total += itemTotal;

    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";
    cartItem.innerHTML = `
      <div>
        <strong>${coffee.name}</strong> x ${quantity} @ $${coffee.price.toFixed(
      2
    )}
      </div>
      <div style="display: flex; align-items: center; gap: 10px;">
        <span><strong>$${itemTotal.toFixed(2)}</strong></span>
        <input type="number" min="1" value="${quantity}"
               onchange="updateCartQuantity(${
                 coffee.id
               }, parseInt(this.value, 10) || 1)"
               style="width: 50px;">
        <button onclick="removeFromCart(${
          coffee.id
        })" style="background-color: #f44336; padding: 5px 10px;">Remove</button>
      </div>
    `;
    cartItems.appendChild(cartItem);
  });

  cartTotal.textContent = total.toFixed(2);
  checkoutBtn.disabled = cartEntries.length === 0;
}

function checkout() {
  const checkoutBtn = document.getElementById("checkout-btn");
  checkoutBtn.disabled = true;
  checkoutBtn.textContent = "Processing...";

  const items = Object.values(cart).map(({ coffee, quantity }) => ({
    coffeeId: coffee.id,
    quantity,
  }));

  axios
    .post("/checkout", { items })
    .then((response) => {
      showMessage(
        `Checkout successful! Order #${
          response.data.order.orderId
        } - Total: $${response.data.order.grandTotal.toFixed(2)}`,
        "success"
      );

      cart = {};
      updateCartDisplay();

      coffees.forEach((coffee) => {
        const qtyInput = document.getElementById(`qty-${coffee.id}`);
        if (qtyInput) qtyInput.value = "1";
      });
    })
    .catch((error) => {
      let errorMessage = "Error during checkout.";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
        if (error.response.data.errors) {
          errorMessage +=
            ": " + error.response.data.errors.map((e) => e.error).join(", ");
        }
      }
      showMessage(errorMessage, "error");
    })
    .finally(() => {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = "Checkout";
    });
}

function showMessage(message, type) {
  const messageDiv = document.getElementById("message");
  messageDiv.textContent = message;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = "block";

  if (type === "success") {
    setTimeout(() => {
      messageDiv.style.display = "none";
    }, 3000);
  }
}

// Make functions visible to inline HTML handlers, so ESLint sees usage
window.updateCartQuantity = updateCartQuantity;
window.checkout = checkout;
window.removeFromCart = removeFromCart;
