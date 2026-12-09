/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend base URL, e.g. https://api.example.com (no trailing slash needed). */
  readonly VITE_API_URL?: string;
  /** Job to show when the page has no ?job=<id> in the address. */
  readonly VITE_DEFAULT_JOB_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
