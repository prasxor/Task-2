import { defineConfig } from 'vite';
import nunjucks from 'nunjucks';
import { join } from 'path';
import { existsSync } from 'fs';

// Custom plugin to compile .njk on the fly
function viteNunjucksDevPlugin() {
  return {
    name: 'vite-plugin-nunjucks-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url.endsWith('.njk') || req.url === '/' || req.url.endsWith('.html')) {
          let filename = req.url === '/' ? '/index.njk' : req.url;
          filename = filename.replace(/\.html$/, '.njk').split('?')[0];

          const filepath = join(server.config.root, filename);

          if (existsSync(filepath)) {
            try {
              nunjucks.configure(server.config.root, { noCache: true });
              
              // We must inject Vite's client script into the compiled HTML so auto-reload works
              let html = nunjucks.render(filepath);
              html = await server.transformIndexHtml(req.url, html);

              res.setHeader('Content-Type', 'text/html');
              res.end(html);
              return;
            } catch (err) {
              console.error(err);
            }
          }
        }
        next();
      });
    }
  };
}

export default defineConfig({
  root: './src/templates',
  publicDir: '../../public',
  plugins: [
    viteNunjucksDevPlugin()
  ],
  build: {
    outDir: '../../dist',
    emptyOutDir: true
  }
});