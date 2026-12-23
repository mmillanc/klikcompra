"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { imageExtension, MAX_IMAGE_SIZE } from "../../lib/catalog-images";
import { createClient } from "../../lib/supabase/client";

export default function ImageUploader({ folder, onUploaded, onBusy, disabled = false, label = "Subir imagen" }) {
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState("");
  const input = useRef(null);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const description = alt.trim();
    if (!description || description.length > 200) {
      setMessage("Añade primero una descripción de la imagen de hasta 200 caracteres.");
      return;
    }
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
      onUploaded({ url: data.publicUrl, alt: description });
      setAlt("");
    } catch {
      setMessage("No se pudo subir la imagen. Comprueba tu sesión e inténtalo nuevamente.");
    } finally {
      onBusy(false);
    }
  }

  return (
    <div className="admin-upload">
      <label>{folder === "products" ? "Descripción de la portada" : "Descripción de la imagen editorial"}
        <input type="text" value={alt} onChange={(event) => setAlt(event.target.value)} maxLength={200} placeholder="Describe lo que muestra la imagen" disabled={disabled} />
      </label>
      <button type="button" className="admin-button-secondary" onClick={() => input.current?.click()} disabled={disabled}><Upload size={16} aria-hidden="true" /> {label}</button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={disabled} hidden />
      {message && <p className="admin-field-error" role="alert">{message}</p>}
    </div>
  );
}
