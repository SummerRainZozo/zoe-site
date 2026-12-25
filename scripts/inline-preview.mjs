import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
const root = resolve('dist');
const output = resolve(process.argv[2] || 'preview.html');
let html = readFileSync(resolve(root,'index.html'),'utf8');
html=html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_,src)=>{
  const js=readFileSync(resolve(root,src.replace(/^\/(zoe-site\/)?/,'')),'utf8').replace(/<\/script/gi,'<\\/script');
  return `<script type="module">\n${js}\n</script>`;
});
html=html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,(_,href)=>{
  const file=resolve(root,href.replace(/^\/(zoe-site\/)?/,''));
  const css=readFileSync(file,'utf8').replace(/url\(("[^"]+"|'[^']+'|[^)]+)\)/g,(_,raw)=>{
    const url=raw.replace(/^['"]|['"]$/g,'');
    if(url.startsWith('data:'))return `url(${url})`;
    const mime=url.endsWith('.woff2')?'font/woff2':'font/woff';
    return `url(data:${mime};base64,${readFileSync(url.startsWith('/')?resolve(root,url.replace(/^\/(zoe-site\/)?/,'')):resolve(dirname(file),url)).toString('base64')})`;
  });
  return `<style>\n${css}\n</style>`;
});
const licenses = ['@fontsource/belleza/LICENSE','react/LICENSE','react-dom/LICENSE','three/LICENSE']
  .map(path => path + '\n' + readFileSync(resolve('node_modules',path), 'utf8')).join('\n\n');
html += '\n<!-- Third-party notices\n' + licenses.replace(/--/g,'- -') + '\n-->\n';
writeFileSync(output,html);
console.log(output);
