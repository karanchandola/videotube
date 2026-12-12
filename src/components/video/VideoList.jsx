import axios from "axios";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

function VideoCard({ video }) {
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col transition-transform transform hover:scale-105 hover:shadow-lg">
            <div className="relative">
                <img src={video.thumbnail} alt={video.title} className="w-full h-48 object-cover" />
                <span className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">{video.duration}</span>
            </div>
            <div className="p-4">
                <h2 className="text-lg font-bold text-gray-800">{video.title}</h2>
                <div className="flex items-center justify-between text-sm text-gray-600 mt-2">
                    <span>{video.owner}</span>
                    <span>{video.views} views</span>
                    <span>{video.uploadedAt}</span>
                </div>
            </div>
        </div>
    );
}

export function VideoList() {

    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [nextCursor, setNextCursor] = useState(null);

    const bottomRef = useRef(null);

    const fetchVideos = async (cursor = null) => {
        try {
            if (loading) return; // Prevent multiple fetches if already loading
            setLoading(true);

            const url = cursor ? `/api/videos?limit=10&lastId=${cursor}` : "/api/videos?limit=10";

            const response = await axios.get(url);

            console.log("Fetched videos:", response.data);

            const { data, nextLastID: newNextCursor } = response.data;

            setVideos((prevVideos) => [...prevVideos, ...data]);
            setNextCursor(newNextCursor);
            setLoading(false);

        } catch (error) {
            console.error("Error fetching videos:", error);
            toast.error("Failed to fetch videos. Please try again later.", {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        }
    }

    // initial fetch of videos when the component mounts
    useEffect(async () => {
        await fetchVideos();
    }, []);


    // Intersection Observer to detect when the bottom of the list is visible
    useEffect(() => {
        if (!nextCursor) return; // No more videos to fetch

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                fetchVideos(nextCursor);
            }
        }, {
            root: null,
            rootMargin: '200px',
            threshold: 0.1,
        });

        if (bottomRef.current) {
            observer.observe(bottomRef.current);
        }

        return () => observer.disconnect();
    }, [nextCursor, loading]);

    return (
        <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4">
                {videos.map((video) => (
                    <Link to={`/videos/${video._id}`} key={video._id}>
                        <VideoCard video={video} />
                    </Link>
                ))}
            </div>

            {nextCursor && (
                <div ref={bottomRef} className="flex justify-center mt-4 h-12">
                    {loading && <p className="text-sm text-gray-500">Loading more items...</p>}
                </div>
            )}

            {!nextCursor && !loading && videos.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-8 text-gray-500">
                    <strong>You're all caught up!</strong>
                    <p className="text-sm">showing all {videos.length} videos</p>
                </div>
            )}
        </div>
    );
}