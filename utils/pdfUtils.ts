
import { WasteBatch, MarketParams, Reports, ChatMessage } from '../types';
import { DATA_SOURCES } from '../constants';

export const handlePrint = (batches: WasteBatch[], marketParams: MarketParams, reports: Reports, chatHistory: ChatMessage[]) => {
    const win = window.open('', '', 'width=1000,height=900');
    if(!win) return;
    
    const formatAiText = (text: string | null) => {
        if (!text) return "<p class='no-data'><em>No generado en esta sesión. Se requiere ejecutar el análisis correspondiente desde el panel.</em></p>";
        if (text.includes('<table')) return text;
        return text
            .replace(/\n/g, '<br>')
            .replace(/### (.*?)<br>/g, '<h3>$1</h3>')
            .replace(/## (.*?)<br>/g, '<h2>$1</h2>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    };

    const totalRevenue = batches.reduce((a, b) => a + b.revenue, 0);
    const totalCost = batches.reduce((a, b) => a + b.cost, 0);
    const totalTons = batches.reduce((acc, b) => acc + b.tons, 0);
    const ebitda = totalRevenue - totalCost;
    const margin = totalRevenue > 0 ? (ebitda / totalRevenue) * 100 : 0;

    const html = `
        <html>
        <head>
            <title>eSGRAP Intelligence v11.0 - Informe Corporativo</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 0; margin: 0; color: #1f2937; background: #fff; line-height: 1.5; }
                .page { padding: 40px; max-width: 900px; margin: 0 auto; min-height: 100vh; position: relative; }
                .page-break { page-break-before: always; }
                .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #059669; padding-bottom: 20px; margin-bottom: 40px; }
                .logo { font-size: 28px; font-weight: 800; color: #064e3b; text-transform: uppercase; letter-spacing: -1px; }
                .logo span { color: #059669; }
                .meta { text-align: right; font-size: 12px; color: #6b7280; line-height: 1.4; }
                h1 { font-size: 24px; color: #111827; margin: 0 0 20px 0; font-weight: 700; }
                h2 { font-size: 18px; color: #047857; margin-top: 0; border-left: 4px solid #059669; padding-left: 12px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 20px; }
                h3 { font-size: 14px; color: #065f46; margin-top: 25px; margin-bottom: 10px; font-weight: 600; border-bottom: 1px dashed #d1fae5; padding-bottom: 5px; }
                .summary-box { background: linear-gradient(to right, #f0fdf4, #ecfdf5); border: 1px solid #a7f3d0; padding: 25px; border-radius: 12px; margin-bottom: 40px; display: flex; justify-content: space-around; }
                .stat { text-align: center; }
                .stat-val { font-size: 24px; font-weight: 800; color: #065f46; margin-bottom: 5px; }
                .stat-label { font-size: 11px; text-transform: uppercase; color: #6b7280; font-weight: 600; letter-spacing: 0.5px; }
                .financial-wrapper { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; margin-bottom: 20px; }
                .financial-table { width: 100%; border-collapse: collapse; }
                .financial-table td { padding: 15px 20px; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
                .total-row { background-color: #ecfdf5; }
                .total-row .num { color: #059669; font-weight: 800; font-size: 16px; }
                .num { text-align: right; font-family: 'Courier New', monospace; font-weight: 600; }
                .inventory-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; border: 1px solid #e5e7eb; }
                .inventory-table th { background-color: #f9fafb; text-align: left; padding: 10px; border-bottom: 2px solid #e5e7eb; font-weight: 700; }
                .inventory-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
                .ai-section table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 12px; border: 1px solid #d1d5db; background: white; }
                .ai-section th { background-color: #f3f4f6; padding: 10px; text-align: left; }
                .ai-section td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
                .badge { padding: 4px 8px; border-radius: 99px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
                .risk-Alto { background: #fee2e2; color: #991b1b; }
                .risk-Medio { background: #ffedd5; color: #9a3412; }
                .risk-Bajo { background: #d1fae5; color: #065f46; }
                .ai-section { background: #fff; padding: 20px; border-left: 4px solid #3b82f6; background: #eff6ff; margin-bottom: 25px; border-radius: 0 8px 8px 0; font-size: 13px; }
                .chat-log { background: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; font-size: 12px; }
                .chat-entry { margin-bottom: 15px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 15px; }
                .chat-role { font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
                .footer { text-align: center; color: #9ca3af; font-size: 10px; border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 40px; }
                @media print { body { background: white; -webkit-print-color-adjust: exact; } .page { box-shadow: none; margin: 0; padding: 20px; width: 100%; } }
            </style>
        </head>
        <body>
            <div class="page">
                <div class="header">
                    <div class="logo">eSGRAP <span>Intelligence</span> v11.0</div>
                    <div class="meta"><strong>INFORME EJECUTIVO</strong><br>Ref: ${Math.random().toString(36).substr(2, 9).toUpperCase()}<br>Emisión: ${new Date().toLocaleDateString()}</div>
                </div>
                <div class="summary-box">
                    <div class="stat"><div class="stat-val">${batches.length}</div><div class="stat-label">Lotes Gestionados</div></div>
                    <div class="stat"><div class="stat-val">${totalTons}t</div><div class="stat-label">Volumen Total</div></div>
                    <div class="stat"><div class="stat-val">${totalRevenue.toLocaleString()} €</div><div class="stat-label">Valor Estimado</div></div>
                </div>
                <h2>1. Balance Financiero Consolidado</h2>
                <div class="financial-wrapper">
                    <table class="financial-table">
                        <tr><td>Ingresos Totales (Venta de Materiales)</td><td class="num" style="color: #059669;">${totalRevenue.toLocaleString()} €</td></tr>
                        <tr><td>Costes Operativos (Logística + Tratamiento)</td><td class="num" style="color: #dc2626;">(${totalCost.toLocaleString()}) €</td></tr>
                        <tr class="total-row"><td>EBITDA (Resultado Neto)</td><td class="num">${ebitda.toLocaleString()} €</td></tr>
                        <tr><td>Margen Neto Operativo</td><td class="num" style="font-weight: 700;">${margin.toFixed(1)}%</td></tr>
                    </table>
                </div>
                <div class="footer">Página 1 - Resumen Ejecutivo</div>
            </div>
            <div class="page page-break">
                <h2>2. Detalle de Lotes y Trazabilidad</h2>
                <table class="inventory-table">
                    <thead><tr><th>ID Ref</th><th>Categoría</th><th>Riesgo</th><th class="num">Peso (t)</th><th class="num">Ingreso (€)</th><th class="num">Coste (€)</th><th class="num">Margen (€)</th></tr></thead>
                    <tbody>
                        ${batches.map(b => `<tr><td><strong>${b.id}</strong></td><td>${b.category}</td><td><span class="badge risk-${b.riskLevel}">${b.riskLevel}</span></td><td class="num">${b.tons}</td><td class="num">${b.revenue.toLocaleString()}</td><td class="num" style="color:#ef4444">(${b.cost.toLocaleString()})</td><td class="num" style="font-weight:bold">${b.margin.toLocaleString()}</td></tr>`).join('')}
                    </tbody>
                </table>
                <div class="footer">Página 2 - Inventario</div>
            </div>
            <div class="page page-break">
                <h2>3. Reportes AI</h2>
                <h3>Protocolo de Seguridad</h3><div class="ai-section" style="border-left-color: #ef4444;">${formatAiText(reports.safety)}</div>
                <h3>Optimización Logística</h3><div class="ai-section" style="border-left-color: #3b82f6;">${formatAiText(reports.route)}</div>
                <div class="footer">Página 3 - Inteligencia</div>
            </div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `;
    win.document.write(html);
    win.document.close();
};
