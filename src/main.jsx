import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from '@/store/store'
import { Toaster } from '@/components/ui/sonner'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { Dashboard } from './pages/dashboard'
import { Login } from './components/UserAuth'
import Tweets from './pages/Tweets'
import { Signup } from './components/Signup'
import { UserVerification } from './components/UserVerification'
import Videos from './pages/Videos'
import { Video } from './components/video/Video'
import { AccountSettings } from './components/AccountSetting'
import { SendFeedback } from './components/SendFeedback'
import { Content } from './components/Content'
import { ChannelAnalytics } from './components/dashboard/channel-analytics'
import { VideoList } from './components/video/VideoList'
import { ProtectedRoute, PublicOnlyRoute } from './components/AuthRoutes'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Navigate to="/videos" replace />,
      },

      // 1. Public Routes (Accessible whether logged in or not)
      {
        path: "tweets",
        element: <Tweets />,
      },
      {
        path: "videos",
        element: <Videos />,
        children: [
          {
            index: true,
            element: <VideoList />,
          },
          {
            path: ":videoId", // Relative child path (resolves to /videos/:videoId)
            element: <Video />,
          },
        ],
      },

      // 2. Guest-Only Routes (Redirects to /videos if already logged in)
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: "login",
            element: <Login />,
          },
          {
            path: "signup",
            element: <Signup />,
          },
        ],
      },

      // 3. Protected Routes (Requires authentication)
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "dashboard",
            element: <Dashboard />,
            children: [
              {
                index: true,
                element: <ChannelAnalytics />,
              },
              {
                path: "content",
                element: <Content />,
              },
              {
                path: "account/settings",
                element: <AccountSettings />,
              },
              {
                path: "feedback",
                element: <SendFeedback />,
              },
            ],
          },
          {
            path: "verifyUser",
            element: <UserVerification />,
          },
        ],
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
