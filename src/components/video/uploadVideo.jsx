import axios from "axios";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";

export function UploadVideo() {
    const { register, control, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            isPublic: true,
        },
    });

    const uploadVideo = async (data) => {
        try {
            const response = await axios.post("/api/v1/videos/uploadVideo", data);

            if (response.status === 200) {
                toast.success("Video uploaded successfully!");
                useNavigate("/dashboard/videos");
            }


        } catch (error) {
            console.error("Error uploading video:", error);
            toast.error(`Failed to upload video: ${error.response?.data?.message || error.message}`);
        }
    }

    return (
        <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
            <form onSubmit={handleSubmit(uploadVideo)} className="space-y-6">
                <div>
                    <Label htmlFor="video" className="block text-sm font-medium text-gray-700">
                        Upload Video
                    </Label>
                    <Input
                        type="file"
                        id="video"
                        accept="video/*"
                        {...register("video", { required: "Please select a video file" })}
                    />
                    {errors.video && <p className="text-sm text-red-600">{errors.video.message}</p>}

                    <Label htmlFor="thumbnail" className="block text-2xl font-medium text-gray-700 mt-4">
                        Upload Thumbnail
                    </Label>
                    <Input
                        type="file"
                        id="thumbnail"
                        accept="image/*"
                        {...register("thumbnail", { required: "Please select a thumbnail image" })}
                    />
                    {errors.thumbnail && <p className="text-sm text-red-600">{errors.thumbnail.message}</p>}

                    <Label htmlFor="title" className="block text-2xl font-medium text-gray-700 mt-4">
                        Video Title
                    </Label>
                    <Input
                        type="text"
                        id="title"
                        {...register("title", { required: "Please enter a video title" })}
                    />
                    {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}

                    <Label htmlFor="description" className="block text-2xl font-medium text-gray-700 mt-4">
                        Video Description
                    </Label>
                    <Input
                        type="text"
                        id="description"
                        {...register("description", { required: "Please enter a video description" })}
                    />
                    {errors.description && <p className="text-sm text-red-600">{errors.description.message}</p>}

                    <div className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                        <div className="space-y-1">
                            <Label htmlFor="isPublic" className="text-sm font-medium text-foreground">
                                Make video public
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Public videos can be discovered by other viewers.
                            </p>
                        </div>
                        <Controller
                            name="isPublic"
                            control={control}
                            render={({ field }) => (
                                <Switch
                                    id="isPublic"
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    onBlur={field.onBlur}
                                    name={field.name}
                                />
                            )}
                        />
                    </div>

                </div>
                <button type="submit" className="rounded-md bg-cyan-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-cyan-500 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-cyan-600">
                    Upload
                </button>
            </form>
        </div>
    )
}