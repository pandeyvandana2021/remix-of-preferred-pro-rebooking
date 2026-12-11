// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Connect, ViteDevServer } from "vite";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    // The Bolt preview proxy expects the dev server on $PORT (9091); the Lovable
    // default of 8080 leaves the preview waiting forever.
    server: {
      host: "::",
      port: Number(process.env["PORT"]) || 8080,
      strictPort: true,
    },
    plugins: [
      {
        // Dev only: serve the Lovable-hosted project photos for local previews.
        // The deployed app keeps its own /__l5e asset URLs. Requests are fetched
        // here, not proxied, because Lovable rejects proxied preview requests.
        // The path is /lovable-assets because preview tunnels reserve __ paths.
        name: "local-asset-proxy",
        apply: "serve",
        configureServer(server: ViteDevServer) {
          const upstream = "https://e82cb41f-9ccc-53ff-929d-b083dff6bb0c.lovableproject.com/__l5e";
          const handler: Connect.NextHandleFunction = async (req, res, next) => {
            try {
              const r = await fetch(upstream + (req.url ?? ""));
              if (!r.ok) return next();
              const body = Buffer.from(await r.arrayBuffer());
              res.setHeader("content-type", r.headers.get("content-type") ?? "image/webp");
              res.setHeader("cache-control", "public, max-age=3600");
              res.end(body);
            } catch {
              next();
            }
          };
          server.middlewares.use("/lovable-assets", handler);
        },
      },
      {
        // Dev only: point the asset pointers at the local path above so photos
        // load in the local preview.
        name: "local-asset-prefix",
        apply: "serve",
        enforce: "pre",
        transform(code: string, id: string) {
          if (!id.includes(".asset.json")) return null;
          return code.replace(/\/__l5e\//g, "/lovable-assets/");
        },
      },
      {
        name: "disable-devtools-source-attributes",
        enforce: "post",
        transform(code: string, id: string) {
          if (!id.includes("/src/") || !code.includes("data-tsd-source")) return null;
          return {
            code: code.replace(/,?data-tsd-source:\"[^\"]*\"/g, ""),
            map: null,
          };
        },
      },
    ],
  },
});
