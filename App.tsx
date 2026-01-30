
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, RotateCw, Sparkles, BrainCircuit, Loader2, 
  Truck, Coins, TrendingUp, Calculator, ShieldAlert, Send,
  Printer, Factory, LineChart, Settings, Megaphone, 
  Activity, Route, Pickaxe, Share2, Leaf
} from 'lucide-react';

import { Button, Card, Input, Slider } from './components/UI';
import { FinancialDashboard } from './components/FinancialDashboard';
import { MarkdownViewer } from './components/MarkdownViewer';
import { AEE_CATEGORIES } from './constants';
import { WasteBatch, MarketParams, SortingStep, ChatMessage, Reports, TabType } from './types';
import { callAI, getMockResponse } from './services/geminiService';
import { handlePrint } from './utils/pdfUtils';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>('operaciones');
    const [batches, setBatches] = useState<WasteBatch[]>([]);
    const [steps, setSteps] = useState<SortingStep[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState<number>(100);
    // Fix: Using ReturnType<typeof setTimeout> to avoid NodeJS namespace issues in browser environments
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [marketParams, setMarketParams] = useState<MarketParams>({
        energyPrice: 85.5,
        laborCost: 22.5,
        marketIndex: 100
    });

    const [reports, setReports] = useState<Reports>({
        audit: null, safety: null, mining: null, route: null, marketing: null, esg: null, market: null, trends: null, finance: null
    });
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [customQuery, setCustomQuery] = useState("");
    const [isQuerying, setIsQuerying] = useState(false);

    const calculateBatchFinancials = useCallback((tons: number, cat: typeof AEE_CATEGORIES[number], params: MarketParams) => {
        const baseRevenue = tons * 300 * cat.valueFactor * (params.marketIndex / 100);
        const energyCost = tons * 0.5 * params.energyPrice;
        const laborCost = tons * 4 * params.laborCost;
        const treatmentCost = tons * 50 * cat.costFactor;
        const totalCost = energyCost + laborCost + treatmentCost;
        
        return {
            revenue: Math.round(baseRevenue),
            cost: Math.round(totalCost),
            margin: Math.round(baseRevenue - totalCost),
            co2Saved: Math.round(tons * cat.co2),
            waterSaved: Math.round(tons * 2500)
        };
    }, []);

    const generateRandomBatches = useCallback(() => {
        const newBatches = Array.from({ length: 8 }, (_, i) => {
            const cat = AEE_CATEGORIES[Math.floor(Math.random() * AEE_CATEGORIES.length)];
            const tons = Math.floor(Math.random() * 45) + 5;
            const financials = calculateBatchFinancials(tons, cat, marketParams);

            return {
                id: `L-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
                category: cat.name,
                tons,
                ...financials,
                riskLevel: cat.risk as any
            };
        });
        setBatches(newBatches);
        setReports({ audit: null, safety: null, mining: null, route: null, marketing: null, esg: null, market: null, trends: null, finance: null });
        setChatHistory([]);
    }, [calculateBatchFinancials, marketParams]);

    const updateSystemState = useCallback((text: string | undefined, type: string) => {
        if (!text) return;
        const time = new Date().toLocaleTimeString();
        if (type !== 'chat') {
            setReports(prev => ({ ...prev, [type]: text }));
        }
        const roleMap: Record<string, string> = {
            safety: "ANÁLISIS SEGURIDAD",
            mining: "ESTIMACIÓN MINERÍA",
            route: "OPTIMIZACIÓN RUTA",
            marketing: "CAMPAÑA MARKETING",
            esg: "REPORTE ESG",
            finance: "ANÁLISIS FINANCIERO",
            market: "MERCADOS CIRCULARES",
            trends: "TENDENCIAS PRECIOS",
            chat: "ASISTENTE OPERATIVO"
        };
        setChatHistory(prev => [...prev, { role: roleMap[type] || "SISTEMA", text: text, time }]);
    }, []);

    const handleAICall = async (prompt: string, role: string, key: string, isTable = false) => {
        setLoading(p => ({...p, [key]: true}));
        try {
            const text = await callAI(prompt, role, isTable);
            updateSystemState(text, key);
        } catch (e) {
            console.warn("Falling back to mock for", key);
            updateSystemState(getMockResponse(key), key);
        } finally {
            setLoading(p => ({...p, [key]: false}));
        }
    };

    const runSafety = () => handleAICall(`Genera tabla de riesgos para: ${batches.map(b => b.category).join(', ')}`, "Experto PRL.", "safety", true);
    const runRoute = () => handleAICall(`Optimiza ruta logística por valor: ${batches.map(b => `${b.category} (${b.margin}€)`).join(', ')}`, "Logística.", "route", true);
    const runFinance = () => handleAICall(`Análisis P&L detallado. Ingresos totales: ${batches.reduce((a, b) => a + b.revenue, 0)}€`, "CFO.", "finance", false);
    const runMining = () => handleAICall(`Estima recuperación metales: ${batches.map(b => `${b.category} (${b.tons}t)`).join(', ')}`, "Analista commodities.", "mining", true);
    const runTrends = () => handleAICall("Analiza tendencias de commodities", "Analista.", "trends", true);
    const runMarketing = () => handleAICall(`Crea copy LinkedIn sobre sostenibilidad. Datos: ${batches.length} lotes recuperados.`, "Experto Marketing.", "marketing", false);
    const runEsg = () => handleAICall("Informe ESG ejecutivo HTML", "Experto ESG", "esg", false);
    const runAudit = () => handleAICall(`Auditoría paso: ${JSON.stringify(batches[0] || {})}`, "Auditor Industrial.", "chat", false);

    const handleCustomQuery = async () => {
        if (!customQuery.trim()) return;
        setIsQuerying(true);
        const time = new Date().toLocaleTimeString();
        setChatHistory(prev => [...prev, { role: "OPERARIO", text: customQuery, time }]);
        
        const prompt = `Pregunta: "${customQuery}". Contexto: ${batches.map(b => `${b.category}: ${b.tons}t - Valor: ${b.revenue}€`).join(', ')}.`;
        await handleAICall(prompt, "Experto en planta reciclaje.", 'chat');
        setCustomQuery("");
        setIsQuerying(false);
    };

    // Visualization Logic
    useEffect(() => {
        if (batches.length === 0) return;
        const newSteps: SortingStep[] = [];
        let array = [...batches];
        let n = array.length;
        let sortedIds: string[] = [];

        for (let i = 0; i < n; i++) {
            let swapped = false;
            for (let j = 0; j < n - i - 1; j++) {
                newSteps.push({ array: [...array], comparing: [j, j + 1], sortedIds: [...sortedIds] });
                if (array[j].margin < array[j + 1].margin) {
                    [array[j], array[j + 1]] = [array[j + 1], array[j]];
                    newSteps.push({ array: [...array], comparing: [j, j + 1], swapped: [j, j + 1], sortedIds: [...sortedIds] });
                    swapped = true;
                }
            }
            sortedIds.push(array[n - i - 1].id);
            if (!swapped) {
                const remaining = array.slice(0, n-i).map(b => b.id);
                sortedIds = [...sortedIds, ...remaining];
                newSteps.push({ array: [...array], sortedIds: sortedIds });
                break;
            }
        }
        setSteps(newSteps);
        setCurrentStep(0);
    }, [batches]);

    useEffect(() => {
        if (isPlaying && currentStep < steps.length - 1) {
            timeoutRef.current = setTimeout(() => setCurrentStep(p => p + 1), speed);
        } else {
            setIsPlaying(false);
        }
        return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
    }, [isPlaying, currentStep, steps.length, speed]);

    useEffect(() => {
        generateRandomBatches();
    }, []);

    const totalRevenue = batches.reduce((a, b) => a + b.revenue, 0);
    const totalCost = batches.reduce((a, b) => a + b.cost, 0);

    return (
        <div className="min-h-screen text-zinc-100 flex flex-col">
            <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-50 shadow-2xl">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 p-2 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                        <BrainCircuit className="text-white h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                            eSGRAP <span className="text-emerald-400 font-light">Intelligence</span> 
                            <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700 text-zinc-400">v11.0</span>
                        </h1>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Gestión Circular de Residuos</p>
                    </div>
                </div>

                <div className="flex bg-zinc-950/50 rounded-lg p-1 border border-zinc-800">
                    {(['operaciones', 'finanzas', 'estrategia', 'marketing'] as TabType[]).map((tab) => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 border-b-2 ${activeTab === tab ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                        >
                            {tab === 'operaciones' && <Truck className="w-4 h-4" />}
                            {tab === 'finanzas' && <Coins className="w-4 h-4" />}
                            {tab === 'estrategia' && <Factory className="w-4 h-4" />}
                            {tab === 'marketing' && <Megaphone className="w-4 h-4" />}
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => handlePrint(batches, marketParams, reports, chatHistory)}>
                        <Printer className="w-4 h-4 mr-2" /> Reporte PDF
                    </Button>
                    <Button size="sm" variant="secondary" onClick={generateRandomBatches}>
                        <RotateCw className="w-4 h-4 mr-2" /> Nuevos Lotes
                    </Button>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 w-full flex-1">
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-zinc-900/80 rounded-2xl border border-zinc-800 p-6 shadow-xl relative overflow-hidden min-h-[450px] flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-500" /> Planta en Tiempo Real (Margen Neto)
                            </h2>
                            <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full border border-zinc-800">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                <span className="text-xs font-mono text-emerald-400">TELEMETRÍA ONLINE</span>
                            </div>
                        </div>

                        <div className="flex-1 flex items-end justify-center gap-2 md:gap-4 border-b border-zinc-800 pb-4 relative z-10">
                            <AnimatePresence mode="popLayout">
                                {steps[currentStep]?.array.map((batch, index) => {
                                    const isComparing = steps[currentStep].comparing?.includes(index);
                                    const isSorted = steps[currentStep].sortedIds.includes(batch.id);
                                    
                                    return (
                                        <motion.div
                                            key={batch.id}
                                            layout
                                            className={`w-12 md:w-20 rounded-t flex flex-col items-center justify-end p-2 transition-all duration-300 relative group border-t border-x ${
                                                !isComparing && !isSorted ? "bg-gradient-to-b from-zinc-700 to-zinc-800 border-zinc-600" :
                                                isComparing ? "bg-gradient-to-b from-amber-500 to-amber-600 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)] z-20" :
                                                "bg-gradient-to-b from-emerald-600 to-emerald-700 border-emerald-500 opacity-90"
                                            }`}
                                            style={{ height: `${(batch.margin / 200000) * 100 + 15}%`, minHeight: '80px' }}
                                        >
                                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur border border-zinc-700 px-2 py-1 rounded text-center opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none w-max">
                                                <div className="text-[10px] text-zinc-400">Margen Neto</div>
                                                <div className="text-xs font-bold text-emerald-400">{batch.margin.toLocaleString()}€</div>
                                            </div>
                                            <div className="absolute bottom-2 flex flex-col items-center">
                                                <span className="text-[9px] font-bold text-white/90 rotate-[-90deg] whitespace-nowrap mb-6 uppercase tracking-widest">{batch.category.slice(0,10)}</span>
                                                <div className="text-[9px] font-mono bg-black/50 px-1 rounded text-white">{batch.tons}t</div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>

                        <div className="mt-4 flex items-center gap-4">
                            <Button onClick={() => setIsPlaying(!isPlaying)} size="sm" variant={isPlaying ? 'danger' : 'primary'}>
                                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            </Button>
                            <Slider value={currentStep} max={Math.max(0, steps.length - 1)} onChange={setCurrentStep} className="flex-1" />
                            <span className="text-xs font-mono text-zinc-500">{currentStep} / {Math.max(0, steps.length - 1)}</span>
                        </div>
                    </div>

                    <Card title="Asistente Operativo Inteligente" icon={Sparkles} className="h-72" 
                        action={<Button size="xs" variant="ghost" onClick={runAudit} className="text-xs h-6"><BrainCircuit className="w-3 h-3 mr-1"/> Auditar Estado</Button>}
                    >
                        <div className="flex flex-col h-full">
                            <div className="flex-1 overflow-y-auto mb-2 space-y-2 pr-2">
                                {chatHistory.length === 0 && <div className="text-center text-zinc-600 text-xs mt-10">Realice una consulta para iniciar el asistente...</div>}
                                {chatHistory.map((msg, i) => (
                                    <div key={i} className="bg-zinc-950/50 p-2 rounded border border-zinc-800/50 text-xs">
                                        <div className="flex justify-between mb-1">
                                            <span className={`font-bold text-[10px] uppercase ${msg.role === 'OPERARIO' ? 'text-blue-400' : 'text-emerald-500'}`}>{msg.role}</span>
                                            <span className="text-[9px] text-zinc-600">{msg.time}</span>
                                        </div>
                                        <div className="text-zinc-300"><MarkdownViewer content={msg.text} /></div>
                                    </div>
                                ))}
                                {(loading.chat || isQuerying) && <div className="flex justify-center py-2"><Loader2 className="w-4 h-4 animate-spin text-emerald-500"/></div>}
                            </div>
                            <div className="flex gap-2">
                                <Input 
                                    value={customQuery} onChange={e => setCustomQuery(e.target.value)} 
                                    placeholder="Ej: ¿Qué riesgos tienen los frigoríficos?" 
                                    className="bg-zinc-950 border-zinc-800 h-9 text-xs flex-1"
                                    onKeyDown={e => e.key === 'Enter' && handleCustomQuery()}
                                />
                                <Button size="sm" onClick={handleCustomQuery} className="h-9 w-9 p-0 bg-emerald-600"><Send className="w-3 h-3"/></Button>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-4">
                    {activeTab === 'operaciones' && (
                        <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-4">
                            <Card title="Gestión de Planta" icon={Settings}>
                                <div className="space-y-3">
                                    <Button onClick={runSafety} disabled={loading.safety} variant="danger" className="w-full">
                                        {loading.safety ? <Loader2 className="animate-spin w-4 h-4"/> : <ShieldAlert className="w-4 h-4 mr-2"/>} Protocolo PRL
                                    </Button>
                                    <Button onClick={runRoute} disabled={loading.route} variant="outline" className="w-full text-blue-400 border-blue-900/50 hover:bg-blue-900/20">
                                        {loading.route ? <Loader2 className="animate-spin w-4 h-4"/> : <Route className="w-4 h-4 mr-2"/>} Ruta Logística
                                    </Button>
                                </div>
                            </Card>
                            <Card title="Protocolos Activos" icon={ShieldAlert} className="flex-1 min-h-[300px]">
                                <MarkdownViewer content={reports.safety || reports.route} />
                            </Card>
                        </motion.div>
                    )}

                    {activeTab === 'finanzas' && (
                        <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-4">
                            <Card title="Parámetros" icon={Calculator}>
                                <div className="space-y-3">
                                    <Input type="number" value={marketParams.energyPrice} onChange={e => setMarketParams({...marketParams, energyPrice: parseFloat(e.target.value)})} className="h-8 text-xs w-full" placeholder="Energía €/MWh" />
                                    <Button onClick={runFinance} disabled={loading.finance} className="w-full h-8 text-xs">
                                        {loading.finance ? <Loader2 className="animate-spin w-3 h-3"/> : "Recalcular P&L"}
                                    </Button>
                                </div>
                            </Card>
                            <FinancialDashboard revenue={totalRevenue} cost={totalCost} />
                            <Card title="P&L Inteligente" icon={TrendingUp} className="flex-1 min-h-[250px]">
                                <MarkdownViewer content={reports.finance} />
                            </Card>
                        </motion.div>
                    )}

                    {activeTab === 'estrategia' && (
                        <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-4">
                            <div className="grid grid-cols-2 gap-2">
                                <Button onClick={runMining} disabled={loading.mining} variant="outline" className="h-auto py-3 flex flex-col gap-1 border-amber-500/20 text-amber-500">
                                    <Pickaxe className="w-5 h-5"/> <span className="text-[10px]">Minería</span>
                                </Button>
                                <Button onClick={runTrends} disabled={loading.trends} variant="outline" className="h-auto py-3 flex flex-col gap-1 border-purple-500/20 text-purple-500">
                                    <LineChart className="w-5 h-5"/> <span className="text-[10px]">Tendencias</span>
                                </Button>
                            </div>
                            <Card title="Mercado Global" icon={Factory} className="flex-1 min-h-[400px]">
                                <MarkdownViewer content={reports.mining || reports.trends} />
                            </Card>
                        </motion.div>
                    )}

                    {activeTab === 'marketing' && (
                        <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-4">
                            <div className="grid grid-cols-2 gap-2">
                                <Button onClick={runMarketing} disabled={loading.marketing} className="bg-blue-600">
                                    <Share2 className="w-3 h-3 mr-2"/> Generar Post
                                </Button>
                                <Button onClick={runEsg} disabled={loading.esg} variant="outline" className="text-emerald-400">
                                    <Leaf className="w-3 h-3 mr-2"/> Reporte ESG
                                </Button>
                            </div>
                            <Card title="Impacto Comunicacional" icon={Megaphone} className="flex-1 min-h-[400px]">
                                <MarkdownViewer content={reports.marketing || reports.esg} />
                            </Card>
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;
