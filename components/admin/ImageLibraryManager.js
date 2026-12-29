"use client";

import { useState } from "react";
import ImageLibrary from "./ImageLibrary";
import ImageUploader from "./ImageUploader";

export default function ImageLibraryManager() {
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  return <>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    <ImageLibrary disabled={uploading} showUsage upload={(folder, refresh) => <ImageUploader folder={folder} requireAlt={false} allowLibrary={false} disabled={uploading} onBusy={(busy) => { setUploading(busy); if (busy) setNotice(""); }} onUploaded={() => { setNotice("Imagen subida. Añade una descripción cuando la utilices."); refresh(); }} />} />
  </>;
}
