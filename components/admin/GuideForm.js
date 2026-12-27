"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import ImageUploader from "./ImageUploader";
import RichTextEditor from "./RichTextEditor";

export default function GuideForm({ action, guide = {}, categories, products, saved, comparison = false }) {
  const [state, formAction, pending] = useActionState(action, { message: "", errors: {} });
  const [values, setValues] = useState(() => ({ category_ids: [], product_ids: [], ...guide, ...state.values }));
  const [content, setContent] = useState(() => {
    const initial = state.values?.content ?? guide.content;
    if (typeof initial !== "string") return initial || null;
    try { return JSON.parse(initial); } catch { return guide.content || null; }
  });
  const [uploading, setUploading] = useState(false);
  const change = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.value }));
  const toggle = (key, id) => setValues((old) => ({ ...old, [key]: old[key].includes(id) ? old[key].filter((value) => value !== id) : [...old[key], id] }));
  const missingCategories = values.category_ids.filter((id) => !categories.some((category) => category.id === id));
  const missingProducts = values.product_ids.filter((id) => !products.some((product) => product.id === id));
  const errors = state.errors || {};
  return <form action={formAction} className="admin-editor">
    {comparison && guide.id && <input type="hidden" name="updated_at" value={guide.updated_at} />}
    {saved && !state.message && <p className="admin-notice" role="status">Borrador guardado correctamente.</p>}
    {state.message && <p className="admin-error" role="alert">{state.message}</p>}
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Información de la {comparison ? "comparativa" : "guía"}</h2><p>Ayuda al visitante a comprender y comparar sus opciones.</p></div>
      <div className="admin-field-grid">
        {[{ name: "title", label: "Título", max: 180, required: true }, { name: "slug", label: "Identificador de la URL", max: 120 }, { name: "description", label: "Descripción breve", max: 500, wide: true }, { name: "meta_title", label: "Título SEO", max: 70 }, { name: "meta_description", label: "Descripción SEO", max: 160 }].map((field) => <div className={`admin-field${field.wide ? " admin-field-wide" : ""}`} key={field.name}>
          <label htmlFor={`guide-${field.name}`}>{field.label}{field.required ? " *" : ""}</label>
          {field.wide || field.name === "meta_description" ? <textarea id={`guide-${field.name}`} name={field.name} value={values[field.name] || ""} onChange={change} maxLength={field.max} rows={3} aria-invalid={Boolean(errors[field.name])} /> : <input id={`guide-${field.name}`} name={field.name} value={values[field.name] || ""} onChange={change} maxLength={field.max} required={field.required} readOnly={field.name === "slug" && Boolean(guide.legacy_source_slug)} aria-invalid={Boolean(errors[field.name])} />}
          {field.name === "slug" && <p className="admin-field-hint">{guide.legacy_source_slug ? "Esta URL se conserva para mantener los enlaces existentes." : "Si lo dejas vacío, se genera a partir del título."}</p>}
          {errors[field.name] && <p className="admin-field-error">{errors[field.name][0]}</p>}
        </div>)}
      </div>
    </section>
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Portada opcional</h2><p>Las imágenes se suben inmediatamente a un bucket público, incluso si {comparison ? "la comparativa" : "la guía"} es borrador.</p></div>
      {values.image && <div className="admin-cover-preview"><Image src={values.image} alt={values.image_alt || ""} width={240} height={150} unoptimized={values.image.startsWith("http://127.0.0.1:") || values.image.startsWith("http://localhost:")} /><div className="admin-field"><label htmlFor="guide-image-alt">Descripción de la portada</label><input id="guide-image-alt" name="image_alt" value={values.image_alt || ""} onChange={change} maxLength={200} /><button className="admin-text-button" type="button" onClick={() => setValues((old) => ({ ...old, image: "", image_alt: "" }))}>Quitar imagen</button></div></div>}
      <input type="hidden" name="image" value={values.image || ""} />
      {!values.image && <input type="hidden" name="image_alt" value="" />}
      {errors.image && <p className="admin-field-error">{errors.image[0]}</p>}{errors.image_alt && <p className="admin-field-error">{errors.image_alt[0]}</p>}
      <ImageUploader folder="guides" onBusy={setUploading} disabled={pending || uploading} onUploaded={({ url, alt }) => setValues((old) => ({ ...old, image: url, image_alt: alt }))} />
    </section>
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Contenido editorial</h2><p>Redacta {comparison ? "la comparativa" : "la guía"} sin atribuir experiencias ni datos que no hayas comprobado.</p></div>
      <RichTextEditor content={content} onChange={setContent} onBusy={setUploading} disabled={pending || uploading} />
      <input type="hidden" name="content" value={content ? JSON.stringify(content) : ""} />
      {errors.content && <p className="admin-field-error">{errors.content[0]}</p>}
    </section>
    <section className="admin-editor-section">
      <div className="admin-section-intro"><h2>Contenido relacionado</h2><p>{comparison ? "Para publicar, selecciona una categoría activa y entre dos y ocho productos publicados en categorías activas. Sus análisis editoriales se muestran automáticamente." : "La guía necesita una categoría activa para publicarse. Solo los productos publicados aparecen en la web."}</p></div>
      <fieldset className="admin-relation-list"><legend>Categorías</legend>{categories.length ? categories.map((item) => <label className="admin-checkbox" key={item.id}><input type="checkbox" name="category_ids" value={item.id} checked={values.category_ids.includes(item.id)} onChange={() => toggle("category_ids", item.id)} /> {item.name}{item.active ? "" : " (inactiva)"}</label>) : <p className="admin-field-hint">Crea primero una categoría.</p>}</fieldset>
      {missingCategories.map((id) => <input type="hidden" name="category_ids" value={id} key={id} />)}
      {missingCategories.length > 0 && <p className="admin-field-hint">Hay categorías relacionadas que no se cargaron; se conservarán al guardar.</p>}
      {errors.category_ids && <p className="admin-field-error">{errors.category_ids[0]}</p>}
      <fieldset className="admin-relation-list"><legend>Productos relacionados</legend>{products.length ? products.map((item) => <label className="admin-checkbox" key={item.id}><input type="checkbox" name="product_ids" value={item.id} checked={values.product_ids.includes(item.id)} onChange={() => toggle("product_ids", item.id)} /> {item.title} ({item.status === "published" ? "publicado" : item.status === "draft" ? "borrador" : "archivado"}{comparison && item.category?.active === false ? ", categoría inactiva" : ""})</label>) : <p className="admin-field-hint">Todavía no hay productos en Supabase.</p>}</fieldset>
      {missingProducts.map((id) => <input type="hidden" name="product_ids" value={id} key={id} />)}
      {missingProducts.length > 0 && <p className="admin-field-hint">Hay productos relacionados que no se cargaron; se conservarán al guardar.</p>}
      {errors.product_ids && <p className="admin-field-error">{errors.product_ids[0]}</p>}
    </section>
    <div className="admin-form-footer"><div><p>La vista previa muestra la última versión guardada.</p>{guide.id && <a className="admin-preview-link" href={`/admin/${comparison ? "comparativas" : "guias"}/${guide.id}/vista-previa`} target="_blank" rel="noopener noreferrer">Ver vista previa privada ↗</a>}</div><button className="admin-button" type="submit" disabled={pending || uploading}>{pending ? "Guardando..." : "Guardar borrador"}</button></div>
  </form>;
}
