"use client";
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CompetenciaChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-full min-h-[300px] flex flex-col mt-6 pt-6 border-t border-gray-100">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-800">Radiografía del Mercado (Competidores)</h3>
        <p className="text-sm text-gray-500">
          Distribución simulada de los competidores. Observa dónde se agrupa la "manada" según el comportamiento elegido.
        </p>
      </div>
      
      <div className="flex-grow w-full h-[250px] min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis 
              dataKey="rango" 
              tick={{ fill: '#6b7280', fontSize: 12 }} 
            />
            <YAxis 
              tick={{ fill: '#6b7280', fontSize: 12 }}
              label={{ value: 'Volumen de ofertas', angle: -90, position: 'insideLeft', fill: '#4b5563' }}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelFormatter={(value) => `Oferta de la competencia: ${value}%`}
              formatter={(value: any) => [value, 'Candidatos simulados']}
            />
            <Area 
              type="monotone" 
              dataKey="volumen" 
              stroke="#8b5cf6" 
              fill="#c4b5fd" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}