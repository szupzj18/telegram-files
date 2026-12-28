// 构建后校验：确认 NEXT_PUBLIC_* 环境变量真的内联进了静态产物。
// 背景：只设 SKIP_ENV_VALIDATION=1 会跳过构建期校验，但客户端 bundle 里
// NEXT_PUBLIC_API_URL / NEXT_PUBLIC_WS_URL 为空，运行时会抛
// "❌ Invalid environment variables"，页面直接崩成 "This page couldn't load"。
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const chunksDir = fileURLToPath(
  new URL("../out/_next/static/chunks/", import.meta.url),
);

const expected = [
  'NEXT_PUBLIC_API_URL:"/api"',
  'NEXT_PUBLIC_WS_URL:"/ws"',
];

let haystack = "";
for (const file of readdirSync(chunksDir)) {
  if (file.endsWith(".js")) {
    haystack += readFileSync(join(chunksDir, file), "utf8");
  }
}

const missing = expected.filter((value) => !haystack.includes(value));
if (missing.length > 0) {
  console.error(
    "❌ 构建产物缺少内联环境变量: " +
      missing.join(", ") +
      "\n   请用 npm run build:prod，或显式设置 " +
      'NEXT_PUBLIC_API_URL="/api" NEXT_PUBLIC_WS_URL="/ws" 再构建。',
  );
  process.exit(1);
}

console.log("✅ 环境变量已内联:", expected.join(" "));
