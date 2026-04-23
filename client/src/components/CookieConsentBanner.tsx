import { useCookieConsent } from "@/contexts/CookieConsentContext";
import { Button } from "@/components/ui/button";
import { X, Settings } from "lucide-react";
import { Link } from "wouter";

export default function CookieConsentBanner() {
  const { showBanner, closeBanner, acceptAll, rejectAll, openPreferencesModal } = useCookieConsent();

  if (!showBanner) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 text-white border-t border-slate-700">
      <div className="container py-4 px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Message */}
          <div className="flex-1">
            <p className="text-sm md:text-base leading-relaxed">
              We use cookies to enhance your experience, analyze site traffic, and serve personalized content. 
              <Link href="/privacy" className="text-blue-300 hover:text-blue-200 underline ml-1">
                Learn more
              </Link>
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={rejectAll}
              className="bg-slate-800 border-slate-600 text-white hover:bg-slate-700"
            >
              Reject All
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={openPreferencesModal}
              className="bg-slate-800 border-slate-600 text-white hover:bg-slate-700 flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Preferences
            </Button>

            <Button
              size="sm"
              onClick={acceptAll}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Accept All
            </Button>

            <button
              onClick={closeBanner}
              className="text-slate-400 hover:text-white transition-colors p-1"
              aria-label="Close cookie banner"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
