// Tajné hodnoty Workeru (nejsou ve wrangler.jsonc, nastavují se jako secrets).
interface __BaseEnv_Env {
  CLOUDINARY_API_SECRET?: string;
  TURNSTILE_SECRET?: string;
}
