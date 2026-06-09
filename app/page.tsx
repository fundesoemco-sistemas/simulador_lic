"use client";
import { useState } from 'react';
import { SimuladorLicitacion } from '../lib/montecarlo';
import SimuladorForm from '../components/SimuladorForm';
import ResultadosChart from '../components/ResultadosChart';
import MetricasCard from '../components/MetricasCard';
import CompetenciaChart from '../components/CompetenciaChart';
import AnalisisRangos from '../components/AnalisisRango'; // <-- Corrección 1: Agregada la 's' al final
import AnalisisEscrito from '../components/AnalisisEscrito';

export default function DashboardSimulador() {
  const [resultados, setResultados] = useState<any>(null);
  const [simulacionesEjecutadas, setSimulacionesEjecutadas] = useState<number>(0); 
  const [distribucionMercado, setDistribucionMercado] = useState<any>(null); 
  const [cargando, setCargando] = useState(false);
  const [escenarioEjemplo, setEscenarioEjemplo] = useState<any[] | null>(null);

  const ejecutarSimulacion = (parametros: any) => {
    setCargando(true);
    setResultados(null);

    setTimeout(() => {
      // 1. Instanciar el motor
      const simulador = new SimuladorLicitacion(
        parametros.presupuesto,
        parametros.minOferentes,
        parametros.maxOferentes,
        parametros.minPorcentaje,
        parametros.maxPorcentaje,
        parametros.numSimulaciones,
        parametros.tipoMercado
      );

      // 2. Ejecutar la evaluación de todo el rango
      const datosSimulados = simulador.evaluarRangoOfertas(0.1);
      
      // 3. LÓGICA DE ROBUSTEZ: Encontrar la mejor oferta para inyectarla en el ejemplo
      const evaluarRobustez = (obj: any) => {
        const { medianaAbsoluta, mediaGeometrica, mediaAritmeticaBaja, menorValor, total } = obj.desgloseMetodos;
        if (total === 0) return { score: 0 };
        let metodosFuertes = 0;
        if (medianaAbsoluta > total * 0.05) metodosFuertes++;
        if (mediaGeometrica > total * 0.05) metodosFuertes++;
        if (mediaAritmeticaBaja > total * 0.05) metodosFuertes++;
        if (menorValor > total * 0.05) metodosFuertes++;

        let multiplicador = 1;
        if (metodosFuertes === 1) multiplicador = 0.1;
        else if (metodosFuertes === 2) multiplicador = 0.6;
        else if (metodosFuertes >= 3) multiplicador = 1;
        return { score: total * multiplicador };
      };

      const ofertaRobusta = datosSimulados.reduce((max: any, obj: any) => {
        return evaluarRobustez(obj).score > evaluarRobustez(max).score ? obj : max;
      }, datosSimulados[0]);
      
      // 4. Obtener las gráficas secundarias
      const datosMercado = simulador.obtenerDistribucionMercado(0.1);
      
      // 5. INYECTAR NUESTRA OFERTA en la mesa de ejemplo
      const ejemploMesa = simulador.generarEscenarioEjemplo(ofertaRobusta.ofertaEvaluada); 

      // Guardar todo
      setResultados(datosSimulados);
      setDistribucionMercado(datosMercado); 
      setEscenarioEjemplo(ejemploMesa); 
      setSimulacionesEjecutadas(parametros.numSimulaciones); 
      setCargando(false);
    }, 100);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Simulador Probabilístico de Ofertas
          </h1>
          <p className="text-gray-500">
            Optimización de propuestas económicas mediante Monte Carlo
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Parámetros del Mercado</h2>
            <SimuladorForm onSimular={ejecutarSimulacion} />

            {cargando && (
              <div className="mt-4 p-3 bg-blue-50 text-blue-700 rounded-md text-center text-sm font-medium animate-pulse">
                Procesando miles de escenarios...
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            
            {resultados && (
              <MetricasCard data={resultados} totalSimulaciones={simulacionesEjecutadas} />
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[500px] flex flex-col">
              {resultados ? (
                 <div className="w-full h-full flex-grow">
                    <ResultadosChart data={resultados} />
                    
                    {distribucionMercado && (
                      <CompetenciaChart data={distribucionMercado} />
                    )}

                    {/* AQUÍ INYECTAMOS LA TABLA DE RANGOS */}
                    {resultados && (
                      <AnalisisRangos data={resultados} />
                    )}

                    {/* INFORME ESCRITO AUTO-GENERADO */}
                    {resultados && (
                      <AnalisisEscrito data={resultados} totalSimulaciones={simulacionesEjecutadas} />
                    )}

                    {escenarioEjemplo && (
                      <div className="mt-8 pt-6 border-t border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-1">Tu Oferta en Acción (Escenario de Muestra)</h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Si participas con la Oferta Robusta en este mercado, así se vería tu posición relativa en una mesa generada de forma típica:
                        </p>
                        
                        <div className="flex flex-wrap gap-3">
                          {escenarioEjemplo.map((comp, i) => (
                            <div 
                              key={i} 
                              className={`border rounded-lg px-3 py-2 flex items-center space-x-2 shadow-sm transition-all ${
                                comp.esMiOferta ? 'bg-green-50 border-green-400 ring-2 ring-green-200 transform scale-105' : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <span className={`text-xs font-medium uppercase tracking-wider ${comp.esMiOferta ? 'text-green-800 font-bold' : 'text-gray-400'}`}>
                                {comp.competidor}
                              </span>
                              <span className={`text-sm font-bold rounded px-2 py-0.5 ${comp.esMiOferta ? 'text-white bg-green-600' : 'text-indigo-600 bg-indigo-50'}`}>
                                {comp.oferta}%
                              </span>
                            </div>
                          ))}
                        </div>
                        
                      </div>
                    )}
                 </div>
              ) : (
                <div className="text-center m-auto">
                  <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p className="text-gray-400">Configura los parámetros y ejecuta la simulación.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}