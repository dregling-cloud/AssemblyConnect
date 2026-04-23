import React, { createContext, useContext, useState, useEffect } from "react";

export type CookieCategory = "essential" | "analytics" | "marketing" | "preferences";

export interface CookiePreferences {
  essential: boolean; // Always true, required for site functionality
  analytics: boolean; // Google Analytics, tracking user behavior
  marketing: boolean; // Marketing cookies for retargeting
  preferences: boolean; // Remembering user preferences
}

export interface CookieConsentContextType {
  preferences: CookiePreferences;
  showBanner: boolean;
  showPreferencesModal: boolean;
  setPreferences: (preferences: CookiePreferences) => void;
  acceptAll: () => void;
  rejectAll: () => void;
  closeBanner: () => void;
  openPreferencesModal: () => void;
  closePreferencesModal: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

const STORAGE_KEY = "assemblyconnect_cookie_preferences";
const BANNER_DISMISSED_KEY = "assemblyconnect_cookie_banner_dismissed";

const DEFAULT_PREFERENCES: CookiePreferences = {
  essential: true,
  analytics: false,
  marketing: false,
  preferences: false,
};

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferencesState] = useState<CookiePreferences>(DEFAULT_PREFERENCES);
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const bannerDismissed = localStorage.getItem(BANNER_DISMISSED_KEY);

    if (stored) {
      try {
        const parsed = JSON.parse(stored) as CookiePreferences;
        setPreferencesState(parsed);
        // Apply cookies based on preferences
        applyPreferences(parsed);
      } catch (error) {
        console.error("Failed to parse cookie preferences:", error);
      }
    }

    // Show banner only if user hasn't dismissed it
    setShowBanner(!bannerDismissed);
    setIsInitialized(true);
  }, []);

  const applyPreferences = (prefs: CookiePreferences) => {
    // Enable/disable Google Analytics based on preferences
    if (prefs.analytics) {
      // Google Analytics is already loaded via gtag script in index.html
      // Just ensure it's enabled
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("consent", "update", {
          analytics_storage: "granted",
        });
      }
    } else {
      if (typeof window !== "undefined" && (window as any).gtag) {
        (window as any).gtag("consent", "update", {
          analytics_storage: "denied",
        });
      }
    }

    // Store marketing preference
    localStorage.setItem("marketing_consent", prefs.marketing ? "true" : "false");
    localStorage.setItem("preferences_consent", prefs.preferences ? "true" : "false");
  };

  const setPreferences = (newPrefs: CookiePreferences) => {
    // Essential is always true
    const updated = { ...newPrefs, essential: true };
    setPreferencesState(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(BANNER_DISMISSED_KEY, "true");
    applyPreferences(updated);
    setShowBanner(false);
  };

  const acceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
      preferences: true,
    };
    setPreferences(allAccepted);
  };

  const rejectAll = () => {
    const onlyEssential: CookiePreferences = {
      essential: true,
      analytics: false,
      marketing: false,
      preferences: false,
    };
    setPreferences(onlyEssential);
  };

  const closeBanner = () => {
    setShowBanner(false);
    localStorage.setItem(BANNER_DISMISSED_KEY, "true");
  };

  const openPreferencesModal = () => {
    setShowPreferencesModal(true);
  };

  const closePreferencesModal = () => {
    setShowPreferencesModal(false);
  };

  return (
    <CookieConsentContext.Provider
      value={{
        preferences,
        showBanner: isInitialized ? showBanner : false,
        showPreferencesModal,
        setPreferences,
        acceptAll,
        rejectAll,
        closeBanner,
        openPreferencesModal,
        closePreferencesModal,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return context;
}
