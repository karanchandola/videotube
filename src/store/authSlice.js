import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated: false,
    user: null,
    authChecked: false, // Tracks if initial backend verification finished
  },
  reducers: {
    login: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
      state.authChecked = true;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.authChecked = true;
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setAuthChecked: (state) => {
      state.authChecked = true;
    },
  },
});

export const { login, logout, updateUser, setAuthChecked } = authSlice.actions;
export default authSlice.reducer;
