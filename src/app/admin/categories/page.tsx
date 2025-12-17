"use client";

import { useEffect, useState } from "react";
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
import { Plus, Search, Filter, Download, Trash2, FolderOpen } from "lucide-react";
import CategoriesTable from "@/components/admin/categories/CategoriesTable";
import CategoryFormModal from "@/components/admin/categories/CategoryFormModal";
import { Category, categoryApi } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function CategoriesPage() {

    const { data: initialCategories, isLoading, error } = useQuery({
        queryKey: ["categories"],
        queryFn: categoryApi.getCategories
    })

    const { mutateAsync: deleteCategory, isPending: deleteCategoryPending } = categoryApi.deleteCategory()

    console.log(initialCategories)

    const queryClient = useQueryClient()
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">("create");

    // Filter categories based on search
    const filteredCategories = categories.filter(
        (category) =>
            category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            category.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Handle Edit
    const handleEdit = (category: Category) => {
        setSelectedCategory(category);
        setFormMode("edit");
        setIsFormOpen(true);
    };

    // Handle Delete
    const handleDelete = (category: Category) => {
        deleteCategory(category._id, {
            onSuccess: () => {
                toast.success("Category deleted successfully")
                queryClient.invalidateQueries({ queryKey: ["categories"] })
                setIsDeleteOpen(false)
                setSelectedCategory(null)
            },
            onError: () => {
                toast.error("Failed to delete category")
            }
        })
    };

    // Handle Create
    const handleCreate = () => {
        setSelectedCategory(null);
        setFormMode("create");
        setIsFormOpen(true);
    };

    // Bulk Delete
    const handleBulkDelete = () => {
        if (selectedIds.length > 0) {
            setCategories(categories.filter((c) => !selectedIds.includes(c._id)));
            setSelectedIds([]);
        }
    };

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


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
                    <p className="text-gray-600 mt-1">Manage your product categories</p>
                </div>
                <Button
                    onClick={handleCreate}
                    className="bg-primary hover:bg-primary/90 gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add Category
                </Button>
            </div>

            {/* Table Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Category List</CardTitle>
                        <div className="flex items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search categories..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-64"
                                />
                            </div>
                            {selectedIds.length > 0 && (
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    className="gap-2"
                                    onClick={handleBulkDelete}
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete ({selectedIds.length})
                                </Button>
                            )}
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
                    <CategoriesTable
                        categories={initialCategories?.data ?? []}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                    />
                </CardContent>
            </Card>

            {/* Form Modal (Create/Edit) */}
            <CategoryFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                initialData={selectedCategory || undefined}
                mode={formMode}
            />
        </div>
    );
}
