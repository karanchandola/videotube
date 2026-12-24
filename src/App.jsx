import axios from 'axios'
import { Outlet } from 'react-router-dom'
import './App.css'
import { useDispatch, useSelector } from 'react-redux'
import { useEffect } from 'react';
import { Navbar } from './components/navbar';
import { login, logout } from './store/authSlice';


function App() {

  const themeMode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", themeMode === "dark");
    root.dataset.theme = themeMode;
    localStorage.setItem("theme", themeMode);
  }, [themeMode]);

   // Verify user session on initial load / new tab
  useEffect(() => {
    const verifyUser = async () => {
      try {
        const res = await axios.get("/api/v1/users/current-user");
        dispatch(login(res.data.data));
      } catch {
        // Clears Redux & sessionStorage if tokens are missing or expired
        dispatch(logout());
      }
    };

    verifyUser();
  }, [dispatch]);

  return (
    <>
      <Navbar />
        <main className="w-full">
          <Outlet />
        </main>
    </>
  )
}

export default App
