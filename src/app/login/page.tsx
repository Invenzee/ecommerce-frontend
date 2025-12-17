"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, Lock, Mail, ArrowLeft, KeyRound } from "lucide-react";
import { authApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveToken } from "@/utils/auth";
import { socket } from "@/lib/socket";

type ForgotPasswordStep = 'login' | 'request-otp' | 'verify-otp' | 'reset-password';

export default function AdminLogin() {
    const [step, setStep] = useState<ForgotPasswordStep>('login');
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isResending, setIsResending] = useState(false);

    const router = useRouter();

    // API mutations
    const loginMutation = authApi.login();
    const forgotPasswordMutation = authApi.forgotPassword();
    const verifyOTPMutation = authApi.verifyOTP();
    const resetPasswordMutation = authApi.resetPassword();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        loginMutation.mutate({ email, password }, {
            onSuccess: (res) => {
                const token = res.data.token;
                const userId = res.data.data?.id || res.data.data?._id;
                const role = res.data.data?.role || 'user';

                console.log('Login Response:', res.data);

                // Save to localStorage and cookies
                saveToken(token, userId, role);
                localStorage.removeItem("guest_id")

                toast.success("Login successful");

                socket.connect();
                // Redirect based on role
                if (role === 'admin') {
                    socket.emit("joinAdmin");
                    console.log('Redirecting to admin dashboard...');
                    router.push("/admin/dashboard");
                } else {
                    socket.emit("joinUser", userId);
                    console.log('Redirecting to home...');
                    router.push("/");
                }

                return () => {
                    socket.disconnect();
                };
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message || "Login failed";
                toast.error(errorMessage);
            },
        })
    };

    const handleForgotPassword = () => {
        if (!email) {
            toast.error("Please enter your email address");
            return;
        }

        forgotPasswordMutation.mutate(email, {
            onSuccess: (res) => {
                toast.success("OTP sent to your email");
                setStep('verify-otp');
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message || "Failed to send OTP";
                toast.error(errorMessage);
            }
        });
    };

    const handleVerifyOTP = () => {
        if (!otp) {
            toast.error("Please enter the OTP");
            return;
        }

        verifyOTPMutation.mutate({ email, otp }, {
            onSuccess: (res) => {
                toast.success("OTP verified successfully");
                setStep('reset-password');
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message || "Invalid OTP";
                toast.error(errorMessage);
            }
        });
    };

    const handleResendOTP = () => {
        setIsResending(true);
        forgotPasswordMutation.mutate(email, {
            onSuccess: () => {
                toast.success("New OTP sent to your email");
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message || "Failed to resend OTP";
                toast.error(errorMessage);
            },
            onSettled: () => {
                setIsResending(false);
            }
        });
    };

    const handleResetPassword = () => {
        if (!newPassword || !confirmPassword) {
            toast.error("Please enter and confirm your new password");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        resetPasswordMutation.mutate({ email, otp, newPassword }, {
            onSuccess: (res) => {
                toast.success("Password reset successfully. Please login with your new password.");
                setStep('login');
                setPassword("");
                setOtp("");
                setNewPassword("");
                setConfirmPassword("");
            },
            onError: (error: any) => {
                const errorMessage = error.response?.data?.message || "Failed to reset password";
                toast.error(errorMessage);
            }
        });
    };

    const handleBackToLogin = () => {
        setStep('login');
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
    };

    const handleBackToVerify = () => {
        setStep('verify-otp');
        setNewPassword("");
        setConfirmPassword("");
    };

    const renderLoginForm = () => (
        <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                    Email Address
                </Label>
                <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <Input
                        id="email"
                        type="email"
                        placeholder="admin@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg"
                        required
                        disabled={loginMutation.isPending}
                    />
                </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                    Password
                </Label>
                <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-11 pr-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg"
                        required
                        disabled={loginMutation.isPending}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                        disabled={loginMutation.isPending}
                    >
                        {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                        ) : (
                            <Eye className="w-5 h-5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                        disabled={loginMutation.isPending}
                    />
                    <span className="text-gray-600 group-hover:text-gray-900 transition-colors">
                        Remember me
                    </span>
                </label>
                <button
                    type="button"
                    onClick={() => {
                        if (!email) {
                            setStep('request-otp');
                        } else {
                            handleForgotPassword();
                        }
                    }}
                    className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
                    disabled={loginMutation.isPending}
                >
                    Forgot password?
                </button>
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                disabled={loginMutation.isPending}
            >
                {loginMutation.isPending ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Signing in...
                    </div>
                ) : (
                    "Sign In"
                )}
            </Button>
        </form>
    );

    const renderRequestOTPForm = () => (
        <div className="space-y-5">
            <button
                type="button"
                onClick={handleBackToLogin}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors mb-4"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to login
            </button>

            <div className="space-y-2">
                <Label htmlFor="forgot-email" className="text-sm font-semibold text-gray-700">
                    Enter your email address
                </Label>
                <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <Input
                        id="forgot-email"
                        type="email"
                        placeholder="admin@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg"
                        required
                        disabled={forgotPasswordMutation.isPending}
                    />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                    We'll send an OTP to reset your password
                </p>
            </div>

            <Button
                type="button"
                onClick={handleForgotPassword}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={forgotPasswordMutation.isPending}
            >
                {forgotPasswordMutation.isPending ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending OTP...
                    </div>
                ) : (
                    "Send OTP"
                )}
            </Button>
        </div>
    );

    const renderVerifyOTPForm = () => (
        <div className="space-y-5">
            <button
                type="button"
                onClick={handleBackToLogin}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors mb-4"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to login
            </button>

            <div className="space-y-2">
                <Label htmlFor="otp" className="text-sm font-semibold text-gray-700">
                    Enter OTP sent to {email}
                </Label>
                <div className="relative group">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <Input
                        id="otp"
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="pl-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg text-center tracking-widest text-lg"
                        required
                        disabled={verifyOTPMutation.isPending}
                    />
                </div>
                <div className="flex justify-between items-center mt-2">
                    <p className="text-sm text-gray-500">
                        Check your email for the OTP
                    </p>
                    <button
                        type="button"
                        onClick={handleResendOTP}
                        className="text-sm text-primary hover:text-primary/80 font-medium transition-colors disabled:opacity-50"
                        disabled={isResending || verifyOTPMutation.isPending}
                    >
                        {isResending ? "Resending..." : "Resend OTP"}
                    </button>
                </div>
            </div>

            <Button
                type="button"
                onClick={handleVerifyOTP}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={verifyOTPMutation.isPending}
            >
                {verifyOTPMutation.isPending ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Verifying...
                    </div>
                ) : (
                    "Verify OTP"
                )}
            </Button>
        </div>
    );

    const renderResetPasswordForm = () => (
        <div className="space-y-5">
            <button
                type="button"
                onClick={handleBackToVerify}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors mb-4"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to OTP verification
            </button>

            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-sm font-semibold text-gray-700">
                        New Password
                    </Label>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <Input
                            id="new-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter new password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="pl-11 pr-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg"
                            required
                            disabled={resetPasswordMutation.isPending}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                            disabled={resetPasswordMutation.isPending}
                        >
                            {showPassword ? (
                                <EyeOff className="w-5 h-5" />
                            ) : (
                                <Eye className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-semibold text-gray-700">
                        Confirm New Password
                    </Label>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <Input
                            id="confirm-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="pl-11 pr-11 h-12 border-2 border-gray-200 focus:border-primary transition-all duration-200 rounded-lg"
                            required
                            disabled={resetPasswordMutation.isPending}
                        />
                    </div>
                </div>
            </div>

            <Button
                type="button"
                onClick={handleResetPassword}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={resetPasswordMutation.isPending}
            >
                {resetPasswordMutation.isPending ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Resetting Password...
                    </div>
                ) : (
                    "Reset Password"
                )}
            </Button>
        </div>
    );

    const getStepTitle = () => {
        switch (step) {
            case 'login':
                return "Admin Portal";
            case 'request-otp':
                return "Reset Password";
            case 'verify-otp':
                return "Verify OTP";
            case 'reset-password':
                return "Set New Password";
            default:
                return "Admin Portal";
        }
    };

    const getStepDescription = () => {
        switch (step) {
            case 'login':
                return "Sign in to access your dashboard";
            case 'request-otp':
                return "Enter your email to receive a reset code";
            case 'verify-otp':
                return "Enter the OTP sent to your email";
            case 'reset-password':
                return "Enter your new password";
            default:
                return "Sign in to access your dashboard";
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden">
            {/* Background Images with Animation */}
            <div className="absolute inset-0 z-0">
                {/* First Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: "url('/admin-bg-1.png')",
                    }}
                />

                {/* Gradient Overlay */}
                <div
                    className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-primary/70"
                    style={{
                        background: "linear-gradient(135deg, rgba(59, 130, 246, 0.95) 0%, rgba(59, 130, 246, 0.85) 50%, rgba(37, 99, 235, 0.90) 100%)"
                    }}
                />

                {/* Animated Gradient Orbs */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
            </div>

            {/* Content */}
            <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
                <Card className="w-full max-w-md backdrop-blur-sm bg-white/95 shadow-2xl border-0 animate-slide-up">
                    <CardHeader className="space-y-3 text-center pb-6">
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                            {getStepTitle()}
                        </CardTitle>
                        <CardDescription className="text-base text-gray-600">
                            {getStepDescription()}
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        {step === 'login' && renderLoginForm()}
                        {step === 'request-otp' && renderRequestOTPForm()}
                        {step === 'verify-otp' && renderVerifyOTPForm()}
                        {step === 'reset-password' && renderResetPasswordForm()}
                    </CardContent>
                </Card>
            </div>

            {/* CSS Animations */}
            <style jsx>{`
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .animate-slide-up {
                    animation: slideUp 0.6s ease-out;
                }
            `}</style>
        </div>
    );
}