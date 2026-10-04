export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryLight: string;
  onPrimary: string;
  success: string;
};

export const lightColors: ThemeColors = {
  background: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceElevated: "#F9FAFB",
  border: "#E5E7EB",
  text: "#111827",
  textSecondary: "#6B7280",
  primary: "#6D28D9",
  primaryLight: "#8B5CF6",
  onPrimary: "#FFFFFF",
  success: "#16A34A",
};

export const darkColors: ThemeColors = {
  background: "#131019",
  surface: "#1E1A26",
  surfaceElevated: "#252030",
  border: "#332D40",
  text: "#F3F1F7",
  textSecondary: "#A29DB0",
  // Roxo "quente" (puxado para o magenta): os tons anteriores
  // (#9061F9 / #A78BFA) eram violeta-azulados e pareciam azul no fundo escuro
  primary: "#9333EA",
  primaryLight: "#A855F7",
  onPrimary: "#FFFFFF",
  success: "#4ADE80",
};