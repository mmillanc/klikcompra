import { z } from "zod";
import {
  ANALYSIS_ASSESSMENT_LIMIT,
  ANALYSIS_AUDIENCE_LIMIT,
  ANALYSIS_ITEM_LIMIT,
  ANALYSIS_LIST_LIMIT,
  ANALYSIS_LIST_TEXT_LIMIT,
  ANALYSIS_REQUIREMENTS_LIMIT,
} from "../editorial-analysis.js";

const lines = z.string().max(ANALYSIS_LIST_TEXT_LIMIT, "El texto es demasiado extenso.")
  .transform((value) => value.split(/\r\n|\r|\n/).map((item) => item.trim()).filter(Boolean))
  .refine((items) => items.length <= ANALYSIS_LIST_LIMIT, `Usa como máximo ${ANALYSIS_LIST_LIMIT} elementos.`)
  .refine((items) => items.every((item) => item.length <= ANALYSIS_ITEM_LIMIT), `Cada elemento admite hasta ${ANALYSIS_ITEM_LIMIT} caracteres.`);
const optionalText = (max) => z.string().trim().max(max, `Usa como máximo ${max} caracteres.`).transform((value) => value || null);

const schema = z.object({
  benefits: lines,
  limitations: lines,
  audience: optionalText(ANALYSIS_AUDIENCE_LIMIT),
  requirements: optionalText(ANALYSIS_REQUIREMENTS_LIMIT),
  assessment: optionalText(ANALYSIS_ASSESSMENT_LIMIT),
});

export function analysisFormValues(formData) {
  return Object.fromEntries(["benefits", "limitations", "audience", "requirements", "assessment"].map((field) => {
    const value = formData.get(field);
    return [field, typeof value === "string" ? value.slice(0, 10000) : ""];
  }));
}

export function parseProductAnalysis(formData) {
  const values = Object.fromEntries(["benefits", "limitations", "audience", "requirements", "assessment"]
    .map((field) => [field, formData.get(field) ?? ""]));
  return schema.safeParse(values);
}
