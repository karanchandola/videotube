import { VideoList } from '@/components/video/VideoList'

const Videos = () => {
  return (
    <div className="w-full">
        <header className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
            <p className="text-sm font-medium text-primary">Explore</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Videos
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Discover the latest videos from the VideoTube community.
            </p>
        </header>
        <VideoList />
    </div>
  )
}

export default Videos
