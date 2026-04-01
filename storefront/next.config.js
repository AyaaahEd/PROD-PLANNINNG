/** @type {import('next').NextConfig} */
const nextConfig = {
    // Prevent the bundler from purging pages every 15 minutes
    onDemandEntries: {
        maxInactiveAge: 60 * 60 * 1000,
        pagesBufferLength: 5,
    },
};

export default nextConfig;
