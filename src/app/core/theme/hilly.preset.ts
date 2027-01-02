import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Tema de HillyStore con los colores del logo: negro, blanco y rosa #fdc5c7.
 * - Claro: botones negros con texto blanco.
 * - Oscuro: botones rosa con texto negro.
 * El rosa es muy claro para escribir con él o poner blanco encima: siempre lleva texto negro.
 */
export const HillyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fff0f0',
      100: '#ffe3e4',
      200: '#fdd9da',
      300: '#fdc5c7',
      400: '#f4a3a8',
      500: '#e07f87',
      600: '#b9545f',
      700: '#94404a',
      800: '#6f3038',
      900: '#4b2026',
      950: '#2b2123',
    },
    colorScheme: {
      light: {
        primary: {
          color: '#0b0b0c',
          contrastColor: '#ffffff',
          hoverColor: '{surface.700}',
          activeColor: '{surface.600}',
        },
        surface: {
          0: '#ffffff',
          50: '#faf7f7',
          100: '#f4f1f1',
          200: '#e9dede',
          300: '#d3c4c6',
          400: '#a99c9e',
          500: '#7d7173',
          600: '#574f51',
          700: '#3d3335',
          800: '#272022',
          900: '#0b0b0c',
          950: '#0b0b0c',
        },
      },
      dark: {
        primary: {
          color: '{primary.300}',
          contrastColor: '#0b0b0c',
          hoverColor: '{primary.200}',
          activeColor: '{primary.100}',
        },
        surface: {
          0: '#ffffff',
          50: '#fbf3f3',
          100: '#efe3e4',
          200: '#e0d3d5',
          300: '#cbbfc1',
          400: '#a99c9e',
          500: '#85777a',
          600: '#57494c',
          700: '#3d3335',
          800: '#272022',
          900: '#171314',
          950: '#0e0b0c',
        },
      },
    },
  },
  components: {
    drawer: {
      colorScheme: {
        light: { root: { background: '{surface.0}' } },
        dark: { root: { background: '{surface.900}' } },
      },
    },
  },
});
