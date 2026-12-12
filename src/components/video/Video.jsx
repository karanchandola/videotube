import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import ReactPlayer from 'react-player';


export const Video = () => {

// for now we are using the videoId to get video from backend, but later i will implement redux state management to store the video data and avoid unnecessary API calls when navigating between videos.

    const { videoId } = useParams();
    const [video, setVideo] = useState(null);
    const loading = false; // Placeholder for loading state

    const fetchVideoDetails = async (id) => {
        try {
            if (!id) return;

            if (loading) return; // Prevent multiple fetches if already loading

            const response = await axios.get(`/api/v1/videos/getVideoById/${id}`);

            console.log("Fetched video details:", response.data);

            const videoData = response.data?.data?.video;

            if (videoData) {
                setVideo(videoData);
                return;
            }
            toast.error("Video not found.");
            return;

        } catch (error) {
            toast.error("Failed to fetch video details. Please try again later.");
            console.error("Error fetching video details:", error);
        }
    }

    useEffect(() => {
        fetchVideoDetails(videoId);
    }, [videoId]);

    // console.log("Current video state:", video);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-2xl font-bold mb-4">Video ID: {videoId}</h1>
            <p className="text-gray-600">This is where the video player or details would go.</p>
            {video && (
                <div className="mt-4 p-4 border rounded shadow-md w-full max-w-lg flex flex-col items-center">
                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                        <ReactPlayer
                            src={video.videoFile}
                            controls
                            playsInline
                            width="100%"
                            height="100%"
                            onError={(error) => {
                                console.error("Video playback failed:", error);
                                toast.error("The video could not be played. Check that the URL points to a supported video source.");
                            }}
                        />
                    </div>
                    <div className="mt-4 text-center flex flex-col items-center">
                        <h2 className="text-xl font-semibold">{video.title}</h2>
                        <p className="text-gray-700 mt-2">{video.description}</p>
                    </div>
                </div>
            )}
        </div>
    )
}