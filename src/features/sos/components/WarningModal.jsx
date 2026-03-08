// src/features/sos/components/WarningModal.jsx

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle } from "lucide-react";

export default function WarningModal({ isOpen, onAccept, onCancel }) {
  const [understood, setUnderstood] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-red-100">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <DialogTitle className="text-center text-xl">
            Emergency SOS Warning
          </DialogTitle>
          <DialogDescription className="text-center">
            You are about to send an emergency SOS alert to police
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-lg bg-red-50 p-4 border border-red-200">
            <h4 className="font-semibold text-red-900 mb-2">
              ⚠️ Important Information:
            </h4>
            <ul className="space-y-2 text-sm text-red-800">
              <li>• This will alert police and emergency services</li>
              <li>• Your location will be shared automatically</li>
              <li>• False alarms may result in penalties</li>
              <li>• Use only for genuine emergencies</li>
            </ul>
          </div>

          <div className="flex items-start space-x-3">
            <Checkbox
              id="understand"
              checked={understood}
              onCheckedChange={setUnderstood}
            />
            <label
              htmlFor="understand"
              className="text-sm leading-relaxed cursor-pointer"
            >
              I understand this is for <strong>real emergencies only</strong>{" "}
              and misuse may result in legal consequences
            </label>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onAccept}
            disabled={!understood}
            className="flex-1 bg-red-600 hover:bg-red-700"
          >
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
