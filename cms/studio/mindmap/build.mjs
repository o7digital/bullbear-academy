import {build} from 'esbuild';
await build({entryPoints:[new URL('./entry.tsx',import.meta.url).pathname],outdir:new URL('../public/',import.meta.url).pathname,entryNames:'mindmap',bundle:true,format:'esm',target:'es2022',minify:true,legalComments:'eof',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
