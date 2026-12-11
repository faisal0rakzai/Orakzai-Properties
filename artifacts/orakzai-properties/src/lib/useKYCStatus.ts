import { useState, useEffect, useCallback } from "react";
import { useUser } from "@/contexts/AuthContext";
import { getProfile, type KYCStatus } from "./supabase";

export function useKYCStatus() {
  const { user, isLoaded } = useUser();
  const [kycStatus, setKycStatus] = useState<KYCStatus>("not_started");
  const [loading, setLoading] = useState(true);

  const fetchStatus = useCallback(async () => {
    if (!user) { setKycStatus("not_started"); setLoading(false); return; }
    const profile = await getProfile(user.uid);
    if (profile) setKycStatus(profile.kyc_status);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!isLoaded) return;
    setKycStatus("not_started");
    setLoading(!!user);
    void fetchStatus();
    const interval = window.setInterval(() => { void fetchStatus(); }, 30_000);
    const onFocus = () => { if (document.visibilityState === "visible") void fetchStatus(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [isLoaded, fetchStatus, user]);

  const isVerified = kycStatus === "approved";
  const isPending = kycStatus === "pending_review";

  return { kycStatus, loading, refetch: fetchStatus, isVerified, isPending };
}
