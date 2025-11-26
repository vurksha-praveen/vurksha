// Frontend unit utilities for dynamic unit options and display

// Normalize category similar to backend
export const normalizeCategory = (v) => {
  const x = (v || '').toString().trim().toLowerCase();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  return x;
};

const normalizeUnitTypeValue = (value) => {
  const unit = (value || '').toString().trim().toLowerCase();
  if (!unit) return '';
  if (['kg', 'kgs', 'kilogram', 'kilograms'].includes(unit)) return 'kg';
  if (['g', 'gram', 'grams'].includes(unit)) return 'gram';
  if (['liter', 'litre', 'liters', 'litres', 'lt'].includes(unit)) return 'liter';
  if (unit === 'ml' || unit === 'milliliter' || unit === 'millilitre') return 'ml';
  if (unit === 'dozen') return 'dozen';
  if (unit === 'bunch' || unit === 'bunches') return 'bunch';
  if (['pack', 'packet', 'packs', 'packets'].includes(unit)) return 'pack';
  if (['piece', 'pieces', 'unit', 'units'].includes(unit)) return 'unit';
  return unit;
};

const inferUnitTypeFromLabel = (label) => {
  const x = (label || '').toString().trim().toLowerCase();
  if (!x) return '';
  if (x.includes('kg') || x.includes('g ')) return x.includes('kg') ? 'kg' : 'gram';
  if (x.includes('ml')) return 'ml';
  if (x.includes('l')) return 'liter';
  if (x.includes('dozen')) return 'dozen';
  if (x.includes('bunch')) return 'bunch';
  if (x.includes('pack')) return 'pack';
  if (x.includes('piece') || x.includes('unit')) return 'unit';
  return '';
};

// Parse a unit option label into a multiplier relative to canonical base
// - For weight: canonical base is 1kg
// - For volume: canonical base is 1L
// - For dozen: canonical base is 1 dozen
// - For unit/pack/bunch: canonical base is 1 unit/pack/bunch
export function parseUnitToMultiplier(optionLabel, unitType) {
  const label = (optionLabel || '').toLowerCase().trim();
  if (!label) return 1;

  if (unitType === 'kg' || unitType === 'gram') {
    // accept patterns like '250g', '500 g', '1kg', '2 kg'
    const match = label.match(/([\d\.\/\s]+)\s*(g|kg)/);
    if (match) {
      const qtyRaw = match[1].trim();
      const unit = match[2];
      // support fractions like '1/2'
      const qty = qtyRaw.includes('/') ? (qtyRaw.split('/').reduce((a,b)=> Number(a)/Number(b))) : Number(qtyRaw);
      if (unit === 'kg') return qty;
      if (unit === 'g') return qty / 1000;
    }
    // fallback: numbers only imply kg
    const n = Number(label.replace(/[^0-9\.]/g, ''));
    return isNaN(n) ? 1 : n;
  }

  if (unitType === 'liter' || unitType === 'ml') {
    const match = label.match(/([\d\.\/\s]+)\s*(ml|l|lt|liter|litre)/);
    if (match) {
      const qtyRaw = match[1].trim();
      const unit = match[2];
      const qty = qtyRaw.includes('/') ? (qtyRaw.split('/').reduce((a,b)=> Number(a)/Number(b))) : Number(qtyRaw);
      if (unit === 'ml') return qty / 1000;
      return qty; // l/L
    }
    const n = Number(label.replace(/[^0-9\.]/g, ''));
    return isNaN(n) ? 1 : n;
  }

  if (unitType === 'dozen') {
    // handle '1/2 dozen', '1 dozen', '2 dozen'
    if (label.includes('1/2')) return 0.5;
    const n = Number(label.replace(/[^0-9\.]/g, ''));
    return isNaN(n) ? 1 : n;
  }

  // bunch, pack, unit: try to extract leading number, default 1
  const n = Number(label.replace(/[^0-9\.]/g, ''));
  return isNaN(n) || n === 0 ? 1 : n;
}

