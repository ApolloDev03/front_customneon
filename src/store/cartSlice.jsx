import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cart: JSON.parse(localStorage.getItem("cart")) || [],
  totalQuantity: 0,
  totalPrice: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const item = action.payload;
      const existingItem = state.cart.find(
        (product) => product.pID === item.pID
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.cart.push({ ...item, quantity: 1 });
      }

      state.totalQuantity += 1;
      state.totalPrice += parseFloat(item.dynamicPrice);
      localStorage.setItem("cart", JSON.stringify(state.cart)); // Save to localStorage
    },
    removeItem(state, action) {
      const pID = action.payload;
      const existingItem = state.cart.find((product) => product.pID === pID);

      if (existingItem) {
        state.cart = state.cart.filter((product) => product.pID !== pID);
        state.totalQuantity -= existingItem.quantity;
        state.totalPrice -=
          existingItem.quantity * parseFloat(existingItem.dynamicPrice);
        localStorage.setItem("cart", JSON.stringify(state.cart)); // Save to localStorage
      }
    },
    increceQuantity(state, action) {
      const pID = action.payload;
      const existingItem = state.cart.find((product) => product.pID === pID);

      if (existingItem) {
        existingItem.quantity += 1;
        state.totalQuantity += 1;
        state.totalPrice += parseFloat(existingItem.dynamicPrice);
        localStorage.setItem("cart", JSON.stringify(state.cart)); // Save to localStorage
      }
    },
    decreaseQuantity(state, action) {
      const pID = action.payload;
      const existingItem = state.cart.find((product) => product.pID === pID);

      if (existingItem && existingItem.quantity > 1) {
        existingItem.quantity -= 1;
        state.totalQuantity -= 1;
        state.totalPrice -= parseFloat(existingItem.dynamicPrice);
        localStorage.setItem("cart", JSON.stringify(state.cart)); // Save to localStorage
      }
    },
    getCartTotal(state) {
      state.totalQuantity = state.cart.reduce(
        (acc, item) => acc + item.quantity,
        0
      );
      state.totalPrice = state.cart.reduce(
        (acc, item) => acc + item.quantity * parseFloat(item.dynamicPrice),
        0
      );
      localStorage.setItem("cart", JSON.stringify(state.cart)); // Save to localStorage
    },
    clearCart: (state) => {
      state.cart = [];
      state.totalPrice = 0;
      state.totalQuantity = 0;
    },
  },
});

export const {
  addToCart,
  removeItem,
  increceQuantity,
  decreaseQuantity,
  getCartTotal,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
