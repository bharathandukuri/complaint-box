import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { jwtDecode } from "jwt-decode";
import { Eye, EyeOff, Loader2, LockKeyhole, LogIn, User2 } from "lucide-react";
import { toast } from "sonner";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";

import { useIsMobile } from "@/hooks/use-mobile";
import type { JwtPayload } from "@/types/jwt-payload";
import { useLogin } from "@/api/login";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from "@/components/ui/input-group";
import { setJWT } from "@/store/jwt";

const loginSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
    { label: "Admin", username: "admin", password: "admin123" },
    { label: "Mentor", username: "mentor_cse", password: "mentor123" },
    { label: "Student", username: "student_20rce001", password: "student123" },
];

export default function LoginPage() {
    const isMobile = useIsMobile();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: "", password: "" },
        mode: "onSubmit",
    });

    const {
        mutate: login,
        isPending: isLoggingIn,
        error: loginError,
    } = useLogin();

    async function onSubmit(values: LoginFormData) {
        login(values, {
            onSuccess: (r) => {
                if (!r.data?.token) throw new Error("Missing JWT Token");
                const token = r.data.token;
                const decoded = jwtDecode<JwtPayload>(token);
                const expiry = decoded.exp
                    ? new Date(decoded.exp * 1000)
                    : new Date(Date.now() + 86400000);

                setJWT(token, expiry);
            },
        });
    }

    function fillDemoCredentials(username: string, password: string) {
        form.setValue("username", username, { shouldValidate: true });
        form.setValue("password", password, { shouldValidate: true });
    }

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-background via-background to-muted flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-[1100px] grid grid-cols-1 md:grid-cols-5 gap-0 rounded-2xl overflow-hidden shadow-xl border bg-card">
                {!isMobile && (
                    <div className="relative hidden md:block md:col-span-3 min-h-[540px]">
                        <img
                            src="/college.png"
                            alt="College"
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/65 to-black/85 backdrop-blur-[1px] flex flex-col items-center justify-center p-8 text-center">
                            <div className="bg-white rounded-lg p-2.5 shadow-lg mb-6">
                                <img
                                    src="/rce-banner.png"
                                    alt="RCE Logo"
                                    className="h-16 object-contain"
                                />
                            </div>
                            <h2 className="text-3xl font-bold mb-2 text-white font-poppins tracking-tight">
                                RCE Complaint Box
                            </h2>
                            <p className="text-sm max-w-sm text-white/80 leading-relaxed">
                                A centralized platform for students to raise
                                concerns securely and track resolutions in real
                                time.
                            </p>
                        </div>
                    </div>
                )}

                <div className="md:col-span-2 flex items-center justify-center p-6 sm:p-8">
                    <Card className="w-full sm:max-w-md border-0 shadow-none bg-transparent py-2">
                        <CardHeader className="space-y-1 text-center px-0">
                            {isMobile && (
                                <div className="bg-white rounded-lg p-2 shadow-md mb-4 mx-auto w-fit">
                                    <img
                                        src="/rce-banner.png"
                                        alt="RCE Logo"
                                        className="h-14 object-contain"
                                    />
                                </div>
                            )}
                            <CardTitle className="text-3xl font-bold text-foreground font-poppins">
                                Welcome Back
                            </CardTitle>
                            <CardDescription className="text-muted-foreground">
                                Sign in to access your portal
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            {loginError && (
                                <Alert variant="destructive" className="mb-4">
                                    <AlertDescription>
                                        {loginError?.response?.data.message ??
                                            loginError?.message}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <Form {...form}>
                                <form
                                    onSubmit={form.handleSubmit(onSubmit)}
                                    className="space-y-4"
                                >
                                    <FieldGroup className="gap-4">
                                        <Controller
                                            control={form.control}
                                            name="username"
                                            render={({ field, fieldState }) => (
                                                <Field
                                                    data-invalid={
                                                        fieldState.invalid
                                                    }
                                                >
                                                    <FieldLabel htmlFor="username">
                                                        Username
                                                    </FieldLabel>
                                                    <InputGroup>
                                                        <InputGroupAddon>
                                                            <User2 className="h-4 w-4" />
                                                        </InputGroupAddon>
                                                        <InputGroupInput
                                                            {...field}
                                                            id="username"
                                                            placeholder="Enter your username"
                                                            autoComplete="username"
                                                        />
                                                    </InputGroup>
                                                    {fieldState.error && (
                                                        <FieldError>
                                                            {
                                                                fieldState.error
                                                                    .message
                                                            }
                                                        </FieldError>
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        <Controller
                                            control={form.control}
                                            name="password"
                                            render={({ field, fieldState }) => (
                                                <Field
                                                    data-invalid={
                                                        fieldState.invalid
                                                    }
                                                >
                                                    <FieldLabel htmlFor="password">
                                                        Password
                                                    </FieldLabel>
                                                    <InputGroup>
                                                        <InputGroupAddon>
                                                            <LockKeyhole className="h-4 w-4" />
                                                        </InputGroupAddon>
                                                        <InputGroupInput
                                                            {...field}
                                                            id="password"
                                                            type={
                                                                showPassword
                                                                    ? "text"
                                                                    : "password"
                                                            }
                                                            placeholder="••••••••"
                                                            autoComplete="current-password"
                                                        />
                                                        <InputGroupAddon align="inline-end">
                                                            <InputGroupButton
                                                                type="button"
                                                                size="icon-xs"
                                                                onClick={() =>
                                                                    setShowPassword(
                                                                        !showPassword
                                                                    )
                                                                }
                                                                aria-label={
                                                                    showPassword
                                                                        ? "Hide password"
                                                                        : "Show password"
                                                                }
                                                            >
                                                                {showPassword ? (
                                                                    <EyeOff className="h-4 w-4" />
                                                                ) : (
                                                                    <Eye className="h-4 w-4" />
                                                                )}
                                                            </InputGroupButton>
                                                        </InputGroupAddon>
                                                    </InputGroup>
                                                    {fieldState.error && (
                                                        <FieldError>
                                                            {
                                                                fieldState.error
                                                                    .message
                                                            }
                                                        </FieldError>
                                                    )}
                                                </Field>
                                            )}
                                        />
                                    </FieldGroup>

                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toast.info(
                                                    "Please contact your department administrator to reset your password."
                                                )
                                            }
                                            className="text-xs font-medium text-primary hover:underline cursor-pointer"
                                        >
                                            Forgot your password?
                                        </button>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isLoggingIn}
                                        className="w-full gap-2"
                                    >
                                        {isLoggingIn ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                <LogIn className="h-4 w-4" />
                                                Sign In
                                            </>
                                        )}
                                    </Button>

                                    <div className="pt-3 border-t">
                                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground text-center mb-2">
                                            Quick Demo Credentials
                                        </p>
                                        <div className="grid grid-cols-3 gap-2">
                                            {DEMO_ACCOUNTS.map((acc) => (
                                                <Button
                                                    key={acc.label}
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-xs h-8"
                                                    onClick={() =>
                                                        fillDemoCredentials(
                                                            acc.username,
                                                            acc.password
                                                        )
                                                    }
                                                >
                                                    {acc.label}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
