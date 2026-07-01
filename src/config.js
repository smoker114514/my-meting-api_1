import { get_runtime } from "./util.js"

let OVERSEAS = globalThis?.Deno?.env?.get("OVERSEAS") || globalThis?.process?.env?.OVERSEAS
const runtime = get_runtime()

if (['cloudflare', 'vercel'].includes(runtime)) OVERSEAS = true

const PORT = globalThis?.Deno?.env?.get("PORT") || globalThis?.process?.env?.PORT || 3000

OVERSEAS = Boolean(OVERSEAS)

// ===== NEW: 读取网易云音乐 VIP Cookie =====
let NETEASE_COOKIE = globalThis?.Deno?.env?.get("NETEASE_COOKIE") || globalThis?.process?.env?.NETEASE_COOKIE || ''

export default {
    OVERSEAS,
    PORT,
    NETEASE_COOKIE,
}
