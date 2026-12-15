import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Play } from "lucide-react";

function VideoCard({ video }) {
    const owner = video.owner ?? {};

    return (
        <Link
            to={`/videos/${video._id}`}
            className="group block min-w-0 rounded-xl outline-none transition-transform duration-200 ease-out hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
        >
            <article className="h-full overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-sm transition-[border-color,box-shadow] duration-200 group-hover:border-primary/30 group-hover:shadow-lg group-hover:shadow-foreground/5">
                <div className="relative aspect-video overflow-hidden bg-muted">
                    {video.thumbnail ? (
                        <img
                            src={video.thumbnail}
                            alt={video.title || "Video thumbnail"}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cyan-900/20 via-muted to-violet-900/20">
                            <Play className="size-10 text-muted-foreground/70" aria-hidden="true" />
                        </div>
                    )}
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/15">
                        <span className="flex size-11 scale-90 items-center justify-center rounded-full bg-black/60 text-white opacity-0 shadow-lg transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none">
                            <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
                        </span>
                    </span>
                    {video.duration && (
                        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
                            {video.duration}
                        </span>
                    )}
                </div>
                <div className="flex gap-3 p-4">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium text-muted-foreground">
                        {owner.avatar ? (
                            <img
                                src={owner.avatar}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            (owner.username || owner.fullName || "V").charAt(0).toUpperCase()
                        )}
                    </div >
                    <div className="min-w-0 flex-1">
                        <h2 className="mb-1 line-clamp-2 text-sm font-semibold leading-5 text-foreground">
                            {video.title || "Untitled video"}
                        </h2>
                        <p className="truncate text-xs text-muted-foreground">
                            {owner.username || owner.fullName || "VideoTube creator"}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                            {video.views != null && (
                                <span>{Number(video.views).toLocaleString()} views</span>
                            )}
                            {video.uploadedAt && (
                                <>
                                    {video.views != null && <span aria-hidden="true">·</span>}
                                    <span>{video.uploadedAt}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </article>
        </Link>
    );
}

export function VideoList() {

    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [nextCursor, setNextCursor] = useState(null);
    const bottomRef = useRef(null);
    const requestInFlight = useRef(false);

    const fetchVideos = useCallback(async (cursor = null, signal) => {
        const url = cursor
            ? `/api/v1/videos/getVideos?limit=10&lastId=${cursor}`
            : "/api/v1/videos/getVideos?limit=10";
        const response = await axios.get(url, { signal });

        // console.log("Fetched videos:", response.data);
        return response.data;
    }, []);

    // initial fetch of videos when the component mounts
    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;

        const loadInitialVideos = async () => {
            try {
                const { data, nextLastID: newNextCursor } = await fetchVideos(null, controller.signal);
                if (cancelled) return;

                setVideos(data.videos);
                setNextCursor(newNextCursor);
            } catch (error) {
                if (!cancelled && !controller.signal.aborted) {
                    console.error("Error fetching videos:", error);
                    toast.error("Failed to fetch videos. Please try again later.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void loadInitialVideos();
        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [fetchVideos]);

    // console.log("Current videos state:", videos);

    // Intersection Observer to detect when the bottom of the list is visible
    useEffect(() => {
        if (!nextCursor || loading) return; // No more videos to fetch

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !requestInFlight.current) {
                requestInFlight.current = true;
                setLoading(true);
                const loadMoreVideos = async () => {
                    try {
                        const { data, nextLastID: newNextCursor } = await fetchVideos(nextCursor);
                        setVideos((prevVideos) => [...prevVideos, ...data]);
                        setNextCursor(newNextCursor);
                    } catch (error) {
                        console.error("Error fetching videos:", error);
                        toast.error("Failed to fetch videos. Please try again later.");
                    } finally {
                        requestInFlight.current = false;
                        setLoading(false);
                    }
                };
                void loadMoreVideos();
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
    }, [nextCursor, loading, fetchVideos]);

    return (
        <section className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8" aria-label="Videos">
            <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {videos.map((video) => (
                    <VideoCard key={video._id} video={video} />
                ))}
            </div>

            {nextCursor && (
                <div ref={bottomRef} className="flex h-16 items-center justify-center">
                    {loading && <p className="text-sm text-muted-foreground">Loading more videos...</p>}
                </div>
            )}

            {loading && videos.length === 0 && (
                <p className="py-16 text-center text-sm text-muted-foreground">Loading videos...</p>
            )}

            {!nextCursor && !loading && videos.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
                    <Play className="mb-3 size-8 text-muted-foreground/60" aria-hidden="true" />
                    <strong className="font-semibold text-foreground">No videos yet</strong>
                    <p className="mt-1 text-sm text-muted-foreground">There aren’t any videos to show right now.</p>
                </div>
            )}
        </section>
    );
}