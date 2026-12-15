import { randomUUID } from "node:crypto";
import { ApiError, requireUser, responderError } from "@/lib/auth";
import {
  TIPOS_IMAGEN,
  errorValidacionProyecto,
  leerDatosProyecto,
  normalizarImagenPosicion,
} from "@/lib/proyectos";
import { createSupabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    if (!UUID.test(params.id)) throw new ApiError(400, "ID de proyecto inválido");

    const { user, rol } = await requireUser();
    const datos = await request.formData();
    const datosProyecto = leerDatosProyecto(datos);
    const errorDatos = errorValidacionProyecto(datosProyecto);
    if (errorDatos) throw new ApiError(400, errorDatos);

    const imagenPosicion = normalizarImagenPosicion(datosProyecto.imagenPosicion);
    if (!imagenPosicion) throw new ApiError(400, "Posición de imagen inválida");

    const admin = createSupabaseAdmin();
    const { data: proyectoActual, error: errorProyectoActual } = await admin
      .from("proyectos")
      .select("id, owner_id, imagen_url")
      .eq("id", params.id)
      .maybeSingle();

    if (errorProyectoActual) throw new ApiError(500, errorProyectoActual.message);
    if (!proyectoActual) throw new ApiError(404, "Proyecto no encontrado");
    if (proyectoActual.owner_id !== user.id && rol !== "admin") {
      throw new ApiError(403, "No tienes permisos para editar este proyecto");
    }

    const imagen = datos.get("imagen");
    let imagenUrl = proyectoActual.imagen_url;

    if (imagen instanceof File && imagen.size > 0) {
      if (!TIPOS_IMAGEN.has(imagen.type)) throw new ApiError(415, "La imagen debe ser PNG, JPEG o WEBP");
      if (imagen.size > 10 * 1024 * 1024) throw new ApiError(413, "La imagen supera 10 MB");

      const ruta = `${user.id}/${randomUUID()}.${imagen.type.split("/")[1]}`;
      const { error: errorImagen } = await admin.storage
        .from("portadas")
        .upload(ruta, await imagen.arrayBuffer(), { contentType: imagen.type });
      if (errorImagen) throw new ApiError(500, errorImagen.message);
      imagenUrl = admin.storage.from("portadas").getPublicUrl(ruta).data.publicUrl;
    }

    const { data: proyecto, error: errorActualizacion } = await admin
      .from("proyectos")
      .update({
        titulo: datosProyecto.titulo,
        descripcion: datosProyecto.descripcion,
        github_url: datosProyecto.githubUrl,
        tecnologias: datosProyecto.tecnologias,
        imagen_url: imagenUrl,
        imagen_posicion: imagenPosicion,
      })
      .eq("id", params.id)
      .select("id, titulo, descripcion, imagen_url, imagen_posicion, github_url, tecnologias, owner_id")
      .single();

    if (errorActualizacion) {
      if (errorActualizacion.message.toLowerCase().includes("imagen_posicion")) {
        throw new ApiError(503, "Falta aplicar la migración 0003_proyectos_imagen_posicion antes de editar");
      }
      throw new ApiError(500, errorActualizacion.message);
    }

    return Response.json({ proyecto });
  } catch (error) {
    return responderError(error);
  }
}
