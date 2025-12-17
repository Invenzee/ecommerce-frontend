"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Plus,
    Search,
    Filter,
    Download,
    Trash2,
    Package,
} from "lucide-react";
import ProductsTable, { Product } from "@/components/admin/products/ProductsTable";
import ProductFormModal, { ProductFormData } from "@/components/admin/products/ProductFormModal";
import ProductViewModal from "@/components/admin/products/ProductViewModal";
import { productApi } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";


export default function ProductsPage() {

    const { data: initialProducts, isLoading, error } = useQuery({
        queryKey: ["products"],
        queryFn: () => productApi.getProducts(),
    })
    const { mutate: deleteProduct, isPending: isDeleting } = productApi.deleteProduct();

    const products = initialProducts?.data as Product[] || [];
    const queryClient = useQueryClient();

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">("create");

    // Filter products based on search
    // const filteredProducts = products.filter(
    //     (product) =>
    //         product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //         product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    //         product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    // );

    // Handle View
    const handleView = (product: Product) => {
        setSelectedProduct(product);
        setIsViewOpen(true);
    };

    // Handle Edit
    const handleEdit = (product: Product) => {
        setSelectedProduct(product);
        setFormMode("edit");
        setIsFormOpen(true);
    };

    // Handle Delete
    const handleDelete = (product: Product) => {
        deleteProduct(product._id, {
            onSuccess: () => {
                toast.success("Product deleted successfully");
                queryClient.invalidateQueries({ queryKey: ["products"] });
            },
            onError: () => {
                toast.error("Failed to delete product");
            },
        })
    };

    // Handle Create
    const handleCreate = () => {
        setSelectedProduct(null);
        setFormMode("create");
        setIsFormOpen(true);
    };

    // Save Product (Create or Edit)
    const handleSaveProduct = (data: ProductFormData) => {
        // if (formMode === "create") {
        //     const newProduct: Product = {
        //         ...data,
        //         id: Math.max(...products.map((p) => p.id), 0) + 1,
        //     } as Product;
        //     setProducts([...products, newProduct]);
        // } else if (selectedProduct) {
        //     setProducts(
        //         products.map((p) =>
        //             p.id === selectedProduct.id ? { ...p, ...data } : p
        //         )
        //     );
        // }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                    <p className="text-gray-600 mt-1">
                        Manage your product inventory
                    </p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="bg-primary hover:bg-primary/90 gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add Product
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Total Products
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{products.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Active Products
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {products.filter((p) => p.bestSeller === true).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">
                            Out of Stock
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">
                            {products.filter((p) => p.stock === 0).length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Table Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Product List</CardTitle>
                        <div className="flex items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-64"
                                />
                            </div>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Filter className="w-4 h-4" />
                                Filter
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Download className="w-4 h-4" />
                                Export
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <ProductsTable
                        products={products}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                    />
                </CardContent>
            </Card>

            {/* View Modal */}
            <ProductViewModal
                isOpen={isViewOpen}
                onClose={() => setIsViewOpen(false)}
                product={selectedProduct}
            />

            {/* Form Modal (Create/Edit) */}
            <ProductFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveProduct}
                initialData={selectedProduct || undefined}
                mode={formMode}
            />
        </div>
    );
}
