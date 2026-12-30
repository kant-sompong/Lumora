import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// design/tokens is read-only and stays outside this package. The alias points
// at it directly; nothing is copied.
export const tokenAlias = fileURLToPath(new URL('../../design/tokens', import.meta.url));

export default defineConfig({
  plugins: [
    // SvelteKit 3 takes its config here. SPA fallback for the Tauri webview.
    sveltekit({
      adapter: adapter({
        fallback: 'index.html'
      })
    })
  ],
  resolve: {
    alias: {
      '@tokens': tokenAlias
    }
  }
});
