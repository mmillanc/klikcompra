import "server-only";
import { publicClient } from "./public-catalog";

export async function affiliateClickTrackingEnabled() {
  try {
    const supabase = publicClient();
    if (!supabase) return false;
    const { data, error } = await supabase.rpc("affiliate_click_tracking_enabled");
    return !error && data === true;
  } catch {
    return false;
  }
}
