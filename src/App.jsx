import { Outlet } from 'react-router-dom'
import './App.css'
import { Login } from './components/login'


function App() {

  return (
    <>
      <main>
        <Outlet />
      </main>
    </>
  )
}

export default App
