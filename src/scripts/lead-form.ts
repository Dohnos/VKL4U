import { LeadError, submitLead, type Lead } from './leads';
import { withBase } from '@/config/site';

const ERRORS: Record<string, string> = {
  captcha: 'Nepodařilo se ověřit, že nejste robot. Počkejte chvilku a zkuste to znovu.',
  rate: 'Odesíláte příliš rychle za sebou. Zkuste to prosím za minutu.',
  phone: 'Zadejte prosím platné telefonní číslo.',
  email: 'Zkontrolujte prosím e-mailovou adresu.',
  too_large: 'Fotky jsou příliš velké. Odeberte prosím některé z nich.',
};

function utm(): string {
  const p = new URLSearchParams(location.search);
  const keep = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'sznclid'];
  const fromUrl = keep.filter((k) => p.get(k)).map((k) => `${k}=${p.get(k)}`).join('&');
  if (fromUrl) sessionStorage.setItem('v4u-utm', fromUrl);
  return fromUrl || sessionStorage.getItem('v4u-utm') || '';
}

export function initLeadForm(form: HTMLFormElement) {
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const dots = [...form.querySelectorAll<HTMLElement>('[data-dot]')];
  const prev = form.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = form.querySelector<HTMLButtonElement>('[data-next]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const err = form.querySelector<HTMLElement>('[data-error]')!;
  const fileInput = form.querySelector<HTMLInputElement>('input[type="file"]');
  const previews = form.querySelector<HTMLUListElement>('[data-previews]');
  const drop = form.querySelector<HTMLElement>('[data-drop]');
  let files: File[] = [];
  let current = 0;
  utm();

  const show = (i: number) => {
    current = i;
    steps.forEach((s, idx) => (s.hidden = idx !== i));
    dots.forEach((d, idx) => d.toggleAttribute('data-active', idx <= i));
    prev.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    submit.hidden = i !== steps.length - 1;
    err.classList.add('hidden');
  };

  const fail = (msg: string) => {
    err.textContent = msg;
    err.classList.remove('hidden');
  };

  const validStep = (i: number) => {
    const fields = [...steps[i].querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select,textarea')];
    if (i === 0 && !form.querySelector('input[name="service"]:checked')) {
      fail('Vyberte prosím, co potřebujete vyklidit nebo odvézt.');
      return false;
    }
    for (const f of fields) {
      if (!f.checkValidity()) {
        f.focus();
        fail(f.name === 'gdpr' ? 'Pro odeslání je potřeba souhlas se zpracováním údajů.' : f.name === 'phone' ? 'Zadejte prosím platné telefonní číslo.' : 'Vyplňte prosím povinná pole.');
        return false;
      }
    }
    return true;
  };

  next.addEventListener('click', () => {
    if (validStep(current)) {
      show(current + 1);
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  prev.addEventListener('click', () => show(current - 1));

  const renderPreviews = () => {
    if (!previews) return;
    previews.innerHTML = '';
    files.forEach((f, i) => {
      const li = document.createElement('li');
      li.className = 'relative aspect-square overflow-hidden rounded-lg bg-smoke';
      const img = document.createElement('img');
      img.src = URL.createObjectURL(f);
      img.alt = `Fotka ${i + 1}`;
      img.className = 'h-full w-full object-cover';
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '×';
      rm.ariaLabel = 'Odebrat fotku';
      rm.className = 'absolute right-1 top-1 h-6 w-6 rounded-full bg-ink text-paper text-sm leading-none';
      rm.onclick = () => { files.splice(i, 1); renderPreviews(); };
      li.append(img, rm);
      previews.append(li);
    });
  };
  const addFiles = (list: FileList | null) => {
    if (!list) return;
    files = [...files, ...[...list].filter((f) => f.type.startsWith('image/'))].slice(0, 10);
    renderPreviews();
  };
  if (fileInput && drop) {
    fileInput.addEventListener('change', () => { addFiles(fileInput.files); fileInput.value = ''; });
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('border-ink'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('border-ink')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); addFiles((e as DragEvent).dataTransfer?.files ?? null); });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validStep(current)) return;
    const fd = new FormData(form);
    if (fd.get('website')) return; // honeypot

    let estimate = '';
    try {
      const est = JSON.parse(sessionStorage.getItem('v4u-estimate') || 'null');
      if (est) estimate = `${est.min}–${est.max} Kč (${est.m2} m², ${est.fill}, ${est.cityName})`;
    } catch {}

    const lead: Lead = {
      service: String(fd.get('service') ?? ''),
      city: String(fd.get('city') ?? ''),
      address: String(fd.get('address') ?? '').slice(0, 200),
      size: String(fd.get('size') ?? ''),
      floor: String(fd.get('floor') ?? ''),
      lift: fd.get('lift') === 'on',
      valuables: String(fd.get('valuables') ?? ''),
      timing: String(fd.get('timing') ?? ''),
      note: String(fd.get('note') ?? '').slice(0, 2000),
      name: String(fd.get('name') ?? '').slice(0, 100),
      phone: String(fd.get('phone') ?? '').slice(0, 20),
      email: String(fd.get('email') ?? '').slice(0, 120),
      contactVia: String(fd.get('contactVia') ?? ''),
      estimate,
      source: document.referrer.slice(0, 200),
      page: location.pathname,
      utm: utm(),
    };

    submit.disabled = true;
    submit.textContent = files.length ? 'Nahrávám fotky…' : 'Odesílám…';
    try {
      const ref = await submitLead(lead, files, { 'cf-turnstile-response': String(fd.get('cf-turnstile-response') ?? '') });
      sessionStorage.setItem('v4u-lead-ref', ref);
      (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'generate_lead', { service: lead.service, city: lead.city });
      sessionStorage.setItem('v4u-lead-name', lead.name.split(' ')[0]);
      location.href = withBase('/dekujeme/');
    } catch (ex) {
      console.error(ex);
      submit.disabled = false;
      submit.textContent = 'Odeslat poptávku';
      const code = ex instanceof LeadError ? ex.code : '';
      fail(ERRORS[code] ?? 'Poptávku se nepodařilo odeslat. Zkuste to prosím znovu, nebo nám zavolejte.');
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    }
  });

  // Předvyplnění z kalkulačky
  try {
    const est = JSON.parse(sessionStorage.getItem('v4u-estimate') || 'null');
    if (est) {
      const city = form.querySelector<HTMLSelectElement>('select[name="city"]')!;
      if (!city.value && est.cityName) city.value = est.cityName;
      const map: Record<string, string> = { byt: 'Vyklizení bytu', dum: 'Vyklizení domu', pozustalost: 'Vyklizení pozůstalosti', sklep: 'Vyklizení sklepa, půdy a garáže', firma: 'Vyklizení firem a kanceláří' };
      const radio = form.querySelector<HTMLInputElement>(`input[name="service"][value="${map[est.type]}"]`);
      if (radio && !form.querySelector('input[name="service"]:checked')) radio.checked = true;
      if (est.secondLife) form.querySelector<HTMLInputElement>('input[name="valuables"][value="ano"]')!.checked = true;
    }
  } catch {}

  show(0);
}
