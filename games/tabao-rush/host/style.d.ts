/** Vite inlines the component stylesheet through the existing UI token pipeline. */
declare module '*.css?inline' { const css: string; export default css; }
declare module '*.css';
