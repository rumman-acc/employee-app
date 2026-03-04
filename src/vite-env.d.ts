// vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_DOMAIN: string;
  // add other env variables here if needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}