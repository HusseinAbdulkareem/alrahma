/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // نفس هوية الموقع (الأزرق 60% / الكحلي 30% / الأحمر 10%)
      colors: {
        background: "#F6F9FD",
        foreground: "#141C34",
        card: "#FFFFFF",
        primary: { DEFAULT: "#1F4FB7", foreground: "#FFFFFF" },
        secondary: { DEFAULT: "#14265D", foreground: "#FFFFFF" },
        muted: { DEFAULT: "#EBF0FA", foreground: "#5A6A8C" },
        accent: "#E7EDF9",
        highlight: "#C52635",
        destructive: "#AD1F1F",
        success: "#116940",
        warning: "#7F4605",
        border: "#D6DFF0",
        input: "#95A2BB",
      },
      // الخط Cairo: كل وزن بعائلة خط مستقلة لأن RN ما يختار الوزن من الاسم
      fontFamily: {
        cairo: ["Cairo_400Regular"],
        "cairo-medium": ["Cairo_600SemiBold"],
        "cairo-bold": ["Cairo_700Bold"],
      },
      borderRadius: { xl: 12, "2xl": 16, "3xl": 24 },
    },
  },
  plugins: [],
};
