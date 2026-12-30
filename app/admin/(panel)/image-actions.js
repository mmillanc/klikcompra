"use server";

import { requireAdmin } from "../../../lib/admin-auth";
import { deleteUnusedImage } from "../../../lib/image-deletion";

const messages = {
  invalid: "Confirma la eliminación y vuelve a intentarlo.",
  review_failed: "No se pudo completar la revisión de referencias. No se eliminó la imagen.",
  in_use: "Se encontraron nuevas referencias guardadas. Actualiza esta página para revisarlas.",
  changed: "La imagen cambió, ya no existe o no se pudo verificar. Actualiza esta página antes de continuar.",
  unconfirmed: "No se pudo confirmar la eliminación. Revisa la biblioteca antes de volver a intentarlo.",
};

export async function deleteImage(path, version, _previousState, formData) {
  const { supabase } = await requireAdmin();
  const result = await deleteUnusedImage(supabase, path, version, formData.get("confirm"));
  return result === "deleted" ? { deleted: true } : { message: messages[result] };
}
