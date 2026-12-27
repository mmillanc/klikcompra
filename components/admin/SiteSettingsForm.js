"use client";

import { useActionState, useState } from "react";

const sections = [
  { title: "Presentación de portada", description: "Explica el valor de KlikCompra sin prometer resultados.", fields: [
    { name: "hero_title", label: "Título principal", max: 100 },
    { name: "hero_emphasis", label: "Continuación destacada", max: 100 },
    { name: "hero_description", label: "Descripción principal", max: 300, area: true },
    { name: "about_description", label: "Presentación de KlikCompra", max: 500, area: true },
  ] },
  { title: "Secciones de portada", description: "Los productos destacados se seleccionan en cada ficha de producto.", fields: [
    { name: "categories_title", label: "Título de categorías", max: 100 },
    { name: "categories_description", label: "Descripción de categorías", max: 300, area: true },
    { name: "products_title", label: "Título de productos destacados", max: 100 },
    { name: "products_emphasis", label: "Continuación destacada", max: 100 },
    { name: "products_description", label: "Descripción de productos", max: 300, area: true },
    { name: "guides_title", label: "Título de guías", max: 100 },
    { name: "guides_description", label: "Descripción de guías", max: 300, area: true },
  ] },
  { title: "Buscadores y redes", description: "Estos metadatos corresponden a la página de inicio.", fields: [
    { name: "home_meta_title", label: "Título SEO de la portada", max: 70 },
    { name: "home_meta_description", label: "Descripción SEO de la portada", max: 160, area: true },
  ] },
  { title: "Contacto público", description: "Solo publica información real que quieras mostrar en la página de contacto.", fields: [
    { name: "contact_responsible", label: "Responsable del sitio", max: 200, optional: true },
    { name: "contact_email", label: "Correo de contacto", max: 254, optional: true, type: "email" },
  ] },
];

export default function SiteSettingsForm({ action, settings, revision, saved, hasDraft }) {
  const [state, formAction, pending] = useActionState(action, { message: "", errors: {} });
  const [values, setValues] = useState(settings);
  const errors = state.errors || {};
  return <form action={formAction} className="admin-editor">
    {saved && !state.message && <p className="admin-notice" role="status">Configuración guardada como borrador. Todavía no es pública.</p>}
    {state.message && <p className="admin-error" role="alert">{state.message}</p>}
    <input type="hidden" name="revision" value={revision} />
    {sections.map((section) => <section className="admin-editor-section" key={section.title}>
      <div className="admin-section-intro"><h2>{section.title}</h2><p>{section.description}</p></div>
      <div className="admin-field-grid">
        {section.fields.map((field) => <div className={`admin-field${field.area ? " admin-field-wide" : ""}`} key={field.name}>
          <label htmlFor={`settings-${field.name}`}>{field.label}{field.optional ? " (opcional)" : " *"}</label>
          {field.area
            ? <textarea id={`settings-${field.name}`} name={field.name} rows={3} maxLength={field.max} required={!field.optional} disabled={pending} value={values[field.name]} onChange={(event) => setValues((old) => ({ ...old, [field.name]: event.target.value }))} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `settings-${field.name}-error` : undefined} />
            : <input id={`settings-${field.name}`} name={field.name} type={field.type || "text"} maxLength={field.max} required={!field.optional} disabled={pending} value={values[field.name]} onChange={(event) => setValues((old) => ({ ...old, [field.name]: event.target.value }))} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `settings-${field.name}-error` : undefined} />}
          {errors[field.name] && <p className="admin-field-error" id={`settings-${field.name}-error`}>{errors[field.name][0]}</p>}
        </div>)}
      </div>
      {section.title === "Secciones de portada" && <label className="admin-checkbox admin-inline-setting"><input type="checkbox" name="show_guides" checked={values.show_guides} disabled={pending} onChange={(event) => setValues((old) => ({ ...old, show_guides: event.target.checked }))} /> Mostrar guías en la portada</label>}
    </section>)}
    <div className="admin-form-footer"><div><p>Guarda los cambios antes de verlos o publicarlos.</p>{hasDraft && <a className="admin-preview-link" href="/admin/configuracion/vista-previa" target="_blank" rel="noopener noreferrer">Ver último borrador guardado ↗</a>}</div><button className="admin-button" type="submit" disabled={pending}>{pending ? "Guardando..." : "Guardar borrador"}</button></div>
  </form>;
}
