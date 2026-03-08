// src/features/sos/components/EmergencyDetailsFormSimple.jsx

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
import { Loader2, Heart, Users, FileText, AlertCircle } from "lucide-react";
import { EMERGENCY_TYPES, INJURY_LEVELS } from "../config/sosConfig";

export default function EmergencyDetailsFormSimple({ onSubmit, isLoading }) {
  const [formData, setFormData] = useState({
    emergencyType: "",
    quickNote: "",
    estimatedCasualties: "1",
    userInjuredLevel: "none",
    canReceiveCall: true,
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

    if (!formData.emergencyType) {
      newErrors.emergencyType = "Please select an emergency type";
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
        emergencyType: formData.emergencyType,
        quickNote: formData.quickNote || undefined,
        estimatedCasualties: parseInt(formData.estimatedCasualties),
        userInjuredLevel: formData.userInjuredLevel,
        canReceiveCall: formData.canReceiveCall,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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
            className="w-full bg-card border-[var(--border)]"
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
          <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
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

      {/* Injury Status */}
      <div className="space-y-2">
        <Label htmlFor="userInjuredLevel" className="text-sm font-medium">
          Your Injury Status
        </Label>
        <div className="relative">
          <Heart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted z-10" />
          <Select
            value={formData.userInjuredLevel}
            onValueChange={(value) => handleChange("userInjuredLevel", value)}
          >
            <SelectTrigger
              id="userInjuredLevel"
              className="w-full pl-9 bg-card border-[var(--border)]"
            >
              <SelectValue placeholder="Select injury level" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
              {Object.entries(INJURY_LEVELS).map(([key, level]) => (
                <SelectItem
                  key={key}
                  value={key}
                  className="cursor-pointer focus:bg-[var(--primary)] focus:text-white"
                >
                  <span className={level.color}>{level.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Can Receive Call */}
      <div className="rounded-lg border p-4 bg-muted/30">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="canReceiveCall"
            checked={formData.canReceiveCall}
            onChange={(e) => handleChange("canReceiveCall", e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-border"
          />
          <div className="space-y-1">
            <Label
              htmlFor="canReceiveCall"
              className="text-sm font-medium cursor-pointer"
            >
              I can receive phone calls
            </Label>
            <p className="text-xs text-muted-foreground">
              Police may call you for additional information
            </p>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-11 bg-[var(--primary)] text-white font-semibold"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Details"
        )}
      </Button>
    </form>
  );
}
