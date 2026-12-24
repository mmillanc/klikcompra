export const ANALYSIS_LIST_LIMIT = 20;
export const ANALYSIS_ITEM_LIMIT = 300;
export const ANALYSIS_LIST_TEXT_LIMIT = 6500;
export const ANALYSIS_AUDIENCE_LIMIT = 2000;
export const ANALYSIS_REQUIREMENTS_LIMIT = 2000;
export const ANALYSIS_ASSESSMENT_LIMIT = 3000;

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const optionalText = (value, max) => value == null || (typeof value === "string" && value.length <= max);
const editableList = (value) => value == null || (Array.isArray(value) && value.length <= ANALYSIS_LIST_LIMIT
  && value.every((item) => typeof item === "string" && item.length <= ANALYSIS_ITEM_LIMIT && !/[\r\n]/.test(item)));
const text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (value) => Array.isArray(value)
  ? value.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, ANALYSIS_LIST_LIMIT)
  : [];

export function analysisFromProduct(product) {
  const evaluation = isRecord(product?.evaluation) ? product.evaluation : {};
  const editorial = isRecord(evaluation.editorial_analysis) ? evaluation.editorial_analysis : {};
  return {
    benefits: list(product?.benefits),
    limitations: list(editorial.limitations),
    audience: text(product?.audience, ANALYSIS_AUDIENCE_LIMIT),
    requirements: text(editorial.requirements, ANALYSIS_REQUIREMENTS_LIMIT),
    assessment: text(editorial.assessment, ANALYSIS_ASSESSMENT_LIMIT),
  };
}

export function canEditProductAnalysis(product) {
  if (!editableList(product?.benefits) || !optionalText(product?.audience, ANALYSIS_AUDIENCE_LIMIT)) return false;
  const evaluation = product?.evaluation;
  if (evaluation == null) return true;
  if (!isRecord(evaluation)) return false;
  const editorial = evaluation.editorial_analysis;
  if (editorial == null) return true;
  return isRecord(editorial)
    && editableList(editorial.limitations)
    && optionalText(editorial.requirements, ANALYSIS_REQUIREMENTS_LIMIT)
    && optionalText(editorial.assessment, ANALYSIS_ASSESSMENT_LIMIT);
}

export function mergeEditorialEvaluation(evaluation, analysis) {
  if (!canEditProductAnalysis({ evaluation })) throw new Error("Unsupported editorial evaluation");
  const existing = evaluation || {};
  return {
    ...existing,
    editorial_analysis: {
      ...(existing.editorial_analysis || {}),
      limitations: analysis.limitations,
      requirements: analysis.requirements,
      assessment: analysis.assessment,
    },
  };
}
