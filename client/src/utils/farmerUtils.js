export const getFarmerDisplayName = (farmer, fallback = 'Local Farmer') => {
  if (!farmer) return fallback;

  if (typeof farmer === 'string') {
    const trimmed = farmer.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }

  if (typeof farmer === 'object') {
    const potentialNames = [
      farmer.farmName,
      farmer.name,
      farmer.fullName,
      farmer.ownerName,
      farmer.farmLocation
    ];

    for (const value of potentialNames) {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed.length > 0) {
          return trimmed;
        }
      }
    }
  }

  return fallback;
};

export default getFarmerDisplayName;
