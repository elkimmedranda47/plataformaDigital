"use client";

import Modal from "@/components/ui/Modal";
import ProjectForm from "@/components/publication/ProjectForm";
import type { ProyectoFeed } from "@/lib/types";

type Props = {
  proyecto: ProyectoFeed | null;
  onClose: () => void;
  onGuardado: () => void | Promise<void>;
};

export default function ProjectFormModal({ proyecto, onClose, onGuardado }: Props) {
  return (
    <Modal open={Boolean(proyecto)} onClose={onClose} title="Editar proyecto" className="max-w-4xl">
      {proyecto && (
        <ProjectForm
          modo="editar"
          className="border-0 p-0"
          inicial={{
            id: proyecto.id,
            titulo: proyecto.titulo,
            descripcion: proyecto.descripcion,
            githubUrl: proyecto.githubUrl ?? "",
            tecnologias: proyecto.tecnologias,
            imagenUrl: proyecto.imagenUrl,
            imagenPosicion: proyecto.imagenPosicion,
          }}
          onGuardado={onGuardado}
        />
      )}
    </Modal>
  );
}
