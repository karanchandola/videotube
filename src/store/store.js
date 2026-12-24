import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import contentReducer from "./contentSlice";
import config from "@/config/config";
import themeReducer from "./themeSlice";

const AUTH_STORAGE_KEY = config.authStorageKey;

const loadAuthState = () => {
  const savedUser = sessionStorage.getItem(AUTH_STORAGE_KEY);
  if (!savedUser) return undefined;

  try {
    const user = JSON.parse(savedUser);
    if (!user || typeof user !== "object" || Array.isArray(user)) {
      throw new Error("Stored auth user is not an object");
    }

    return {
      auth: {
        isAuthenticated: true,
        user,
        authChecked: true, // Prevents loading spinner on same-tab refresh
      },
    };
  } catch (error) {
    console.warn("Could not restore the saved user session:", error);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    return undefined;
  }
};

const Store = configureStore({
  reducer: {
    auth: authReducer,
    content: contentReducer,
    theme: themeReducer,
  },
  preloadedState: {
    ...loadAuthState(),
  },
});

// Track previous user reference so theme/content updates don't trigger sessionStorage writes
let previousUser = Store.getState().auth.user;

Store.subscribe(() => {
  const { isAuthenticated, user } = Store.getState().auth;

  if (user === previousUser) return;
  previousUser = user;

  if (isAuthenticated && user) {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  }
});

export default Store;
