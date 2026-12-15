"use client";

import { useEffect, useId } from "react";
import { FaXmark } from "react-icons/fa6";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
};

export default function Modal({ open, onClose, title, children, className = "max-w-3xl" }: Props) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") onClose();
    }

    window.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", cerrarConEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${className} bg-white border border-[#1a1a1a] mt-4 md:mt-8`}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#d6d6d6] px-5 py-4">
          <h2 id={titleId} className="text-lg font-bold text-[#1a1a1a]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#757575] hover:text-[#b91c1c] transition"
            aria-label="Cerrar"
          >
            <FaXmark />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
