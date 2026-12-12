/**
 * Ceník pro kalkulačku – DEMO hodnoty, laďte zde.
 * Všechny ceny v Kč včetně DPH.
 */
export const pricing = {
  /** Cena za m² podle zaplněnosti prostoru */
  perM2: {
    light: 70, // pár kusů nábytku, skoro prázdno
    normal: 120, // běžně zařízený byt
    full: 180, // hodně věcí, plné skříně a sklep
    extreme: 260, // extrémně zaplněno / zanedbané
  },
  /** Násobek podle typu zakázky */
  typeMultiplier: {
    byt: 1,
    dum: 1.1,
    pozustalost: 1.05, // více třídění a pečlivosti
    sklep: 1.2, // horší přístup, prach, úzké chodby
    firma: 1.1,
  },
  /** Příplatek za každé patro bez výtahu (nad přízemím) */
  floorWithoutLiftPct: 0.04,
  /** Doprava: v okruhu X km od Olomouce zdarma, dál Kč/km (tam i zpět) */
  freeKm: 25,
  perKm: 14,
  /** Doplňkové služby */
  extras: {
    demontaz: 1500, // demontáž nábytku a kuchyňské linky
    uklid: 25, // Kč/m² – úklid po vyklizení
    malovani: 0, // nabízíme individuálně
  },
  /** Sleva, pokud jsou v prostoru starožitnosti, retro věci, knihy – dostanou druhý život */
  secondLifeDiscountPct: 0.1,
  /** Minimální cena zakázky */
  minimum: 2900,
  /** Rozptyl odhadu ± */
  spread: 0.15,
} as const;

/** Tabulka „ceny od“ pro ceník */
export const priceTable = [
  { label: 'Vyklizení sklepa / kóje', from: 2900, note: 'do 10 m²' },
  { label: 'Odvoz nábytku (několik kusů)', from: 1900, note: 'snesení a odvoz' },
  { label: 'Vyklizení garsonky / 1+1', from: 4900, note: 'běžně zařízeno' },
  { label: 'Vyklizení bytu 2+1 / 2+kk', from: 7900, note: 'běžně zařízeno' },
  { label: 'Vyklizení bytu 3+1 / 3+kk', from: 10900, note: 'běžně zařízeno' },
  { label: 'Vyklizení bytu 4+1 a větší', from: 13900, note: 'běžně zařízeno' },
  { label: 'Vyklizení rodinného domu', from: 19900, note: 'dle velikosti a zaplnění' },
  { label: 'Vyklizení půdy / garáže', from: 3900, note: 'dle objemu' },
] as const;
