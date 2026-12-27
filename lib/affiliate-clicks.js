export function isClickProductSlug(value) {
  return typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function prefersPrivacy(globalPrivacyControl, doNotTrack) {
  return globalPrivacyControl === true || doNotTrack === "1" || doNotTrack?.toLowerCase?.() === "yes";
}
