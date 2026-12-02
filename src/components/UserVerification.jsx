import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { login } from "@/store/authSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel, FieldError } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export function UserVerification() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isResending, setIsResending] = useState(false);
  const initialCodeSent = useRef(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { code: "" },
    mode: "onTouched",
  });

  const sendVerificationCode = useCallback(async () => {
    setIsResending(true);
    try {
      await axios.post("/api/v1/users/sendVerficationEmail");
      toast.success("Verification email sent. Please check your inbox.", {
        id: "verification-email-sent",
      });
    } catch (error) {
      console.error("Could not send verification email:", error);
      toast.error(error.response?.data?.message || "Could not send the verification code.");
    } finally {
      setIsResending(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    if (user.verified) {
      navigate("/dashboard", { replace: true });
      return;
    }

    if (!initialCodeSent.current) {
      initialCodeSent.current = true;
      void sendVerificationCode();
    }
  }, [user, navigate, sendVerificationCode]);

  const handleVerification = async ({ code }) => {
    try {
      const response = await axios.post("/api/v1/users/verify", { otp: code });
      const verifiedUser = response.data?.data?.user;

      if (response.status !== 200 || !verifiedUser) {
        throw new Error("The verification response did not include the updated user.");
      }

      dispatch(login(verifiedUser));
      toast.success("Your account has been verified.");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Verification failed:", error);
      toast.error(error.response?.data?.message || error.message || "Verification failed. Please try again.");
    }
  };

  if (!user?.email) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to verify your account</CardTitle>
          <CardDescription>
            You need to be signed in before you can verify your email address.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button className="w-full" render={<Link to="/login" />}>
            Go to sign in
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the six-digit verification code sent to{" "}
          <span className="font-medium text-foreground">{user.email}</span>.
        </CardDescription>
      </CardHeader>
      <form noValidate onSubmit={handleSubmit(handleVerification)}>
        <CardContent>
          <Field>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor="otp-verification">Verification code</FieldLabel>
              <Button
                type="button"
                onClick={sendVerificationCode}
                variant="outline"
                size="xs"
                disabled={isResending}
              >
                <RefreshCwIcon className={isResending ? "animate-spin" : undefined} />
                {isResending ? "Sending..." : "Resend code"}
              </Button>
            </div>
            <Controller
              name="code"
              control={control}
              rules={{
                required: "Enter the verification code",
                pattern: {
                  value: /^\d{6}$/,
                  message: "Enter all 6 digits",
                },
              }}
              render={({ field }) => (
                <InputOTP
                  id="otp-verification"
                  maxLength={6}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-invalid={Boolean(errors.code)}
                  aria-describedby={errors.code ? "otp-error" : undefined}
                >
                  <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                  </InputOTPGroup>
                  <InputOTPSeparator className="mx-2" />
                  <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              )}
            />
            <FieldError id="otp-error">{errors.code?.message}</FieldError>
            <FieldDescription>
              Didn’t receive the email? Check your spam folder or resend the code.
            </FieldDescription>
          </Field>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Verifying..." : "Verify email"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
