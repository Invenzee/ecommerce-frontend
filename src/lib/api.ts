import { ProductFormData } from '@/components/admin/products/ProductFormModal'
import axiosClient from '@/utils/axiosClient'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

const API_BASE_URL = 'https://oblivious-zella-hyperidealistically.ngrok-free.dev/api'

export interface Category {
    _id: string
    name: string
    image: string
    slug: string
    __v: number
}

export interface Product {
    _id: string
    name: string
    description?: string
    price: number
    salePrice: number | null
    images: string[]
    category?: Category
    brand: string | null
    stock: number
    ratings: number
    newArrival: boolean
    bestSeller: boolean
    createdAt: string
    updatedAt: string
    __v: number
}

export interface HomeData {
    status: boolean
    data: {
        popularCategories: Category[]
        newArrivals: Product[]
        bestSellers: Product[]
    }
}

export interface CategoryResponse {
    status: boolean
    data: Category[]
}

export const homeApi = {
    getHomeData: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/home`)
        return data
    },
    globalSearchData: async (keyword: string) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/search?keyword=${keyword}`)
        return data
    }
}

export const productApi = {
    getProductById: async (id: string) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/products/${id}`)
        return data
    },
    getProducts: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/products`)
        return data
    },
    createProduct: () => {
        return useMutation({
            mutationFn: async (product: any) => {
                const res = await axiosClient.post(`${API_BASE_URL}/products`, product)
                return res
            }
        })
    },
    updateProduct: () => {
        return useMutation({
            mutationFn: async (product: { id: string, formData: any }) => {
                const res = await axiosClient.put(`${API_BASE_URL}/products/${product.id}`, product.formData)
                return res
            }
        })
    },
    deleteProduct: () => {
        return useMutation({
            mutationFn: async (id: string) => {
                const res = await axiosClient.delete(`${API_BASE_URL}/products/${id}`)
                return res
            }
        })
    }
}

export const categoryApi = {
    getCategories: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/category`)
        return data
    },
    getCategoryById: async (id: string) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/category/by-category/${id}`)
        return data
    },
    createCategory: () => {
        return useMutation({
            mutationFn: async (category: { name: string, image: string }) => {
                const res = await axiosClient.post(`${API_BASE_URL}/category`, category, { withCredentials: true })
                return res
            }
        })
    },
    updateCategory: () => {
        return useMutation({
            mutationFn: async (category: { _id: string, name: string, image: string }) => {
                const res = await axiosClient.put(`${API_BASE_URL}/category/${category._id}`, category)
                return res
            }
        })
    },
    deleteCategory: () => {
        return useMutation({
            mutationFn: async (id: string) => {
                const res = await axiosClient.delete(`${API_BASE_URL}/category/${id}`)
                return res
            }
        })
    }
}


export const authApi = {
    login: () => {
        return useMutation({
            mutationFn: async (credentials: { email: string, password: string }) => {
                const res = await axiosClient.post(`${API_BASE_URL}/users/login`, credentials)
                return res
            }
        })
    },
    forgotPassword: () => {
        return useMutation({
            mutationFn: async (email: string) => {
                const res = await axiosClient.post(`${API_BASE_URL}/auth/forgot-password`, { email })
                return res
            }
        })
    },
    verifyOTP: () => {
        return useMutation({
            mutationFn: async (payload: { email: string, otp: string }) => {
                const res = await axiosClient.post(`${API_BASE_URL}/auth/verify-otp`, payload)
                return res
            }
        })
    },
    resetPassword: () => {
        return useMutation({
            mutationFn: async (payload: { email: string, otp: string, newPassword: string }) => {
                const res = await axiosClient.post(`${API_BASE_URL}/auth/forgot-password`, payload)
                return res
            }
        })
    },

}

export const cartApi = {
    addToCart: () => {
        return useMutation({
            mutationFn: async (product: { productId: string, quantity: number, userId: string, guestId: string }) => {
                const res = await axiosClient.post(`${API_BASE_URL}/cart/add`, product)
                return res
            }
        })
    },
    getCart: async ({ id }: { id: string }) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/cart/${id}`)
        return data
    },
    deleteCart: () => {
        return useMutation({
            mutationFn: async (payload: { id: string, productId: string }) => {
                const res = await axiosClient.delete(`${API_BASE_URL}/cart/remove`, { data: payload })
                return res
            }
        })
    },
    updateCart: () => {
        return useMutation({
            mutationFn: async (payload: { id: string, productId: string, qty: number }) => {
                const res = await axiosClient.put(`${API_BASE_URL}/cart/update-qty`, payload)
                return res
            }
        })
    }
}

export const orderApi = {
    createOrder: () => {
        return useMutation({
            mutationFn: async (order: any) => {
                const res = await axiosClient.post(`${API_BASE_URL}/orders/create`, order)
                return res
            }
        })
    },
    getOrderSuccessDetail: async (id: string) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/orders/details/${id}`)
        return data
    },
    getAllOrders: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/orders/admin/all`)
        return data
    },
    updateOrderStatus: () => {
        return useMutation({
            mutationFn: async ({ id, status }: { id: string, status: string }) => {
                const res = await axiosClient.put(`${API_BASE_URL}/orders/admin/update-status/${id}`, { "status": status })
                return res.data
            }
        })
    },
    updateOrderPaymentStatus: () => {
        return useMutation({
            mutationFn: async ({ id, status }: { id: string, status: string }) => {
                const res = await axiosClient.put(`${API_BASE_URL}/orders/admin/update-payment/${id}`, { "status": status })
                return res.data
            }
        })
    },
    getUserOrders: async (userId: string) => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/orders/user/${userId}`)
        return data
    },
    getPendingOrders: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/users/orders/pending`)
        return data
    },
    getDeliveredOrders: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/users/orders/delivered`)
        return data
    }
}

export const userApi = {
    getProfile: async () => {
        const { data } = await axiosClient.get(`${API_BASE_URL}/users/profile`)
        return data
    },
    updateProfile: () => {
        return useMutation({
            mutationFn: async (profileData: any) => {
                const res = await axiosClient.put(`${API_BASE_URL}/users/profile`, profileData)
                return res.data
            }
        })
    }
}