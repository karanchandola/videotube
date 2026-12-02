import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from '@/store/store'
import { Toaster } from '@/components/ui/sonner'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Dashboard } from './pages/dashboard'
import { Login } from './components/Login'
import Videos from './pages/Videos'
import Tweets from './pages/Tweets'
import { Signup } from './components/Signup'
import { UserVerification } from './components/UserVerification'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/dashboard",
        element: <Dashboard />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/verifyUser",
        element: <UserVerification />,
      },
      {
        path: "/videos",
        element: <Videos />
      },
      {
        path: "/tweets",
        element: <Tweets />
      },
    
    ],
  },

])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </Provider>
  </StrictMode>,
)
