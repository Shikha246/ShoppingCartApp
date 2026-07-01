// --- 1. MINI-REDUX STORE IMPLEMENTATION ---
function createStore(reducer) {
  let state = reducer(undefined, { type: "@@INIT" });
  const listeners = [];
  const getState = () => state;
  const dispatch = (action) => {
    state = reducer(state, action);
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener) => {
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index !== -1) listeners.splice(index, 1);
    };
  };
  return { getState, dispatch, subscribe };
}

// --- 2. ACTION CONSTANTS & CREATORS ---
const ADD_TO_CART = 'cart/added';
const REMOVE_FROM_CART = 'cart/removed';
const CALCULATE_TOTAL = 'cart/calculateTotal';

const addToCart = (product) => ({ type: ADD_TO_CART, payload: product });
const removeFromCart = (productId) => ({ type: REMOVE_FROM_CART, payload: productId });
const calculateTotal = () => ({ type: CALCULATE_TOTAL });

// --- 3. THE REDUCER ---
const initialState = { cartItems: [], total: 0 };
const cartReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TO_CART: {
      const existingItem = state.cartItems.find(item => item.id === action.payload.id);
      if (existingItem) {
        return {
          ...state,
          cartItems: state.cartItems.map(item =>
            item.id === action.payload.id ? { ...item, quantity: item.quantity + 1 } : item
          )
        };
      }
      return { ...state, cartItems: [...state.cartItems, { ...action.payload, quantity: 1 }] };
    }
    case REMOVE_FROM_CART:
      return { ...state, cartItems: state.cartItems.filter(item => item.id !== action.payload) };
    case CALCULATE_TOTAL:
      return { ...state, total: state.cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0) };
    default:
      return state;
  }
};

// --- 4. INITIALIZE STORE ---
const store = createStore(cartReducer);

// --- 5. PRODUCTS DATA ---
const products = [
  { id: 1, name: "Product A", price: 10 },
  { id: 2, name: "Product B", price: 20 },
  { id: 3, name: "Product C", price: 15 },
];

// --- 6. UI RENDERING FUNCTIONS WITH BUTTONS ---
function renderProducts(productsList) {
  const container = document.getElementById("product-list");
  if (!container) return;
  container.innerHTML = "";

  productsList.forEach((product) => {
    const li = document.createElement("li");
    li.style.margin = "10px 0"; // adds a little spacing
    
    // Create text descriptor
    const textNode = document.createTextNode(`${product.name} - $${product.price} `);
    li.appendChild(textNode);

    // Create "Add to Cart" button
    const addBtn = document.createElement("button");
    addBtn.textContent = "Add to Cart";
    
    // Click event handler
    addBtn.addEventListener("click", () => {
      store.dispatch(addToCart(product));
      store.dispatch(calculateTotal()); // update the total price right after adding
    });

    li.appendChild(addBtn);
    container.appendChild(li);
  });
}

function updateCart() {
  const state = store.getState();
  const cartListContainer = document.getElementById("cart-list");
  const cartTotalContainer = document.getElementById("cart-total");
  if (!cartListContainer || !cartTotalContainer) return;

  cartListContainer.innerHTML = "";

  state.cartItems.forEach((item) => {
    const li = document.createElement("li");
    li.style.margin = "10px 0";
    
    const textNode = document.createTextNode(`${item.name} - $${item.price} x ${item.quantity} `);
    li.appendChild(textNode);

    // Create "Remove" button
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    
    // Click event handler
    removeBtn.addEventListener("click", () => {
      store.dispatch(removeFromCart(item.id));
      store.dispatch(calculateTotal()); // update total price right after removing
    });

    li.appendChild(removeBtn);
    cartListContainer.appendChild(li);
  });

  cartTotalContainer.textContent = state.total;
}

// --- 7. RUN INITIAL SETUP AND SUBSCRIBE ---
renderProducts(products);
updateCart();
store.subscribe(updateCart);