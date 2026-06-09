"use client";
import React from 'react';
import { Target, Activity, ShieldCheck } from 'lucide-react';

export default function MetricasCard({ data, totalSimulaciones }: { data: any[], totalSimulaciones: number }) {
  if (!data || data.length === 0) return null;

  // --- NUEVA LÓGICA DE ROBUSTEZ MATEMÁTICA ---
  const evaluarRobustez = (obj: any) => {
    const { medianaAbsoluta, mediaGeometrica, mediaAritmeticaBaja, menorValor, total } = obj.desgloseMetodos;
    if (total === 0) return { score: 0, metodos: 0 };
    
    // 1. Contamos en cuántos métodos tiene una participación significativa (> 5% de sus victorias)
    let metodosFuertes = 0;
    if (medianaAbsoluta > total * 0.05) metodosFuertes++;
    if (mediaGeometrica > total * 0.05) metodosFuertes++;
    if (mediaAritmeticaBaja > total * 0.05) metodosFuertes++;
    if (menorValor > total * 0.05) metodosFuertes++;

    // 2. Penalización por fragilidad:
    // - Si depende de 1 solo método (Ej. la trampa del 90%), castigamos su puntaje un 90%.
    // - Si depende de 2 métodos, lo castigamos un 40%.
    // - Si domina en 3 o 4 métodos, mantiene todo su valor (es una oferta robusta).
    let multiplicador = 1;
    if (metodosFuertes === 1) multiplicador = 0.1;
    else if (metodosFuertes === 2) multiplicador = 0.6;
    else if (metodosFuertes >= 3) multiplicador = 1;

    return { score: total * multiplicador, metodos: metodosFuertes };
  };

  // Encontrar la mejor oferta basada en el SCORE DE ROBUSTEZ, no solo en el volumen bruto
  const ofertaRobusta = data.reduce((max, obj) => {
    const scoreObj = evaluarRobustez(obj).score;
    const scoreMax = evaluarRobustez(max).score;
    return scoreObj > scoreMax ? obj : max;
  }, data[0]);

  const robustezInfo = evaluarRobustez(ofertaRobusta);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Tarjeta 1: Oferta Robusta (Nuevo Diseño) */}
      <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center space-x-4 relative overflow-hidden">
        <div className="p-3 bg-green-100 text-green-600 rounded-lg z-10">
          <ShieldCheck size={24} />
        </div>
        <div className="z-10">
          <p className="text-sm text-gray-500 font-medium">Oferta Robusta Recomendada</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-2xl font-bold text-gray-800">{ofertaRobusta.ofertaEvaluada}%</p>
            <span className="text-xs font-medium bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-200">
              Sólida en {robustezInfo.metodos} métodos
            </span>
          </div>
        </div>
        {/* Adorno visual de fondo */}
        <div className="absolute -right-4 -top-4 opacity-5 text-green-600">
           <ShieldCheck size={80} />
        </div>
      </div>

      {/* Tarjeta 2: Tasa de Éxito */}
      <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center space-x-4">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
          <Target size={24} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Probabilidad de Éxito</p>
          <p className="text-2xl font-bold text-gray-800">{ofertaRobusta.tasaExitoGeneral}</p>
          <p className="text-xs text-gray-400">Con {ofertaRobusta.victoriasTotales} victorias</p>
        </div>
      </div>

      {/* Tarjeta 3: Volumen de Datos */}
      <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center space-x-4">
        <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
          <Activity size={24} />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Escenarios Simulados</p>
          <p className="text-2xl font-bold text-gray-800">{totalSimulaciones.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}