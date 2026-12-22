import axios from "axios";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "../ui/input";

export function AddComment({ _videoId, ...props}){
    const navigate = useNavigate();

        const {
            register,
            handleSubmit,
            setValue,
            formState: { errors, isSubmitting },
        } = useForm({ mode: "onTouched" });

    const uploadComment = async(data) => {
        try {
            const response = await axios.post("/api/v1/comments", data);
            toast.success("Comment uploaded successfully");
            navigate("/comments");
        } catch (error) {
            toast.error(`Failed to upload comment: ${error.message}`);
        }

    }
    return(
        <form onSubmit={handleSubmit(uploadComment)}>
            <div className="flex flex-col gap-2 border-b-2 border-gray-300 pb-2">
                <Input
                    type="text"
                    placeholder="Add a comment"
                    {...register("comment", { required: "Comment is required" })}
                />
                {errors.comment && <span className="text-red-500">{errors.comment.message}</span>}
            </div>
            <input
                type="hidden"
                value={_videoId}
                {...register("videoId")}
                />
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit"}
                </button>
        </form>
    )
}