import { Outlet } from 'react-router-dom'
import './App.css'
import { useSelector } from 'react-redux'
import { useEffect } from 'react';
import { Navbar } from './components/navbar';


function App() {

  const themeMode = useSelector((state) => state.theme.mode);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", themeMode === "dark");
    root.dataset.theme = themeMode;
    localStorage.setItem("theme", themeMode);
  }, [themeMode]);
  return (
    <>
      <Navbar />
        <main className="w-full flex-1">
          <Outlet />
        </main>
    </>
  )
}

export default App
