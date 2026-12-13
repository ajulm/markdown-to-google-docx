/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  output: 'export', // pure client app: static export works on Vercel, GitHub Pages, anywhere
  basePath: process.env.BASE_PATH || '', // e.g. BASE_PATH=/markdown-to-google-docx for GitHub Pages
}
