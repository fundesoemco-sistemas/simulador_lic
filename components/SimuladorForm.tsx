"use client";
import React, { useState } from 'react';

export default function SimuladorForm({ onSimular }: { onSimular: (datos: any) => void }) {
    // 1. Todo el estado inicial se maneja estrictamente como texto (comillas)
    // Esto evita que React se confunda con números vacíos o incompletos.
    const [formData, setFormData] = useState({
        presupuesto: '',
        minOferentes: '',
        maxOferentes: '',
        minPorcentaje: '90.0',
        maxPorcentaje: '100.0',
        numSimulaciones: '1000',
        tipoMercado: 'agresivo',
    });

    // 2. Manejador puro y seguro: solo guarda texto, sin forzar matemáticas
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value 
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validaciones de seguridad
        if (!formData.presupuesto || !formData.minOferentes || !formData.maxOferentes) {
            alert("Por favor, ingresa el Presupuesto Oficial y el rango de Oferentes.");
            return;
        }

        // 3. Conversión segura a números justo antes de mandar la información al motor
        const minOf = parseInt(formData.minOferentes);
        const maxOf = parseInt(formData.maxOferentes);
        const presupuestoNum = parseFloat(formData.presupuesto);
        const minPorc = parseFloat(formData.minPorcentaje);
        const maxPorc = parseFloat(formData.maxPorcentaje);

        // Prevenir cálculos rotos
        if (isNaN(presupuestoNum) || isNaN(minOf) || isNaN(maxOf) || isNaN(minPorc) || isNaN(maxPorc)) {
            alert("Verifica que todos los campos numéricos sean válidos.");
            return;
        }

        if (minOf > maxOf) {
            alert("El mínimo de oferentes no puede ser mayor al máximo.");
            return;
        }

        // Enviamos la data convertida
        onSimular({
            presupuesto: presupuestoNum,
            minOferentes: minOf,
            maxOferentes: maxOf,
            minPorcentaje: minPorc,
            maxPorcentaje: maxPorc,
            numSimulaciones: parseInt(formData.numSimulaciones),
            tipoMercado: formData.tipoMercado
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Presupuesto Oficial ($)
                </label>
                <input
                    type="number"
                    name="presupuesto"
                    required
                    placeholder="Ej. 500000000"
                    value={formData.presupuesto}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mín. Oferentes
                    </label>
                    <input
                        type="number"
                        name="minOferentes"
                        required
                        placeholder="Mínimo"
                        value={formData.minOferentes}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Máx. Oferentes
                    </label>
                    <input
                        type="number"
                        name="maxOferentes"
                        required
                        placeholder="Máximo"
                        value={formData.maxOferentes}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        % Mínimo (Piso)
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        name="minPorcentaje"
                        required
                        value={formData.minPorcentaje}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        % Máximo (Techo)
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        name="maxPorcentaje"
                        required
                        value={formData.maxPorcentaje}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Simulaciones
                    </label>
                    <select
                        name="numSimulaciones"
                        value={formData.numSimulaciones}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    >
                        <option value="1000">1,000 (Rápido)</option>
                        <option value="5000">5,000 (Recomendado)</option>
                        <option value="10000">10,000 (Preciso)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Comportamiento
                    </label>
                    <select
                        name="tipoMercado"
                        value={formData.tipoMercado}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    >
                        <option value="agresivo">Agresivo (Hacia la baja)</option>
                        <option value="normal">Normal (Campana centrada)</option>
                        <option value="conservador">Conservador (Precios altos)</option>
                    </select>
                </div>
            </div>

            <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-lg transition-colors shadow-sm mt-4"
            >
                Ejecutar Simulación
            </button>
            <p className="text-xs text-gray-400 mt-3 text-center">
                ⚠️ Recomendación estadística basada en simulación de escenarios. No garantiza resultados exactos.
            </p>
        </form>
    );
}