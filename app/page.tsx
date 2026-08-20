'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Home, 
  Leaf, 
  Euro, 
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  User, 
  MapPin, 
  Phone, 
  Mail,
  ShieldCheck,
  TrendingDown,
  Layers,
  Thermometer,
  Zap,
  Info
} from 'lucide-react';

type InsulationType = 'spouwmuur' | 'vloer' | 'dak' | 'bodem' | 'glas';

interface MaterialOption {
  id: string;
  name: string;
  description: string;
  pricePerM2: number;
  subsidyPerM2: number;
  energySavingsPerM2: number;
  startTarief: number;
  minM2ForStartTarief: number;
  minM2ForSubsidie: number | null;
  subsidyIsSingleOnly?: boolean; // Sometimes subsidy doesn't double, or is single only in context
}

interface InsulationOption {
  id: InsulationType;
  name: string;
  description: string;
  icon: React.ElementType;
  materials: MaterialOption[];
}

const INSULATION_OPTIONS: Record<InsulationType, InsulationOption> = {
  spouwmuur: {
    id: 'spouwmuur',
    name: 'Gevel- & Spouwmuur',
    description: 'Isoleer de gevel via spouwinblaaswol of een voorzetwand.',
    icon: Layers,
    materials: [
      { id: 'knauf_spouw', name: 'Knauf Minerale Inblaaswol', description: 'Waterafstotend, ademend, hoge akoestische isolatie.', pricePerM2: 28, subsidyPerM2: 5.25, energySavingsPerM2: 9, startTarief: 1680, minM2ForStartTarief: 60, minM2ForSubsidie: 10 },
      { id: 'binnengevel', name: 'Binnengevel / Voorzetwand', description: 'Voor steensmuren zonder spouw of smalle spouwen.', pricePerM2: 55, subsidyPerM2: 20.25, energySavingsPerM2: 12, startTarief: 0, minM2ForStartTarief: 0, minM2ForSubsidie: 20, subsidyIsSingleOnly: true }
    ]
  },
  dak: {
    id: 'dak',
    name: 'Dak- & Zolderisolatie',
    description: 'Stop warmteverlies naar boven, ideaal voor een lagere gasrekening.',
    icon: Home,
    materials: [
      { id: 'isovlas', name: 'ISOVLAS Reno TG (Leefkamer)', description: 'Biobased, top geluidsisolatie, koel in de zomer. Direct witte, afwasbare afwerking.', pricePerM2: 140, subsidyPerM2: 16.25, energySavingsPerM2: 16, startTarief: 5600, minM2ForStartTarief: 40, minM2ForSubsidie: 20 },
      { id: 'pif_dak', name: 'PIF Folie Dak', description: 'Hoge Rd 4.5 bij weinig ruimte. Ideaal voor opslagzolders.', pricePerM2: 55, subsidyPerM2: 16.25, energySavingsPerM2: 15, startTarief: 2200, minM2ForStartTarief: 40, minM2ForSubsidie: 20 },
      { id: 'foam_dak', name: 'Open Cel Foam Dak', description: 'Snel en naadloos gespoten (Ekoprodur).', pricePerM2: 50, subsidyPerM2: 16.25, energySavingsPerM2: 15, startTarief: 1750, minM2ForStartTarief: 35, minM2ForSubsidie: 20 },
      { id: 'knauf_vliering', name: 'Knauf Inblaaswol (Vlieringvloer)', description: 'Isolatie van de zoldervloer als het dak zelf niet nodig is.', pricePerM2: 49, subsidyPerM2: 4.00, energySavingsPerM2: 10, startTarief: 1960, minM2ForStartTarief: 40, minM2ForSubsidie: 20 }
    ]
  },
  vloer: {
    id: 'vloer',
    name: 'Vloerisolatie',
    description: 'Voorkomt 10% warmteverlies, reflecteert 95% straling. Vloer voelt 2 tot 4°C warmer aan.',
    icon: Thermometer,
    materials: [
      { id: 'pif_vloer', name: 'PIF Isolatiefolie', description: 'Beste comfort. Bij hout damp-open monteren.', pricePerM2: 55, subsidyPerM2: 5.50, energySavingsPerM2: 8, startTarief: 2200, minM2ForStartTarief: 40, minM2ForSubsidie: 20 },
      { id: 'plixxent', name: 'PLIXXENT Gesloten Cel Foam', description: '100% waterdicht, uitsluitend voor betonnen vloeren in vochtige ruimtes.', pricePerM2: 55, subsidyPerM2: 5.50, energySavingsPerM2: 9, startTarief: 1925, minM2ForStartTarief: 35, minM2ForSubsidie: 20 }
    ]
  },
  bodem: {
    id: 'bodem',
    name: 'Bodemisolatie',
    description: 'Oplossing voor te ondiepe (<45cm) of kletsnatte kruipruimtes.',
    icon: Layers,
    materials: [
      { id: 'isoplus', name: 'IsoPlus Bodemparels', description: 'Blijft drijven op water, sluit vocht en kou af.', pricePerM2: 35, subsidyPerM2: 3.00, energySavingsPerM2: 5, startTarief: 1400, minM2ForStartTarief: 40, minM2ForSubsidie: 20 }
    ]
  },
  glas: {
    id: 'glas',
    name: 'Isolatieglas',
    description: 'Isolatie voor ramen en kozijnen.',
    icon: Zap,
    materials: [
      { id: 'hr_plus_plus', name: 'HR++ Glas', description: 'Dubbel glas.', pricePerM2: 300, subsidyPerM2: 25.00, energySavingsPerM2: 20, startTarief: 3600, minM2ForStartTarief: 12, minM2ForSubsidie: 8 },
      { id: 'triple_glas', name: 'Triple Glas (HR+++)', description: 'Ultieme isolatie (3 lagen). Let op kozijn dikte.', pricePerM2: 450, subsidyPerM2: 55.50, energySavingsPerM2: 25, startTarief: 0, minM2ForStartTarief: 0, minM2ForSubsidie: 10 }
    ]
  }
};

interface MeerwerkOption {
  id: string;
  name: string;
  price: number;
  type: 'fixed' | 'per_m2';
  minStartTarief?: number;
  minM2?: number;
  description?: string;
}

const MEERWERK_OPTIONS: MeerwerkOption[] = [
  { id: 'mangat_beton', name: 'Mangat hakken in beton', price: 250, type: 'fixed' },
  { id: 'mangat_hout', name: 'Luik zagen in hout', price: 250, type: 'fixed' },
  { id: 'graven_zand', name: 'Mangat graven in zand', price: 250, type: 'fixed' },
  { id: 'graven_klei', name: 'Mangat graven in klei', price: 250, type: 'fixed' },
  { id: 'puin', name: 'Puin ruimen kruipruimte (tot 50 m²)', price: 600, type: 'fixed' },
  { id: 'slopen', name: 'Plafond slopen dak', price: 30, type: 'per_m2', minStartTarief: 900, minM2: 30, description: '€ 30/m², Min. start € 900,-' },
  { id: 'tengelen', name: 'Tengelen & Gipsen dak', price: 55, type: 'per_m2', minStartTarief: 995, minM2: 20, description: '€ 55/m², Min. start € 995,-' },
  { id: 'steiger', name: 'Steigeropbouw & huur', price: 25, type: 'per_m2', minStartTarief: 1950, minM2: 80, description: '€ 25/m², Min. start € 1.950,-' },
  { id: 'vleermuis', name: 'Vleermuisvrij maken / E-DNA controle', price: 395, type: 'fixed', description: 'Verplicht bij spouw' },
  { id: 'hoogwerker', name: 'Hoogwerker inzet', price: 1000, type: 'fixed' },
];

