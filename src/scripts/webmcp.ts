// WebMCP: read-only tools an in-browser agent can call. The W3C WebML CG draft of 29 December 2026 registers them on
// window.toolManager; earlier drafts used document.modelContext, then navigator.modelContext, with another shape.
// Imports only the calculator math; the offer ladder is read from JSON embedded in the page, so the
// dictionaries are not bundled.
import { ROI_YIELDS, breakEven, costPerContact, minShareLabel, roiScenario, type RoiInputs } from "../content/roiExample";

type Locale = "es" | "en";

interface ToolRegistry {
  registerTool(tool: object): unknown;
}

declare global {
  interface Window {
    toolManager?: ToolRegistry;
  }
  interface Document {
    modelContext?: ToolRegistry;
  }
  interface Navigator {
    modelContext?: ToolRegistry;
  }
}

export interface OffersData {
  title: string;
  intro: string;
  steps: { key?: string; name: string; duration: string; body: string; credit?: string }[];
}

export interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, object>; required: string[] };
  outputSchema: { type: "object"; properties: Record<string, object>; required: string[] };
  annotations: { readOnlyHint: boolean };
  execute(input: object): Promise<unknown>;
}

const FIELDS = ["tasksPerMonth", "minutesPerTask", "ratePerHour", "projectCost", "runningCostPerYear", "whatsappCostPerYear", "reviewCostPerYear"] as const;

const TEXT = {
  en: {
    title: "WhatsApp assistant break-even",
    description:
      "Minimum share of WhatsApp or chat contacts an AI assistant must resolve to pay off a quote, using BixAI Studio's calculator. Amounts in any one currency.",
    fields: {
      tasksPerMonth: "Contacts a month (chat and WhatsApp)",
      minutesPerTask: "Minutes of staff time per contact",
      ratePerHour: "Cost of one productive staff hour",
      projectCost: "One-time project cost from a quote",
      runningCostPerYear: "Running cost a year: maintenance, AI and hosting",
      whatsappCostPerYear: "WhatsApp messaging fees a year",
      reviewCostPerYear: "Own team's review and upkeep a year",
    },
    note: (pilot: string) => `Illustrative. The result is the minimum share the assistant must resolve, not a forecast; a pilot${pilot ? ` (${pilot})` : ""} measures the real share.`,
    invalid: "Every input must be a number of zero or more. Check: ",
    tooLarge: "The inputs are too large to calculate. Use realistic yearly amounts in one currency.",
    noBreakEven: "No break-even: with these inputs today's contacts cost nothing, so no share can pay anything back.",
    offersTitle: "BixAI Studio offers",
    offersDescription: "BixAI Studio's offer ladder: Assess, Pilot, Build & run, with durations and fee credits. No published prices.",
    noPrices: "No published prices: every step is quoted on request.",
  },
  es: {
    title: "Punto de equilibrio de un asistente de WhatsApp",
    description:
      "Proporción mínima de contactos de WhatsApp o chat que un asistente de IA debe resolver para pagar una cotización, con la calculadora de BixAI Studio. Montos en una sola moneda.",
    fields: {
      tasksPerMonth: "Contactos al mes (chat y WhatsApp)",
      minutesPerTask: "Minutos de trabajo del equipo por contacto",
      ratePerHour: "Costo de una hora productiva del equipo",
      projectCost: "Costo único del proyecto según una cotización",
      runningCostPerYear: "Costo de operación al año: mantenimiento, IA y alojamiento",
      whatsappCostPerYear: "Tarifas de mensajería de WhatsApp al año",
      reviewCostPerYear: "Revisión y mantenimiento por tu equipo al año",
    },
    note: (pilot: string) => `Cifras ilustrativas. El resultado es la proporción mínima que el asistente debe resolver, no un pronóstico; un piloto${pilot ? ` (${pilot})` : ""} mide la proporción real.`,
    invalid: "Cada dato debe ser un número igual o mayor que cero. Revisa: ",
    tooLarge: "Los datos son demasiado grandes para calcular. Usa montos anuales realistas en una sola moneda.",
    noBreakEven: "Sin punto de equilibrio: con estos datos los contactos de hoy no cuestan nada, así que ninguna proporción paga algo.",
    offersTitle: "Oferta de BixAI Studio",
    offersDescription: "Los pasos para trabajar con BixAI Studio: Evaluar, Piloto, Construir y operar, con duraciones y abonos. Sin precios publicados.",
    noPrices: "Sin precios publicados: cada paso se cotiza a solicitud.",
  },
} as const;

const STRING = { type: "string" };
const NUMBER = { type: "number" };

const BREAK_EVEN_OUTPUT: ToolDefinition["outputSchema"] = {
  type: "object",
  properties: {
    costPerContact: NUMBER,
    breakEven: {
      type: ["object", "null"],
      properties: { year1Percent: NUMBER, runningCostsPercent: NUMBER, threeYearPercent: NUMBER },
      required: ["year1Percent", "runningCostsPercent", "threeYearPercent"],
    },
    scenarios: {
      type: "array",
      items: {
        type: "object",
        properties: { name: STRING, sharePercent: NUMBER, paybackMonths: { type: ["number", "null"] }, firstYearRoiPercent: NUMBER },
        required: ["name", "sharePercent", "paybackMonths", "firstYearRoiPercent"],
      },
    },
    message: STRING,
    note: STRING,
  },
  required: ["breakEven", "message", "note"],
};

