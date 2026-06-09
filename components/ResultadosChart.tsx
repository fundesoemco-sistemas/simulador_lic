"use client";
import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function ResultadosChart({ data }: { data: any[] }) {
    // Función rápida para encontrar cuál fue la oferta que más ganó
    const mejorOferta = data.reduce((max, obj) =>
        obj.victoriasTotales > max.victoriasTotales ? obj : max, data[0]
    );

    return (
        <div className="w-full h-full min-h-[450px] flex flex-col">
            <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-800">Probabilidad de Éxito por Oferta</h3>
                <p className="text-sm text-gray-500 mt-1">
                    Zona de mayor probabilidad proyectada: <span className="font-bold text-green-600 bg-green-50 px-2 py-1 rounded">{mejorOferta?.ofertaEvaluada}%</span> con un total de {mejorOferta?.victoriasTotales} victorias.
                </p>
            </div>

            <div className="w-full h-[400px] min-h-[400px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 0, bottom: 25 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis
                            dataKey="ofertaEvaluada"
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                            label={{ value: 'Oferta Simulada (%)', position: 'bottom', offset: 0, fill: '#4b5563' }}
                        />
                        <YAxis
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                            label={{ value: 'Victorias', angle: -90, position: 'insideLeft', fill: '#4b5563' }}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            labelFormatter={(value) => `Oferta evaluada: ${value}%`}
                        />
                        <Legend verticalAlign="top" height={40} wrapperStyle={{ fontSize: '13px' }} />

                        {/* Barras apiladas (stackId="a" hace que se monten una sobre otra) */}
                        <Bar dataKey="desgloseMetodos.medianaAbsoluta" name="Mediana" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="desgloseMetodos.mediaGeometrica" name="M. Geométrica" stackId="a" fill="#10b981" />
                        <Bar dataKey="desgloseMetodos.mediaAritmeticaBaja" name="M. Aritm. Baja" stackId="a" fill="#f59e0b" />
                        <Bar dataKey="desgloseMetodos.menorValor" name="Menor Valor" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}