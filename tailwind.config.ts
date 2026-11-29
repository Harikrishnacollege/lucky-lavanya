import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink:'#060912', panel:'#0e1524', line:'#24304a', violet:'#8b5cf6', cyan:'#36d9ff', gold:'#f6b94a' }, boxShadow: { glow:'0 0 45px rgba(139,92,246,.18)' } } }, plugins: [] } satisfies Config;
