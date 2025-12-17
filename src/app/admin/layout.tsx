"use client";

import AdminHeader from "@/components/admin/global/AdminHeader";
import AdminSidebar from "@/components/admin/global/AdminSidebar";
import { useSidebarStore } from "@/store/useSidebarStore";

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const { isCollapsed } = useSidebarStore();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar */}
            <AdminSidebar />

            {/* Main Content Area */}
            <div className={`transition-all duration-300 ${isCollapsed ? "ml-20" : "ml-64"}`}>
                {/* Header */}
                <AdminHeader />

                {/* Page Content */}
                <main className="pt-16 min-h-screen">
                    <div className="p-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
