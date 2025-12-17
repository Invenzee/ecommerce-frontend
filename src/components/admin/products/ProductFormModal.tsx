"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { categoryApi, productApi } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export type ProductFormData = {
    _id?: string;
    name: string;
    description: string;
    price: number;
    salePrice: number;
    images: string[];
    category: string;
    brand: string;
    stock: number;
    ratings: number;
    newArrival: boolean;
    bestSeller: boolean;
};

type ProductFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: ProductFormData) => void;
    initialData?: Partial<ProductFormData>;
    mode: "create" | "edit";
};

export default function ProductFormModal({
    isOpen,
    onClose,
    onSave,
    initialData,
    mode,
}: ProductFormModalProps) {
    const [formData, setFormData] = useState<ProductFormData>({
        name: "",
        description: "",
        price: 0,
        salePrice: 0,
        images: [],
        category: "",
        brand: "",
        stock: 0,
        ratings: 5,
        newArrival: false,
        bestSeller: false,
    });

    const [imageUrl, setImageUrl] = useState("");

    const { data: categories } = useQuery({
        queryKey: ["categories"],
        queryFn: categoryApi.getCategories
    })

    const { mutate: createProduct, isPending: createProductLoading } = productApi.createProduct()
    const { mutate: updateProduct, isPending: updateProductLoading } = productApi.updateProduct()
    const queryClient = useQueryClient()

    // Update form data when initialData changes (for edit mode)
    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                name: initialData.name || "",
                description: initialData.description || "",
                price: initialData.price || 0,
                salePrice: initialData.salePrice || 0,
                images: initialData.images || [],
                category: initialData.category || "",
                brand: initialData.brand || "",
                stock: initialData.stock || 0,
                ratings: initialData.ratings || 5,
                newArrival: initialData.newArrival || false,
                bestSeller: initialData.bestSeller || false,
            });
        } else if (isOpen && !initialData) {
            // Reset for create mode
            setFormData({
                name: "",
                description: "",
                price: 0,
                salePrice: 0,
                images: [],
                category: "",
                brand: "",
                stock: 0,
                ratings: 5,
                newArrival: false,
                bestSeller: false,
            });
        }
    }, [isOpen, initialData]);

    console.log("formData", formData)

    const handleSubmit = () => {
        if (mode === "create") {
            createProduct(formData, {
                onSuccess: () => {
                    toast.success("Product created successfully")
                    queryClient.invalidateQueries({ queryKey: ["products"] })
                    handleClose()
                    setFormData({
                        name: "",
                        description: "",
                        price: 0,
                        salePrice: 0,
                        images: [],
                        category: "",
                        brand: "",
                        stock: 0,
                        ratings: 5,
                        newArrival: false,
                        bestSeller: false,
                    });
                    setImageUrl("");
                },
                onError: () => {
                    toast.error("Failed to create product")
                }
            })
        }
        else if (mode === "edit") {
            updateProduct({ id: initialData?._id!, formData }, {
                onSuccess: () => {
                    toast.success("Product updated successfully")
                    queryClient.invalidateQueries({ queryKey: ["products"] })
                    handleClose()
                    setFormData({
                        name: "",
                        description: "",
                        price: 0,
                        salePrice: 0,
                        images: [],
                        category: "",
                        brand: "",
                        stock: 0,
                        ratings: 5,
                        newArrival: false,
                        bestSeller: false,
                    });
                    setImageUrl("");
                },
                onError: () => {
                    toast.error("Failed to update product")
                }
            })
        }
    };

    const handleClose = () => {
        setFormData({
            name: "",
            description: "",
            price: 0,
            salePrice: 0,
            images: [],
            category: "",
            brand: "",
            stock: 0,
            ratings: 5,
            newArrival: false,
            bestSeller: false,
        });
        setImageUrl("");
        onClose();
    };

    const addImage = () => {
        if (imageUrl.trim()) {
            setFormData({
                ...formData,
                images: [...formData.images, imageUrl.trim()],
            });
            setImageUrl("");
        }
    };

    const removeImage = (index: number) => {
        setFormData({
            ...formData,
            images: formData.images.filter((_, i) => i !== index),
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ maxWidth: "800px" }}>
                <DialogHeader>
                    <DialogTitle>
                        {mode === "create" ? "Add New Product" : "Edit Product"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Fill in the details to create a new product"
                            : "Update product information"}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Basic Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Product Name <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    placeholder="Enter product name"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="brand">
                                    Brand <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="brand"
                                    value={formData.brand}
                                    onChange={(e) =>
                                        setFormData({ ...formData, brand: e.target.value })
                                    }
                                    placeholder="Enter brand name"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <Label htmlFor="category">
                                    Category <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) =>
                                        setFormData({ ...formData, category: value })
                                    }
                                    disabled={createProductLoading || updateProductLoading}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories?.data?.map((category: any) => (
                                            <SelectItem key={category._id} value={category.name}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="Enter product description"
                                rows={4}
                                disabled={createProductLoading || updateProductLoading}
                            />
                        </div>
                    </div>

                    {/* Pricing & Inventory */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Pricing & Inventory
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">
                                    Price (Rs.) <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="price"
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            price: Number(e.target.value),
                                        })
                                    }
                                    placeholder="0"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="salePrice">
                                    Sale Price (Rs.) <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="salePrice"
                                    type="number"
                                    value={formData.salePrice}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            salePrice: Number(e.target.value),
                                        })
                                    }
                                    placeholder="0"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="stock">
                                    Stock Quantity <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="stock"
                                    type="number"
                                    value={formData.stock}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            stock: Number(e.target.value),
                                        })
                                    }
                                    placeholder="0"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Product Features */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Product Features
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="ratings">
                                    Ratings (1-5) <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="ratings"
                                    type="number"
                                    min="1"
                                    max="5"
                                    step="0.1"
                                    value={formData.ratings}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            ratings: Number(e.target.value),
                                        })
                                    }
                                    placeholder="5"
                                    disabled={createProductLoading || updateProductLoading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newArrival" className="block">
                                    New Arrival
                                </Label>
                                <div className="flex items-center h-10">
                                    <input
                                        id="newArrival"
                                        type="checkbox"
                                        checked={formData.newArrival}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                newArrival: e.target.checked,
                                            })
                                        }
                                        className="w-4 h-4 rounded border-gray-300"
                                        disabled={createProductLoading || updateProductLoading}
                                    />
                                    <label htmlFor="newArrival" className="ml-2 text-sm">
                                        Mark as new arrival
                                    </label>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bestSeller" className="block">
                                    Best Seller
                                </Label>
                                <div className="flex items-center h-10">
                                    <input
                                        id="bestSeller"
                                        type="checkbox"
                                        checked={formData.bestSeller}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                bestSeller: e.target.checked,
                                            })
                                        }
                                        className="w-4 h-4 rounded border-gray-300"
                                        disabled={createProductLoading || updateProductLoading}
                                    />
                                    <label htmlFor="bestSeller" className="ml-2 text-sm">
                                        Mark as best seller
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Images */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">Product Images</h3>
                        <div className="flex gap-2">
                            <Input
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="Enter image URL"
                                onKeyPress={(e) => e.key === "Enter" && addImage()}
                                disabled={createProductLoading || updateProductLoading}
                            />
                            <Button type="button" onClick={addImage} className="gap-2" disabled={createProductLoading || updateProductLoading}>
                                <Upload className="w-4 h-4" />
                                {createProductLoading ? "Adding..." : "Add"}
                            </Button>
                        </div>
                        {formData.images.length > 0 && (
                            <div className="grid grid-cols-4 gap-3">
                                {formData.images.map((img, index) => (
                                    <div
                                        key={index}
                                        className="relative group aspect-square rounded-lg border-2 border-gray-200 overflow-hidden"
                                    >
                                        <img
                                            src={img}
                                            alt={`Product ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            onClick={() => removeImage(index)}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-primary hover:bg-primary/90 cursor-pointer"
                        disabled={createProductLoading || updateProductLoading}
                    >
                        {mode === "create" ? createProductLoading ? "Creating..." : "Create Product" : updateProductLoading ? "Updating..." : "Update Product"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
