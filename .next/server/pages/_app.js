const CHUNK_PUBLIC_PATH = "server/pages/_app.js";
const runtime = require("../chunks/ssr/[turbopack]_runtime.js");
runtime.loadChunk("server/chunks/ssr/[externals]_bootstrap_dist_js_bootstrap_bundle_min_c4425d16.js");
runtime.loadChunk("server/chunks/ssr/node_modules_ef84b8db._.js");
runtime.loadChunk("server/chunks/ssr/[root-of-the-server]__753ffea0._.js");
runtime.getOrInstantiateRuntimeModule("[project]/pages/_app.js [ssr] (ecmascript)", CHUNK_PUBLIC_PATH);
module.exports = runtime.getOrInstantiateRuntimeModule("[project]/pages/_app.js [ssr] (ecmascript)", CHUNK_PUBLIC_PATH).exports;
