import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import contentReducer from "./contentSlice";

const Store = configureStore({
  reducer: {
    auth: authReducer,
    content: contentReducer,
  },
});

export default Store;

