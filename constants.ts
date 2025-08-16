export const CATEGORY_COLORS = [
  '#00FF85', // Neon Green
  '#1E90FF', // Dodger Blue
  '#FF0099', // Neon Pink
  '#FFD700', // Gold
  '#00FFFF', // Cyan / Aqua
  '#FF4500', // OrangeRed
  '#9400D3', // DarkViolet
  '#32CD32', // LimeGreen
  '#FF1493', // DeepPink
  '#00BFFF', // DeepSkyBlue
  '#ADFF2F', // GreenYellow
  '#FF69B4', // HotPink
];

export const getCategoryColor = (category: string, allCategories: string[]): string => {
  const index = allCategories.indexOf(category);
  return CATEGORY_COLORS[index % CATEGORY_COLORS.length];
};