const OFFERS_OUTPUT: ToolDefinition["outputSchema"] = {
  type: "object",
  properties: {
    title: STRING,
    intro: STRING,
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: { key: STRING, name: STRING, duration: STRING, body: STRING, credit: STRING },
        required: ["name", "duration", "body"],
      },
    },
    prices: STRING,
  },
  required: ["title", "intro", "steps", "prices"],
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** True when every number anywhere in the value is finite (overflow turns products into Infinity or NaN). */
function allFinite(v: unknown): boolean {
  if (typeof v === "number") return Number.isFinite(v);
  if (v && typeof v === "object") return Object.values(v).every(allFinite);
  return true;
}

export function breakEvenTool(locale: Locale, offers?: OffersData | null): ToolDefinition {
  const tx = TEXT[locale];
  const note = tx.note((offers?.steps.find((s) => s.key === "pilot")?.duration ?? "").toLowerCase());
  const properties: Record<string, object> = {};
  for (const f of FIELDS) properties[f] = { type: "number", minimum: 0, description: tx.fields[f] };
  return {
    name: "bixai_break_even",
    title: tx.title,
    description: tx.description,
    inputSchema: { type: "object", properties, required: [...FIELDS] },
    outputSchema: BREAK_EVEN_OUTPUT,
    annotations: { readOnlyHint: true },
    async execute(input: object) {
      const raw = (input ?? {}) as Record<string, unknown>;
      const bad = FIELDS.filter((f) => typeof raw[f] !== "number" || !Number.isFinite(raw[f]) || (raw[f] as number) < 0);
      if (bad.length) return { breakEven: null, message: tx.invalid + bad.join(", "), note };
      const inputs = raw as unknown as RoiInputs;
      const be = breakEven(inputs);
      if (!be) return { breakEven: null, message: tx.noBreakEven, note };
      const result = {
        costPerContact: costPerContact(inputs),
        breakEven: {
          year1Percent: minShareLabel(be.year1Share),
          runningCostsPercent: minShareLabel(be.runCostShare),
          threeYearPercent: minShareLabel(be.year3Share),
        },
        scenarios: Object.entries(ROI_YIELDS).map(([name, share]) => {
          const s = roiScenario(inputs, share);
          return {
            name,
            sharePercent: Math.round(share * 100),
            paybackMonths: s.paybackMonths === null ? null : round1(s.paybackMonths),
            firstYearRoiPercent: Math.round(s.firstYearRoi * 100),
          };
        }),
        message: "",
        note,
      };
      const yearlyContactCost = inputs.tasksPerMonth * 12 * costPerContact(inputs);
      return allFinite(result) && Number.isFinite(yearlyContactCost)
        ? result
        : { breakEven: null, message: tx.tooLarge, note };
    },
  };
}

export function offersTool(offers: OffersData, locale: Locale = "en"): ToolDefinition {
  const tx = TEXT[locale];
  return {
    name: "bixai_offers",
    title: tx.offersTitle,
    description: tx.offersDescription,
    inputSchema: { type: "object", properties: {}, required: [] },
    outputSchema: OFFERS_OUTPUT,
    annotations: { readOnlyHint: true },
    async execute() {
      return { title: offers.title, intro: offers.intro, steps: offers.steps, prices: tx.noPrices };
    },
  };
}

/** The offer ladder the layout embeds as <script type="application/json" id="bixai-offers">. */
export function readOffers(doc: Document): OffersData | null {
  try {
    const el = doc.getElementById("bixai-offers");
    return el?.textContent ? (JSON.parse(el.textContent) as OffersData) : null;
  } catch {
    return null;
  }
}

/** The tool as the December 2026 draft describes it: texts and schemas in one group, and "no effect" for read-only. */
function currentShape({ name, title, description, inputSchema, outputSchema, execute }: ToolDefinition): object {
  return { name, naturalLanguageProperties: { title, description, inputSchema, outputSchema, annotations: { effectHint: "none" } }, execute };
}

/**
 * Registers the tool once, on the newest API the browser has; without one, does nothing. The calls are written out
 * in full, not through a helper, so that scanners that only read the code can see them.
 */
function register(tool: ToolDefinition): unknown {
  if (typeof window.toolManager?.registerTool === "function") return window.toolManager.registerTool(currentShape(tool));
  if (typeof document.modelContext?.registerTool === "function") return document.modelContext.registerTool(tool);
  if (typeof navigator.modelContext?.registerTool === "function") return navigator.modelContext.registerTool(tool);
}

/** Registers the tools when the browser supports WebMCP; otherwise, or on any error, does nothing. */
export function registerAgentTools(locale: Locale): void {
  try {
    const offers = readOffers(document);
    const tools = [breakEvenTool(locale, offers)];
    if (offers) tools.push(offersTool(offers, locale));
    for (const tool of tools) {
      try {
        const r = register(tool);
        if (r && typeof (r as Promise<unknown>).catch === "function") (r as Promise<unknown>).catch(() => {});
      } catch {
        /* a failing registration must never break the page */
      }
    }
  } catch {
    /* ignore */
  }
}
