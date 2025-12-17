"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { removeToken } from "@/utils/auth";
import { toast } from "sonner";

interface LogoutButtonProps {
    variant?: "default" | "outline" | "destructive" | "ghost" | "link" | "secondary";
    size?: "default" | "sm" | "lg" | "icon";
    className?: string;
}

export default function LogoutButton({ variant = "outline", size = "default", className = "" }: LogoutButtonProps) {
    const router = useRouter();

    const handleLogout = () => {
        // Remove all auth data (localStorage + cookies)
        removeToken();

        toast.success("Logged out successfully");

        // Redirect to login page
        router.push("/login");

        // Force page reload to clear all state
        setTimeout(() => {
            window.location.href = "/login";
        }, 100);
    };

    return (
        <Button
            onClick={handleLogout}
            variant={variant}
            size={size}
            className={className}
        >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
        </Button>
    );
}
