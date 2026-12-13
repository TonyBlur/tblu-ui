import fs from 'node:fs';
import path from 'node:path';
const source = path.resolve('next/src/dom');
const forbidden = /\.bookmark-card|#sidebar\b|#app\b|\[data-action|from ['"]\.\/i18n/;
for(const file of fs.readdirSync(source)) {
  if(!/\.(css|m?js)$/.test(file))continue;
  if(forbidden.test(fs.readFileSync(path.join(source,file),'utf8')))throw new Error(`Application-specific selector or dependency in ${file}`);
}
for(const required of ['LICENSE','next/licenses/Lucide-LICENSE','next/licenses/Geist-OFL','next/licenses/CalSans-OFL','THIRD_PARTY_NOTICES.md','DESIGN_SYSTEM.md','docs/COVERAGE.md','docs/API.md','docs/RELEASES.md'])if(!fs.existsSync(required))throw new Error(`Missing ${required}`);
const version=JSON.parse(fs.readFileSync('next/package.json','utf8')).version;
if(version.startsWith('0.')&&!version.includes('-'))throw new Error('New pre-1.0 package versions must use an alpha/beta/rc suffix');
console.log('UI contract: generic components, licensed assets and documented design rules');
for (const obsolete of ['src','demo','licenses','vite.config.mjs']) {
  if (fs.existsSync(obsolete)) throw new Error('Obsolete UI entry point: ' + obsolete);
}
