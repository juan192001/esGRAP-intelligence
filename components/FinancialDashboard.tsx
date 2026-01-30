
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Activity, Info } from 'lucide-react';

interface Props {
    revenue: number;
    cost: number;
}

export const FinancialDashboard: React.FC<Props> = ({ revenue, cost }) => {
    const ebitda = revenue - cost;
    const margin = revenue > 0 ? (ebitda / revenue) * 100 : 0;

    return (
        <div className="flex flex-col h-full justify-between py-1">
            <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-emerald-500/20 rounded text-emerald-400"><ArrowUpRight className="h-3 w-3" /></div>
                        <span className="text-[10px] text-zinc-400 uppercase font-semibold">Ingresos Totales</span>
                    </div>
                    <span className="text-sm font-mono text-emerald-400 font-bold">{revenue.toLocaleString()} €</span>
                </div>

                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-red-500/20 rounded text-red-400"><ArrowDownRight className="h-3 w-3" /></div>
                        <span className="text-[10px] text-zinc-400 uppercase font-semibold">Costes Estimados</span>
                    </div>
                    <span className="text-sm font-mono text-red-400 font-bold">({cost.toLocaleString()}) €</span>
                </div>

                <div className="bg-emerald-950/30 p-3 rounded-lg border border-emerald-500/30 mt-2 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex justify-between items-center mb-1">
                             <span className="text-[10px] text-emerald-300 uppercase font-bold flex items-center gap-1">
                                <Activity className="h-3 w-3" /> EBITDA (Neto)
                             </span>
                        </div>
                        <div className="text-2xl font-mono text-white font-bold tracking-tight">
                            {ebitda.toLocaleString()} €
                        </div>
                        <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${Math.min(margin > 0 ? margin : 0, 100)}%` }} 
                                transition={{ duration: 1, ease: "easeOut" }}
                                className={`h-full ${margin > 0 ? "bg-gradient-to-r from-emerald-500 to-cyan-400" : "bg-red-500"}`} 
                            />
                        </div>
                        <div className="flex justify-between mt-1">
                            <span className="text-[9px] text-zinc-500">Rentabilidad Operativa</span>
                            <span className={`text-[10px] font-bold ${margin > 0 ? "text-cyan-400" : "text-red-400"}`}>
                                {margin.toFixed(1)}% Margen
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="bg-zinc-900/50 p-2 rounded border border-zinc-800 mt-2">
                <div className="text-[9px] text-zinc-500 font-semibold mb-1 flex items-center gap-1">
                    <Info className="h-3 w-3" /> FUENTES DE DATOS APLICADAS:
                </div>
                <div className="text-[8px] text-zinc-600 space-y-0.5 font-mono">
                    <div className="flex justify-between"><span>• Ingresos:</span> <span className="text-emerald-500/70">LME</span></div>
                    <div className="flex justify-between"><span>• Energía:</span> <span className="text-emerald-500/70">OMIE</span></div>
                    <div className="flex justify-between"><span>• Laboral:</span> <span className="text-emerald-500/70">Eurostat</span></div>
                </div>
            </div>
        </div>
    );
};
