"use client"

import Image from "next/image"
import SearchBar from "./SearchBar"
import CartIcon from "./CartIcon"
import BottomHeader from "./BottomHeader"
import Link from "next/link"
import { LogOut, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { isAuthenticated, removeToken } from "@/utils/auth"
import { toast } from "sonner"

export default function Header() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // Check authentication status on mount and when needed
  useEffect(() => {
    setIsLoggedIn(isAuthenticated())
  }, [])

  const handleLogout = () => {
    removeToken();

    toast.success("Logged out successfully");

    setIsLoggedIn(false);

    setTimeout(() => {
      window.location.href = "/login";
    }, 100);
  };

  return (
    <header>

      {/* Top Bar */}
      <div className="w-full border-b border-primary py-2 flex items-center justify-center">
        <p className="text-sm font-semibold">ENJOY FREE DELIVERY ON ORDERS ABOVE PKR 3000.</p>
      </div>

      {/* Main Header */}
      <div className="w-full flex items-center justify-between py-4 px-8 gap-8 border-b border-primary">

        {/* Logo */}
        <Link href="/">
          <Image src="/logo.png" className="cursor-pointer" width={200} height={100} alt="logo" />
        </Link>

        {/* Search Bar */}
        <SearchBar />

        <div className="flex items-center gap-4">

          {/* Cart Icon */}
          <CartIcon />

          {/* Conditional: User Dropdown or Login Button */}
          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="cursor-pointer">
                <div className="bg-primary p-1.5 text-white rounded-lg hover:bg-primary/90 transition-colors">
                  <User size={20} />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push('/profile')} className="cursor-pointer">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => router.push('/login')}
              size="sm"
              className="gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" />
              Login
            </Button>
          )}
        </div>

      </div>

      {/* Bottom Header */}
      <BottomHeader />



    </header>
  )
}
