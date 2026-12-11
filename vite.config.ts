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
