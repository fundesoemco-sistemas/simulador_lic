"use client";
import React from 'react';

export default function AnalisisRangos({ data }: { data: any[] }) {
  if (!data || data.length === 0) return null;

  // 1. Encontrar el mínimo y máximo para crear los "cajones" (buckets) de 1% en 1%
  const minOferta = Math.floor(data[0].ofertaEvaluada);
  const maxOferta = Math.ceil(data[data.length - 1].ofertaEvaluada);
  
  const rangos = [];

  // 2. Agrupar los datos
  for (let i = minOferta; i < maxOferta; i++) {
    // Filtramos las ofertas que caen en este rango (ej. 90.0 a 90.9)
    const bucketData = data.filter(d => d.ofertaEvaluada >= i && d.ofertaEvaluada < i + 1);
    
    if (bucketData.length === 0) continue;

    // Calcular promedios y picos dentro de este rango
    const avgTotal = bucketData.reduce((acc, curr) => acc + curr.victoriasTotales, 0) / bucketData.length;
    const mejorDelRango = bucketData.reduce((max, curr) => curr.victoriasTotales > max.victoriasTotales ? curr : max, bucketData[0]);
    
    // Descubrir cuál es el método que domina en este rango
    let sumMediana = 0, sumGeom = 0, sumBaja = 0, sumMenor = 0;
    bucketData.forEach(d => {
      sumMediana += d.desgloseMetodos.medianaAbsoluta;
      sumGeom += d.desgloseMetodos.mediaGeometrica;
      sumBaja += d.desgloseMetodos.mediaAritmeticaBaja;
      sumMenor += d.desgloseMetodos.menorValor;
    });

    const metodosArr = [
      { name: 'Mediana', val: sumMediana, color: 'text-blue-600 bg-blue-50 border-blue-200' },
      { name: 'M. Geométrica', val: sumGeom, color: 'text-green-600 bg-green-50 border-green-200' },
      { name: 'M. Aritmética Baja', val: sumBaja, color: 'text-yellow-700 bg-yellow-50 border-yellow-200' },
      { name: 'Menor Valor', val: sumMenor, color: 'text-red-600 bg-red-50 border-red-200' }
    ].sort((a, b) => b.val - a.val);

    const metodoDominante = metodosArr[0];

    // Diagnóstico automático basado en porcentajes
    const porcentajeExito = parseFloat(mejorDelRango.tasaExitoGeneral);
    let diagnostico = "Zona de Baja Viabilidad";
    let badgeColor = "bg-gray-100 text-gray-600";
    
    if (porcentajeExito > 15) { // Más del 15% de probabilidad
      diagnostico = "Zona Robusta (Recomendada)";
      badgeColor = "bg-green-100 text-green-800 font-bold";
    } else if (metodoDominante.name === 'Menor Valor' && porcentajeExito > 5) {
      diagnostico = "Zona Frágil (Depende de Menor Valor)";
      badgeColor = "bg-orange-100 text-orange-800";
    } else if (porcentajeExito > 8) { // Entre 8% y 15%
      diagnostico = "Zona de Transición (Riesgo Medio)";
      badgeColor = "bg-blue-100 text-blue-800";
    }

    rangos.push({
      rangoStr: `${i.toFixed(1)}% - ${(i + 0.9).toFixed(1)}%`,
      promedioVictorias: Math.round(avgTotal),
      picoExito: mejorDelRango.tasaExitoGeneral,
      metodoDominante,
      diagnostico,
      badgeColor
    });
  }

  // Ordenar para que el mejor rango aparezca primero (opcional, aquí los dejamos en orden numérico)
  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-1">Comportamiento por Zonas (Resumen Ejecutivo)</h3>
      <p className="text-sm text-gray-500 mb-4">
        Análisis agrupado por puntos porcentuales para identificar las zonas del mercado con mayor tracción.
      </p>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-y border-gray-200 text-sm text-gray-600">
              <th className="py-3 px-4 font-semibold">Rango Evaluado</th>
              <th className="py-3 px-4 font-semibold">Pico de Éxito Máximo</th>
              <th className="py-3 px-4 font-semibold">Método Dominante</th>
              <th className="py-3 px-4 font-semibold">Diagnóstico del Sistema</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rangos.map((r, idx) => (
              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-4 font-medium text-gray-800">{r.rangoStr}</td>
                <td className="py-3 px-4 text-gray-600 font-semibold">{r.picoExito}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-1 rounded border ${r.metodoDominante.color}`}>
                    {r.metodoDominante.name}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${r.badgeColor}`}>
                    {r.diagnostico}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}