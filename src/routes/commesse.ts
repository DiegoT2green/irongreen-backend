import { Router } from "express";
import { poolIron, poolMHuge } from "../db";
import { formatCustomDate } from "../utils/formatDate";
import { addWorkingDays, parseCustomDateToDate, dateToRawNumber } from '../utils/dateUtils';

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const [commesse] = await poolIron.query(`
      SELECT comcod, comdesc, comresp, comavan FROM commesse
    `);

    const [rapport] = await poolIron.query(`
      SELECT rapcomid, rappid, rapcomidf, rapcomdesc, rapattdesc, rapdescint,
             raptecdesc, raporeint, rapdataint
      FROM rapport
      WHERE rapcomid IS NOT NULL AND rappid IS NOT NULL
    `);

    const [commesseFigli] = await poolIron.query(`
      SELECT cfcomcod, cfcomdet, cfcomdes, cfcomgipr, cfcodatst, cfcodaten, cfcoctec, cfcomavan
      FROM commesse_figli
    `);

    const [utentiRows] = await poolMHuge.query(`
      SELECT uteid, utedes FROM utenti
    `);
    const utenti = utentiRows as { uteid: string; utedes: string }[];


    const commesseArr = (commesse as any[]).map((com) => {
    const responsabile =
      (utenti as any[]).find((u) => String(u.uteid) === String(com.comresp))?.utedes || "Ignotus";


      const figli = (commesseFigli as any[]).filter(
        (f) => f.cfcomcod === com.comcod
      );
const sottocommesse = figli.map((figlio) => {
  const rapporti = (rapport as any[]).filter(
    (r) => r.rapcomidf === figlio.cfcomdet
  );

  const scheduledEffort = figlio.cfcomgipr || 0;
  const actualEffort = sumEffort(rapporti);
  const deltaEffort = scheduledEffort - actualEffort;
  const durataGiorni = Math.ceil(scheduledEffort / 8);
  const deltaGiorni = Math.ceil(deltaEffort / 8);
  const pctComplete = scheduledEffort > 0
    ? Math.min(300, Math.round((actualEffort / scheduledEffort) * 100))
    : 0;
    
  const actualStartFormatted = formatCustomDate(getMinVal(rapporti.map((r) => r.rapdataint)));
  const actualStartDate = actualStartFormatted
    ? parseCustomDateToDate(actualStartFormatted)
    : null;

  const actualEndDate =
    actualStartDate && durataGiorni > 0
      ? addWorkingDays(actualStartDate, durataGiorni)
      : null;

  return {
    codice: figlio.cfcomdet,
    descrizione: cleanText(figlio.cfcomdes),
    durataGiorni,
    scheduledEffort,
    actualEffort,
    deltaEffort,
    deltaGiorni,
    pctComplete,
    scheduledStart: formatCustomDate(figlio.cfcodaten),
    scheduledFinish: formatCustomDate(figlio.cfcodatst),
    actualStart: formatCustomDate(getMinVal(rapporti.map((r) => r.rapdataint))),
    lastUpdate: formatCustomDate(getMaxVal(rapporti.map((r) => r.rapdataint))),
    actualEnd: actualEndDate ? formatCustomDate(dateToRawNumber(actualEndDate)) : null,
    taskOwner: joinTecnicoSingolo(figlio, utenti),
    stato: figlio.cfcomavan,
    rapport: rapporti.map((r) => ({
      codice: r.rappid,
      descrizione: cleanText(r.rapdescint),
      tecnico: r.raptecdesc,
      effort: r.raporeint,
      data: formatCustomDate(r.rapdataint),
    })),
  };
});


      return {
        codice: com.comcod,
        descrizione: com.comdesc,
        responsabile,
        scheduledEffort: figli.reduce((sum, f) => sum + (f.cfcomgipr || 0), 0),
        scheduledStart: formatCustomDate(getMinVal(figli.map((f) => f.cfcodaten))),
        scheduledFinish: formatCustomDate(getMaxVal(figli.map((f) => f.cfcodatst))),
        stato: com.comavan,
        sottocommesse,
      };
    });

    res.json(commesseArr);
  } catch (err) {
    console.error("Errore nel recupero commesse:", err);
    res.status(500).json({ error: "Errore nel recupero dati" });
  }
});

function getMinVal(values: any[]): number | null {
  const nums = values.filter((v) => typeof v === "number" && v > 0);
  return nums.length ? Math.min(...nums) : null;
}

function getMaxVal(values: any[]): number | null {
  const nums = values.filter((v) => typeof v === "number" && v > 0);
  return nums.length ? Math.max(...nums) : null;
}

function sumEffort(rapporti: any[]) {
  return rapporti.reduce((sum, r) => sum + parseFloat(r.raporeint || 0), 0);
}

function joinTecnicoSingolo(figlio: any, utenti: any[]) {
  const utente = utenti.find((u) => String(u.uteid) === String(figlio.cfcoctec));
  return utente?.utedes || "Non Assegnato";
}

function cleanText(input: string): string {
  const noAccents = input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return noAccents
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase()); // Capitaliza cada palabra
}



export default router;
