/** @type {import('next').NextConfig} */
const nextConfig = {
  // The legacy pages inject their original vanilla-JS <script> blocks once, on
  // mount. StrictMode's double-invoke would run those classic scripts twice and
  // trip "Identifier already declared", so we disable it for this faithful port.
  reactStrictMode: false,
};

export default nextConfig;
