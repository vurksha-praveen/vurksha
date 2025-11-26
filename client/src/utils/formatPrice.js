// Format price in Indian Rupees
export const formatPrice = (price) => {
  if (typeof price !== 'number') {
    price = parseFloat(price) || 0;
  }
  return `₹${price.toFixed(2)}`;
};

// Format price without decimals for whole numbers
export const formatPriceSimple = (price) => {
  if (typeof price !== 'number') {
    price = parseFloat(price) || 0;
  }
  return price % 1 === 0 ? `₹${Math.round(price)}` : `₹${price.toFixed(2)}`;
};

// Convert USD to INR (approximate rate)
export const convertToINR = (usdPrice, rate = 83) => {
  return usdPrice * rate;
};

export default formatPrice;