// Frontend inference when backend doesn't provide unit metadata
function inferDefaultsByCategoryName(category, name = '') {
  const c = normalizeCategory(category);
  const n = (name || '').toLowerCase();
  if (c === 'dairy' || n.includes('milk') || n.includes('curd')) {
    return { unitType: 'liter', unitOptions: ['500ml', '1L', '2L'] };
  }
  if (n.includes('egg') || n.includes('banana')) {
    return { unitType: 'dozen', unitOptions: ['1/2 dozen', '1 dozen', '2 dozen'] };
  }
  if (n.includes('oil') || n.includes('honey')) {
    return { unitType: 'liter', unitOptions: ['250ml', '500ml', '1L'] };
  }
  if (n.includes('ghee')) {
    return { unitType: 'ml', unitOptions: ['250ml', '500ml', '1L'] };
  }
  if (n.includes('cauliflower') || n.includes('cabbage')) {
    return { unitType: 'piece', unitOptions: ['1 piece', '2 pieces', '4 pieces'] };
  }
  if (c === 'leafy') {
    return { unitType: 'bunch', unitOptions: ['1 bunch', '2 bunches', '1 pack'] };
  }
  // default to weight for fruits/vegetables and others
  return { unitType: 'kg', unitOptions: ['250g', '500g', '1kg', '2kg'] };
}

export function getUnitOptions(product) {
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  let unitType = normalizeUnitTypeValue(product?.unitType) || normalizeUnitTypeValue(product?.unit);
  let rawOptions = Array.isArray(product?.unitOptions) ? product.unitOptions.filter(Boolean) : [];

  if (rawOptions.length === 0 && variants.length > 0) {
    rawOptions = variants.map(v => v?.weight).filter(Boolean);
  }

  if (!unitType && rawOptions.length) {
    for (const label of rawOptions) {
      const inferred = inferUnitTypeFromLabel(label);
      if (inferred) {
        unitType = inferred;
        break;
      }
    }
  }

  if (!unitType || rawOptions.length === 0) {
    const inferred = inferDefaultsByCategoryName(product?.category, product?.name);
    unitType = unitType || inferred.unitType;
    if (rawOptions.length === 0) rawOptions = inferred.unitOptions;
  }

  if (!unitType) unitType = 'kg';
  if (!rawOptions || rawOptions.length === 0) rawOptions = defaultOptionsFor(unitType);

  const basePrice = Number(product?.basePrice || product?.price || 0);
  const variantPriceMap = new Map();
  variants.forEach((variant) => {
    if (variant?.weight) {
      variantPriceMap.set(variant.weight, Number(variant.price) || 0);
    }
  });

  const uniqueOptions = [...new Set(rawOptions.filter(Boolean))];

  return uniqueOptions.map((label) => {
    const variantPrice = variantPriceMap.get(label);
    let multiplier = null;
    if (variantPrice && basePrice > 0) {
      multiplier = Number((variantPrice / basePrice).toFixed(4));
    }
    if (!multiplier || multiplier <= 0) {
      multiplier = parseUnitToMultiplier(label, unitType);
    }
    if (!multiplier || multiplier <= 0) multiplier = 1;
    return { label, priceMultiplier: multiplier };
  });
}

export function defaultOptionsFor(unitType) {
  switch (unitType) {
    case 'liter':
    case 'ml':
      return ['100ml', '200ml', '250ml', '500ml', '750ml', '1L', '2L'];
    case 'dozen':
      return ['1/2 dozen', '1 dozen', '2 dozen'];
    case 'bunch':
      return ['1 bunch', '2 bunches'];
    case 'pack':
      return ['1 pack', '2 packs'];
    case 'unit':
      return ['1 unit', '2 units', '4 units'];
    case 'piece':
      return ['1 piece', '2 pieces', '4 pieces'];
    case 'kg':
    case 'gram':
    default:
      return ['100g', '200g', '250g', '500g', '1kg', '2kg'];
  }
}

export function formatUnitDisplay(value, unitType) {
  if (unitType === 'kg' || unitType === 'gram') {
    if (value >= 1) return `${value.toFixed(value % 1 ? 2 : 0)} kg`;
    const grams = Math.round(value * 1000);
    return `${grams} g`;
  }
  if (unitType === 'liter' || unitType === 'ml') {
    if (value >= 1) return `${value.toFixed(value % 1 ? 2 : 0)} L`;
    const ml = Math.round(value * 1000);
    return `${ml} ml`;
  }
  if (unitType === 'dozen') {
    // keep dozen invariant
    return `${value} ${value === 1 ? 'dozen' : 'dozen'}`;
  }
  return `${value} ${unitType || ''}`.trim();
}
