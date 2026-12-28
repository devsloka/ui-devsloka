import Script from "next/script";

const GOOGLE_TAG_ID = "GTM-WQDHWFSM";
// Written out rather than read from SITE_URL, so a fork that sets its own domain doesn't load this tag.
const OFFICIAL_HOST = "ui.devsloka.in";

/** Google Analytics. It only loads on the official site, so local builds and forks don't add to its numbers. */
export function GoogleTag() {
  return (
    <Script id="google-tag" strategy="afterInteractive">
      {`if (location.hostname === "${OFFICIAL_HOST}") {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}";
  document.head.append(tag);
}`}
    </Script>
  );
}
