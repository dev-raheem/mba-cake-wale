/**
 * Runs first thing in <body> (see src/app/layout.tsx): keeps the browser's
 * "install this app" offer for our own Install button instead of its small
 * pop-up, even when the offer comes before React starts. Read by
 * src/lib/install-app.ts.
 */
export const INSTALL_CAPTURE_SCRIPT =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mcwInstall=e;window.dispatchEvent(new Event('mcw-install'));});";
