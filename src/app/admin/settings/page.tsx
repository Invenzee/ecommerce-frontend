"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SettingsPage() {
    const [siteName, setSiteName] = useState("My E‑Commerce Store");
    const [contactEmail, setContactEmail] = useState("admin@example.com");
    const [currency, setCurrency] = useState("USD");
    const [language, setLanguage] = useState("en");
    const [notifications, setNotifications] = useState(true);

    const handleSave = () => {
        // In a real app you would POST this data to your backend.
        console.log({ siteName, contactEmail, currency, language, notifications });
        alert("Settings saved (mock).");
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto p-4">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Configure global site settings for your e‑commerce platform.</p>

            <Card>
                <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="siteName">Site Name</Label>
                        <Input
                            id="siteName"
                            value={siteName}
                            onChange={(e) => setSiteName(e.target.value)}
                            placeholder="Enter site name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="contactEmail">Contact Email</Label>
                        <Input
                            id="contactEmail"
                            type="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="admin@example.com"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="currency">Currency</Label>
                            <Select value={currency} onValueChange={setCurrency}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="USD">USD – US Dollar</SelectItem>
                                    <SelectItem value="EUR">EUR – Euro</SelectItem>
                                    <SelectItem value="GBP">GBP – British Pound</SelectItem>
                                    <SelectItem value="INR">INR – Indian Rupee</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="language">Default Language</Label>
                            <Select value={language} onValueChange={setLanguage}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en">English</SelectItem>
                                    <SelectItem value="es">Spanish</SelectItem>
                                    <SelectItem value="fr">French</SelectItem>
                                    <SelectItem value="de">German</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox checked={notifications} id="notifications" />
                        <Label htmlFor="notifications" className="cursor-pointer">
                            Enable System Notifications
                        </Label>
                    </div>
                    <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 mt-4">
                        Save Settings
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
