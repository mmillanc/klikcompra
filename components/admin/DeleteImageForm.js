"use client";

import { useActionState } from "react";

export default function DeleteImageForm({ action }) {
  const [state, formAction, pending] = useActionState(action, { message: "", deleted: false });

  if (state.deleted) return <p className="admin-notice" role="status">La imagen se eliminó del almacenamiento.</p>;

  return <form action={formAction} className="admin-image-delete-form">
    {state.message && <p className="admin-error" role="alert">{state.message}</p>}
    <label className="admin-checkbox"><input type="checkbox" name="confirm" required disabled={pending} /> Entiendo que esta imagen se eliminará permanentemente.</label>
    <button className="admin-button admin-button-danger" type="submit" disabled={pending}>{pending ? "Revisando y eliminando..." : "Eliminar imagen definitivamente"}</button>
  </form>;
}
