import { useParams } from "react-router-dom";


export const Video = () => {

    const { videoId } = useParams();


    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-2xl font-bold mb-4">Video ID: {videoId}</h1>
            <p className="text-gray-600">This is where the video player or details would go.</p>
        </div>
    )
}