"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Props = {
  imagenUrl: string | null;
  archivo: File | null;
  valor: string;
  onChange: (valor: string) => void;
};

const presets = [
  { x: 0, y: 0, etiqueta: "Izquierda arriba", corta: "I/A" },
  { x: 50, y: 0, etiqueta: "Centro arriba", corta: "C/A" },
  { x: 100, y: 0, etiqueta: "Derecha arriba", corta: "D/A" },
  { x: 0, y: 50, etiqueta: "Izquierda centro", corta: "I/C" },
  { x: 50, y: 50, etiqueta: "Centro", corta: "C/C" },
  { x: 100, y: 50, etiqueta: "Derecha centro", corta: "D/C" },
  { x: 0, y: 100, etiqueta: "Izquierda abajo", corta: "I/Ab" },
  { x: 50, y: 100, etiqueta: "Centro abajo", corta: "C/Ab" },
  { x: 100, y: 100, etiqueta: "Derecha abajo", corta: "D/Ab" },
];

function limitar(valor: number) {
  return Math.min(100, Math.max(0, Math.round(valor)));
}

export default function ImagePositionPicker({ imagenUrl, archivo, valor, onChange }: Props) {
  const [urlArchivo, setUrlArchivo] = useState<string | null>(null);

  useEffect(() => {
    if (!archivo) {
      setUrlArchivo(null);
      return;
    }

    const url = URL.createObjectURL(archivo);
    setUrlArchivo(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const fuente = urlArchivo ?? imagenUrl;

  function seleccionarDesdeClic(evento: React.MouseEvent<HTMLButtonElement>) {
    const rect = evento.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = limitar(((evento.clientX - rect.left) / rect.width) * 100);
    const y = limitar(((evento.clientY - rect.top) / rect.height) * 100);
    onChange(`${x}% ${y}%`);
  }

  return (
    <div className="border border-[#d6d6d6] p-4">
      <p className="text-xs font-medium text-[#404040] mb-1">Segmento visible de la imagen</p>
      <p className="text-[11px] text-[#757575] mb-3">
        Haz clic en la vista previa o elige una posición rápida. La tarjeta del Top 10 mostrará ese punto de la imagen.
      </p>

      {fuente ? (
        <button
          type="button"
          onClick={seleccionarDesdeClic}
          aria-label="Seleccionar punto focal de la imagen"
          className="relative w-full h-40 overflow-hidden border border-[#d6d6d6] bg-gradient-to-br from-[#e5e5e5] to-white"
        >
          <Image
            src={fuente}
            alt="Vista previa del punto focal"
            fill
            sizes="600px"
            unoptimized
            className="object-cover"
            style={{ objectPosition: valor }}
          />
          <span
            className="absolute h-5 w-5 border-2 border-white bg-[#b91c1c] rounded-full -translate-x-1/2 -translate-y-1/2"
            style={{ left: valor.split(" ")[0], top: valor.split(" ")[1] }}
          />
        </button>
      ) : (
        <div className="w-full h-40 border border-dashed border-[#d6d6d6] bg-[#f5f5f5] flex items-center justify-center text-xs text-[#757575]">
          Sube una imagen para escoger el segmento visible
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 mt-3">
        {presets.map((preset) => (
          <button
            key={preset.corta}
            type="button"
            disabled={!fuente}
            title={preset.etiqueta}
            onClick={() => onChange(`${preset.x}% ${preset.y}%`)}
            className={`text-[11px] py-2 border transition disabled:opacity-40 ${
              valor === `${preset.x}% ${preset.y}%`
                ? "bg-[#057dbc] border-[#057dbc] text-white"
                : "bg-white border-[#d6d6d6] text-[#404040] hover:border-[#057dbc] hover:text-[#057dbc]"
            }`}
          >
            {preset.corta}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-[#757575] mt-3">
        Enfoque actual: <code className="text-[#057dbc]">{valor}</code>
      </p>
    </div>
  );
}