const GAS_PRICE = 1.45; // € per m3

type WizardStep = 
  | { id: 'klant', label: string, type: 'info' }
  | { id: 'bouwjaar', label: string, type: 'bouwjaar' }
  | { id: 'spouw', label: string, type: 'spouw' }
  | { id: 'kruipruimte', label: string, type: 'kruipruimte' }
  | { id: 'inmeten', label: string, type: 'inmeten' }
  | { id: 'meerwerk', label: string, type: 'meerwerk' }
  | { id: 'overzicht', label: string, type: 'summary' };

const WIZARD_STEPS: WizardStep[] = [
  { id: 'klant', label: 'Klantgegevens', type: 'info' },
  { id: 'bouwjaar', label: 'Woningprofiel', type: 'bouwjaar' },
  { id: 'spouw', label: 'Spouwmuur & Dak', type: 'spouw' },
  { id: 'kruipruimte', label: 'Inspectie Kruipruimte', type: 'kruipruimte' },
  { id: 'inmeten', label: 'Advies & Inmeten', type: 'inmeten' },
  { id: 'meerwerk', label: 'Meerwerk & Upsells', type: 'meerwerk' },
  { id: 'overzicht', label: 'Afronding', type: 'summary' }
];

export default function IsoguardApp() {
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });

  const [selections, setSelections] = useState<Record<InsulationType, { selected: boolean; m2: string; materialId: string }>>({
    spouwmuur: { selected: false, m2: '', materialId: 'knauf_spouw' },
    vloer: { selected: false, m2: '', materialId: 'pif_vloer' },
    dak: { selected: false, m2: '', materialId: 'isovlas' },
    bodem: { selected: false, m2: '', materialId: 'isoplus' },
    glas: { selected: false, m2: '', materialId: 'hr_plus_plus' },
  });

  const [answers, setAnswers] = useState<Record<string, string>>({
    isdeEerderGedaan: '',
    bouwjaar: '',
    spouwAanwezig: '',
    spouwBreedte: '',
    spouwVervuiling: '',
    dakType: '',
    kruipruimteAanwezig: '',
    kruipruimteLuik: '',
    kruipruimteHoogte: '',
    kruipruimteVocht: '',
    kruipruimteVloer: ''
  });

  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [extraM2, setExtraM2] = useState<Record<string, string>>({});

  const [remarks, setRemarks] = useState('');
  const [discount, setDiscount] = useState('');

  const [printMode, setPrintMode] = useState(false);
  const [quoteReference, setQuoteReference] = useState('');

  useEffect(() => {
    setQuoteReference(`IG-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`);
  }, []);

  const handleAnswer = (key: string, value: string) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const adviceTree = useMemo(() => {
    type AdviceStatus = 'recommended' | 'possible' | 'not_possible';
    const advice: Record<InsulationType, { status: AdviceStatus, reason: string, recommendedMaterialId?: string }> = {
      spouwmuur: { status: 'possible', reason: 'Spouwmuurisolatie of voorzetwand mogelijk.' },
      vloer: { status: 'possible', reason: 'Vloerisolatie verhoogt het comfort en levert energiebesparing op.' },
      bodem: { status: 'possible', reason: 'Bodemisolatie stopt optrekkend vocht en is relatief goedkoop.' },
      dak: { status: 'possible', reason: 'Warmte stijgt op, dus dakisolatie levert vaak het hoogste rendement.' },
      glas: { status: 'possible', reason: 'Oud glas vervangen door HR++ of Triple isoleert sterk.' }
    };

    if (answers.spouwAanwezig === 'nee' || answers.bouwjaar === '< 1920' || answers.spouwBreedte === '< 4cm') {
       advice.spouwmuur = { status: 'recommended', reason: 'Geen of te smalle spouw. Binnengevelisolatie / Voorzetwand (PIF of Foam) is de juiste oplossing om toch gevelisolatie te realiseren.', recommendedMaterialId: 'binnengevel' };
    } else if (answers.spouwAanwezig === 'ja' && answers.spouwBreedte === '>= 4cm') {
       if (answers.spouwVervuiling === 'ja') {
         advice.spouwmuur = { status: 'not_possible', reason: 'Er is vervuiling in de spouw. Deze moet eerst machinaal gereinigd worden voordat er na-geïsoleerd mag worden.' };
       } else {
         advice.spouwmuur = { status: 'recommended', reason: 'De spouw is schoon en breed genoeg (≥ 4cm). Inblazen met Knauf Minerale Inblaaswol wordt geadviseerd.', recommendedMaterialId: 'knauf_spouw' };
       }
    }

    if (answers.dakType === 'leefkamer') {
      advice.dak = { status: 'recommended', reason: 'Voor een actieve leefkamer adviseren we ISOVLAS Reno TG (14cm). Biobased, koel in de zomer, én direct mooi afgewerkt.', recommendedMaterialId: 'isovlas' };
    } else if (answers.dakType === 'opslag') {
      advice.dak = { status: 'recommended', reason: 'Voor een opslagzolder adviseren we PIF Folie of Open Cel Foam tegen het dakbeschot.', recommendedMaterialId: 'pif_dak' };
    } else if (answers.dakType === 'zoldervloer') {
      advice.dak = { status: 'recommended', reason: 'Wanneer u de zolder niet verwarmt of gebruikt, is het efficiënter om enkel de zoldervloer te isoleren.', recommendedMaterialId: 'knauf_vliering' };
    }

    if (answers.kruipruimteAanwezig === 'nee') {
      advice.vloer = { status: 'not_possible', reason: 'Er is geen kruipruimte. Isolatie tegen de onderzijde van de vloer is onmogelijk.' };
      advice.bodem = { status: 'not_possible', reason: 'Geen kruipruimte aanwezig.' };
    } else if (answers.kruipruimteAanwezig === 'ja') {
      if (answers.kruipruimteVocht === 'vochtig') {
        if (answers.kruipruimteVloer === 'beton') {
          advice.vloer = { status: 'recommended', reason: 'Vochtige kruipruimte met betonvloer: PLIXXENT Gesloten Cel Foam vormt een 100% waterdichte, harde, naadloze schil.', recommendedMaterialId: 'plixxent' };
        } else {
          advice.vloer = { status: 'not_possible', reason: 'Houten vloer in een zeer vochtige ruimte: Gesloten of open cel foam gebruiken is risicovol ivm houtrot.' };
        }
        advice.bodem = { status: 'recommended', reason: 'Bodemisolatie stopt damp, sluit water/modder af en houdt de vloer erboven droog.', recommendedMaterialId: 'isoplus' };
      } else if (answers.kruipruimteVocht === 'droog') {
        advice.vloer = { status: 'recommended', reason: 'Droge kruipruimte. PIF Isolatiefolie is hier de beste oplossing voor maximaal comfort.', recommendedMaterialId: 'pif_vloer' };
        advice.bodem = { status: 'possible', reason: 'Bodemisolatie kan, maar vloerisolatie is effectiever bij een droge kruipruimte.' };
      }

      if (answers.kruipruimteHoogte === '< 30cm') {
         advice.vloer = { status: 'not_possible', reason: 'Hoogte is minder dan 30cm. Werken is onmogelijk tenzij u "Zand graven" toevoegt als meerwerk.' };
         advice.bodem = { status: 'not_possible', reason: 'Zelfs voor bodemisolatie is 30cm te weinig. Er zal eerst afgegraven moeten worden.' };
      } else if (answers.kruipruimteHoogte === '30-45cm') {
         advice.vloer = { status: 'not_possible', reason: 'Te ondiep voor vloerisolatie (45cm nodig).' };
         advice.bodem = { status: 'recommended', reason: 'Ideale situatie voor IsoPlus Bodemparels (tot 45cm).', recommendedMaterialId: 'isoplus' };
      }
    }
    
    return advice;
  }, [answers]);

  const [currentStep, setCurrentStep] = useState(0);
  const step = WIZARD_STEPS[currentStep];

  const nextStep = () => setCurrentStep(p => Math.min(p + 1, WIZARD_STEPS.length - 1));
  const prevStep = () => setCurrentStep(p => Math.max(p - 1, 0));

  const setSelectionState = (type: InsulationType, isSelected: boolean) => {
    setSelections(prev => ({
      ...prev,
      [type]: { ...prev[type], selected: isSelected, m2: isSelected ? prev[type].m2 : '' }
    }));
  };

  const handleMaterialChange = (type: InsulationType, matId: string) => {
    setSelections(prev => ({
      ...prev,
      [type]: { ...prev[type], materialId: matId }
    }));
  };

  const handleSelectionToggle = (type: InsulationType, recommendedMaterialId?: string) => {
    setSelections(prev => {
      const isCurrentlySelected = prev[type].selected;
      return {
        ...prev,
        [type]: { 
          ...prev[type], 
          selected: !isCurrentlySelected,
          materialId: (!isCurrentlySelected && recommendedMaterialId) ? recommendedMaterialId : prev[type].materialId
        }
      };
    });
  };

  const handleM2Change = (type: InsulationType, value: string) => {
    // Only allow numbers
    if (value === '' || /^\d+$/.test(value)) {
      setSelections(prev => ({
        ...prev,
        [type]: { ...prev[type], m2: value }
      }));
    }
  };

  const selectedCount = Object.values(selections).filter(s => s.selected && parseInt(s.m2 || '0') > 0).length;
  const isMultipleMeasures = selectedCount >= 2 || answers.isdeEerderGedaan === 'ja';

  // Calculate totals
  const totals = useMemo(() => {
    let investment = 0;
    let subsidy = 0;
    let savingsM3 = 0;

    Object.entries(selections).forEach(([key, data]) => {
      if (data.selected && data.m2) {
        const m2 = parseInt(data.m2);
        const option = INSULATION_OPTIONS[key as InsulationType];
        const material = option.materials.find(m => m.id === data.materialId) || option.materials[0];
        
        let measureCost = m2 * material.pricePerM2;
        // Starttarief fallback
        if (material.startTarief > 0 && m2 < material.minM2ForStartTarief && material.startTarief > measureCost) {
          measureCost = material.startTarief;
        }
        investment += measureCost;
        
        // Subsidy calculation
        let currentSubsidyPerM2 = material.subsidyPerM2;
        // In NL, ISDE subsidy usually doubles per m2 if you take 2 or more measures
        if (isMultipleMeasures && !material.subsidyIsSingleOnly) {
          currentSubsidyPerM2 *= 2;
        }
        
        if (material.minM2ForSubsidie === null || m2 >= material.minM2ForSubsidie) {
           subsidy += m2 * currentSubsidyPerM2;
        }
        
        savingsM3 += m2 * material.energySavingsPerM2;
      }
    });

    // Add meerwerk to investment
    selectedExtras.forEach(extraId => {
      const extra = MEERWERK_OPTIONS.find(e => e.id === extraId);
      if (extra) {
        if (extra.type === 'per_m2') {
          const m2Val = parseInt(extraM2[extraId] || '0');
          let cost = m2Val * extra.price;
          if (extra.minStartTarief && extra.minM2 && m2Val < extra.minM2 && extra.minStartTarief > cost) {
            cost = extra.minStartTarief;
          }
          investment += cost;
        } else {
          investment += extra.price;
        }
      }
    });

    // Apply discount
    const discountVal = parseFloat(discount || '0');
    if (!isNaN(discountVal) && discountVal > 0) {
      investment = Math.max(0, investment - discountVal);
    }

    const savingsEuro = savingsM3 * GAS_PRICE;
    const netInvestment = investment - subsidy;
    const paybackPeriod = savingsEuro > 0 ? netInvestment / savingsEuro : 0;

    return {
      investment,
      subsidy,
      netInvestment,
      savingsM3,
      savingsEuro,
      paybackPeriod
    };
  }, [selections, isMultipleMeasures, selectedExtras, extraM2, discount]);

  if (printMode) {
    return (
      <div className="min-h-screen bg-white p-4 sm:p-8 md:p-12 lg:p-20 font-sans max-w-4xl mx-auto">
        <div className="flex justify-between items-start mb-12 border-b border-black/10 pb-8 print:border-b-2 print:border-black">
          <div>
            <span className="text-4xl font-bold tracking-tighter uppercase" style={{fontFamily: 'Georgia, serif'}}>Isoguard.</span>
            <p className="text-sm font-mono opacity-60 mt-2">Officiële Offerte & Besparingsplan</p>
          </div>
          <div className="text-right font-mono text-sm opacity-80 flex flex-col gap-1">
            <p>Datum: {new Date().toLocaleDateString('nl-NL')}</p>
            <p>Referentie: {quoteReference}</p>
          </div>
        </div>

        <div className="mb-12 flex flex-col sm:flex-row gap-12 font-mono text-sm">
          <div className="flex flex-col gap-2 flex-1">
            <span className="font-bold uppercase tracking-widest text-[10px] opacity-50">Klantgegevens</span>
            <p>{customer.name || 'Naam onbekend'}</p>
            <p>{customer.address || 'Adres onbekend'}</p>
            <p>{customer.email || 'Geen e-mail'}</p>
            <p>{customer.phone || 'Geen telefoonnummer'}</p>
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <span className="font-bold uppercase tracking-widest text-[10px] opacity-50">Woning & Inspectie</span>
            <p>Bouwjaar: {answers.bouwjaar || 'Onbekend'}</p>
            <p>Eerdere ISDE maatregelen: {answers.isdeEerderGedaan === 'ja' ? 'Ja' : 'Nee'}</p>
            <p>Toepasselijk Subsidietarief: {isMultipleMeasures ? 'Dubbel Tarief' : 'Enkel Tarief'}</p>
          </div>
        </div>

        <div className="mb-12">
          <span className="font-bold uppercase tracking-widest text-[10px] opacity-50 mb-4 block">Overzicht van werkzaamheden</span>
          <div className="overflow-x-auto pb-4">
            <table className="w-full text-left font-mono text-sm border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-black/10">
                  <th className="py-3 font-normal opacity-60">Omschrijving</th>
                  <th className="py-3 font-normal opacity-60">Oppervlakte</th>
                  <th className="py-3 font-normal opacity-60 text-right">Investering</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(selections).filter(([_, data]) => data.selected).map(([key, data]) => {
                  const opt = INSULATION_OPTIONS[key as InsulationType];
                  const mat = opt.materials.find(m => m.id === data.materialId) || opt.materials[0];
                  const m2 = parseInt(data.m2 || '0');
                  let cost = m2 * mat.pricePerM2;
                  let usedStartTarief = false;
                  if (mat.startTarief > 0 && m2 < mat.minM2ForStartTarief && mat.startTarief > cost) {
                    cost = mat.startTarief;
                    usedStartTarief = true;
                  }
                  return (
                    <tr key={key} className="border-b border-black/5">
                      <td className="py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold">{opt.name}</span>
                          <span className="font-serif text-[11px] opacity-70 italic">{mat.name} {usedStartTarief ? '(Starttarief toegepast)' : ''}</span>
                        </div>
                      </td>
                      <td className="py-4">{m2} m²</td>
                      <td className="py-4 text-right">€ {cost.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  );
                })}
                
                {selectedExtras.map(extraId => {
                  const extra = MEERWERK_OPTIONS.find(e => e.id === extraId);
                  if (!extra) return null;
                  const m2 = parseInt(extraM2[extraId] || '0');
                  let cost = extra.price;
                  let usedStartTarief = false;
                  if (extra.type === 'per_m2') {
                    cost = m2 * extra.price;
                    if (extra.minStartTarief && extra.minM2 && m2 < extra.minM2 && extra.minStartTarief > cost) {
                      cost = extra.minStartTarief;
                      usedStartTarief = true;
                    }
                  }
                  return (
                    <tr key={extraId} className="border-b border-black/5">
                      <td className="py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold">Meerwerk: {extra.name}</span>
                          {extra.type === 'per_m2' && usedStartTarief && <span className="font-serif text-[11px] opacity-70 italic">(Starttarief toegepast)</span>}
                        </div>
                      </td>
                      <td className="py-4">{extra.type === 'per_m2' ? `${m2} m²` : '-'}</td>
                      <td className="py-4 text-right">€ {cost.toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  );
                })}

                {parseFloat(discount || '0') > 0 && (
                  <tr className="border-b border-black/5 text-green-600">
                    <td className="py-4 font-bold">Overeengekomen Korting</td>
                    <td className="py-4">-</td>
                    <td className="py-4 text-right">- € {parseFloat(discount).toLocaleString('nl-NL', { minimumFractionDigits: 2 })}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mb-12 flex flex-col md:flex-row gap-8">
          <div className="flex-1 bg-black/[0.03] p-8 border border-black/5">
            <span className="font-bold uppercase tracking-widest text-[10px] opacity-50 mb-6 block">Rendement & Voordelen</span>
            <ul className="space-y-4 font-serif text-[13px] opacity-80">
              <li className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>Verwachte besparing van <strong>{totals.savingsM3.toLocaleString('nl-NL')} m³ gas</strong> per jaar (ca. € {Math.round(totals.savingsEuro).toLocaleString('nl-NL')}).</span>
              </li>
              <li className="flex items-start gap-3">
                <Leaf className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>Uw netto-investering is naar verwachting binnen <strong>{totals.paybackPeriod > 0 ? totals.paybackPeriod.toFixed(1) : '-'} jaar</strong> terugverdiend.</span>
              </li>
              {selections.vloer?.selected && (
                <li className="flex items-start gap-3">
                  <Thermometer className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Uw begane grond vloer voelt direct 2 tot 4°C warmer aan. Geen tocht of koude voeten meer.</span>
                </li>
              )}
              {selections.dak?.selected && (
                <li className="flex items-start gap-3">
                  <Home className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Aanzienlijk hogere warmteweerstand (Rd). Zomerhitte blijft beter buiten.</span>
                </li>
              )}
              {selections.spouwmuur?.selected && (
                <li className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Muren stralen geen kou meer af, en verbeterde akoestische isolatie.</span>
                </li>
              )}
            </ul>
          </div>
          
          <div className="w-full md:w-[350px] flex flex-col gap-4">
            <div className="flex justify-between items-center pb-4 border-b border-black/10">
              <span className="font-mono text-sm opacity-60">Bruto Investering</span>
              <span className="font-mono text-sm">€ {totals.investment.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-black/10 text-green-600">
              <span className="font-mono text-sm opacity-80">ISDE Subsidie</span>
              <span className="font-mono text-sm">- € {totals.subsidy.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="font-bold uppercase tracking-widest text-[12px]">Netto Investering</span>
              <span className="text-3xl font-light" style={{fontFamily: 'Georgia, serif'}}>€ {totals.netInvestment.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <span className="text-[9px] opacity-40 font-mono text-right">Inclusief BTW & Montage</span>
          </div>
        </div>

        {remarks && (
          <div className="mb-12">
            <span className="font-bold uppercase tracking-widest text-[10px] opacity-50 mb-4 block">Opmerkingen & Afspraken</span>
            <p className="font-serif text-[13px] opacity-80 whitespace-pre-wrap leading-relaxed">{remarks}</p>
          </div>
        )}

        <div className="mb-12 border-t border-black/10 pt-8">
           <span className="font-bold uppercase tracking-widest text-[10px] opacity-50 mb-6 block text-center">De 4 Isoguard Zekerheden</span>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
             <div className="flex flex-col items-center gap-2">
               <CheckCircle2 className="w-6 h-6 text-[#121212]" />
               <h4 className="text-[10px] font-bold uppercase tracking-widest">Nul Risico</h4>
               <p className="text-[10px] font-serif opacity-70">Achteraf pinnen bij tevredenheid.</p>
             </div>
             <div className="flex flex-col items-center gap-2">
               <CheckCircle2 className="w-6 h-6 text-[#121212]" />
               <h4 className="text-[10px] font-bold uppercase tracking-widest">ISDE Ontzorging</h4>
               <p className="text-[10px] font-serif opacity-70">Gratis subsidieaanvraag door ons.</p>
             </div>
             <div className="flex flex-col items-center gap-2">
               <CheckCircle2 className="w-6 h-6 text-[#121212]" />
               <h4 className="text-[10px] font-bold uppercase tracking-widest">Razendsnel</h4>
               <p className="text-[10px] font-serif opacity-70">Uitvoering binnen 3 tot 5 weken.</p>
             </div>
             <div className="flex flex-col items-center gap-2">
               <CheckCircle2 className="w-6 h-6 text-[#121212]" />
               <h4 className="text-[10px] font-bold uppercase tracking-widest">Praktisch</h4>
               <p className="text-[10px] font-serif opacity-70">Montage duurt meestal 1 dagdeel.</p>
             </div>
           </div>
        </div>
        
        <div className="flex justify-center gap-6 mt-16 print:hidden">
          <button onClick={() => setPrintMode(false)} className="px-8 py-4 border border-black/20 hover:bg-black/5 transition-colors text-[10px] font-bold uppercase tracking-[0.2em]">
            Terug naar Wizard
          </button>
          <button onClick={() => window.print()} className="px-8 py-4 bg-[#121212] text-white hover:bg-black transition-colors text-[10px] font-bold uppercase tracking-[0.2em]">
            Direct Afdrukken (PDF)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#121212] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-black/5 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#121212] rounded-[2px] flex items-center justify-center">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <div className="flex items-baseline gap-4">
              <span className="text-2xl font-bold tracking-tighter uppercase" style={{fontFamily: 'Georgia, serif'}}>Isoguard.</span>
              <div className="hidden sm:flex gap-6 text-[10px] font-semibold uppercase tracking-[0.2em] opacity-40 ml-4">
                <span>Advies & Offerte Pipeline</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 hover:opacity-100 transition-opacity hidden sm:block">
              Instellingen
            </button>
            <button onClick={() => setPrintMode(true)} className="bg-[#121212] hover:bg-black text-white text-[10px] font-bold uppercase tracking-[0.2em] px-6 py-3 rounded-none transition-colors flex items-center gap-2 cursor-pointer">
              <FileText className="w-3 h-3" />
              Genereer Offerte
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Mobile Financial Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#121212] text-white p-4 border-t border-white/10 z-50 flex justify-between items-center shadow-[0_-10px_40px_rgba(0,0,0,0.5)] print:hidden">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Netto Investering</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl" style={{fontFamily: 'Georgia, serif'}}>€ {totals.netInvestment.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            {totals.savingsEuro > 0 && (
              <span className="text-[10px] text-green-400 font-mono">
                (-€{Math.round(totals.savingsEuro)}/jr)
              </span>
            )}
          </div>
        </div>
        <button onClick={() => window.scrollTo({top: document.body.scrollHeight, behavior: 'smooth'})} className="text-[10px] uppercase font-bold tracking-widest px-4 py-2 border border-white/20 hover:bg-white hover:text-black transition-colors whitespace-nowrap">
          Overzicht
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32 lg:pb-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Decision Tree / Wizard */}
          <div className="w-full lg:w-7/12 flex flex-col">
            <section className="bg-white border border-black/10 rounded-none p-8 md:p-12 min-h-[640px] flex flex-col">
              
              {/* Progress Header */}
              <div className="mb-12">
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A] mb-4">
                  Stap {currentStep + 1} van {WIZARD_STEPS.length} — {step.label}
                </p>
                <div className="h-[1px] bg-black/5 w-full">
                  <div className="h-[1px] bg-[#121212] transition-all duration-500 ease-out" style={{ width: `${((currentStep + 1) / WIZARD_STEPS.length) * 100}%` }}></div>
                </div>
              </div>

              {/* Dynamic Step Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="flex-grow flex flex-col"
                >
                  
                  {step.type === 'info' && (
                    <div className="flex flex-col gap-8">
                      <div className="mb-4">
                        <h2 className="text-4xl font-light text-[#121212] mb-3" style={{fontFamily: 'Georgia, serif'}}>Klantgegevens.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest">Start de inspectie met de basisgegevens.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4 p-6 bg-black/[0.02] border border-black/5">
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-widest mb-1 text-[#121212]">🏆 Ervaring</h4>
                          <p className="text-[11px] opacity-70 font-serif leading-relaxed">Meer dan 5.000 woningen succesvol verduurzaamd.</p>
                        </div>
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-widest mb-1 text-[#121212]">⭐ Kwaliteit</h4>
                          <p className="text-[11px] opacity-70 font-serif leading-relaxed">Klanten waarderen ons met een 4.5 uit 5.0 (150+ reviews).</p>
                        </div>
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-widest mb-1 text-[#121212]">⚡ Snelheid</h4>
                          <p className="text-[11px] opacity-70 font-serif leading-relaxed">Offertes binnen 24 uur, uitvoering binnen 3 tot 5 weken.</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Naam</label>
                          <input type="text" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} placeholder="Dhr. Jansen" className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Emailadres</label>
                          <input type="email" value={customer.email} onChange={e => setCustomer({...customer, email: e.target.value})} placeholder="jansen@email.nl" className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Telefoonnummer</label>
                          <input type="tel" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} placeholder="06 12345678" className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50" />
                        </div>
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Adres & Huisnummer</label>
                          <input type="text" value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} placeholder="Kerkstraat 1" className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50" />
                        </div>
                      </div>

                      <div className="h-px bg-black/5 w-full my-2"></div>
                      
                      <div className="flex flex-col gap-4">
                        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Heeft u in de afgelopen 24 maanden al een energiebesparende maatregel laten uitvoeren, of bent u van plan dit binnenkort te doen?</label>
                        <p className="text-[11px] font-serif leading-relaxed opacity-70 -mt-2 mb-2">Dit bepaalt of u recht heeft op de dubbele ISDE-subsidie (ook als wij vandaag maar 1 maatregel uitvoeren).</p>
                        <div className="flex flex-col sm:flex-row gap-4">
                          <button onClick={() => handleAnswer('isdeEerderGedaan', 'ja')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.isdeEerderGedaan === 'ja' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Ja (Al gedaan of gepland)</button>
                          <button onClick={() => handleAnswer('isdeEerderGedaan', 'nee')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.isdeEerderGedaan === 'nee' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Nee (Enige maatregel)</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {step.type === 'bouwjaar' && (
                    <div className="flex flex-col gap-8">
                      <div className="mb-4">
                        <h2 className="text-4xl font-light text-[#121212] mb-3" style={{fontFamily: 'Georgia, serif'}}>Woningprofiel.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest">Wat is het oorspronkelijke bouwjaar van de woning?</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        {['< 1920', '1920 - 1975', '1976 - 1992', '> 1992'].map(opt => (
                          <button 
                            key={opt}
                            onClick={() => handleAnswer('bouwjaar', opt)}
                            className={`py-6 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.bouwjaar === opt ? 'bg-[#121212] text-white border-[#121212]' : 'bg-white text-[#121212] hover:bg-black/5'}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <div className="bg-[#F4F2EE] border border-black/5 p-6 mt-4">
                         <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Waarom vragen we dit?</p>
                         <p className="text-[11px] font-serif leading-relaxed opacity-80">Het bouwjaar geeft een goede indicatie van de aanwezige isolatie vanaf de bouw, met name of er een (ongeïsoleerde) spouwmuur aanwezig is.</p>
                      </div>
                    </div>
                  )}

                  {step.type === 'spouw' && (
                    <div className="flex flex-col gap-10">
                      <div>
                        <h2 className="text-4xl font-light text-[#121212] mb-4" style={{fontFamily: 'Georgia, serif'}}>Gevel & Dak.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest leading-relaxed max-w-md">Controleer de fysieke eigenschappen van de gevel en het dak.</p>
                      </div>

                      <div className="flex flex-col gap-8">
                        <div className="flex flex-col gap-4">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Wat is de (toekomstige) functie van de zolder?</label>
                          <div className="flex flex-col sm:flex-row gap-4">
                            <button onClick={() => handleAnswer('dakType', 'leefkamer')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.dakType === 'leefkamer' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Actieve leefkamer</button>
                            <button onClick={() => handleAnswer('dakType', 'opslag')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.dakType === 'opslag' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Enkel opslag</button>
                            <button onClick={() => handleAnswer('dakType', 'zoldervloer')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.dakType === 'zoldervloer' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Onverwarmd (zoldervloer)</button>
                          </div>
                        </div>

                        <div className="h-px bg-black/5 w-full"></div>

                        <div className="flex flex-col gap-4">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Is er een spouwmuur aanwezig?</label>
                          <div className="flex flex-col sm:flex-row gap-4">
                            {['ja', 'nee', 'onbekend'].map(opt => (
                              <button key={'spouwAanwezig'+opt} onClick={() => handleAnswer('spouwAanwezig', opt)} className={`flex-1 py-4 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.spouwAanwezig === opt ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>

                        {answers.spouwAanwezig === 'ja' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-8 overflow-hidden">
                            <div className="flex flex-col gap-4">
                              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Is de spouw 4 cm of breder?</label>
                              <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={() => handleAnswer('spouwBreedte', '>= 4cm')} className={`flex-1 py-4 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.spouwBreedte === '>= 4cm' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Ja (≥ 4cm)</button>
                                <button onClick={() => handleAnswer('spouwBreedte', '< 4cm')} className={`flex-1 py-4 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.spouwBreedte === '< 4cm' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Nee (&lt; 4cm)</button>
                              </div>
                            </div>
                            
                            <div className="flex flex-col gap-4">
                              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Is er sprake van spouwvervuiling (bijv. cement of UF-schuim)?</label>
                              <div className="flex flex-col sm:flex-row gap-4">
                                {['ja', 'nee'].map(opt => (
                                  <button key={'spouwVervuiling'+opt} onClick={() => handleAnswer('spouwVervuiling', opt)} className={`flex-1 py-4 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.spouwVervuiling === opt ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}

                  {step.type === 'kruipruimte' && (
                    <div className="flex flex-col gap-10">
                      <div>
                        <h2 className="text-4xl font-light text-[#121212] mb-4" style={{fontFamily: 'Georgia, serif'}}>Inspectie Kruipruimte.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest leading-relaxed max-w-md">Beoordeel de kruipruimte voor vloer- of bodemisolatie.</p>
                      </div>

                      <div className="flex flex-col gap-8">
                        <div className="flex flex-col gap-4">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Is er een kruipluik groter dan 40x40cm?</label>
                          <div className="flex flex-col sm:flex-row gap-4">
                            <button onClick={() => { handleAnswer('kruipruimteLuik', 'ja'); handleAnswer('kruipruimteAanwezig', 'ja'); }} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteLuik === 'ja' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Ja</button>
                            <button onClick={() => { handleAnswer('kruipruimteLuik', 'nee'); handleAnswer('kruipruimteAanwezig', 'ja'); }} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteLuik === 'nee' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Nee (Te klein / Geen luik)</button>
                            <button onClick={() => { handleAnswer('kruipruimteAanwezig', 'nee'); handleAnswer('kruipruimteLuik', 'geen_kruipruimte'); }} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteAanwezig === 'nee' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Helemaal geen kruipruimte</button>
                          </div>
                        </div>

                        {answers.kruipruimteAanwezig === 'ja' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-8 overflow-hidden">
                            <div className="flex flex-col gap-4">
                              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Hoogte vanaf de bodem tot de onderkant vloer?</label>
                              <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={() => handleAnswer('kruipruimteHoogte', '>= 45cm')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteHoogte === '>= 45cm' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>≥ 45cm</button>
                                <button onClick={() => handleAnswer('kruipruimteHoogte', '30-45cm')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteHoogte === '30-45cm' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>30 - 45cm</button>
                                <button onClick={() => handleAnswer('kruipruimteHoogte', '< 30cm')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteHoogte === '< 30cm' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>&lt; 30cm</button>
                              </div>
                            </div>

                            <div className="flex flex-col gap-4">
                              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Materiaal van de begane grond vloer?</label>
                              <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={() => handleAnswer('kruipruimteVloer', 'beton')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteVloer === 'beton' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Beton</button>
                                <button onClick={() => handleAnswer('kruipruimteVloer', 'hout')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteVloer === 'hout' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Hout</button>
                              </div>
                            </div>

                            <div className="flex flex-col gap-4">
                              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C7E6A]">Conditie van de kruipruimte bodem?</label>
                              <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={() => handleAnswer('kruipruimteVocht', 'droog')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteVocht === 'droog' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Droog (Zand)</button>
                                <button onClick={() => handleAnswer('kruipruimteVocht', 'vochtig')} className={`flex-1 py-4 px-2 border border-black/10 rounded-none transition-colors text-[10px] font-bold uppercase tracking-[0.2em] ${answers.kruipruimteVocht === 'vochtig' ? 'bg-[#121212] text-white' : 'bg-white text-black/50 hover:bg-black/5'}`}>Vochtig / Plassen water</button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}

                  {step.type === 'inmeten' && (
                    <div className="flex flex-col gap-8">
                      <div className="mb-4">
                        <h2 className="text-4xl font-light text-[#121212] mb-3" style={{fontFamily: 'Georgia, serif'}}>Advies & Inmeten.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest">Selecteer de gewenste maatregelen op basis van het advies.</p>
                      </div>

                      <div className="flex flex-col gap-10">
                        {(['recommended', 'possible', 'not_possible'] as const).map(statusGroup => {
                          const matchedOptions = Object.values(INSULATION_OPTIONS).filter(opt => adviceTree[opt.id].status === statusGroup);
                          
                          if (matchedOptions.length === 0) return null;

                          return (
                            <div key={statusGroup} className="flex flex-col gap-6">
                               {statusGroup === 'recommended' && <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A] border-b border-black/5 pb-2">Geadviseerde Oplossingen</h3>}
                               {statusGroup === 'possible' && <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A] border-b border-black/5 pb-2">Overige Mogelijkheden</h3>}
                               {statusGroup === 'not_possible' && <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A] border-b border-black/5 pb-2">Technisch Niet Haalbaar</h3>}

                               <div className="flex flex-col gap-4">
                                 {matchedOptions.map(opt => {
                                   const adv = adviceTree[opt.id];
                                   const isSelected = selections[opt.id].selected;
                                   const Icon = opt.icon;
                                   const isDisabled = adv.status === 'not_possible';

                                   return (
                                     <div key={opt.id} className={`border ${isSelected ? 'border-[#121212]' : 'border-black/10'} p-6 transition-colors ${isDisabled ? 'opacity-50 grayscale bg-black/5' : 'bg-white'}`}>
                                       <div className="flex items-start justify-between mb-4">
                                         <div className="flex items-center gap-3">
                                           <button 
                                             onClick={() => handleSelectionToggle(opt.id, adv.recommendedMaterialId)} 
                                             disabled={isDisabled}
                                             className={`flex-shrink-0 w-6 h-6 rounded-none border flex items-center justify-center transition-all ${isSelected ? 'bg-[#121212] border-[#121212]' : 'bg-white border-black/20 hover:border-black'} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                           >
                                             {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                                           </button>
                                           <div>
                                             <h3 className="text-xl font-light text-[#121212] flex items-center gap-2" style={{fontFamily: 'Georgia, serif'}}>
                                               <Icon className="w-4 h-4 opacity-40" />
                                               {opt.name}
                                             </h3>
                                           </div>
                                         </div>
                                         {!isDisabled && (
                                           <div className="text-right">
                                             <p className="text-sm font-mono text-[#121212]">v.a. €{opt.materials[0].pricePerM2} <span className="opacity-50 text-[10px] uppercase tracking-widest font-sans">/ m²</span></p>
                                           </div>
                                         )}
                                       </div>
                                       
                                       {isDisabled && (
                                         <div className="mt-4 p-4 border-l-2 border-red-500 bg-red-50/50">
                                           <span className="block text-[10px] font-bold uppercase tracking-[0.2em] mb-1 text-red-800">Technisch oordeel</span>
                                           <p className="text-[12px] opacity-80 font-serif text-red-900 leading-relaxed">{adv.reason}</p>
                                         </div>
                                       )}

                                       {!isDisabled && (
                                         <div className={`mt-4 p-4 border-l-2 ${adv.status === 'recommended' ? 'border-[#121212] bg-[#F4F2EE]/50' : 'border-black/10 bg-black/[0.02]'}`}>
                                           <span className="block text-[10px] font-bold uppercase tracking-[0.2em] mb-1 opacity-50">{adv.status === 'recommended' ? 'Sterk Aanbevolen' : 'Toelichting'}</span>
                                           <p className="text-[12px] opacity-80 font-serif leading-relaxed">{adv.reason}</p>
                                         </div>
                                       )}

                                       <AnimatePresence>
                                         {isSelected && !isDisabled && (
                                           <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden ml-9">
                                             <div className="pt-4 flex flex-col gap-8 pb-4">
                                               <div className="flex flex-col gap-3">
                                                 <label className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Materiaalkeuze & Oplossing</label>
                                                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                                                   {opt.materials.map(mat => (
                                                     <button 
                                                       key={mat.id}
                                                       onClick={() => handleMaterialChange(opt.id, mat.id)}
                                                       className={`p-4 border text-left flex flex-col gap-2 transition-all ${selections[opt.id].materialId === mat.id ? 'border-[#121212] bg-black/5' : 'border-black/10 hover:border-black/30 bg-white'}`}
                                                     >
                                                       <div className="flex justify-between items-start w-full">
                                                         <span className="font-mono text-sm font-semibold">{mat.name}</span>
                                                         <span className="font-mono text-xs opacity-70">€{mat.pricePerM2}/m²</span>
                                                       </div>
                                                       <span className="font-serif text-[12px] opacity-70 leading-relaxed mt-1">{mat.description}</span>
                                                     </button>
                                                   ))}
                                                 </div>
                                               </div>

                                               <div className="pt-4 border-t border-black/5 flex flex-col sm:flex-row gap-6">
                                                 <div className="w-full sm:w-40">
                                                   <label className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Inmeten (m²)</label>
                                                   <div className="relative">
                                                     <input type="text" value={selections[opt.id].m2} onChange={(e) => handleM2Change(opt.id, e.target.value)} className="w-full pl-4 pr-10 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black font-mono text-sm bg-white" placeholder="0" />
                                                     <span className="absolute right-4 top-3 text-[#121212] font-mono text-sm opacity-50">m²</span>
                                                   </div>
                                                 </div>
                                               </div>
                                             </div>
                                           </motion.div>
                                         )}
                                       </AnimatePresence>
                                     </div>
                                   );
                                 })}
                               </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step.type === 'meerwerk' && (
                    <div className="flex flex-col gap-8">
                      <div className="mb-4">
                        <h2 className="text-4xl font-light text-[#121212] mb-3" style={{fontFamily: 'Georgia, serif'}}>Meerwerk & Upsells.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest">Selecteer extra diensten die nodig zijn voor de uitvoering.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {MEERWERK_OPTIONS.map(opt => {
                          const isSelected = selectedExtras.includes(opt.id);
                          return (
                            <div key={opt.id} className={`flex flex-col border transition-all ${isSelected ? 'border-[#121212] bg-[#F4F2EE]/50' : 'border-black/10 hover:border-black/30 bg-white'}`}>
                              <button
                                onClick={() => {
                                  setSelectedExtras(prev => 
                                    prev.includes(opt.id) ? prev.filter(id => id !== opt.id) : [...prev, opt.id]
                                  );
                                }}
                                className="p-6 text-left flex flex-col gap-2 w-full"
                              >
                                <div className="flex justify-between items-start w-full gap-4">
                                  <span className="font-mono text-sm font-semibold">{opt.name}</span>
                                  <span className="font-mono text-xs opacity-70 whitespace-nowrap">€ {opt.price}{opt.type === 'per_m2' ? '/m²' : ''}</span>
                                </div>
                                {opt.description && (
                                  <span className="font-serif text-[12px] opacity-70 leading-relaxed mt-1">{opt.description}</span>
                                )}
                              </button>
                              {isSelected && opt.type === 'per_m2' && (
                                <div className="px-6 pb-6 pt-2 border-t border-black/5 mt-auto">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#8C7E6A] mb-2 block">Aantal vierkante meters (m²)</label>
                                  <div className="relative">
                                    <input 
                                      type="number" 
                                      placeholder="0" 
                                      value={extraM2[opt.id] || ''}
                                      onChange={(e) => setExtraM2({...extraM2, [opt.id]: e.target.value})}
                                      className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-white"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs opacity-50">m²</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {step.type === 'summary' && (
                    <div className="flex flex-col gap-10">
                      <div className="mb-2">
                        <h2 className="text-4xl font-light text-[#121212] mb-3" style={{fontFamily: 'Georgia, serif'}}>Inspectie Voltooid.</h2>
                        <p className="text-[11px] opacity-60 uppercase tracking-widest">Bekijk het financieel overzicht rechts en bespreek de afspraken.</p>
                      </div>
                      
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <div className="p-8 bg-white border border-black/10">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-6">Samenvatting Maatregelen</p>
                          <div className="space-y-4">
                            {Object.entries(selections).filter(([_, data]) => data.selected).length === 0 ? (
                              <p className="text-sm opacity-50 font-mono">Geen isolatie maatregelen geselecteerd.</p>
                            ) : (
                              Object.entries(selections).filter(([_, data]) => data.selected).map(([key, data]) => {
                                const opt = INSULATION_OPTIONS[key as InsulationType];
                                const mat = opt.materials.find(m => m.id === data.materialId) || opt.materials[0];
                                return (
                                  <div key={key} className="flex justify-between items-center border-b border-black/5 pb-4 last:border-0 last:pb-0">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-mono text-sm">{opt.name}</span>
                                      <span className="font-serif text-[11px] opacity-60 italic">{mat.name}</span>
                                    </div>
                                    <span className="font-mono text-sm">{data.m2 || '0'} m²</span>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                        <div className="p-8 bg-white border border-black/10">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-6">Meerwerk & Diensten</p>
                          <div className="space-y-4">
                            {selectedExtras.length === 0 ? (
                              <p className="text-sm opacity-50 font-mono">Geen meerwerk geselecteerd.</p>
                            ) : (
                              selectedExtras.map((extraId) => {
                                const extra = MEERWERK_OPTIONS.find(e => e.id === extraId);
                                if (!extra) return null;
                                return (
                                  <div key={extra.id} className="flex justify-between items-center border-b border-black/5 pb-4 last:border-0 last:pb-0">
                                    <span className="font-mono text-sm">{extra.name}</span>
                                    <span className="font-mono text-sm opacity-60">
                                      € {extra.type === 'per_m2' 
                                        ? (() => {
                                            const m2Val = parseInt(extraM2[extra.id] || '0');
                                            let cost = m2Val * extra.price;
                                            if (extra.minStartTarief && extra.minM2 && m2Val < extra.minM2 && extra.minStartTarief > cost) {
                                              return extra.minStartTarief;
                                            }
                                            return cost;
                                          })()
                                        : extra.price}
                                    </span>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <div className="p-8 bg-white border border-black/10 flex flex-col gap-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Korting</p>
                          <div className="relative">
                            <input 
                              type="number" 
                              value={discount} 
                              onChange={e => setDiscount(e.target.value)} 
                              placeholder="0.00" 
                              className="w-full pl-10 pr-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50" 
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-xs opacity-50">€</span>
                          </div>
                        </div>

                        <div className="p-8 bg-white border border-black/10 flex flex-col gap-4">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Opmerkingen (Voor op de offerte)</p>
                          <textarea 
                            value={remarks}
                            onChange={e => setRemarks(e.target.value)}
                            placeholder="Typ hier eventuele bijzonderheden voor de uitvoering..."
                            className="w-full px-4 py-3 border border-black/10 rounded-none focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors font-mono text-sm bg-[#F4F2EE]/50 h-[80px] resize-none"
                          />
                        </div>
                      </div>

                      <div className="mt-4 p-8 bg-[#121212] text-white">
                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50 mb-6">De 4 Isoguard Zekerheden</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> Nul Risico</h4>
                            <p className="text-[12px] opacity-70 font-serif leading-relaxed">Geen aanbetaling. U pint achteraf zodra alles naar 100% tevredenheid is opgeleverd.</p>
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> ISDE Ontzorging</h4>
                            <p className="text-[12px] opacity-70 font-serif leading-relaxed">Wij verzorgen de complete subsidieaanvraag gratis via de RVO voor u.</p>
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> Razendsnel</h4>
                            <p className="text-[12px] opacity-70 font-serif leading-relaxed">Uitvoering in 3 tot 5 weken. De klus zelf duurt meestal maar een halve dag.</p>
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400" /> Praktisch</h4>
                            <p className="text-[12px] opacity-70 font-serif leading-relaxed">Enige voorwaarde is 3 aaneengesloten parkeerplekken vrijhouden op de dag zelf.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* Navigation Footer */}
              <div className="mt-auto pt-10 border-t border-black/5 flex justify-between items-center">
                <button 
                  onClick={prevStep} 
                  disabled={currentStep === 0}
                  className="px-6 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#121212] opacity-50 hover:opacity-100 transition-opacity disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  ← Vorige Stap
                </button>
                <button 
                  onClick={nextStep}
                  disabled={currentStep === WIZARD_STEPS.length - 1}
                  className="px-8 py-3 bg-[#121212] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-colors disabled:opacity-0 disabled:pointer-events-none flex items-center gap-2"
                >
                  {currentStep === WIZARD_STEPS.length - 2 ? 'Naar Overzicht →' : 'Volgende Stap →'}
                </button>
              </div>

            </section>
          </div>

          {/* Right Column: Live Quotation & Dashboard */}
          <div className="w-full lg:w-5/12 pb-24 lg:pb-0">
            <div className="sticky top-28 flex flex-col gap-6">
              
              {/* Financial Summary */}
              <section className="bg-[#121212] text-white rounded-[2px] p-8 md:p-10 flex flex-col gap-8 shadow-2xl">
                <div>
                  <div className="flex items-center gap-2 mb-8">
                    <Calculator className="w-4 h-4 text-white/50" />
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">Financieel Overzicht</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex justify-between items-center pb-6 border-b border-white/10">
                      <span className="text-[11px] opacity-60 uppercase tracking-widest">Totale investering</span>
                      <span className="text-2xl" style={{fontFamily: 'Georgia, serif'}}>€{totals.investment.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    
                    <div className="flex justify-between items-center pb-6 border-b border-white/10">
                      <span className="text-[11px] opacity-60 uppercase tracking-widest flex items-center gap-2">
                        ISDE Subsidie 
                        <Info className="w-4 h-4 text-white/30 cursor-help" />
                      </span>
                      <span className="text-2xl text-green-400" style={{fontFamily: 'Georgia, serif'}}>- €{totals.subsidy.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A]">Netto Investering</span>
                      <span className="text-4xl font-light" style={{fontFamily: 'Georgia, serif'}}>
                        €{totals.netInvestment.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-4 mt-4 print:hidden">
                  <button onClick={() => setPrintMode(true)} className="w-full py-4 border border-white/30 hover:bg-white hover:text-black transition-colors text-[10px] uppercase tracking-[0.2em] font-bold rounded-none cursor-pointer">
                    Genereer Offerte Document
                  </button>
                  <p className="text-center text-white/40 text-[9px] uppercase tracking-widest font-medium">
                    Opent afdrukweergave (PDF)
                  </p>
                </div>
              </section>

              {/* ROI & Savings */}
              <section className="bg-white border border-black/5 rounded-[2px] p-8 md:p-10 shadow-sm">
                <div className="flex items-center gap-2 mb-8">
                  <TrendingDown className="w-4 h-4 text-[#8C7E6A]" />
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8C7E6A]">Rendement & Besparing</h2>
                </div>

                <div className="grid grid-cols-2 gap-x-8 mb-10 border-b border-black/5 pb-10">
                  <div className="flex flex-col gap-2 border-l-2 border-[#121212] pl-4">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Besparing/jr</span>
                    <span className="text-3xl font-light text-[#121212] flex items-baseline gap-1" style={{fontFamily: 'Georgia, serif'}}>
                      €{Math.round(totals.savingsEuro).toLocaleString('nl-NL')}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 border-l-2 border-black/10 pl-4">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.2em] opacity-50">Terugverdientijd</span>
                    <span className="text-3xl font-light text-[#121212] flex items-baseline gap-1" style={{fontFamily: 'Georgia, serif'}}>
                      {totals.paybackPeriod > 0 ? totals.paybackPeriod.toFixed(1) : '-'} <span className="text-sm tracking-widest uppercase opacity-50 font-sans ml-1">jr</span>
                    </span>
                  </div>
                </div>

                <div className="bg-[#F4F2EE] border border-black/5 rounded-none p-6 flex gap-4">
                  <div className="mt-0.5">
                    <Leaf className="w-4 h-4 text-green-700" />
                  </div>
                  <div>
                    <h4 className="text-[11px] uppercase tracking-widest font-bold text-[#121212]">Milieu Impact</h4>
                    <p className="text-[13px] text-black/70 mt-2 leading-relaxed font-serif">
                      Met deze maatregelen bespaart u naar schatting <strong>{totals.savingsM3.toLocaleString('nl-NL')} m³ gas</strong> per jaar.
                    </p>
                    <p className="text-[10px] uppercase tracking-widest opacity-40 mt-4 font-medium">
                      Berekend met gasprijs €{GAS_PRICE}/m³
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-black/5 pt-8">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-4">Directe Voordelen</h4>
                  <ul className="space-y-3 font-serif text-[12px] opacity-80">
                    {selections.vloer?.selected && (
                      <li className="flex items-start gap-2">
                        <Thermometer className="w-4 h-4 text-green-700 flex-shrink-0" />
                        <span>Vloer voelt 2-4°C warmer aan, geen koude voeten.</span>
                      </li>
                    )}
                    {selections.dak?.selected && (
                      <li className="flex items-start gap-2">
                        <Home className="w-4 h-4 text-green-700 flex-shrink-0" />
                        <span>Constantere temperatuur, blijft koeler in de zomer.</span>
                      </li>
                    )}
                    {selections.spouwmuur?.selected && (
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-green-700 flex-shrink-0" />
                        <span>Geen koude muren meer, betere geluidsisolatie.</span>
                      </li>
                    )}
                    {totals.savingsM3 > 0 && (
                      <li className="flex items-start gap-2">
                        <TrendingDown className="w-4 h-4 text-green-700 flex-shrink-0" />
                        <span>Tot wel 30% daling in energiekosten.</span>
                      </li>
                    )}
                  </ul>
                </div>
              </section>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
