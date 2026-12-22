import { writeFileSync } from "node:fs";
const arg = process.argv[2];
if (!arg) throw Error("Usage: node scripts/configure-vercel.mjs https://your-new-backend.example.com");
const url = new URL(arg);
if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
  throw Error("Provide the new backend HTTPS origin only, without paths or credentials.");
}
writeFileSync(new URL("../vercel.json", import.meta.url), JSON.stringify({
  rewrites: [
    {source: "/api/:path*", destination: url.origin + "/:path*"},
    {source: "/(.*)", destination: "/index.html"}
  ]
}, null, 2) + "\n");
console.log("Created vercel.json for " + url.origin);
