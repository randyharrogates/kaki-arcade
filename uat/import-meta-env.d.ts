// UAT slices type-check app modules outside Vite (root project); give them the
// import.meta.env fields the app reads. App projects use vite/client instead.
interface ImportMetaEnv { readonly DEV: boolean; readonly PROD: boolean; readonly MODE: string; readonly [key: string]: string | boolean | undefined }
interface ImportMeta { readonly env: ImportMetaEnv }
