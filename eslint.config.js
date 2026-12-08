import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // ملفات shadcn/ui والـ Context/Theme تصدّر مكوّناً مع hook أو ثابت في الملف نفسه،
    // وهذا لا يؤثر إلا في hot reload أثناء التطوير، فيُعطَّل التحذير لهذه الملفات فقط
    files: [
      'src/components/ui/**',
      'src/components/layout/theme-provider.jsx',
      'src/hooks/Context.jsx',
    ],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
