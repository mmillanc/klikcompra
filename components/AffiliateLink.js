"use client";

import { ArrowRight } from "lucide-react";
import { isClickProductSlug, prefersPrivacy } from "../lib/affiliate-clicks";

export default function AffiliateLink({ href, slug, trackingEnabled }) {
  function recordClick() {
    if (!trackingEnabled || !isClickProductSlug(slug) || prefersPrivacy(navigator.globalPrivacyControl, navigator.doNotTrack)
      || prefersPrivacy(false, window.doNotTrack)) return;
    try {
      fetch(`/api/clic-afiliado/${encodeURIComponent(slug)}`, {
        method: "POST", credentials: "omit", keepalive: true,
      }).catch(() => {});
    } catch {
      // The original link remains usable if measurement is unavailable.
    }
  }

  return <a className="button button-dark" href={href} target="_blank" rel="sponsored noopener noreferrer"
    onClick={recordClick} onAuxClick={(event) => { if (event.button === 1) recordClick(); }}>
    Ver producto <ArrowRight size={18} />
  </a>;
}
