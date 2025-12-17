import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartStore = {
    userId: string | null;
    guestId: string | null;
    setUserId: (id: string | null) => void;
    setGuestId: (id: string | null) => void;
};

export const useCartStore = create<CartStore>()(
    persist(
        (set) => ({
            userId: null,
            guestId: null,
            setUserId: (id) => set({ userId: id }),
            setGuestId: (id) => set({ guestId: id }),
        }),
        {
            name: "cart-store", // localStorage key
        }
    )
);
