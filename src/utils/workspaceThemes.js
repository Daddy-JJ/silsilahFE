export const WORKSPACE_THEME_STORAGE_KEY = 'silsilah_workspace_theme';

export const WORKSPACE_THEMES = {
  daylight: {
    id: 'daylight',
    label: 'Biru Cerah',
    shortDesc: 'Bersih, terang & segar di mata',
    swatchBg: '#F8FAFC',
    swatchAccent: '#0369A1',
    canvasBg: '#F8FAFC',
    gridVariant: 'dots',
    gridGap: 24,
    gridSize: 1.5,
    gridColor: '#CBD5E1',
    accent: '#0369A1',
    minimapMask: 'rgba(3, 105, 161, 0.14)',
    minimapBg: '#FFFFFF',
  },
  botanical: {
    id: 'botanical',
    label: 'Botani Sejuk',
    shortDesc: 'Hijau sage lembut & teduh',
    swatchBg: '#F3F8F5',
    swatchAccent: '#047857',
    canvasBg: '#F3F8F5',
    gridVariant: 'dots',
    gridGap: 24,
    gridSize: 1.5,
    gridColor: '#B7D4C2',
    accent: '#047857',
    minimapMask: 'rgba(4, 120, 87, 0.14)',
    minimapBg: '#FFFFFF',
  },
  ivory: {
    id: 'ivory',
    label: 'Gading Hangat',
    shortDesc: 'Krem terang hangat keluarga',
    swatchBg: '#FFFDF7',
    swatchAccent: '#B95629',
    canvasBg: '#FFFDF7',
    gridVariant: 'dots',
    gridGap: 24,
    gridSize: 1.5,
    gridColor: '#DFCFB8',
    accent: '#B95629',
    minimapMask: 'rgba(185, 86, 41, 0.14)',
    minimapBg: '#FFFFFF',
  },
};

export const WORKSPACE_THEME_LIST = [
  WORKSPACE_THEMES.daylight,
  WORKSPACE_THEMES.botanical,
  WORKSPACE_THEMES.ivory,
];

export function getSavedWorkspaceTheme() {
  if (typeof window === 'undefined') return 'daylight';
  try {
    const saved = window.localStorage.getItem(WORKSPACE_THEME_STORAGE_KEY);
    if (saved && Object.prototype.hasOwnProperty.call(WORKSPACE_THEMES, saved)) {
      return saved;
    }
  } catch {
    // Abaikan jika penyimpanan browser tidak tersedia
  }
  return 'daylight';
}

export function saveWorkspaceTheme(themeId) {
  if (typeof window === 'undefined') return;
  try {
    if (Object.prototype.hasOwnProperty.call(WORKSPACE_THEMES, themeId)) {
      window.localStorage.setItem(WORKSPACE_THEME_STORAGE_KEY, themeId);
    }
  } catch {
    // Abaikan jika penyimpanan browser diblokir
  }
}
