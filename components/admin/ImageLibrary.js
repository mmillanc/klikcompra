"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { catalogLibraryPage, imageFolders, IMAGE_PAGE_SIZE } from "../../lib/image-library";
import { createClient } from "../../lib/supabase/client";

export default function ImageLibrary({ initialFolder = "products", onSelect, disabled = false, upload, showUsage = false }) {
  const [folder, setFolder] = useState(initialFolder);
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ images: [], hasMore: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const selectId = useId();

  useEffect(() => {
    let current = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const client = createClient();
        if (!client) throw new Error();
        const bucket = client.storage.from("catalog-images");
        const { data, error: listError } = await bucket.list(folder, {
          limit: IMAGE_PAGE_SIZE + 1, offset: page * IMAGE_PAGE_SIZE, sortBy: { column: "created_at", order: "desc" },
        });
        if (listError) throw listError;
        const mapped = catalogLibraryPage(data, folder, (path) => bucket.getPublicUrl(path).data.publicUrl);
        if (current) setResult(mapped);
      } catch {
        if (current) setError("No se pudo cargar la biblioteca. Comprueba tu sesión e inténtalo nuevamente.");
      } finally {
        if (current) setLoading(false);
      }
    }
    load();
    return () => { current = false; };
  }, [folder, page, revision]);

  function refresh() {
    setLoading(true);
    setPage(0);
    setRevision((value) => value + 1);
  }

  return <div className="admin-image-library">
    <div className="admin-image-library-controls">
      <div className="admin-field"><label htmlFor={selectId}>Carpeta de imágenes</label>
        <select id={selectId} value={folder} disabled={disabled} onChange={(event) => { setLoading(true); setFolder(event.target.value); setPage(0); }}>
          {imageFolders.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>
      <button type="button" className="admin-button-secondary" onClick={refresh} disabled={loading || disabled}>Actualizar</button>
    </div>
    {upload?.(folder, refresh)}
    {loading ? <p className="admin-field-hint" role="status">Cargando imágenes...</p>
      : error ? <p className="admin-field-error" role="alert">{error}</p>
        : result.images.length === 0 ? <p className="admin-field-hint">No hay imágenes compatibles en esta página de la carpeta.</p>
          : <div className="admin-image-grid">{result.images.map((image) => <div className="admin-image-card" key={image.path}>
            <Image src={image.url} alt="" width={240} height={160} unoptimized />
            <p title={image.name}>{image.name}</p>
            {image.createdAt && !Number.isNaN(Date.parse(image.createdAt)) && <small>Subida el {new Date(image.createdAt).toLocaleDateString("es-CL")}</small>}
            {onSelect && <button type="button" className="admin-button-secondary" onClick={() => onSelect(image)} disabled={disabled || loading} aria-label={`Usar imagen ${image.name}`}>Usar imagen</button>}
            {showUsage && !disabled && <a className="admin-button-secondary" href={`/admin/imagenes/usos?path=${encodeURIComponent(image.path)}`} aria-label={`Revisar referencias de ${image.name}`}>Revisar referencias</a>}
          </div>)}</div>}
    <div className="admin-image-pagination">
      <button type="button" className="admin-button-secondary" onClick={() => { setLoading(true); setPage((value) => value - 1); }} disabled={page === 0 || loading || disabled}>Anterior</button>
      <span>Página {page + 1}</span>
      <button type="button" className="admin-button-secondary" onClick={() => { setLoading(true); setPage((value) => value + 1); }} disabled={!result.hasMore || loading || disabled}>Siguiente</button>
    </div>
  </div>;
}
