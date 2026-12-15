export const IMAGEN_POSICION_PREDETERMINADA = "50% 50%";

export const TIPOS_IMAGEN = new Set(["image/png", "image/jpeg", "image/webp"]);

export type DatosProyecto = {
  titulo: string;
  descripcion: string;
  githubUrl: string;
  tecnologias: string[];
  imagenPosicion: string;
};

const patronPosicion = /^(\d{1,3})% (\d{1,3})%$/;

export function normalizarImagenPosicion(valor: string | null | undefined): string | null {
  const texto = String(valor ?? "").trim() || IMAGEN_POSICION_PREDETERMINADA;
  const coincidencia = texto.match(patronPosicion);
  if (!coincidencia) return null;

  const x = Number(coincidencia[1]);
  const y = Number(coincidencia[2]);
  if (x > 100 || y > 100) return null;

  return `${x}% ${y}%`;
}

export function leerDatosProyecto(datos: FormData): DatosProyecto {
  return {
    titulo: String(datos.get("titulo") ?? "").trim(),
    descripcion: String(datos.get("descripcion") ?? "").trim(),
    githubUrl: String(datos.get("githubUrl") ?? "").trim(),
    tecnologias: String(datos.get("tecnologias") ?? "")
      .split(",")
      .map((tecnologia) => tecnologia.trim())
      .filter(Boolean)
      .slice(0, 30),
    imagenPosicion: String(datos.get("imagenPosicion") ?? "").trim(),
  };
}

export function errorValidacionProyecto(datos: DatosProyecto): string | null {
  if (datos.titulo.length < 3 || datos.titulo.length > 120) {
    return "El título debe tener entre 3 y 120 caracteres";
  }
  if (datos.descripcion.length < 20 || datos.descripcion.length > 2000) {
    return "La descripción debe tener entre 20 y 2000 caracteres";
  }
  if (!/^https?:\/\//.test(datos.githubUrl)) {
    return "Ingresa una URL válida de GitHub";
  }
  if (datos.tecnologias.length === 0) {
    return "Ingresa al menos una tecnología";
  }
  if (!normalizarImagenPosicion(datos.imagenPosicion)) {
    return "La posición de la imagen debe tener el formato '50% 50%'";
  }
  return null;
}
