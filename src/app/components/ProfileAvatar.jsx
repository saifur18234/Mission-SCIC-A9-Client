"use client";
import { useState } from "react";

// Shared avatar for Navbar, dashboard header/sidebar, and profile card.
// - Google profile photos (lh3.googleusercontent.com) intermittently return
//   429/403 when a Referer header is sent, so images load with
//   referrerPolicy="no-referrer" (verified: 200 without Referer).
// - Any load failure (429, timeout, invalid URL) falls back to the user's
//   initial — never a broken-image icon. Tracking the failed URL (instead of
//   a boolean) means a changed src automatically retries without effects.
// - Sizes via className, e.g. "h-9 w-9 text-sm" / "h-16 w-16 text-2xl".
export default function ProfileAvatar({ src, name, email, className = "h-9 w-9 text-sm" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const url = typeof src === "string" && /^https?:\/\//i.test(src.trim()) ? src.trim() : null;
  const showImage = url && failedSrc !== url;
  const initial = ((name || email || "U").trim().charAt(0) || "U").toUpperCase();

  return (
    <span
      className={`relative grid shrink-0 aspect-square place-items-center overflow-hidden rounded-full bg-tomato-600 font-bold text-white ${className}`}
      aria-hidden={!showImage}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name ? `${name}'s profile picture` : "Profile picture"}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(url)}
          className="absolute inset-0 h-full w-full rounded-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}
