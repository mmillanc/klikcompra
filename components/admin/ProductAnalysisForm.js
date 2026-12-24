"use client";

import { useActionState, useState } from "react";
import {
  ANALYSIS_ASSESSMENT_LIMIT,
  ANALYSIS_AUDIENCE_LIMIT,
  ANALYSIS_LIST_TEXT_LIMIT,
  ANALYSIS_REQUIREMENTS_LIMIT,
} from "../../lib/editorial-analysis";

const fields = [
  { name: "benefits", label: "Ventajas", hint: "Escribe una ventaja por línea, sin atribuir beneficios que no hayas verificado.", max: ANALYSIS_LIST_TEXT_LIMIT, rows: 4 },
  { name: "limitations", label: "Limitaciones", hint: "Escribe una limitación por línea. Incluye lo que conviene considerar antes de elegir.", max: ANALYSIS_LIST_TEXT_LIMIT, rows: 4 },
  { name: "audience", label: "Público recomendado", hint: "Este campo es el mismo que aparece en la ficha del producto.", max: ANALYSIS_AUDIENCE_LIMIT, rows: 3 },
  { name: "requirements", label: "Requisitos", hint: "Indica conocimientos, herramientas u otras condiciones necesarias si se conocen.", max: ANALYSIS_REQUIREMENTS_LIMIT, rows: 3 },
  { name: "assessment", label: "Valoración editorial", hint: "Resume tu evaluación con información verificable, sin inventar puntuaciones ni experiencias.", max: ANALYSIS_ASSESSMENT_LIMIT, rows: 4 },
];

export default function ProductAnalysisForm({ action, analysis, productId, revision, saved }) {
  const [state, formAction, pending] = useActionState(action, { message: "", errors: {} });
  const [values, setValues] = useState(() => ({
    ...analysis,
    benefits: analysis.benefits.join("\n"),
    limitations: analysis.limitations.join("\n"),
  }));
  const errors = state.errors || {};

  return <form action={formAction} className="admin-editor">
    {saved && !state.message && <p className="admin-notice" role="status">Análisis guardado en el borrador.</p>}
    {state.message && <p className="admin-error" role="alert">{state.message}</p>}
    <input type="hidden" name="revision" value={revision} />
    <section className="admin-editor-section">
      <div className="admin-section-intro">
        <h2>Ayuda a elegir con contexto</h2>
        <p>Estos campos son opcionales y se mostrarán cuando publiques el producto. No incluyas notas privadas ni datos sin comprobar.</p>
      </div>
      <div className="admin-field-grid">
        {fields.map((field) => <div className="admin-field admin-field-wide" key={field.name}>
          <label htmlFor={`analysis-${field.name}`}>{field.label}</label>
          <textarea id={`analysis-${field.name}`} name={field.name} rows={field.rows} maxLength={field.max} disabled={pending}
            value={values[field.name] || ""} onChange={(event) => setValues((old) => ({ ...old, [field.name]: event.target.value }))}
            aria-invalid={Boolean(errors[field.name])} aria-describedby={`analysis-${field.name}-hint${errors[field.name] ? ` analysis-${field.name}-error` : ""}`} />
          <p className="admin-field-hint" id={`analysis-${field.name}-hint`}>{field.hint}</p>
          {errors[field.name] && <p className="admin-field-error" id={`analysis-${field.name}-error`}>{errors[field.name][0]}</p>}
        </div>)}
      </div>
    </section>
    <div className="admin-form-footer">
      <div><p>El análisis se guarda junto al producto y permanece privado mientras sea borrador.</p><a className="admin-preview-link" href={`/admin/productos/${productId}/vista-previa`} target="_blank" rel="noopener noreferrer">Ver vista previa privada ↗</a></div>
      <button className="admin-button" type="submit" disabled={pending}>{pending ? "Guardando..." : "Guardar análisis"}</button>
    </div>
  </form>;
}
