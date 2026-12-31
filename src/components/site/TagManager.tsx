"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { readConsent, subscribeConsent } from "@/lib/consent";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MVTM8CWK";

/**
 * Google Tag Manager for our own site and panel. Never render it on customer
 * pages (/[slug]): their visitors are not tracked by third parties.
 * Nothing loads until the visitor accepts in the CookieNotice.
 * The admin never loads it: those screens show customer data.
 */
export function TagManager() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    () => null,
  );
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  // Tags started on another screen survive client navigation. Only a new page
  // load stops them.
  useEffect(() => {
    if (
      isAdmin &&
      document.querySelector('script[src*="googletagmanager.com/gtm.js"]')
    ) {
      window.location.reload();
    }
  }, [isAdmin]);

  if (consent !== "all" || isAdmin) return null;

  return (
    <>
      {/* The event_id push comes first so GTM's `DLV - event_id` already has
          a value on the PageView (gtm.dom). GTM custom JavaScript variables
          cannot run here: the production CSP has no 'unsafe-eval'. */}
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({event_id:'pageview_'+(window.crypto&&window.crypto.randomUUID?window.crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,10))});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
    </>
  );
}
