"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import ImageUploader from "./ImageUploader";
import RichTextEditor from "./RichTextEditor";

const sections = [
  {
    title: "Información general",
    description: "Identifica el recurso y la necesidad que ayuda a resolver.",
    fields: [
      { name: "title", label: "Nombre del producto", required: true, max: 180 },
      { name: "slug", label: "Identificador de la URL", hint: "Si lo dejas vacío se generará a partir del nombre.", max: 120 },
      { name: "description", label: "Descripción breve", type: "textarea", max: 500, wide: true },
      { name: "format", label: "Formato", hint: "Por ejemplo: curso, guía o programa.", max: 100 },
      { name: "producer", label: "Productor", max: 200 },
      { name: "overview", label: "Presentación del recurso", type: "textarea", max: 10000, wide: true },
      { name: "audience", label: "¿A quién puede ayudar?", type: "textarea", max: 2000, wide: true },
    ],
  },
  {
    title: "Información comercial",
    description: "Añade solo información que hayas comprobado. Todos estos campos son opcionales en borradores.",
    fields: [
      { name: "sales_platform", label: "Plataforma de venta", hint: "Por ejemplo: Hotmart.", max: 100 },
      { name: "affiliate_url", label: "Enlace de afiliado", type: "url", hint: "Debe comenzar con https://.", max: 2048 },
      { name: "price_label", label: "Precio verificado", hint: "Déjalo vacío si no hay un precio confirmado.", max: 200 },
      { name: "price_verified_on", label: "Fecha de verificación del precio", type: "date" },
      { name: "access_details", label: "Modalidad y acceso", type: "textarea", max: 2000 },
      { name: "payment_details", label: "Información de pago", type: "textarea", max: 2000 },
      { name: "conditions", label: "Condiciones y requisitos", type: "textarea", max: 2000, wide: true },
    ],
  },
  {
    title: "Información para buscadores",
    description: "Puedes completarla ahora o cuando prepares la publicación.",
    fields: [
      { name: "meta_title", label: "Título SEO", max: 70 },
      { name: "meta_description", label: "Descripción SEO", type: "textarea", max: 160 },
    ],
  },
];

