import axios from "axios";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stars } from "lucide-react";
import { login as AuthLogin } from "@/store/authSlice";
import { useDispatch } from "react-redux";

export function Signup() {
    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "onTouched" });
    const dispatch = useDispatch();

    const handleRegister = async (data) => {
        try {
            await axios.post("/api/v1/users/register", data);

            let authenticatedUser;
            try {
                const loginResponse = await axios.post("/api/v1/users/login", {
                    email: data.email,
                    password: data.password,
                });
                authenticatedUser = loginResponse.data?.data?.user;
            } catch (error) {
                console.error("Account created, but automatic sign-in failed:", error);
                toast.error("Account created, but automatic sign-in failed. Please sign in to continue.");
                navigate("/login");
                return;
            }

            if (!authenticatedUser) {
                toast.error("Account created, but automatic sign-in failed. Please sign in to continue.");
                navigate("/login");
                return;
            }

            dispatch(AuthLogin(authenticatedUser));
            toast.success("Account created. Please check your email to verify your account.");
            navigate("/verifyUser");
        } catch (error) {
            console.error("Registration failed:", error);
            toast.error(error.response?.data?.message || "Could not create your account. Please try again.");
        }
    };

    function randomUsernameGenerator(length = 10) {
        if (length < 2) {
            throw new Error("Length must be at least 2 to include both letters and digits.");
        }

        const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const digits = "0123456789";
        const CHARS = letters + digits;
        const randomBytes = new Uint32Array(length);
        crypto.getRandomValues(randomBytes);

        // Guarantee at least one letter and one digit
        const result = [
            letters[randomBytes[0] % letters.length],
            digits[randomBytes[1] % digits.length],
        ];

        for (let i = 2; i < length; i++) {
            result.push(CHARS[randomBytes[i] % CHARS.length]);
        }

        // Shuffle so the letter/digit positions aren't predictable
        for (let i = result.length - 1; i > 0; i--) {
            const j = randomBytes[i % randomBytes.length] % (i + 1);
            [result[i], result[j]] = [result[j], result[i]];
        }

        return "user_" + result.join("");
    }
    return (
        <div className="flex min-h-[calc(100svh-3.5rem)] w-full items-center justify-center bg-linear-to-br from-cyan-50/70 via-background to-violet-50/60 px-4 py-10 dark:from-cyan-950/20 dark:via-background dark:to-violet-950/20 sm:px-6">
            <Card className="w-full max-w-lg border border-border/70 bg-card/95 shadow-xl shadow-cyan-950/5 ring-1 ring-foreground/5 backdrop-blur">
                <CardHeader className="gap-2 border-b border-border/60 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                        Join VideoTube
                    </p>
                    <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        Create your account
                    </CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                        Sign up to share videos, follow creators, and join the conversation.
                    </CardDescription>
                </CardHeader>

                <form noValidate onSubmit={handleSubmit(handleRegister)}>
                    <CardContent className="space-y-5 px-6 py-6 sm:px-8">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="grid content-start gap-2">
                                <Label htmlFor="firstName">First name</Label>
                                <Input
                                    id="firstName"
                                    type="text"
                                    autoComplete="given-name"
                                    placeholder="Jane"
                                    aria-invalid={Boolean(errors.firstName)}
                                    aria-describedby={errors.firstName ? "firstName-error" : undefined}
                                    {...register("firstName", { required: "First name is required" })}
                                />
                                <FieldError id="firstName-error">{errors.firstName?.message}</FieldError>
                            </div>

                            <div className="grid content-start gap-2">
                                <Label htmlFor="lastName">Last name</Label>
                                <Input
                                    id="lastName"
                                    type="text"
                                    autoComplete="family-name"
                                    placeholder="Doe"
                                    aria-invalid={Boolean(errors.lastName)}
                                    aria-describedby={errors.lastName ? "lastName-error" : undefined}
                                    {...register("lastName", { required: "Last name is required" })}
                                />
                                <FieldError id="lastName-error">{errors.lastName?.message}</FieldError>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="username">Username</Label>
                            <div className="grid flex-1 grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_auto]">
                                <Input
                                    id="username"
                                    type="text"
                                    autoComplete="username"
                                    placeholder="jane_doe"
                                    aria-invalid={Boolean(errors.username)}
                                    aria-describedby={errors.username ? "username-error" : undefined}
                                    {...register("username", {
                                        required: "Username is required",
                                        minLength: { value: 3, message: "Username must be at least 3 characters" },
                                        maxLength: { value: 30, message: "Username cannot exceed 30 characters" },
                                    })}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    aria-label="Generate a random username"
                                    title="Generate a random username"
                                    onClick={() => {
                                        setValue("username", randomUsernameGenerator(), {
                                            shouldDirty: true,
                                            shouldTouch: true,
                                            shouldValidate: true,
                                        });
                                    }}
                                >
                                    <Stars aria-hidden="true" />
                                </Button>
                            </div>
                            <FieldError id="username-error">{errors.username?.message}</FieldError>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="jane@example.com"
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? "email-error" : undefined}
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Enter a valid email address",
                                    },
                                })}
                            />
                            <FieldError id="email-error">{errors.email?.message}</FieldError>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="At least 8 characters"
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? "password-error" : undefined}
                                {...register("password", {
                                    required: "Password is required",
                                    minLength: { value: 8, message: "Password must be at least 8 characters" },
                                })}
                            />
                            <FieldError id="password-error">{errors.password?.message}</FieldError>
                        </div>
                    </CardContent>

                    <CardFooter className="flex-col gap-4 border-t border-border/60 px-6 py-5 sm:px-8">
                        <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>
                            {isSubmitting ? "Creating account..." : "Create account"}
                        </Button>
                        <p className="text-center text-sm text-muted-foreground">
                            Already have an account?{" "}
                            <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
