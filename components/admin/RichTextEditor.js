"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { editorExtensions, isSafeLink } from "../../lib/rich-content";
import ImageUploader from "./ImageUploader";

export default function RichTextEditor({ content, onChange, onBusy, disabled }) {
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: editorExtensions,
    content: content || { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: { attributes: { class: "admin-rich-input", role: "textbox", "aria-label": "Contenido editorial", "aria-multiline": "true" } },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? null : current.getJSON()),
  });
  if (!editor) return <p className="admin-field-hint">Preparando el editor...</p>;

  function applyLink() {
    if (!isSafeLink(link.trim())) {
      setLinkError("Escribe una dirección HTTPS válida.");
      return;
    }
    if (editor.state.selection.empty && !editor.isActive("link")) {
      setLinkError("Selecciona el texto al que quieres añadir el enlace.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: link.trim() }).run();
    setLink("");
    setLinkError("");
  }

  const buttons = [
    { label: "Párrafo", run: () => editor.chain().focus().setParagraph().run(), active: editor.isActive("paragraph") },
    { label: "Título", run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
    { label: "Subtítulo", run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }) },
    { label: "Negrita", run: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold") },
    { label: "Cursiva", run: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic") },
    { label: "Viñetas", run: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
    { label: "Numeración", run: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList") },
    { label: "Cita", run: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive("blockquote") },
    { label: "Separador", run: () => editor.chain().focus().setHorizontalRule().run() },
    { label: "Izquierda", run: () => editor.chain().focus().setTextAlign("left").run(), active: editor.isActive({ textAlign: "left" }) },
    { label: "Centrar", run: () => editor.chain().focus().setTextAlign("center").run(), active: editor.isActive({ textAlign: "center" }) },
    { label: "Derecha", run: () => editor.chain().focus().setTextAlign("right").run(), active: editor.isActive({ textAlign: "right" }) },
    { label: "Tabla", run: () => editor.chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run() },
    { label: "Añadir fila", run: () => editor.chain().focus().addRowAfter().run(), available: editor.isActive("table") },
    { label: "Añadir columna", run: () => editor.chain().focus().addColumnAfter().run(), available: editor.isActive("table") },
    { label: "Eliminar fila", run: () => editor.chain().focus().deleteRow().run(), available: editor.isActive("table") },
    { label: "Eliminar columna", run: () => editor.chain().focus().deleteColumn().run(), available: editor.isActive("table") },
    { label: "Eliminar tabla", run: () => editor.chain().focus().deleteTable().run(), available: editor.isActive("table") },
    { label: "Eliminar imagen", run: () => editor.chain().focus().deleteSelection().run(), available: editor.isActive("image") },
    { label: "Quitar enlace", run: () => editor.chain().focus().unsetLink().run(), available: editor.isActive("link") },
    { label: "Deshacer", run: () => editor.chain().focus().undo().run() },
    { label: "Rehacer", run: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div className="admin-rich-editor">
      <div className="admin-rich-toolbar" role="toolbar" aria-label="Herramientas de edición">
        {buttons.map((button) => <button key={button.label} type="button" onMouseDown={(event) => event.preventDefault()} onClick={button.run} aria-pressed={typeof button.active === "boolean" ? button.active : undefined} disabled={disabled || button.available === false}>{button.label}</button>)}
      </div>
      <EditorContent editor={editor} />
      <div className="admin-rich-extra">
        <label htmlFor="editor-link">Enlace HTTPS para el texto seleccionado</label>
        <div className="admin-rich-link"><input id="editor-link" type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://" disabled={disabled} /><button className="admin-button-secondary" type="button" onClick={applyLink} disabled={disabled}>Añadir enlace</button></div>
        {linkError && <p className="admin-field-error" role="alert">{linkError}</p>}
        <ImageUploader folder="content" label="Insertar imagen" disabled={disabled} onBusy={onBusy} onUploaded={({ url, alt }) => editor.chain().focus().setImage({ src: url, alt }).run()} />
      </div>
    </div>
  );
}
