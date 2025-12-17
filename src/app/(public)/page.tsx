"use client"

import Categories from "@/components/user/main/Categories"
import Products from "@/components/user/main/Products"
import Slider from "@/components/user/main/Slider"
import { useSocket } from "@/contexts/socket-context"
import { homeApi } from "@/lib/api"
import { useQuery } from "@tanstack/react-query"
import { useEffect } from "react"
import { toast } from "sonner"

export default function Home() {
  const { socket } = useSocket()

  const { data, isLoading, error } = useQuery({
    queryKey: ['homeData'],
    queryFn: homeApi.getHomeData,
  })

  useEffect(() => {
    const userId = localStorage.getItem("user_id")
    setTimeout(() => {
      if (!userId) {
        const guestId = localStorage.getItem("guest_id")
        if (!guestId) {
          localStorage.setItem("guest_id", Date.now().toString())
        }
      } else if (userId) {
        localStorage.removeItem("guest_id")
      }
    }, 2000)
  }, [])

  useEffect(() => {
    if (!socket) return;

    const userId = localStorage.getItem("user_id");
    if (userId) {
      socket.emit("joinUser", userId);
    }

    socket.on("order_status_update", (data) => {
      console.log("Order status update:", data);
      toast.info(`Order #${data.orderId.slice(-8)} is now ${data.newStatus}`, {
        duration: 5000,
      });
    });

    socket.on("payment_status_update", (data) => {
      console.log("Payment status update:", data);
      toast.info(`Payment for Order #${data.orderId.slice(-8)} is ${data.newStatus}`, {
        duration: 5000,
      });
    });

    return () => {
      socket.off("order_status_update");
      socket.off("payment_status_update");
    };
  }, [socket]);

  if (isLoading) {
    return (
      <main className="p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-500 text-lg">Error loading data</p>
            <p className="text-gray-600 mt-2">{error.message}</p>
          </div>
        </div>
      </main>
    )
  }

  if (!data || !data.data) {
    return (
      <main className="p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-gray-600">No data available</p>
        </div>
      </main>
    )
  }

  const { popularCategories, newArrivals, bestSellers } = data.data

  return (
    <main className="p-8">
      {/* Slider */}
      <Slider />

      {/* Popular Categories */}
      {popularCategories && popularCategories.length > 0 && (
        <Categories title="Popular Categories" categories={popularCategories} />
      )}

      {/* NEW ARRIVALS */}
      {newArrivals && newArrivals.length > 0 && (
        <Products title="New Arrivals" products={newArrivals.slice(0, 5)} />
      )}

      {/* BEST SELLERS */}
      {bestSellers && bestSellers.length > 0 && (
        <Products title="Best Sellers" products={bestSellers.slice(0, 8)} />
      )}

      {/* Image */}
      <img
        src="https://homazing.pk/cdn/shop/files/1920x800_wollar_desktop.webp?v=1763036819&width=1500"
        className="rounded-3xl w-full h-160 object-cover"
        alt="Banner"
      />

      {/* Kitchen Essentials - Filter from all products */}
      {newArrivals && newArrivals.length > 0 && (
        <Products
          title="Kitchen Essentials"
          products={newArrivals.filter((p: any) => p.category?.name?.toLowerCase()?.includes('kitchen')).slice(0, 10)}
        />
      )}

      {/* Image */}
      <img
        src="https://homazing.pk/cdn/shop/files/Self_Adhesive_141558ff-be17-4e42-be81-1f440866cbfe.webp?v=1763037595&width=1500"
        className="rounded-3xl w-full h-160 object-cover"
        alt="Banner"
      />

      {/* Household Accessories */}
      {bestSellers && bestSellers.length > 0 && (
        <Products
          title="Household Accessories"
          products={bestSellers.slice(0, 10)}
        />
      )}
    </main>
  )
}