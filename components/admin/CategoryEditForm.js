"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import ImageUploader from "./ImageUploader";
import RichTextEditor from "./RichTextEditor";

export default function CategoryEditForm({ action, category, categoryRevision, draftRevision, saved, legacy = false }) {
  const [state, formAction, pending] = useActionState(action, { message: "", errors: {} });
  const [values, setValues] = useState(() => ({ ...category, ...state.values }));
  const [intro, setIntro] = useState(() => {
    const initial = state.values?.intro ?? category.intro;
    if (typeof initial !== "string") return initial || null;
    try { return JSON.parse(initial); } catch { return category.intro || null; }
  });
  const [uploading, setUploading] = useState(false);
  const change = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));
  const errors = state.errors || {};
  return <form action={formAction} className="admin-editor">
    <input type="hidden" name="category_revision" value={categoryRevision} />
    <input type="hidden" name="draft_revision" value={draftRevision || ""} />
    {saved && !state.message && <p className="admin-notice" role="status">{legacy ? "Categoría guardada." : "Borrador guardado. Todavía no se han aplicado los cambios."}</p>}
    {state.message && <p className="admin-error" role="alert">{state.message}</p>}
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Información general</h2><p>{legacy ? "Los cambios se aplican al guardar." : "Los cambios se guardan como borrador."} Cambiar el identificador modifica la URL anterior.</p></div>
      <div className="admin-field-grid">
        {[{ name: "name", label: "Nombre", max: 120, required: true }, { name: "slug", label: "Identificador de la URL", max: 120 }, { name: "description", label: "Descripción", max: 1000, wide: true }, { name: "meta_title", label: "Título SEO", max: 70 }, { name: "meta_description", label: "Descripción SEO", max: 160 }].map((field) => <div className={`admin-field${field.wide ? " admin-field-wide" : ""}`} key={field.name}>
          <label htmlFor={`category-${field.name}`}>{field.label}{field.required ? " *" : ""}</label>
          {field.wide || field.name === "meta_description" ? <textarea id={`category-${field.name}`} name={field.name} value={values[field.name] || ""} onChange={change} maxLength={field.max} rows={3} aria-invalid={Boolean(errors[field.name])} /> : <input id={`category-${field.name}`} name={field.name} value={values[field.name] || ""} onChange={change} maxLength={field.max} required={field.required} aria-invalid={Boolean(errors[field.name])} />}
          {errors[field.name] && <p className="admin-field-error">{errors[field.name][0]}</p>}
        </div>)}
      </div>
      <label className="admin-checkbox admin-inline-setting"><input name="active" type="checkbox" checked={Boolean(values.active)} onChange={change} /> {legacy ? "Categoría activa" : "Activar categoría al aplicar los cambios"}</label>
      <p className="admin-field-hint">Si se desactiva, sus productos publicados dejan de mostrarse y pueden ocultarse comparativas relacionadas.</p>
    </section>
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Imagen</h2><p>El almacenamiento es público. No subas documentos privados.</p></div>
      {values.image && <div className="admin-cover-preview"><Image src={values.image} alt={values.image_alt || ""} width={240} height={150} unoptimized={values.image.startsWith("http://127.0.0.1:") || values.image.startsWith("http://localhost:")} /><div className="admin-field"><label htmlFor="category-image-alt">Descripción de la imagen</label><input id="category-image-alt" name="image_alt" value={values.image_alt || ""} onChange={change} maxLength={200} /><button className="admin-text-button" type="button" onClick={() => setValues((old) => ({ ...old, image: "", image_alt: "" }))}>Quitar imagen</button></div></div>}
      <input type="hidden" name="image" value={values.image || ""} />
      {!values.image && <input type="hidden" name="image_alt" value="" />}
      {errors.image && <p className="admin-field-error">{errors.image[0]}</p>}{errors.image_alt && <p className="admin-field-error">{errors.image_alt[0]}</p>}
      <ImageUploader folder="categories" onBusy={setUploading} disabled={pending || uploading} onUploaded={({ url, alt }) => setValues((old) => ({ ...old, image: url, image_alt: alt }))} />
    </section>
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Introducción editorial</h2><p>Explica qué necesidades o temas abarca esta categoría.</p></div>
      <RichTextEditor content={intro} onChange={setIntro} onBusy={setUploading} disabled={pending || uploading} />
      <input type="hidden" name="intro" value={intro ? JSON.stringify(intro) : ""} />
      {errors.intro && <p className="admin-field-error">{errors.intro[0]}</p>}
    </section>
    <div className="admin-form-footer"><a className="admin-preview-link" href={`/admin/categorias/${category.id}/vista-previa`} target="_blank" rel="noopener noreferrer">Ver última versión guardada ↗</a><button className="admin-button" type="submit" disabled={pending || uploading}>{pending ? "Guardando..." : legacy ? "Guardar categoría" : "Guardar borrador"}</button></div>
  </form>;
}
