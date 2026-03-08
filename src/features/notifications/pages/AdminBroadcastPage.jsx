// src/features/notifications/pages/AdminBroadcastPage.jsx

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateBroadcastNotificationMutation } from "@/store/api/notificationApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Megaphone, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

// Remove SOS from categories – broadcast should be for general alerts
const CATEGORIES = {
  traffic: "Traffic",
  weather: "Weather",
  guideline: "Guideline",
  system: "System",
};

const broadcastSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be under 100 characters"),
  body: z
    .string()
    .min(1, "Message is required")
    .max(500, "Message must be under 500 characters"),
  category: z.enum(["traffic", "weather", "guideline", "system"]),
});

export default function AdminBroadcastPage() {
  const [createBroadcast, { isLoading }] =
    useCreateBroadcastNotificationMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(broadcastSchema),
    defaultValues: {
      category: "system",
      title: "",
      body: "",
    },
  });

  const selectedCategory = watch("category");

  const onSubmit = async (data) => {
    try {
      // In AdminBroadcastPage.jsx (onSubmit)
      await createBroadcast({
        title: data.title.trim(),
        body: data.body.trim(),
        category: data.category,
        type: "broadcast", // ✅ correct
      }).unwrap();

      toast.success("Broadcast notification sent to all users!");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send broadcast");
    }
  };

  return (
    <div className="min-h-screen p-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Megaphone className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold">
              Broadcast Notification
            </h1>
            <p className="text-sm text-muted-foreground">
              Send notification to all users
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Create Broadcast</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Category Select */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={selectedCategory}
                onValueChange={(value) => setValue("category", value)}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORIES).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">
                  {errors.category.message}
                </p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Notification Title</Label>
              <Input
                id="title"
                placeholder="e.g., Heavy Rain Alert"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="body">Message</Label>
              <Textarea
                id="body"
                placeholder="Enter notification message..."
                rows={4}
                {...register("body")}
              />
              {errors.body && (
                <p className="text-sm text-red-500">{errors.body.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send to All Users"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
