import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import ReactPlayer from 'react-player';


export const Video = ({video}) => {


    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-2xl font-bold mb-4">Video ID: {video._id}</h1>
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