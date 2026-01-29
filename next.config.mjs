/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
        turbopack: {
            root: '.',
        },
    },
    outputFileTracingRoot: '.',
};

export default nextConfig;
