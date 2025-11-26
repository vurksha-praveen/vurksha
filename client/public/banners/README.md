# Banner Images

This folder contains banner images for the hero carousel. For optimal performance and responsive design, each banner should have three versions:

## Naming Convention
- `[banner-name]-desktop.webp` - For desktop screens (1200x500px)
- `[banner-name]-tablet.webp` - For tablet screens (800x400px) 
- `[banner-name]-mobile.webp` - For mobile screens (600x300px)

## Example Banner Sets
1. **Fruit Sale Banners**
   - fruit-sale-desktop.webp
   - fruit-sale-tablet.webp
   - fruit-sale-mobile.webp

2. **Dairy Offer Banners**
   - dairy-offer-desktop.webp
   - dairy-offer-tablet.webp
   - dairy-offer-mobile.webp

3. **Vegetable Combo Banners**
   - veg-combo-desktop.webp
   - veg-combo-tablet.webp
   - veg-combo-mobile.webp

## Image Requirements
- **Format**: WebP (for better compression)
- **Quality**: 80-90% to balance file size and quality
- **Text**: Keep text large and readable, especially on mobile
- **Colors**: Use high contrast for text overlay
- **File Size**: Keep under 200KB per image

## Current Implementation
The HeroCarousel component automatically selects the appropriate image based on screen size:
- Desktop (≥1024px): Uses desktop version
- Tablet (640px-1023px): Uses tablet version  
- Mobile (<640px): Uses mobile version

## Fallback
If local banner images are not available, the carousel uses Unsplash images as fallbacks with appropriate sizing parameters.
