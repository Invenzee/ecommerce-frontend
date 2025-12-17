"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    BarChart3,
    Tags,
    Truck,
    MessageSquare,
    ChevronLeft,
    ChevronRight,
    Store,
} from "lucide-react";
import { useSidebarStore } from "@/store/useSidebarStore";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";


const menuItems = [
    {
        title: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin/dashboard",
    },
    {
        title: "Categories",
        icon: Tags,
        href: "/admin/categories",
    },
    {
        title: "Products",
        icon: Package,
        href: "/admin/products",
    },
    {
        title: "Orders",
        icon: ShoppingCart,
        href: "/admin/orders",
    },
    {
        title: "Customers",
        icon: Users,
        href: "/admin/customers",
    },
    {
        title: "Settings",
        icon: Settings,
        href: "/admin/settings",
    },
];

export default function AdminSidebar() {
    const { isCollapsed, toggleSidebar } = useSidebarStore();
    const pathname = usePathname();

    return (
        <TooltipProvider delayDuration={300}>
            <aside
                className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 ${isCollapsed ? "w-20" : "w-64"
                    }`}
            >
                {/* Logo Section */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
                    {!isCollapsed && (
                        <Link href="/admin/dashboard" className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Store className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-bold text-lg text-gray-800">Admin Panel</span>
                        </Link>
                    )}
                    {isCollapsed && (
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
                            <Store className="w-5 h-5 text-white" />
                        </div>
                    )}
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 overflow-y-auto py-4">
                    <ul className="space-y-1 px-4">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = item.icon;

                            const linkContent = (
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group ${isActive
                                        ? "bg-primary text-white shadow-md"
                                        : "text-gray-600 hover:bg-gray-100 hover:text-primary"
                                        } ${isCollapsed ? "justify-center" : ""}`}
                                >
                                    <Icon
                                        className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-gray-500 group-hover:text-primary"
                                            }`}
                                    />
                                    {!isCollapsed && (
                                        <span className="font-medium text-sm">{item.title}</span>
                                    )}
                                </Link>
                            );

                            return (
                                <li key={item.href}>
                                    {isCollapsed ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                {linkContent}
                                            </TooltipTrigger>
                                            <TooltipContent side="right" className="font-medium">
                                                {item.title}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        linkContent
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Footer - Collapse Toggle */}
                <div className="border-t border-gray-200 p-3">
                    <button
                        onClick={toggleSidebar}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-primary transition-all duration-200 ${isCollapsed ? "justify-center" : ""
                            }`}
                        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                    >
                        {isCollapsed ? (
                            <ChevronRight className="w-5 h-5" />
                        ) : (
                            <>
                                <ChevronLeft className="w-5 h-5" />
                                <span className="text-sm font-medium">Collapse</span>
                            </>
                        )}
                    </button>
                </div>
            </aside>
        </TooltipProvider>
    );
}
