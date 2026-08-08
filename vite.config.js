import { defineConfig } from "vite";

export default defineConfig({
  esbuild: {
    jsx: "react", // This is essential to handle JSX syntax
    loader: {
      ".js": "jsx", // Ensure esbuild parses .js files as JSX
    },
  },
});
