import catalog from "./repertorio.json";
import { defineConfig } from "vite";

export default defineConfig({
  build: { license: { fileName: "licenses.md" } },
  clearScreen: false,
  plugins: [
    {
      name: "repertorio-local",
      configureServer(server) {
        server.middlewares.use("/midi-karaoke", async (req, res) => {
          const url = "https://www.midi-karaoke.info" + req.url;
          if (req.method !== "GET" || !catalog.temas.some((t) => t.url === url)) {
            res.writeHead(404).end();
            return;
          }
          try {
            const response = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: "error" });
            if (!response.ok) throw Error();
            const data = await response.arrayBuffer();
            res.writeHead(200, { "Content-Type": "audio/midi" }).end(Buffer.from(data));
          } catch {
            res.writeHead(502).end();
          }
        });
      },
    },
  ],
  server: {
    host: "127.0.0.1",
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
