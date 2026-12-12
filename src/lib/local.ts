import { pricing } from '@/config/pricing';
import type { City } from '@/data/cities';

const fmt = (n: number) => n.toLocaleString('cs-CZ');

export function transportText(c: City): { short: string; long: string; free: boolean } {
  if (c.km <= pricing.freeKm) {
    return { free: true, short: 'zdarma', long: `Doprava ${c.locative === 'v Olomouci' ? 'po Olomouci' : `do ${c.genitive}`} je zdarma, protože jsme do ${pricing.freeKm} km od naší základny.` };
  }
  const cost = Math.round(((c.km - pricing.freeKm) * 2 * pricing.perKm) / 100) * 100;
  return {
    free: false,
    short: `cca ${fmt(cost)} Kč`,
    long: `Z naší olomoucké základny to máme do ${c.genitive} zhruba ${c.km} km (cca ${c.minutes} minut jízdy). Doprava vychází přibližně na ${fmt(cost)} Kč. Když zakázku spojíme s dalšími v okolí, bývá nižší.`,
  };
}

export function leadTime(c: City): string {
  if (c.km <= 40) return 'obvykle do 2–3 dnů';
  if (c.km <= 90) return 'obvykle do 5 pracovních dnů';
  return 'obvykle do 7–10 dnů';
}

export function travel(c: City): string {
  return c.km === 0 ? 'Základna' : `${c.km} km · ${c.minutes} min`;
}

/** „z Prostějova“ / „ze Zlína“ */
export function fromCity(c: City): string {
  const g = c.genitive;
  const ze = /^[SŠZŽsšzž]/.test(g) || /^V[sšzž]/.test(g);
  return `${ze ? 'ze' : 'z'} ${g}`;
}
