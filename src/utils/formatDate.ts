export function formatCustomDate(raw: number | null): string | null {
  if (!raw) return null;

  const str = raw.toString().padStart(9, "0"); // "20250710" → "020250710" si es más corto
  const giorno = str.slice(-2); // últimos 2 → "10"
  const meseNumero = str.slice(-4, -2); // → "07"
  const annoRaw = str.slice(0, -4); // lo que queda al inicio → "02025"
  const anno = parseInt(annoRaw, 10).toString(); // elimina ceros extras: "02025" → 2025

  const mesi: { [key: string]: string } = {
    "01": "gennaio",
    "02": "febbraio",
    "03": "marzo",
    "04": "aprile",
    "05": "maggio",
    "06": "giugno",
    "07": "luglio",
    "08": "agosto",
    "09": "settembre",
    "10": "ottobre",
    "11": "novembre",
    "12": "dicembre",
  };

  const mese = meseNumero || "mese_non_valido";
  return `${giorno}/${mese}/${anno}`;
}


