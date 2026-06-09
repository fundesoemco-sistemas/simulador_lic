"use client";
import React, { useState } from 'react';
import { ClipboardCopy, Check, FileText } from 'lucide-react';

export default function AnalisisEscrito({ data, totalSimulaciones }: { data: any[]; totalSimulaciones: number }) {
  const [copiado, setCopiado] = useState(false);

  if (!data || data.length === 0) return null;

  // 1. Encontrar la oferta robusta recomendada mediante el score (misma lógica que MetricasCard)
  const evaluarRobustez = (obj: any) => {
    const { medianaAbsoluta, mediaGeometrica, mediaAritmeticaBaja, menorValor, total } = obj.desgloseMetodos;
    if (total === 0) return 0;
    let metodosFuertes = 0;
    if (medianaAbsoluta > total * 0.05) metodosFuertes++;
    if (mediaGeometrica > total * 0.05) metodosFuertes++;
    if (mediaAritmeticaBaja > total * 0.05) metodosFuertes++;
    if (menorValor > total * 0.05) metodosFuertes++;

    let multiplicador = 1;
    if (metodosFuertes === 1) multiplicador = 0.1;
    else if (metodosFuertes === 2) multiplicador = 0.6;
    return total * multiplicador;
  };

  const ofertaRobusta = data.reduce((max, obj) => {
    return evaluarRobustez(obj) > evaluarRobustez(max) ? obj : max;
  }, data[0]);

  const pRobusta = ofertaRobusta.ofertaEvaluada;
  const tExito = ofertaRobusta.tasaExitoGeneral;
  const vTotales = ofertaRobusta.victoriasTotales;
  const dm = ofertaRobusta.desgloseMetodos;

  // 2. Generar el texto argumentativo
  const textoInforme = `INFORME TÉCNICO DE VIABILIDAD ECONÓMICA (MONTE CARLO)
--------------------------------------------------
Ingeniero de Licitaciones / Dirección Comercial
Sustentación matemática de la propuesta económica

Aviso de Simulación: El presente análisis es producto de un modelo matemático probabilístico (Monte Carlo). Los valores recomendados tienen como fin la mitigación de riesgos y el apoyo en la toma de decisiones estratégicas, pero no constituyen una lectura predictiva exacta ni aseguran el resultado de la licitación

Tras evaluar ${totalSimulaciones.toLocaleString()} escenarios posibles mediante simulaciones Monte Carlo que replican los Pliegos Tipo de Colombia Compra Eficiente, se determinó que la Oferta Óptima Robusta para esta licitación es del ${pRobusta}%.

Sustentación Técnica:
1. Probabilidad Estadística: Ofertando al ${pRobusta}%, la empresa alcanza una tasa de éxito proyectada del ${tExito}, acumulando ${vTotales} victorias sobre la mesa de análisis.
2. Inmunidad a los Métodos Aleatorios: A diferencia de una oferta al piso (90%) que es altamente vulnerable y solo gana si sale el método de 'Menor Valor', el valor del ${pRobusta}% se defiende de manera balanceada frente a las 4 fórmulas del Estado:
   - Victorias por Mediana Absoluta: ${dm.medianaAbsoluta}
   - Victorias por Media Geométrica: ${dm.mediaGeometrica}
   - Victorias por Media Aritmética Baja (XB): ${dm.mediaAritmeticaBaja}
   - Victorias por Menor Valor: ${dm.menorValor}

Conclusión y Recomendación Comercial:
Modificar o forzar la oferta hacia extremos más altos o excesivamente agresivos fractura la probabilidad agregada, reduciendo drásticamente las chances de adjudicación. El porcentaje del ${pRobusta}% no busca adivinar el resultado, sino garantizar que sin importar qué método dicte el azar en la audiencia, nuestra propuesta se posicione en el centro de gravedad del mercado.

Soporte generado mediante el Motor Predictivo de Licitaciones.`;

  const copiarAlPortapapeles = () => {
    navigator.clipboard.writeText(textoInforme);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <div className="mt-8 pt-6 border-t border-gray-100 bg-slate-50 p-6 rounded-xl border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <FileText size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Argumentario Técnico para el Ingeniero</h3>
            <p className="text-sm text-gray-500">Usa esta justificación para alinear los criterios de la propuesta.</p>
          </div>
        </div>
        
        <button
          onClick={copiarAlPortapapeles}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm ${
            copiado 
              ? 'bg-green-600 text-white' 
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          {copiado ? <Check size={16} /> : <ClipboardCopy size={16} />}
          <span>{copiado ? '¡Copiado!' : 'Copiar Informe'}</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 font-mono text-xs text-gray-700 whitespace-pre-wrap shadow-inner max-h-[300px] overflow-y-auto leading-relaxed">
        {textoInforme}
      </div>
    </div>
  );
}