interface ImportMetaEnv {
  readonly PUBLIC_SITE_LAUNCHED?: string;
  /** Adresa API pro poptávky, na Cloudflare "/api/lead". Prázdné = demo režim. */
  readonly PUBLIC_LEADS_API?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_GA_ID?: string;
  readonly PUBLIC_SKLIK_RETARGETING_ID?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
