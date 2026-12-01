export const SITE_URL = "https://www.hellotmj.com";
export const AUDIT_UPDATED = "2026-12-01";

export const CONTENT_PATHS = ["pricing", "how-it-works", "sample-report", "about", "vs/16personalities", "vs/mindtypo"];

// Publish only supplied, approved evidence. Empty slots render no customer-facing placeholders.
export const trustContent: {
  founder: null | { name: string; photo: string; profileUrl: string; story: string };
  testimonials: { name: string; context: string; quote: string }[];
  externalProof: { title: string; url: string; date: string }[];
} = { founder: null, testimonials: [], externalProof: [] };

