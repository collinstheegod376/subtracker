"use client";

import { useEffect } from "react";

export default function DevServiceWorkerCleanup() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister();
        });
      })
      .catch(() => {});

    if ("caches" in window) {
      caches
        .keys()
        .then((keys) => {
          keys.forEach((key) => {
            if (
              key.startsWith("workbox-") ||
              key.startsWith("next-") ||
              key.includes("pages") ||
              key.includes("static")
            ) {
              caches.delete(key);
            }
          });
        })
        .catch(() => {});
    }
  }, []);

  return null;
}
