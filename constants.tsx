
export const DATA_SOURCES = {
    metals: { name: "LME (London Metal Exchange)", url: "https://www.lme.com/" },
    energy: { name: "OMIE (Operador Mercado Ibérico)", url: "https://www.omie.es/" },
    labor: { name: "Eurostat (Costes Laborales)", url: "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Wages_and_labour_costs" },
    waste: { name: "MITECO (Estadísticas RAEE)", url: "https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/prevencion-y-gestion-residuos/flujos/raee/" }
};

export const AEE_CATEGORIES = [
  { name: "Frigoríficos", color: "bg-blue-500", valueFactor: 1.0, costFactor: 1.2, co2: 1500, risk: 'Alto' },
  { name: "Laptops", color: "bg-indigo-500", valueFactor: 15.0, costFactor: 5.0, co2: 800, risk: 'Medio' },
  { name: "Paneles Solares", color: "bg-yellow-500", valueFactor: 0.8, costFactor: 0.5, co2: 600, risk: 'Bajo' },
  { name: "Pequeño Aparato", color: "bg-emerald-500", valueFactor: 1.2, costFactor: 0.9, co2: 400, risk: 'Bajo' },
  { name: "Móviles", color: "bg-pink-500", valueFactor: 35.0, costFactor: 12.0, co2: 3000, risk: 'Medio' },
  { name: "Televisores", color: "bg-orange-500", valueFactor: 0.9, costFactor: 1.0, co2: 200, risk: 'Alto' }
] as const;
