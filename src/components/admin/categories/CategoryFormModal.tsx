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
import { X } from "lucide-react";
import { categoryApi } from "@/lib/api";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface CategoryFormData {
    _id: string;
    name: string;
    image: string;
}

type CategoryFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    initialData?: Partial<CategoryFormData>;
    mode: "create" | "edit";
};

export default function CategoryFormModal({
    isOpen,
    onClose,
    initialData,
    mode,
}: CategoryFormModalProps) {

    const queryClient = useQueryClient()
    const { mutateAsync: createCategory, isPending: createCategoryPending, isError: createCategoryError } = categoryApi.createCategory()
    const { mutateAsync: updateCategory, isPending: updateCategoryPending, isError: updateCategoryError } = categoryApi.updateCategory()

    const [formData, setFormData] = useState<CategoryFormData>({
        _id: "",
        name: "",
        image: "",
    });

    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                name: initialData.name || "",
                image: initialData.image || "",
                _id: initialData._id || "",
            });
        } else if (isOpen && !initialData) {
            setFormData({
                name: "",
                image: "",
                _id: "",
            });
        }
    }, [isOpen, initialData]);

    const handleNameChange = (name: string) => {
        setFormData({
            ...formData,
            name,
        });
    };

    const handleSubmit = () => {
        if (mode === "create") {
            createCategory(formData, {
                onSuccess: () => {
                    toast.success("Category created successfully")
                    queryClient.invalidateQueries({ queryKey: ["categories"] })
                    handleClose()
                    setFormData({
                        name: "",
                        image: "",
                        _id: "",
                    });
                },
                onError: () => {
                    toast.error("Failed to create category")
                }
            })
        }
        else if (mode === "edit") {
            updateCategory(formData, {
                onSuccess: () => {
                    toast.success("Category updated successfully")
                    queryClient.invalidateQueries({ queryKey: ["categories"] })
                    handleClose()
                    setFormData({
                        name: "",
                        image: "",
                        _id: "",
                    });
                },
                onError: () => {
                    toast.error("Failed to update category")
                }
            })
        }
    };

    const handleClose = () => {
        setFormData({
            name: "",
            image: "",
            _id: "",
        });
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {mode === "create" ? "Add New Category" : "Edit Category"}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Fill in the details to create a new category"
                            : "Update category information"}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Basic Information
                        </h3>
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Category Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                placeholder="Enter category name"
                            />
                        </div>
                    </div>

                    {/* Image */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Category Image
                        </h3>
                        <div className="space-y-2">
                            <Label htmlFor="image">Image URL</Label>
                            <Input
                                id="image"
                                value={formData.image}
                                onChange={(e) =>
                                    setFormData({ ...formData, image: e.target.value })
                                }
                                placeholder="Enter image URL"
                            />
                        </div>
                        {formData.image && (
                            <div className="relative w-full h-40 rounded-lg border-2 border-gray-200 overflow-hidden">
                                <img
                                    src={formData.image}
                                    alt="Category preview"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    onClick={() => setFormData({ ...formData, image: "" })}
                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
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
                        className="bg-primary hover:bg-primary/90"
                    >
                        {mode === "create" ? createCategoryPending ? "Creating..." : "Create Category" : createCategoryPending ? "Updating..." : "Update Category"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
