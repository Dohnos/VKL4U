import type { pricing as PricingT } from '@/config/pricing';

type Pricing = typeof PricingT;
interface Config { pricing: Pricing; cities: Record<string, { name: string; km: number }> }

export interface Estimate {
  type: string;
  m2: number;
  fill: keyof Pricing['perM2'];
  city: string;
  cityName: string;
  floor: number;
  lift: boolean;
  secondLife: boolean;
  demontaz: boolean;
  uklid: boolean;
  min: number;
  max: number;
}

const fmt = (n: number) => n.toLocaleString('cs-CZ') + ' Kč';
const round100 = (n: number) => Math.round(n / 100) * 100;

export interface Parts { base: number; floorAdd: number; transport: number; extras: number; discount: number }

export function compute(cfg: Config, f: FormData): { est: Estimate; parts: Parts } {
  const p = cfg.pricing;
  const type = String(f.get('type') ?? 'byt') as keyof Pricing['typeMultiplier'];
  const m2 = Number(f.get('m2') ?? 50);
  const fill = String(f.get('fill') ?? 'normal') as keyof Pricing['perM2'];
  const city = String(f.get('city') ?? 'olomouc');
  const floor = Number(f.get('floor') ?? 0);
  const lift = f.get('lift') === 'on';
  const secondLife = f.get('secondLife') === 'on';
  const demontaz = f.get('demontaz') === 'on';
  const uklid = f.get('uklid') === 'on';

  const base = m2 * p.perM2[fill] * (p.typeMultiplier[type] ?? 1);
  const floorAdd = lift ? 0 : base * p.floorWithoutLiftPct * floor;
  const km = cfg.cities[city]?.km ?? 0;
  const transport = Math.max(0, km - p.freeKm) * 2 * p.perKm;
  const extras = (demontaz ? p.extras.demontaz : 0) + (uklid ? p.extras.uklid * m2 : 0);
  const discount = secondLife ? (base + floorAdd) * p.secondLifeDiscountPct : 0;
  const total = Math.max(p.minimum, base + floorAdd + transport + extras - discount);

  const est: Estimate = {
    type, m2, fill, city, cityName: cfg.cities[city]?.name ?? city, floor, lift, secondLife, demontaz, uklid,
    min: Math.max(p.minimum, round100(total * (1 - p.spread))),
    max: round100(total * (1 + p.spread)),
  };
  return { est, parts: { base, floorAdd, transport, extras, discount } };
}

export function initCalculator(root: HTMLElement) {
  const cfg: Config = JSON.parse(root.dataset.config!);
  const form = root.querySelector<HTMLFormElement>('[data-calc-form]')!;
  const range = root.querySelector<HTMLInputElement>('input[name="m2"]')!;
  const outM2 = root.querySelector('[data-out="m2"]')!;
  const outRange = root.querySelector('[data-out="range"]')!;
  const outBreak = root.querySelector('[data-out="breakdown"]')!;
  const send = root.querySelector<HTMLAnchorElement>('[data-calc-send]')!;

  const update = () => {
    const { est, parts } = compute(cfg, new FormData(form));
    outM2.textContent = `${est.m2} m²`;
    outRange.textContent = `${est.min.toLocaleString('cs-CZ')} – ${fmt(est.max)}`;
    const rows: [string, number][] = [
      ['Vyklizení a odvoz', parts.base],
      ['Patra bez výtahu', parts.floorAdd],
      [`Doprava (${est.cityName})`, parts.transport],
      ['Doplňkové služby', parts.extras],
      ['Sleva – druhý život věcí', -parts.discount],
    ];
    outBreak.innerHTML = rows
      .filter(([k, v]) => Math.round(v) !== 0 || k.startsWith('Doprava'))
      .map(([k, v]) => `<div class="flex justify-between gap-4"><dt class="text-paper/70">${k}</dt><dd class="font-semibold tabular-nums">${v === 0 ? 'zdarma' : (v < 0 ? '− ' : '') + fmt(Math.abs(round100(v)))}</dd></div>`)
      .join('');
    try { sessionStorage.setItem('v4u-estimate', JSON.stringify(est)); } catch {}
  };

  root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) =>
    b.addEventListener('click', () => { range.value = b.dataset.preset!; update(); }),
  );
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  send.addEventListener('click', () => update());
  update();
}
