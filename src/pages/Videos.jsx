import { VideoList } from '@/components/video/VideoList'
import { Outlet } from 'react-router-dom'

const Videos = () => {
  return (
    <div className="w-full pt-5 sm:px-6 lg:px-8">
        <Outlet />
    </div>
  )
}

export default Videos
