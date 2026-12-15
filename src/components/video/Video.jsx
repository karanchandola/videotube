import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactPlayer from "react-player";
import {
    ArrowLeft,
    Eye,
    MessageCircle,
    Play,
    Share2,
    Users,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSelector, useDispatch } from "react-redux";
import { upsertVideo } from "@/store/contentSlice";


function formatDuration(duration) {
    const totalSeconds = Math.max(0, Math.floor(Number(duration) || 0));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatDate(date) {
    if (!date) return null;

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return null;

    return new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(parsedDate);
}

export const Video = () => {
    const { videoId } = useParams();
    const [video, setVideo] = useState(null);
    const [comments, setComments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadedVideoId, setLoadedVideoId] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const [playbackError, setPlaybackError] = useState(false);
    const dispatch = useDispatch();
    const cachedVideo = useSelector((state) =>
        state.content.videos.find((item) => item._id === videoId && item.videoFile)
    );


    const fetchVideoDetails = useCallback(async (id, signal) => {
        console.log(`Fetching video details for ID: ${id}`);
        const response = await axios.get(`/api/v1/videos/getVideoById/${id}`, { signal });
        const payload = response.data?.data ?? response.data;
        const videoData = payload?.video ?? payload;

        if (!videoData?._id || !videoData?.videoFile) {
            throw new Error("The video response is missing required video details.");
        }

        return videoData;
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;

        const loadVideo = async () => {
            try {
                console.log("cachedVideo : ", cachedVideo);
                const videoData = cachedVideo ?? await fetchVideoDetails(videoId, controller.signal);
                if (cancelled) return;
                setVideo(videoData);
                if (!cachedVideo) {
                    console.log(`Caching video ID: ${videoData._id}`);
                    dispatch(upsertVideo(videoData));
                }
                setLoadedVideoId(videoId);
                setLoadError(null);
                setPlaybackError(false);
                setComments(Array.isArray(videoData.comments) ? videoData.comments : []);
                // Fetch comments here when the comments endpoint is ready.
            } catch (error) {
                if (!cancelled && !controller.signal.aborted) {
                    console.error("Could not load video:", error);
                    setLoadError(error.response?.data?.message || error.message || "Could not load this video.");
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        void loadVideo();

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [cachedVideo, dispatch, fetchVideoDetails, videoId, retryCount]);

    const handleShare = async () => {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: video.title,
                    url: window.location.href,
                });
                return;
            }

            await navigator.clipboard.writeText(window.location.href);
            toast.success("Video link copied.");
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Could not share video:", error);
                toast.error("Could not share this video.");
            }
        }
    };

    const currentVideoLoading = isLoading || loadedVideoId !== videoId;

    if (currentVideoLoading) {
        return (
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
                <div className="aspect-video w-full animate-pulse rounded-2xl bg-muted" />
                <div className="mt-6 h-7 w-2/3 animate-pulse rounded bg-muted" />
                <div className="mt-4 h-12 w-full animate-pulse rounded bg-muted" />
            </main>
        );
    }

    if (loadError || !video) {
        return (
            <main className="mx-auto flex min-h-[50svh] w-full max-w-6xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
                <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Play className="size-6" aria-hidden="true" />
                </div>
                <h1 className="mt-5 text-xl font-semibold text-foreground">Video unavailable</h1>
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    {loadError || "This video could not be found."}
                </p>
                <div className="mt-6 flex gap-3">
                    <Button
                        variant="outline"
                        onClick={() => {
                            setIsLoading(true);
                            setRetryCount((count) => count + 1);
                        }}
                    >
                        Try again
                    </Button>
                    <Button render={<Link to="/videos" />}>
                        <ArrowLeft aria-hidden="true" />
                        Browse videos
                    </Button>
                </div>
            </main>
        );
    }

    const owner = video.owner ?? {};
    const ownerName = owner.username || "VideoTube creator";
    const uploadDate = formatDate(video.createdAt || video.uploadedAt);

    return (
        <div className="mx-auto">
            <div className="">
                <div className="min-w-0">
                    <div className="aspect-video w-full h-[650px] overflow-hidden bg-black shadow-lg shadow-black/10 ring-1 ring-border/50 ">
                        {playbackError ? (
                            <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-white">
                                <Play className="size-10 text-white/60" aria-hidden="true" />
                                <p className="text-sm text-white/80">
                                    This video could not be played. Try again later.
                                </p>
                            </div>
                        ) : (
                            <ReactPlayer
                                src={video.videoFile}
                                controls
                                playsInline
                                width="100%"
                                height="100%"
                                onError={(error) => {
                                    console.error("Video playback failed:", error);
                                    setPlaybackError(true);
                                }}
                            />
                        )}
                    </div>

                    <section className="mt-5 mx-5">
                        <h1 className="text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl">
                            {video.title}
                        </h1>

                        <div className="mt-4 flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-center gap-3">
                                <Avatar className="size-11">
                                    <AvatarImage src={owner.avatar || undefined} alt="" />
                                    <AvatarFallback>{ownerName.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <p className="truncate font-medium text-foreground">{ownerName}</p>
                                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                        <Users className="size-3.5" aria-hidden="true" />
                                        {Number(owner.subscribersCount ?? 0).toLocaleString()} subscribers
                                    </p>
                                </div>
                                {owner.isSubscribed && (
                                    <span className="ml-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                        Subscribed
                                    </span>
                                )}
                            </div>

                            <Button variant="outline" className="shrink-0" onClick={handleShare}>
                                <Share2 className="size-4" aria-hidden="true" />
                                Share
                            </Button>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                                <Eye className="size-4" aria-hidden="true" />
                                {Number(video.views ?? 0).toLocaleString()} views
                            </span>
                            {video.duration != null && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                                    {formatDuration(video.duration)}
                                </span>
                            )}
                            {uploadDate && (
                                <span className="rounded-full bg-muted px-3 py-1.5">{uploadDate}</span>
                            )}
                        </div>

                        <section className="mt-5 rounded-xl border border-border/70 bg-card p-4 sm:p-5">
                            <h2 className="text-sm font-semibold text-foreground">About this video</h2>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                                {video.description || "No description provided."}
                            </p>
                        </section>

                        <section className="mt-8" aria-labelledby="comments-heading">
                            <div className="mb-4 flex items-center gap-2">
                                <MessageCircle className="size-5 text-primary" aria-hidden="true" />
                                <h2 id="comments-heading" className="text-lg font-semibold text-foreground">
                                    Comments
                                </h2>
                                {comments.length > 0 && (
                                    <span className="text-sm text-muted-foreground">({comments.length})</span>
                                )}
                            </div>

                            {comments.length > 0 ? (
                                <div className="divide-y divide-border/70 rounded-xl border border-border/70 bg-card px-4">
                                    {comments.map((comment) => {
                                        const commenter = comment.owner ?? {};
                                        const commenterName = commenter.username || "VideoTube user";

                                        return (
                                            <article key={comment._id} className="flex gap-3 py-4">
                                                <Avatar className="size-9">
                                                    <AvatarImage src={commenter.avatar || undefined} alt="" />
                                                    <AvatarFallback>{commenterName.charAt(0).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                        <p className="text-sm font-medium text-foreground">{commenterName}</p>
                                                        {formatDate(comment.createdAt) && (
                                                            <time className="text-xs text-muted-foreground">
                                                                {formatDate(comment.createdAt)}
                                                            </time>
                                                        )}
                                                    </div>
                                                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                                                        {comment.content}
                                                    </p>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-border bg-card/60 px-5 py-8 text-center">
                                    <MessageCircle className="mx-auto size-6 text-muted-foreground/60" aria-hidden="true" />
                                    <p className="mt-3 text-sm font-medium text-foreground">No comments yet</p>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Comments will show here when they’re available.
                                    </p>
                                </div>
                            )}
                        </section>
                    </section>
                </div>
            </div>
        </div>
    );
};
