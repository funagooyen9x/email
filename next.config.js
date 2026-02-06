/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['imapflow', 'nodemailer', 'mailparser'],
  },
};

module.exports = nextConfig;
