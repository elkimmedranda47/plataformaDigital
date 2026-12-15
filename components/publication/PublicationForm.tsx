"use client";

import { useState } from "react";
import Link from "next/link";
import { FaCircleCheck, FaLock } from "react-icons/fa6";
import { useAuth } from "@/components/auth/AuthProvider";
import ProjectForm from "@/components/publication/ProjectForm";
import { mensajeSinSupabase } from "@/lib/config";

type Props = {
  titulo?: string;
  descripcion?: string;
  github?: string;
  stack?: string;
  score?: number;
  english?: string;
};

export default function PublicationForm({
  titulo = "",
  descripcion = "",
  github = "",
  stack = "",
  score = 70,
  english = "B1",
}: Props) {
  const { user, cargando: cargandoSesion, configurado } = useAuth();
  const [publicado, setPublicado] = useState(false);

  if (!configurado) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#8a5a00]/30 p-8 text-sm text-[#8a5a00]">
        <h1 className="text-lg font-bold mb-3">Falta configurar Supabase</h1>
        <p className="text-xs leading-relaxed">{mensajeSinSupabase}</p>
        <p className="text-xs text-[#757575] mt-3">
          Con las variables listas, este formulario crea el perfil, guarda el diagnóstico y publica el proyecto.
        </p>
      </div>
    );
  }

  if (cargandoSesion) {
    return <p className="text-sm text-[#757575]">Cargando sesión…</p>;
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#d6d6d6] p-8 text-center">
        <FaLock className="text-3xl text-[#057dbc] mx-auto mb-4" />
        <h1 className="text-lg font-bold text-[#1a1a1a] mb-2">Inicia sesión para publicar</h1>
        <p className="text-xs text-[#757575] mb-6">
          La revista se puede leer sin cuenta, pero publicar implica crear un perfil y autorizar el uso de tus datos.
        </p>
        <Link
          href="/acceso?redirect=%2Fpublicar"
          className="inline-block bg-black hover:bg-[#057dbc] text-white font-bold text-sm px-6 py-2.5 transition"
        >
          Crear cuenta o entrar
        </Link>
      </div>
    );
  }

  if (publicado) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#1a1a1a] p-8 text-center">
        <FaCircleCheck className="text-4xl text-[#057dbc] mx-auto mb-4" />
        <h1 className="text-xl font-bold text-[#1a1a1a] mb-2">Proyecto publicado</h1>
        <p className="text-xs text-[#757575] mb-6">
          Quedó en <code className="text-[#057dbc]">proyectos</code> con consentimiento explícito y su diagnóstico
          asociado en <code className="text-[#057dbc]">diagnosticos</code>. Ya aparece en el Top 10 y en la revista local.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/top10" className="bg-black hover:bg-[#057dbc] text-white font-bold text-sm px-5 py-2.5">
            Ver Top 10
          </Link>
          <Link href="/revista" className="bg-white hover:bg-[#f0f0f0] text-[#1a1a1a] font-bold text-sm px-5 py-2.5 border border-[#d6d6d6]">
            Ver revista
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6 max-w-6xl mx-auto">
      <ProjectForm
        modo="crear"
        inicial={{
          titulo,
          descripcion,
          githubUrl: github,
          tecnologias: stack,
          nivelIngles: english,
          score: Number.isFinite(score) ? score : 70,
        }}
        onGuardado={() => setPublicado(true)}
      />

      <aside className="bg-white border border-[#d6d6d6] p-6 h-fit">
        <h2 className="text-sm font-bold text-[#1a1a1a] mb-4">¿Dónde se guarda?</h2>
        <ul className="space-y-3 text-[11px] text-[#757575]">
          <li><code className="text-[#057dbc]">usuarios</code> — perfil creado al registrarte.</li>
          <li><code className="text-[#057dbc]">diagnosticos</code> — puntaje, stack y reporte de esta publicación (privado).</li>
          <li><code className="text-[#057dbc]">proyectos</code> — ficha pública con tu consentimiento y punto focal.</li>
          <li><code className="text-[#057dbc]">portadas</code> — bucket de Storage para la imagen.</li>
          <li><code className="text-[#057dbc]">likes / calificaciones / comentarios</code> — interacciones del Top 10.</li>
        </ul>
        <p className="text-[11px] text-[#757575] mt-5 leading-relaxed">
          Para curar artículos editoriales usa el estudio con MCP; allí se escriben
          <code className="text-[#057dbc]"> articulos</code> y <code className="text-[#057dbc]">curacion_versiones</code>.
        </p>
      </aside>
    </div>
  );
}
