import type { Category, Occasion, Season, Style, Weather } from './types.ts'

/** Uzbek display labels. Stored enum values stay English, so saved wardrobes keep working. */

export const CATEGORY_LABEL: Record<Category, string> = {
  Top: 'Ustki qism',
  Bottom: 'Pastki qism',
  Shoes: 'Poyabzal',
  Outerwear: 'Tashqi kiyim',
  Accessory: 'Aksessuar',
}

export const STYLE_LABEL: Record<Style, string> = {
  Casual: 'Kundalik',
  Streetwear: 'Stritstayl',
  'Smart Casual': 'Yarim rasmiy',
  Formal: 'Rasmiy',
  Sport: 'Sport',
}

export const SEASON_LABEL: Record<Season, string> = {
  All: 'Yil davomida',
  Summer: 'Yoz',
  Winter: 'Qish',
  'Spring/Fall': 'Bahor / kuz',
}

export const OCCASION_LABEL: Record<Occasion, string> = {
  'Everyday Casual': 'Har kuni',
  'Office/Work': 'Ish / ofis',
  'Date Night': 'Uchrashuv oqshomi',
  'Evening Out': 'Kechki chiqish',
  'Sport/Gym': 'Sport zal',
}

export const WEATHER_LABEL: Record<Weather, string> = {
  Warm: 'Issiq',
  Mild: 'Mo‘tadil',
  Cold: 'Sovuq',
}