function Field({ field, value, error, onChange }) {
  const id = `product-${field.name}`;
  const describedBy = [field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const props = {
    id, name: field.name, value: value ?? "", onChange,
    required: field.required, maxLength: field.max,
    "aria-invalid": Boolean(error), "aria-describedby": describedBy,
  };
  return (
    <div className={`admin-field${field.wide ? " admin-field-wide" : ""}`}>
      <label htmlFor={id}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
      {field.type === "textarea" ? <textarea {...props} rows={4} /> : <input {...props} type={field.type || "text"} />}
      {field.hint && <p className="admin-field-hint" id={`${id}-hint`}>{field.hint}</p>}
      {error && <p className="admin-field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function ProductForm({ action, categories, product = {}, saved = false }) {
  const [state, formAction, pending] = useActionState(action, { message: "", errors: {} });
  const [values, setValues] = useState(() => ({ ...product, ...state.values }));
  const [content, setContent] = useState(() => {
    const initial = state.values?.content ?? product.content;
    if (typeof initial !== "string") return initial || null;
    try { return JSON.parse(initial); } catch { return product.content || null; }
  });
  const [uploading, setUploading] = useState(false);
  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const errors = state.errors || {};

  return (
    <form action={formAction} className="admin-editor">
      {saved && !state.message && <p className="admin-notice" role="status">Borrador guardado correctamente.</p>}
      {state.message && <p className="admin-error" role="alert">{state.message}</p>}
      {product.id && <input type="hidden" name="revision" value={product.updated_at || ""} />}
      {sections.map((section, index) => (
        <section className="admin-editor-section" key={section.title}>
          <div className="admin-section-intro"><h2>{section.title}</h2><p>{section.description}</p></div>
          <div className="admin-field-grid">
            {index === 0 && <div className="admin-field">
              <label htmlFor="product-category">Categoría <span aria-hidden="true">*</span></label>
              <select id="product-category" name="category_id" value={values.category_id || ""} onChange={change} required aria-invalid={Boolean(errors.category_id)} aria-describedby={errors.category_id ? "product-category-error" : undefined}>
                <option value="">Selecciona una categoría</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.active ? "" : " (inactiva)"}</option>)}
              </select>
              {errors.category_id && <p className="admin-field-error" id="product-category-error">{errors.category_id[0]}</p>}
            </div>}
            {section.fields.map((field) => <Field key={field.name} field={field} value={values[field.name]} error={errors[field.name]?.[0]} onChange={change} />)}
          </div>
        </section>
      ))}
      <section className="admin-editor-section">
        <div className="admin-section-intro"><h2>Portada</h2><p>La imagen se sube inmediatamente al almacenamiento público, incluso si el producto es un borrador. No subas archivos privados.</p></div>
        {values.image && <div className="admin-cover-preview">
          <Image src={values.image} alt={values.image_alt || "Portada del borrador"} width={240} height={150} unoptimized={values.image.startsWith("http://127.0.0.1:") || values.image.startsWith("http://localhost:")} />
          <div className="admin-field"><label htmlFor="product-image-alt">Descripción de la portada</label><input id="product-image-alt" name="image_alt" value={values.image_alt || ""} onChange={change} maxLength={200} aria-invalid={Boolean(errors.image_alt)} />{errors.image_alt && <p className="admin-field-error">{errors.image_alt[0]}</p>}
            <button type="button" className="admin-text-button" onClick={() => setValues((current) => ({ ...current, image: "", image_alt: "" }))}>Quitar portada de la ficha</button></div>
        </div>}
        <input type="hidden" name="image" value={values.image || ""} />
        {!values.image && <input type="hidden" name="image_alt" value="" />}
        {errors.image && <p className="admin-field-error" role="alert">{errors.image[0]}</p>}
        <ImageUploader folder="products" label="Subir portada" disabled={uploading || pending} onBusy={setUploading} onUploaded={({ url, alt }) => setValues((current) => ({ ...current, image: url, image_alt: alt }))} />
        <p className="admin-field-hint">JPEG, PNG o WebP, hasta 5 MB. Quitar o reemplazar la portada no elimina el archivo subido.</p>
      </section>
      <section className="admin-editor-section">
        <div className="admin-section-intro"><h2>Contenido editorial</h2><p>Describe el recurso con tus propias palabras. Las imágenes insertadas también son públicas al subirlas.</p></div>
        <noscript><p className="admin-field-error">El editor visual y la subida de imágenes necesitan JavaScript.</p></noscript>
        <input type="hidden" name="content" value={content ? JSON.stringify(content) : ""} />
        {errors.content && <p className="admin-field-error" role="alert">{errors.content[0]}</p>}
        <RichTextEditor content={content} onChange={setContent} onBusy={setUploading} disabled={uploading || pending} />
      </section>
      <section className="admin-editor-section admin-featured-setting">
        <div><h2>Selección de portada</h2><p>Esta preferencia se aplicará cuando el catálogo público se conecte a Supabase.</p></div>
        <label className="admin-checkbox"><input type="checkbox" name="featured" checked={Boolean(values.featured)} onChange={change} /> Marcar como destacado</label>
      </section>
      <div className="admin-form-footer">
        <div><p>El producto seguirá siendo un borrador privado.</p>{product.id && <p className="admin-preview-link"><a href={`/admin/productos/${product.id}/vista-previa`} target="_blank" rel="noopener noreferrer">Ver última versión guardada ↗</a></p>}</div>
        <button className="admin-button" type="submit" disabled={pending || uploading || categories.length === 0}>{uploading ? "Subiendo imagen..." : pending ? "Guardando..." : "Guardar borrador"}</button>
      </div>
    </form>
  );
}
