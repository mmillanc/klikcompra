"use client";

import { useId, useRef, useState } from "react";
import { Images, Upload } from "lucide-react";
import { imageExtension, MAX_IMAGE_SIZE } from "../../lib/catalog-images";
import { createClient } from "../../lib/supabase/client";
import ImageLibrary from "./ImageLibrary";

export default function ImageUploader({ folder, onUploaded, onBusy, disabled = false, label = "Subir imagen", allowLibrary = true, requireAlt = true }) {
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const libraryId = useId();
  const input = useRef(null);

  function description() {
    const value = alt.trim();
    if (requireAlt && (!value || value.length > 200)) {
      setMessage("Añade primero una descripción de la imagen de hasta 200 caracteres.");
      return null;
    }
    setMessage("");
    return value;
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const imageAlt = description();
    if (imageAlt === null) return;
    if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
      setMessage("Selecciona una imagen de hasta 5 MB.");
      return;
    }
    onBusy(true);
    setMessage("");
    try {
      const extension = imageExtension(file.type, new Uint8Array(await file.slice(0, 12).arrayBuffer()));
      if (!extension) {
        setMessage("Usa una imagen JPEG, PNG o WebP válida.");
        return;
      }
      const supabase = createClient();
      if (!supabase) throw new Error();
      const path = `${folder}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from("catalog-images").upload(path, file, {
        contentType: file.type, cacheControl: "3600", upsert: false,
      });
      if (error) throw new Error();
      const { data } = supabase.storage.from("catalog-images").getPublicUrl(path);
      onUploaded({ url: data.publicUrl, alt: imageAlt });
      setAlt("");
    } catch {
      setMessage("No se pudo subir la imagen. Comprueba tu sesión e inténtalo nuevamente.");
    } finally {
      onBusy(false);
    }
  }

  function selectImage(image) {
    const imageAlt = description();
    if (imageAlt === null) return;
    onUploaded({ url: image.url, alt: imageAlt });
    setAlt("");
    setLibraryOpen(false);
  }

  return <div>
    <div className="admin-upload">
      {requireAlt && <label>{folder === "content" ? "Descripción de la imagen editorial" : "Descripción de la portada"}
        <input type="text" value={alt} onChange={(event) => setAlt(event.target.value)} maxLength={200} placeholder="Describe lo que muestra la imagen" disabled={disabled} />
      </label>}
      <button type="button" className="admin-button-secondary" onClick={() => input.current?.click()} disabled={disabled}><Upload size={16} aria-hidden="true" /> {label}</button>
      {allowLibrary && <button type="button" className="admin-button-secondary" onClick={() => setLibraryOpen((value) => !value)} disabled={disabled} aria-expanded={libraryOpen} aria-controls={libraryOpen ? libraryId : undefined}><Images size={16} aria-hidden="true" /> {libraryOpen ? "Cerrar biblioteca" : "Elegir de la biblioteca"}</button>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={disabled} hidden />
      {message && <p className="admin-field-error" role="alert">{message}</p>}
    </div>
    {libraryOpen && <div id={libraryId}><p className="admin-field-hint">Describe la imagen antes de seleccionarla. El cambio se aplicará al guardar la ficha.</p><ImageLibrary initialFolder={folder} disabled={disabled} onSelect={selectImage} /></div>}
  </div>;
}
