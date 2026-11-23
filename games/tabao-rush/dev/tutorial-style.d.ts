/** Vite embeds tutorial styling in the host bundle, including standalone renderer demos. */
declare module '*.css?inline' { const css: string; export default css; }
