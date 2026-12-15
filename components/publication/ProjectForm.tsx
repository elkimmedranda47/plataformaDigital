"use client";

import { useRef, useState } from "react";
import { FaCloudArrowUp, FaSpinner } from "react-icons/fa6";
import { useAuth } from "@/components/auth/AuthProvider";
import { useMagazine } from "@/context/MagazineContext";
import {
  IMAGEN_POSICION_PREDETERMINADA,
  normalizarImagenPosicion,
} from "@/lib/proyectos";
import ImagePositionPicker from "@/components/publication/ImagePositionPicker";

export type ProyectoFormInicial = {
  id?: string;
  titulo?: string;
  descripcion?: string;
  githubUrl?: string;
  tecnologias?: string[] | string;
  imagenUrl?: string | null;
  imagenPosicion?: string;
  nivelIngles?: string;
  score?: number;
};

type Props = {
  modo?: "crear" | "editar";
  inicial?: ProyectoFormInicial;
  onGuardado?: (proyecto?: unknown) => void | Promise<void>;
  className?: string;
};

const inputClass =
  "w-full bg-white border border-[#d6d6d6] px-3 py-2.5 text-sm text-[#1a1a1a] focus:border-[#057dbc] focus:outline-none";
const labelClass = "block text-xs font-medium text-[#404040] mb-1";

