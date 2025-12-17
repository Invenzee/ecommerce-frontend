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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export type CustomerFormData = {
    id?: number;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: string;
    notes: string;
    createdAt: string; // ISO date
};

type CustomerFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: CustomerFormData) => void;
    initialData?: Partial<CustomerFormData>;
    mode: "create" | "edit";
};

export default function CustomerFormModal({
    isOpen,
    onClose,
    onSave,
    initialData,
    mode,
}: CustomerFormModalProps) {
    const [formData, setFormData] = useState<CustomerFormData>({
        name: "",
        email: "",
        phone: "",
        address: "",
        status: "active",
        notes: "",
        createdAt: "",
    });

    // Populate for edit mode
    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                name: initialData.name || "",
                email: initialData.email || "",
                phone: initialData.phone || "",
                address: initialData.address || "",
                status: initialData.status || "active",
                notes: initialData.notes || "",
                createdAt: initialData.createdAt || "",
            });
        } else if (isOpen && !initialData) {
            setFormData({
                name: "",
                email: "",
                phone: "",
                address: "",
                status: "active",
                notes: "",
                createdAt: "",
            });
        }
    }, [isOpen, initialData]);

    const handleSubmit = () => {
        onSave({ ...formData, id: initialData?.id });
        handleClose();
    };

    const handleClose = () => {
        setFormData({
            name: "",
            email: "",
            phone: "",
            address: "",
            status: "active",
            notes: "",
            createdAt: "",
        });
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{mode === "create" ? "Add New Customer" : "Edit Customer"}</DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Enter customer details to create a new record"
                            : "Update customer information"}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">Basic Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name <span className="text-red-500">*</span></Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="John Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="john@example.com"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+1 555 1234"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="123 Main St, City"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select
                            value={formData.status}
                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Additional information..."
                            rows={3}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90">
                        {mode === "create" ? "Create Customer" : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
