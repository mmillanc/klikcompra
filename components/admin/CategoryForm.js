"use client";

import { useActionState, useState } from "react";
import { createCategory } from "../../app/admin/(panel)/catalog-actions";

export default function CategoryForm({ created = false }) {
  const [state, action, pending] = useActionState(createCategory, { message: "", errors: {} });
  const [values, setValues] = useState(() => ({ name: "", slug: "", description: "", ...state.values }));
  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const errors = state.errors || {};
  return (
    <form action={action} className="admin-editor-section admin-category-form">
      <div className="admin-section-intro"><h2>Añadir categoría</h2><p>Se crea inactiva; después podrás editarla y activarla.</p></div>
      {created && !state.message && <p className="admin-notice" role="status">Categoría creada. Ya puedes usarla en un borrador.</p>}
      {state.message && <p className="admin-error" role="alert">{state.message}</p>}
      <div className="admin-field-grid">
        <div className="admin-field">
          <label htmlFor="category-name">Nombre <span aria-hidden="true">*</span></label>
          <input id="category-name" name="name" value={values.name} onChange={change} maxLength={120} required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "category-name-error" : undefined} />
          {errors.name && <p className="admin-field-error" id="category-name-error">{errors.name[0]}</p>}
        </div>
        <div className="admin-field">
          <label htmlFor="category-slug">Identificador de la URL</label>
          <input id="category-slug" name="slug" value={values.slug} onChange={change} maxLength={120} aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? "category-slug-error" : "category-slug-hint"} />
          <p className="admin-field-hint" id="category-slug-hint">Se genera a partir del nombre si lo dejas vacío.</p>
          {errors.slug && <p className="admin-field-error" id="category-slug-error">{errors.slug[0]}</p>}
        </div>
        <div className="admin-field admin-field-wide">
          <label htmlFor="category-description">Descripción</label>
          <textarea id="category-description" name="description" value={values.description} onChange={change} maxLength={1000} rows={3} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "category-description-error" : undefined} />
          {errors.description && <p className="admin-field-error" id="category-description-error">{errors.description[0]}</p>}
        </div>
      </div>
      <button className="admin-button" disabled={pending} type="submit">{pending ? "Guardando..." : "Crear categoría"}</button>
    </form>
  );
}
