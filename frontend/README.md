# Theme System Files

Yeh files automatic-print-system se extract ki gayi hain - sirf theme/dark-light mode functionality.

## Files Include:

### Components
- `src/components/theme-provider.tsx` - Theme context provider (next-themes wrapper)
- `src/components/ui/animated-theme-toggler.tsx` - Animated theme toggle button with multiple transition variants

### Styling
- `src/app/globals.css` - Theme CSS variables aur global styles
  - Light mode: #FFEDD2 background, #191919 text, #CC0033 primary red
  - Dark mode: #1f1f1f background, #FFEDD2 text, #CC0033 primary red

### Configuration
- `tailwind.config.ts` - Tailwind configuration with theme colors
- `package.json` - Dependencies list

### Utils
- `src/lib/utils.ts` - Utility functions (cn for className merging)

## Theme Features:
- Day/Night mode toggle
- Multiple transition animations: circle, square, triangle, diamond, hexagon, rectangle, star
- View Transition API support
- Smooth animations
- LocalStorage persistence
- CSS variables based theming
