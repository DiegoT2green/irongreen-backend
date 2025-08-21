// utils/dateUtils.ts
export function addWorkingDays(startDate: Date, workingDays: number): Date {
  const result = new Date(startDate);
  let added = 0;
  while (added < workingDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) { // 0 = Sunday, 6 = Saturday
      added++;
    }
  }
  return result;
}

export function parseCustomDateToDate(dateStr: string): Date | null {
  const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); // dd/mm/yyyy
  if (!match) return null;

  const [, giornoStr, meseStr, annoStr] = match;
  const giorno = parseInt(giornoStr, 10);
  const mese = parseInt(meseStr, 10) - 1; // JavaScript Date usa 0-index para mes
  const anno = parseInt(annoStr, 10);

  if (isNaN(giorno) || isNaN(mese) || isNaN(anno)) return null;

  return new Date(anno, mese, giorno);
}



export function dateToRawNumber(date: Date): number {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return year * 10000 + month * 100 + day;
}