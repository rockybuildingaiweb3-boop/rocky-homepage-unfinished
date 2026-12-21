import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { ICON_REGISTRY } from './src/components/skills/iconResolver';

// Filter the package's public JSON before Vite turns it into a browser module.
// Use the same keys as the runtime resolver, including any future registry additions.
function skillMarks(): Plugin {
  return {
    name: 'portfolio-skill-marks',
    enforce: 'pre',
    transform(source, id) {
      if (!id.endsWith('/tech-stack-icons/icons.json')) return;
      const catalog = JSON.parse(source);
      const marks: Record<string, { svg: { dark: string } }> = {};
      for (const { icon } of Object.values(ICON_REGISTRY)) {
        if (icon.source !== 'tech-stack-icons') continue;
        const dark = catalog[icon.key]?.svg?.dark;
        if (!dark?.includes('<svg')) this.error(`Missing dark SVG for ${icon.key}`);
        marks[icon.key] = { svg: { dark } };
      }
      return { code: JSON.stringify(marks), map: null };
    },
  };
}

export default defineConfig({
  plugins: [skillMarks(), react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
