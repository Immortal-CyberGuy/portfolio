import { defineConfig } from "vite";
import { pages } from "./src/content";
export default defineConfig({
  plugins: [
    {
      name: "static-routes",
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          const path = (req.url || "/").split("?")[0];
          if (path !== "/" && pages.includes(path) && path !== "/404")
            req.url = path + "/index.html";
          next();
        });
      },
    },
  ],
});
