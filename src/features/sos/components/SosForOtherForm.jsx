// src/features/sos/components/SosForOtherFormSimple.jsx

import { useState } from "react";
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
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  User,
  Phone,
  Users,
  FileText,
  MapPin,
  Heart,
  AlertCircle,
} from "lucide-react";
import { EMERGENCY_TYPES } from "../config/sosConfig";

export default function SosForOtherFormSimple({
  onSubmit,
  isLoading,
  location,
}) {
  const [formData, setFormData] = useState({
    otherPersonName: "",
    otherPersonPhone: "",
    otherPersonRelation: "",
    emergencyType: "",
    quickNote: "",
    estimatedCasualties: "1",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user changes it
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.otherPersonName.trim()) {
      newErrors.otherPersonName = "Person's name is required";
    } else if (formData.otherPersonName.trim().length < 2) {
      newErrors.otherPersonName = "Name must be at least 2 characters";
    }

    if (!formData.otherPersonPhone.trim()) {
      newErrors.otherPersonPhone = "Phone number is required";
    } else {
      // Basic Pakistani phone validation
      const phoneRegex = /^(\+92|0)?3\d{9}$/;
      const cleaned = formData.otherPersonPhone.replace(/\D/g, "");
      if (!phoneRegex.test(cleaned) && !phoneRegex.test("0" + cleaned)) {
        newErrors.otherPersonPhone = "Invalid Pakistani phone number";
      }
    }

    if (!formData.otherPersonRelation.trim()) {
      newErrors.otherPersonRelation = "Relation is required";
    }

    if (!formData.emergencyType) {
      newErrors.emergencyType = "Emergency type is required";
    }

    const casualties = parseInt(formData.estimatedCasualties);
    if (isNaN(casualties) || casualties < 1) {
      newErrors.estimatedCasualties = "Must be at least 1 person";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        otherPersonName: formData.otherPersonName,
        otherPersonPhone: formData.otherPersonPhone,
        otherPersonRelation: formData.otherPersonRelation,
        emergencyType: formData.emergencyType,
        quickNote: formData.quickNote || undefined,
        estimatedCasualties: parseInt(formData.estimatedCasualties),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Location Info Card */}
      {location && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm mb-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-medium text-primary">
                Location Captured
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Accuracy: ±{Math.round(location.accuracy)} meters
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Lat: {location.latitude.toFixed(6)}, Lng:{" "}
              {location.longitude.toFixed(6)}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Person's Name */}
      <div className="space-y-2">
        <Label htmlFor="otherPersonName" className="text-sm font-medium">
          Person's Name <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input
            id="otherPersonName"
            value={formData.otherPersonName}
            onChange={(e) => handleChange("otherPersonName", e.target.value)}
            placeholder="Full name of person in need"
            className="pl-9 bg-card border-[var(--border)]"
          />
        </div>
        {errors.otherPersonName && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {errors.otherPersonName}
          </p>
        )}
      </div>

      {/* Phone Number */}
      <div className="space-y-2">
        <Label htmlFor="otherPersonPhone" className="text-sm font-medium">
          Phone Number <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input
            id="otherPersonPhone"
            value={formData.otherPersonPhone}
            onChange={(e) => handleChange("otherPersonPhone", e.target.value)}
            placeholder="03001234567"
            className="pl-9 bg-card border-[var(--border)]"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Pakistani number (e.g., 03001234567 or +923001234567)
        </p>
        {errors.otherPersonPhone && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {errors.otherPersonPhone}
          </p>
        )}
      </div>

      {/* Relation */}
      <div className="space-y-2">
        <Label htmlFor="otherPersonRelation" className="text-sm font-medium">
          Your Relation <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input
            id="otherPersonRelation"
            value={formData.otherPersonRelation}
            onChange={(e) =>
              handleChange("otherPersonRelation", e.target.value)
            }
            placeholder="e.g., Friend, Family, Colleague"
            className="pl-9 bg-card border-[var(--border)]"
          />
        </div>
        {errors.otherPersonRelation && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {errors.otherPersonRelation}
          </p>
        )}
      </div>

      {/* Emergency Type */}
      <div className="space-y-2">
        <Label htmlFor="emergencyType" className="text-sm font-medium">
          Emergency Type <span className="text-red-500">*</span>
        </Label>
        <Select
          value={formData.emergencyType}
          onValueChange={(value) => handleChange("emergencyType", value)}
        >
          <SelectTrigger
            id="emergencyType"
            className="bg-card border-[var(--border)]"
          >
            <SelectValue placeholder="Select emergency type" />
          </SelectTrigger>
          <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
            {Object.entries(EMERGENCY_TYPES).map(([key, type]) => {
              const Icon = type.icon;
              return (
                <SelectItem
                  key={key}
                  value={key}
                  className="cursor-pointer focus:bg-[var(--primary)] focus:text-white"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    <span>{type.label}</span>
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {errors.emergencyType && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {errors.emergencyType}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="quickNote" className="text-sm font-medium">
          Describe the situation
        </Label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 w-4 h-4 text-muted" />
          <Textarea
            id="quickNote"
            value={formData.quickNote}
            onChange={(e) => handleChange("quickNote", e.target.value)}
            placeholder="What happened? (Optional)"
            className="pl-9 min-h-[80px] bg-card border-[var(--border)]"
          />
        </div>
      </div>

      {/* People Affected */}
      <div className="space-y-2">
        <Label htmlFor="estimatedCasualties" className="text-sm font-medium">
          People Affected <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input
            id="estimatedCasualties"
            type="number"
            min="1"
            max="100"
            value={formData.estimatedCasualties}
            onChange={(e) =>
              handleChange("estimatedCasualties", e.target.value)
            }
            className="pl-9 bg-card border-[var(--border)]"
          />
        </div>
        {errors.estimatedCasualties && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle className="w-3 h-3" />
            {errors.estimatedCasualties}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-semibold mt-6"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Sending SOS...
          </>
        ) : (
          "Send SOS Report"
        )}
      </Button>
    </form>
  );
}
