import fs from 'node:fs';
import path from 'node:path';
const source = path.resolve('src');
const forbidden = /\.bookmark-card|\.settings-popover|#sidebar\b|#app\b|\[data-action|from ['"]\.\/i18n|tblu-next|@awesome\.me\/webawesome|\bwa-(?:select|option|switch|color-picker|popup|tooltip|tab|drawer|tree|slider|radio)\b/;
function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) { scan(target); continue; }
    if (!/\.(css|m?js|tsx?)$/.test(entry.name)) continue;
    if (forbidden.test(fs.readFileSync(target, 'utf8'))) throw new Error(`Application-specific selector or dependency in ${path.relative(source, target)}`);
  }
}
scan(source);
for(const required of ['LICENSE','licenses/Lucide-LICENSE','licenses/Geist-OFL','licenses/CalSans-OFL','THIRD_PARTY_NOTICES.md','DESIGN_SYSTEM.md','docs/PACKAGE.md','docs/COVERAGE.md','docs/API.md','docs/RELEASES.md'])if(!fs.existsSync(required))throw new Error(`Missing ${required}`);
const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
if(version.startsWith('0.')&&!/^0\.\d+\.\d+$/.test(version))throw new Error('Pre-1.0 package versions must follow clean SemVer 0.y.z without -rc suffixes');
console.log('UI contract: generic components, licensed assets and documented design rules');
for (const obsolete of ['next','demo','vite.config.mjs']) {
  if (fs.existsSync(obsolete)) throw new Error('Obsolete UI entry point: ' + obsolete);
}
