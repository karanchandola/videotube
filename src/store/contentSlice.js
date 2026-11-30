import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    videos: [],
    posts: [],
    videosLastFetched: null,
    postsLastFetched: null,
};

const contentSlice = createSlice({
    name: "content",
    initialState,
    reducers: {
        setVideos: (state, action) => {
            state.videos = action.payload;
            state.videosLastFetched = new Date().toISOString();
        },
        setPosts: (state, action) => {
            state.posts = action.payload;
            state.postsLastFetched = new Date().toISOString();
        },
        toggleLike: (state, action) => {
            const { contentType, contentId } = action.payload;
            const contentArray = contentType === "video" ? state.videos : state.posts;
            const item = contentArray.find((content) => content._id === contentId);

            if(item) item.liked = !item.liked;
        },
        addComment: (state, action) => {
            const { contentType, contentId, comment } = action.payload;
            const contentArray = contentType === "video" ? state.videos : state.posts;
            const item = contentArray.find((content) => content._id === contentId);

            if(item) {
                item.comments = item.comments || [];
                item.comments.push(comment);
            }
        }
    }
})



export const { setVideos, setPosts, toggleLike, addComment } = contentSlice.actions;
export default contentSlice.reducer;