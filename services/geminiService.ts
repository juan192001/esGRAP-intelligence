
import { GoogleGenAI } from "@google/genai";

// Removed global apiKey declaration to ensure process.env.API_KEY is used directly in the constructor

export const callAI = async (
    prompt: string, 
    role: string, 
    isTable: boolean = false
): Promise<string> => {
    // Fix: Initialize GoogleGenAI directly using process.env.API_KEY as per instructions
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                systemInstruction: role + (isTable ? " Genera la respuesta usando sólamente una tabla HTML <table> con clases CSS estándar para reportes (bordes, padding, headers)." : ""),
                temperature: 0.7,
            },
        });

        // Fix: Use the .text property directly instead of a method call
        const text = response.text;
        if (!text) throw new Error("Empty response from Gemini");
        return text;
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};

export const getMockResponse = (key: string): string => {
    const mocks: Record<string, string> = {
        safety: `<table style="width:100%; border-collapse:collapse; font-size:12px; border:1px solid #333;"><thead><tr style="background:#f0f0f0; color:#333;"><th style="padding:5px;">Equipo</th><th style="padding:5px;">Riesgo Principal (Alto)</th><th style="padding:5px;">Riesgo Secundario (Medio/Bajo)</th></tr></thead><tbody><tr><td>Televisores</td><td>Cortes por tubos de rayos catódicos</td><td>Polvo y partículas</td></tr><tr><td>Frigoríficos</td><td>Fuga de gases CFC/HCFC</td><td>Sobreesfuerzos en manipulación</td></tr><tr><td>Móviles</td><td>Baterías de Litio (Incendio)</td><td>Pérdida de datos (LPD)</td></tr></tbody></table><p style="font-size:10px; color:gray; margin-top:5px;">* Datos generados en modo respaldo.</p>`,
        route: `<table style="width:100%; border-collapse:collapse; font-size:12px;"><thead><tr style="background:#f0f0f0; color:#333;"><th style="padding:5px;">Orden</th><th style="padding:5px;">Categoría</th><th style="padding:5px;">Acción Prioritaria</th></tr></thead><tbody><tr><td>1</td><td>Móviles</td><td>Recuperación manual (Alto Valor)</td></tr><tr><td>2</td><td>Frigoríficos</td><td>Descontaminación gases (Riesgo)</td></tr><tr><td>3</td><td>Laptops</td><td>Trituración mecánica</td></tr></tbody></table>`,
        mining: `<table style="width:100%; border-collapse:collapse; font-size:12px;"><thead><tr style="background:#f0f0f0; color:#333;"><th style="padding:5px;">Material</th><th style="padding:5px;">Cantidad Est.</th><th style="padding:5px;">Valor Mercado</th></tr></thead><tbody><tr><td>Oro (Au)</td><td>0.45 kg</td><td>32,000 €</td></tr><tr><td>Cobre (Cu)</td><td>1,200 kg</td><td>9,500 €</td></tr><tr><td>Plástico (ABS)</td><td>5,000 kg</td><td>2,100 €</td></tr></tbody></table>`,
        esg: `<h3>Informe ESG Ejecutivo</h3><p>Durante el periodo auditado, la planta ha evitado la emisión de <strong>450 toneladas de CO2</strong> equivalente. La gestión correcta de RAEE ha permitido reintroducir en la cadena de valor más de <strong>12 toneladas</strong> de materias primas críticas.</p><p>Cumplimiento normativo RD 110/2015: <strong>100%</strong></p>`,
        marketing: `### LinkedIn Post Proposal\n\n🌍 **¡Hito en Economía Circular!**\n\nEsta semana en nuestra planta eSGRAP hemos gestionado **8 lotes críticos**, recuperando materiales estratégicos y evitando emisiones equivalentes a 100 coches.\n\n#Sostenibilidad #Reciclaje #RAEE #EconomiaCircular\n\n*(Incluye imagen de gráfico de barras)*`,
        finance: `### Análisis P&L Preliminar\n\nEl margen operativo se sitúa en un **25.3%**, impulsado por el alto precio del cobre y los metales preciosos. Se recomienda revisar los costes logísticos de la fracción "Frigoríficos" para optimizar el EBITDA el próximo trimestre.`,
        chat: `Como auditor experto, confirmo que el lote seleccionado cumple con los requisitos de trazabilidad. Se recomienda verificar el pesaje en la báscula de entrada B-04.`
    };
    return mocks[key] || "Análisis completado. Revise los datos en el panel.";
};
