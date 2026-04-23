import { useCookieConsent, CookiePreferences } from "@/contexts/CookieConsentContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";

export default function CookiePreferencesModal() {
  const { showPreferencesModal, closePreferencesModal, preferences, setPreferences } = useCookieConsent();
  const [localPreferences, setLocalPreferences] = useState<CookiePreferences>(preferences);

  const handleToggle = (category: keyof CookiePreferences) => {
    if (category === "essential") return; // Essential cannot be toggled

    setLocalPreferences((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleSave = () => {
    setPreferences(localPreferences);
    closePreferencesModal();
  };

  const handleRejectAll = () => {
    setLocalPreferences({
      essential: true,
      analytics: false,
      marketing: false,
      preferences: false,
    });
  };

  const handleAcceptAll = () => {
    setLocalPreferences({
      essential: true,
      analytics: true,
      marketing: true,
      preferences: true,
    });
  };

  if (!showPreferencesModal) {
    return null;
  }

  return (
    <Dialog open={showPreferencesModal} onOpenChange={closePreferencesModal}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Cookie Preferences</span>
            <button
              onClick={closePreferencesModal}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogTitle>
          <DialogDescription>
            Manage your cookie preferences. Essential cookies are always enabled as they're required for the site to function.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Essential Cookies */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-1">Essential Cookies</h3>
                <p className="text-sm text-muted-foreground">
                  Required for the website to function properly. These cookies enable core functionality such as security, network management, and accessibility. You cannot opt-out of these cookies.
                </p>
              </div>
              <div className="ml-4">
                <Checkbox checked={true} disabled className="mt-1" />
              </div>
            </div>
          </div>

          {/* Analytics Cookies */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-1">Analytics Cookies</h3>
                <p className="text-sm text-muted-foreground">
                  Help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve your experience.
                </p>
              </div>
              <div className="ml-4">
                <Checkbox
                  checked={localPreferences.analytics}
                  onCheckedChange={() => handleToggle("analytics")}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Marketing Cookies */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-1">Marketing Cookies</h3>
                <p className="text-sm text-muted-foreground">
                  Used to track visitors across websites and display personalized advertisements. These cookies help us show you relevant content and offers.
                </p>
              </div>
              <div className="ml-4">
                <Checkbox
                  checked={localPreferences.marketing}
                  onCheckedChange={() => handleToggle("marketing")}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Preferences Cookies */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-1">Preference Cookies</h3>
                <p className="text-sm text-muted-foreground">
                  Remember your choices and preferences to provide a personalized experience, such as language selection and theme preferences.
                </p>
              </div>
              <div className="ml-4">
                <Checkbox
                  checked={localPreferences.preferences}
                  onCheckedChange={() => handleToggle("preferences")}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleRejectAll}
            className="flex-1"
          >
            Reject All
          </Button>
          <Button
            variant="outline"
            onClick={handleAcceptAll}
            className="flex-1"
          >
            Accept All
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1"
          >
            Save Preferences
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
