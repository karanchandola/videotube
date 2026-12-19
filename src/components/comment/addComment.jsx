import axios from "axios";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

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
            {/* Add your form fields here */}
        </form>
    )
}