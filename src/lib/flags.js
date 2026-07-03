/**
 * Feature flags driven by environment variables.
 *
 * ONLY_HOME — when true, only the home page ("/") is reachable; every other
 * route returns 404 and the links pointing to them are hidden. Use it to ship a
 * home-only production preview to the client:
 *
 *   NEXT_PUBLIC_ONLY_HOME=true   (set in the production/preview environment)
 *
 * It's NEXT_PUBLIC_ so both the server (route guards, <body> class) and the
 * client (nav) read the same value. The value is inlined at build time, so a
 * build made with it =true is the home-only preview.
 */
export const ONLY_HOME = process.env.NEXT_PUBLIC_ONLY_HOME === 'true';