export default function ProjectForm({
  modo = "crear",
  inicial = {},
  onGuardado,
  className = "",
}: Props) {
  const { user } = useAuth();
  const { publishSplash } = useMagazine();
  const imagenRef = useRef<HTMLInputElement>(null);
  const tecnologiasIniciales = Array.isArray(inicial.tecnologias)
    ? inicial.tecnologias.join(", ")
    : inicial.tecnologias ?? "";

  const [form, setForm] = useState({
    titulo: inicial.titulo ?? "",
    descripcion: inicial.descripcion ?? "",
    githubUrl: inicial.githubUrl ?? "",
    tecnologias: tecnologiasIniciales,
    nivelIngles: inicial.nivelIngles ?? "B1",
    score: Number.isFinite(inicial.score) ? Number(inicial.score) : 70,
  });
  const [imagen, setImagen] = useState<File | null>(null);
  const [imagenPosicion, setImagenPosicion] = useState(
    normalizarImagenPosicion(inicial.imagenPosicion) ?? IMAGEN_POSICION_PREDETERMINADA,
  );
  const [consentimiento, setConsentimiento] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function actualizar(clave: keyof typeof form, valor: string | number) {
    setForm((prev) => ({ ...prev, [clave]: valor }));
  }

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (modo === "editar" && !inicial.id) {
      setError("No se identificó el proyecto a editar");
      return;
    }

    setCargando(true);
    setError(null);

    const datos = new FormData();
    datos.append("titulo", form.titulo);
    datos.append("descripcion", form.descripcion);
    datos.append("githubUrl", form.githubUrl);
    datos.append("tecnologias", form.tecnologias);
    datos.append("imagenPosicion", imagenPosicion);

    if (modo === "crear") {
      datos.append("nivelIngles", form.nivelIngles);
      datos.append("score", String(form.score));
      datos.append("consentimiento", String(consentimiento));
    }
    if (imagen) datos.append("imagen", imagen);

    try {
      const url = modo === "editar" ? `/api/proyectos/${inicial.id}` : "/api/proyectos";
      const respuesta = await fetch(url, {
        method: modo === "editar" ? "PATCH" : "POST",
        body: datos,
      });
      const cuerpo = (await respuesta.json().catch(() => ({}))) as {
        error?: string;
        proyecto?: unknown;
      };
      if (!respuesta.ok) throw new Error(cuerpo.error ?? "No se pudo guardar el proyecto");

      if (modo === "crear") {
        publishSplash({
          title: form.titulo,
          subtitle: form.descripcion.slice(0, 160),
          score: form.score,
          author: String(user?.user_metadata?.nombre ?? user?.email?.split("@")[0] ?? "Estudiante"),
          github: form.githubUrl,
        });
      }

      await onGuardado?.(cuerpo.proyecto);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} className={`bg-white border border-[#d6d6d6] p-6 space-y-5 ${className}`}>
      <div>
        <h1 className="text-xl font-bold text-[#057dbc] flex items-center gap-2">
          <FaCloudArrowUp />
          {modo === "editar" ? "Editar proyecto" : "Primera publicación"}
        </h1>
        <p className="text-xs text-[#757575] mt-2">
          {modo === "editar"
            ? "Actualiza la ficha pública y ajusta qué parte de la portada se muestra en la tarjeta."
            : "Sube la portada de tu emprendimiento, cuéntalo en unas líneas y elige qué parte de la imagen se verá."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={labelClass} htmlFor="pubTitulo">Título del proyecto</label>
          <input
            id="pubTitulo"
            required
            minLength={3}
            maxLength={120}
            className={inputClass}
            value={form.titulo}
            onChange={(e) => actualizar("titulo", e.target.value)}
            placeholder="Ej: Sensores de humedad para cultivos del Valle"
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass} htmlFor="pubDescripcion">Descripción</label>
          <textarea
            id="pubDescripcion"
            required
            minLength={20}
            maxLength={2000}
            rows={4}
            className={inputClass}
            value={form.descripcion}
            onChange={(e) => actualizar("descripcion", e.target.value)}
            placeholder="¿Qué problema resuelve, qué tecnología usa y qué impacto tiene en la región?"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="pubGithub">URL de GitHub</label>
          <input
            id="pubGithub"
            type="url"
            required
            className={inputClass}
            value={form.githubUrl}
            onChange={(e) => actualizar("githubUrl", e.target.value)}
            placeholder="https://github.com/usuario/proyecto"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="pubStack">Tecnologías (separadas por comas)</label>
          <input
            id="pubStack"
            required
            className={inputClass}
            value={form.tecnologias}
            onChange={(e) => actualizar("tecnologias", e.target.value)}
            placeholder="React, Node.js, PostgreSQL"
          />
        </div>
        {modo === "crear" ? (
          <>
            <div>
              <label className={labelClass} htmlFor="pubNivel">Nivel de inglés técnico</label>
              <select
                id="pubNivel"
                className={inputClass}
                value={form.nivelIngles}
                onChange={(e) => actualizar("nivelIngles", e.target.value)}
              >
                <option value="A1-A2">A1 / A2</option>
                <option value="B1">B1</option>
                <option value="B2+">B2 / C1</option>
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="pubScore">Puntaje de diagnóstico (0–100)</label>
              <input
                id="pubScore"
                type="number"
                min={0}
                max={100}
                className={inputClass}
                value={form.score}
                onChange={(e) => actualizar("score", Number(e.target.value))}
              />
            </div>
          </>
        ) : (
          <div className="md:col-span-2 text-[11px] text-[#757575] bg-[#f5f5f5] border border-[#d6d6d6] p-3">
            El nivel de inglés, el puntaje del diagnóstico y la autorización de publicación se conservan sin cambios.
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={() => imagenRef.current?.click()}
          className="w-full border-2 border-dashed border-[#d6d6d6] hover:border-[#057dbc] py-6 text-xs text-[#757575] hover:text-[#057dbc] transition"
        >
          {imagen
            ? `Portada: ${imagen.name}`
            : modo === "editar" && inicial.imagenUrl
              ? "Portada actual cargada. Da clic para reemplazarla (PNG, JPEG o WEBP · máx. 10 MB)"
              : "Subir imagen de portada (PNG, JPEG o WEBP · máx. 10 MB)"}
        </button>
        <input
          ref={imagenRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => setImagen(e.target.files?.[0] ?? null)}
        />
      </div>

      <ImagePositionPicker
        imagenUrl={inicial.imagenUrl ?? null}
        archivo={imagen}
        valor={imagenPosicion}
        onChange={setImagenPosicion}
      />

      {modo === "crear" && (
        <label className="flex items-start gap-3 text-xs text-[#404040] bg-[#f5f5f5] border border-[#d6d6d6] p-4">
          <input
            type="checkbox"
            required
            checked={consentimiento}
            onChange={(e) => setConsentimiento(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#057dbc]"
          />
          <span>
            Autorizo explícitamente la publicación de mi nombre, proyecto y portada en la revista y el Top 10
            (Habeas Data, Ley 1581 de 2012). Puedo solicitar su retirada.
          </span>
        </label>
      )}

      {error && <p className="text-xs text-[#b91c1c]">{error}</p>}

      <button
        type="submit"
        disabled={cargando}
        className="w-full bg-black hover:bg-[#057dbc] disabled:opacity-50 text-white font-bold py-3 text-sm flex items-center justify-center gap-2 transition"
      >
        {cargando && <FaSpinner className="animate-spin" />}
        {cargando
          ? modo === "editar"
            ? "Guardando…"
            : "Publicando…"
          : modo === "editar"
            ? "Guardar cambios"
            : "Publicar proyecto"}
      </button>
    </form>
  );
}
