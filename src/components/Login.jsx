import { Button } from "@/components/ui/button"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FieldError } from "@/components/ui/field"
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "sonner"
import { login as AuthLogin } from "@/store/authSlice"
import { useNavigate } from "react-router-dom";


export function Login() {

    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();

    const [loginMethod, setLoginMethod] = useState("email"); // "email" or "username"
    const { register, handleSubmit, formState: { errors } } = useForm();
    const usedispatch = useDispatch();

    const handleLogin = async (data) => {
        try {

            const res = await axios.post("/api/v1/users/login", data);

            const response = res.data;

            if (!response.status || response.status !== 200) {
                toast.error(`Login failed: No user data in response`);

                console.error("Login failed: No user data in response", response.data);
                return;
            }

            usedispatch(AuthLogin(response.data.user));
            toast.success("Login successful!");

            navigate("/dashboard");

        } catch (error) {
            console.error("Login error:", error);
            toast.error(`Login failed: ${error.response?.data?.message || error.message}`);
        }
    }


    useEffect(() => {
        if (user) {
            toast.warning("You are already logged in. Redirecting to dashboard...", {
                id: "already-logged-in",
            });
            navigate("/dashboard", { replace: true });
        }
    }, [user, navigate]);

    const toggleLoginMethod = () => {
        setLoginMethod((prevMethod) => (prevMethod === "email" ? "username" : "email"));
    }
    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>Login to your account</CardTitle>
                <CardDescription>
                    Enter your email below to login to your account
                </CardDescription>
                <CardAction>
                    <Button variant="link" onClick={() => navigate("/signup")}>Sign Up</Button>
                </CardAction>
            </CardHeader>
            <form onSubmit={handleSubmit(handleLogin)}>
                <CardContent>
                    {loginMethod === "email" ? (
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    {...register("email", {
                                        validate: {
                                            matchPatern: (value) => /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/.test(value) || "Please Enter a Valid Email",
                                        }
                                    })}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <a
                                        href="#"
                                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                    >
                                        Forgot your password?
                                    </a>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? "password-error" : undefined}
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: {
                                            value: 8,
                                            message: "password must be at least 8 character long"
                                        }
                                    })} />
                                {errors.password && (
                                    <FieldError id="password-error" role="alert" className="text-sm text-destructive">
                                        {errors.password.message}
                                    </FieldError>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            <div className="grid gap-2">
                                <Label htmlFor="username">Username</Label>
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="username"
                                    required
                                    {...register("username", {
                                        minLength: {
                                            value: 3,
                                            message: "username must be at least 3 character long"
                                        }
                                    })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <a
                                        href="#"
                                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                    >
                                        Forgot your password?
                                    </a>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? "password-error" : undefined}
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: {
                                            value: 8,
                                            message: "password must be at least 8 character long"
                                        }
                                    })} />
                                {errors.password && (
                                    <FieldError id="password-error" role="alert" className="text-sm text-destructive">
                                        {errors.password.message}
                                    </FieldError>
                                )}
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex-col gap-2">
                    <Button type="submit" className="w-full">
                        Login
                    </Button>
                    <Button
                        type="button"
                        onClick={toggleLoginMethod}
                        variant="outline" className="w-full">
                        Login with {loginMethod === "email" ? "Username" : "Email"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}
