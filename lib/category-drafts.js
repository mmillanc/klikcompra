export function categoryDraftSchemaMissing(error) {
  return Boolean(error && ["PGRST205", "42P01"].includes(error.code));
}
