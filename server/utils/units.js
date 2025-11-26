// Unit utilities: default assignment, normalization, and validation

const normalizeCategory = (v) => {
  const x = (v || '').toString().trim().toLowerCase();
  if (!x) return '';
  if (['leafy', 'leafy greens', 'leafy-greens', 'leafygreens'].includes(x)) return 'leafy';
  if (['veg', 'vegetable', 'vegetables'].includes(x)) return 'vegetables';
  if (['fruit', 'fruits'].includes(x)) return 'fruits';
  if (['dairy', 'diary', 'milk'].includes(x)) return 'dairy';
  if (['combo', 'combos', 'comboes'].includes(x)) return 'combo';
  return x;
};

// Map category/name to sensible default unit options
function assignDefaultUnits(category, name = '') {
  const c = normalizeCategory(category);
  const n = (name || '').toLowerCase();

  if (c === 'dairy' || n.includes('milk') || n.includes('curd')) {
    return { unitType: 'liter', unitDisplay: '₹/L', unitOptions: ['500ml', '1L', '2L'] };
  }
  if (c === 'fruits' || c === 'vegetables' || n.includes('onion') || n.includes('rice')) {
    return { unitType: 'kg', unitDisplay: '₹/kg', unitOptions: ['250g', '500g', '1kg', '2kg'] };
  }
  if (n.includes('egg') || n.includes('banana')) {
    return { unitType: 'dozen', unitDisplay: '₹/dozen', unitOptions: ['1/2 dozen', '1 dozen', '2 dozen'] };
  }
  if (n.includes('oil') || n.includes('honey')) {
    return { unitType: 'liter', unitDisplay: '₹/L', unitOptions: ['250ml', '500ml', '1L'] };
  }
  if (n.includes('ghee')) {
    return { unitType: 'ml', unitDisplay: '₹/ml', unitOptions: ['250ml', '500ml', '1L'] };
  }
  if (n.includes('cauliflower') || n.includes('cabbage')) {
    return { unitType: 'piece', unitDisplay: '₹/piece', unitOptions: ['1 piece', '2 pieces', '4 pieces'] };
  }
  if (c === 'leafy') {
    return { unitType: 'bunch', unitDisplay: '₹/bunch', unitOptions: ['1 bunch', '2 bunches', '1 pack'] };
  }
  return { unitType: 'unit', unitDisplay: '₹/unit', unitOptions: ['1 unit'] };
}

// Basic validation to prevent illogical combinations
function validateUnits({ unitType, unitOptions }) {
  const allowed = ['kg', 'gram', 'liter', 'ml', 'dozen', 'bunch', 'pack', 'unit'];
  if (unitType && !allowed.includes(unitType)) {
    return { valid: false, error: `Invalid unitType: ${unitType}` };
  }
  if (Array.isArray(unitOptions)) {
    for (const opt of unitOptions) {
      if (typeof opt !== 'string' || !opt.trim()) {
        return { valid: false, error: 'unitOptions must be non-empty strings' };
      }
    }
  }
  return { valid: true };
}

function ensureUnits(productLike) {
  const next = { ...productLike };
  if (!next.unitType || !Array.isArray(next.unitOptions) || next.unitOptions.length === 0) {
    const inferred = assignDefaultUnits(next.category, next.name);
    next.unitType = inferred.unitType;
    next.unitDisplay = inferred.unitDisplay;
    next.unitOptions = inferred.unitOptions;
  }
  const { valid, error } = validateUnits(next);
  if (!valid) throw new Error(error);
  return next;
}

module.exports = { assignDefaultUnits, validateUnits, ensureUnits };
