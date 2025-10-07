import { configureStore } from "@reduxjs/toolkit";
import productReducer from "./productSlice";
import cartSlice from "./cartSlice";

export const store = configureStore({
  reducer: {
    allcart: cartSlice,
    product: productReducer,
  },
});
