/**
 * Handles image loading errors by replacing the broken image with a fallback
 * @param {Event} e - The error event from the image element
 * @param {string} [fallback='/images/default-placeholder.jpg'] - The fallback image URL
 */
export const handleImageError = (e, fallback = '/images/default-placeholder.jpg') => {
  if (e?.target?.tagName?.toLowerCase() === 'img') {
    e.target.src = fallback;
    e.target.onerror = null; // Prevent infinite loop if fallback also fails
  }
};

/**
 * Gets a fallback image URL based on the image type
 * @param {string} type - The type of image ('offer', 'banner', 'combo', etc.)
 * @returns {string} The fallback image URL
 */
export const getFallbackImage = (type = 'default') => {
  const fallbacks = {
    offer: '/images/offers/default-offer.jpg',
    banner: '/images/banners/default-banner.jpg',
    combo: '/images/combos/default-combo.jpg',
    product: '/images/default-placeholder.jpg',
    default: '/images/default-placeholder.jpg'
  };

  return fallbacks[type] || fallbacks.default;
};

/**
 * Creates an optimized image component with error handling
 * @param {Object} props - Image component props
 * @param {string} props.src - The image source URL
 * @param {string} props.alt - The alt text for the image
 * @param {string} [props.className] - Additional CSS classes
 * @param {string} [props.fallbackType='default'] - Type of fallback image to use
 * @returns {JSX.Element} An img element with error handling
 */
export const ImageWithFallback = ({
  src,
  alt,
  className = '',
  fallbackType = 'default',
  ...rest
}) => {
  const fallback = getFallbackImage(fallbackType);
  
  return (
    <img
      src={src || fallback}
      alt={alt || 'Image not available'}
      className={className}
      onError={(e) => handleImageError(e, fallback)}
      loading="lazy"
      {...rest}
    />
  );
};

const imageUtils = {
  handleImageError,
  getFallbackImage,
  ImageWithFallback
};

export default imageUtils;
