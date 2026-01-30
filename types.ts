
export interface MarketParams {
    energyPrice: number; // €/MWh
    laborCost: number; // €/hora
    marketIndex: number; // % sobre base 100
}

export interface WasteBatch {
    id: string;
    category: string;
    tons: number;
    revenue: number; 
    cost: number;
    margin: number;
    co2Saved: number;
    waterSaved: number;
    riskLevel: 'Bajo' | 'Medio' | 'Alto';
}

export interface SortingStep {
    array: WasteBatch[];
    comparing?: [number, number];
    swapped?: [number, number];
    sortedIds: string[];
}

export interface ChatMessage {
    role: string;
    text: string;
    time: string;
}

export interface Reports {
    audit: string | null;
    safety: string | null;
    mining: string | null;
    route: string | null;
    marketing: string | null;
    esg: string | null;
    market: string | null;
    trends: string | null;
    finance: string | null;
}

export type TabType = 'operaciones' | 'finanzas' | 'estrategia' | 'marketing';
