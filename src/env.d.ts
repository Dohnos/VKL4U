interface ImportMetaEnv {
  readonly PUBLIC_SITE_LAUNCHED?: string;
  readonly PUBLIC_LEADS_PROVIDER?: 'demo' | 'firebase' | 'cloudflare';
  readonly PUBLIC_FIREBASE_API_KEY?: string;
  readonly PUBLIC_FIREBASE_PROJECT_ID?: string;
  readonly PUBLIC_FIREBASE_STORAGE_BUCKET?: string;
  readonly PUBLIC_CF_LEADS_ENDPOINT?: string;
  readonly PUBLIC_TURNSTILE_SITEKEY?: string;
  readonly PUBLIC_GA_ID?: string;
  readonly PUBLIC_SKLIK_RETARGETING_ID?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
