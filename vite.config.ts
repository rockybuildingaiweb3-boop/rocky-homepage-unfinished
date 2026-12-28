import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { ICON_REGISTRY } from './src/components/skills/iconResolver';

// Filter the package's public JSON before Vite turns it into a browser module.
// Use the same keys as the runtime resolver, including any future registry additions.
function skillMarks(): Plugin {
  // Give the index the URLs of heavy marks, never the full SVG catalogue.
  const external: Record<string, string> = {};
  const catalog = createRequire(import.meta.url)('tech-stack-icons/icons.json');
  for (const { id, icon } of Object.values(ICON_REGISTRY)) {
    if (icon.source !== 'tech-stack-icons') continue;
    const dark = catalog[icon.key]?.svg?.dark;
    if (dark?.length > 32_768) {
      const digest = createHash('sha256').update(dark).digest('hex').slice(0, 12);
      external[id] = `/assets/${icon.key}-${digest}.svg`;
    }
  }
  let build = false;
  return {
    config(_, env) {
      return { define: { __EXTERNAL_MARKS__: JSON.stringify(env.command === 'build' ? external : {}) } };
    },
    configResolved(config) { build = config.command === 'build'; },
    name: 'portfolio-skill-marks',
    enforce: 'pre',
    transform(_source, id) {
      if (!id.endsWith('/tech-stack-icons/icons.json')) return;
      const marks: Record<string, { svg: { dark: string } }> = {};
      for (const { id, icon } of Object.values(ICON_REGISTRY)) {
        if (icon.source !== 'tech-stack-icons' || marks[icon.key]) continue;
        const dark = catalog[icon.key]?.svg?.dark;
        if (!dark?.includes('<svg')) this.error(`Missing dark SVG for ${icon.key}`);
        // A single complex vector can outweigh every other mark combined.
        // Preserve its exact source and let the browser cache it separately.
        if (build && external[id]) {
          this.emitFile({ type: 'asset', fileName: external[id].slice(1), source: dark });
          marks[icon.key] = { svg: { dark: external[id] } };
        } else marks[icon.key] = { svg: { dark } };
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
