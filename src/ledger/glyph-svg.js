import {GLYPHS,AI_MARK} from './icons.js';

export const LAYERS=[['f','gl-f'],['gf','gl-gf'],['d','gl-d'],['n','gl-n'],['h','gl-h'],['a','gl-a'],['s','gl-s'],['b','gl-b'],['r','gl-r'],['g','gl-g']];

export const GLYPH_DEFS=`<linearGradient id="bc-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7BEA"/><stop offset=".38" stop-color="#1FB5D6"/><stop offset=".68" stop-color="#F5C13B"/><stop offset="1" stop-color="#EE5A3B"/></linearGradient><linearGradient id="bc-ai-cube" x1="3" y1="7.5" x2="15" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1496DB"/><stop offset="1" stop-color="#123F91"/></linearGradient><linearGradient id="bc-ai-star" x1="13.3" y1="2" x2="21.7" y2="10.4" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F5B544"/><stop offset="1" stop-color="#E97857"/></linearGradient>`;

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function aiMarkSvgString({size=24,stroke=1.6,className='',standalone=false}={}){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 60 60" width="${size}" height="${size}" class="glyph ai-mark ${esc(className)}"><defs>   <radialGradient id="aim-glow" cx="40" cy="42" r="40" gradientUnits="userSpaceOnUse"><stop offset=".66" stop-color="#2F6BFF" stop-opacity=".5"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></radialGradient>   <radialGradient id="aim-b" cx="30" cy="22" r="44" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5A9CFF"/><stop offset=".55" stop-color="#2160F2"/><stop offset="1" stop-color="#0F2FB0"/></radialGradient>   <radialGradient id="aim-rim" cx="40" cy="40" r="29" gradientUnits="userSpaceOnUse"><stop offset=".8" stop-color="#9FD8FF" stop-opacity="0"/><stop offset="1" stop-color="#9FD8FF" stop-opacity=".55"/></radialGradient>   <linearGradient id="aim-a1" x1="18" y1="34" x2="48" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5FE6FF" stop-opacity="0"/><stop offset=".6" stop-color="#6EF0FF"/><stop offset="1" stop-color="#C8FBFF"/></linearGradient>   <linearGradient id="aim-a2" x1="62" y1="46" x2="32" y2="65" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5FE6FF" stop-opacity="0"/><stop offset=".6" stop-color="#6EF0FF"/><stop offset="1" stop-color="#C8FBFF"/></linearGradient>   <linearGradient id="aim-t" x1="26" y1="27" x2="40" y2="53" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#B9D2FF"/></linearGradient>  </defs>  <circle cx="40" cy="40" r="29" fill="url(#aim-b)"/><circle cx="40" cy="40" r="29" fill="url(#aim-rim)"/>  <path d="M21 26A27 13 -25 0 1 52 16" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="5" stroke-linecap="round"/>  <path d="M18.5 36A22 22 0 0 1 45 18.6" fill="none" stroke="url(#aim-a1)" stroke-width="3.4" stroke-linecap="round"/>  <path d="M61.5 44A22 22 0 0 1 35 61.4" fill="none" stroke="url(#aim-a2)" stroke-width="3.4" stroke-linecap="round"/>  <path d="M23.5 52L34.5 27.5H41.2L40.4 52H34.6L34.8 47.2H29.8L27.6 52ZM31.8 42.6H35L35.5 34.8Z" fill="url(#aim-t)" fill-rule="evenodd"/>  <path d="M45.2 27.5H51.6L50.4 52H44Z" fill="#fff"/><path d="M45.2 27.5H51.6L51.45 30.3H45.05Z" fill="#8FF4FF"/></svg>`;
}

// Standalone export inlines colours so a copied SVG renders without the page stylesheet.
const PALETTE={sel:['#D99A1E','#F5B544',.4],geo:['#2468C9','#2468C9',.14],prop:['#1496DB','#1496DB',.14],bnd:['#2E9E6A','#2E9E6A',.16],load:['#E97857','#E97857',.18],ana:['#2468C9','#2468C9',.14],res:['#1496DB','#1496DB',.14],file:['#2468C9','#2468C9',.14],ok:['#2BA471','#2BA471',.16],warn:['#E97857','#E97857',.16],del:['#E5484D','#E5484D',.14],mute:['#8A94A6','#8A94A6',.16],ui:['#3A475A','#3A475A',.14]};
export function glyphSvgString(name,{size=24,standalone=false,mono=false,ink='#3A475A',tone=''}={}){
 if(tone&&name!=='ai'&&GLYPHS[name])return toneSvg(name,tone,size);
 if(name==='ai')return aiMarkSvgString({size,standalone});
 const g=GLYPHS[name];if(!g)return '';
 const [acc,fillC,op]=mono?[ink,ink,.12]:PALETTE[g.c]||PALETTE.geo;
 const attrs={
  'gl-f':`fill="${fillC}" fill-opacity="${op}" fill-rule="evenodd" stroke="none"`,
  'gl-gf':mono?`fill="${ink}" fill-opacity=".14" stroke="none"`:`fill="url(#bc-res)" fill-opacity=".9" stroke="none"`,
  'gl-d':`stroke="${ink}"`,
  'gl-n':`stroke="${ink}" stroke-dasharray="2 2.2"`,
  'gl-h':`stroke="${acc}" stroke-dasharray="2 2.2"`,
  'gl-a':`stroke="${acc}"`,
  'gl-s':`fill="${acc}" stroke="none"`,
  'gl-b':`stroke="${mono?ink:'#2468C9'}"`,
  'gl-r':`stroke="${mono?ink:'#E5484D'}"`,
  'gl-g':`stroke="${mono?ink:'#2BA471'}"`,
 };
 const defs=standalone&&g.gf&&!mono?`<defs>${GLYPH_DEFS.split('</linearGradient>')[0]}</linearGradient></defs>`:'';
 const body=LAYERS.filter(([k])=>g[k]).map(([k,cls])=>`<path d="${g[k]}" ${attrs[cls]}/>`).join('');
 const txt=(g.t||[]).map(([x,y,fs,v,a])=>`<text x="${x}" y="${y}" font-size="${fs}" font-weight="700" font-family="Arial,sans-serif" text-anchor="middle" stroke="none" fill="${a&&!mono?'#E5484D':ink}">${esc(v)}</text>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${defs}${body}${txt}</svg>`;
}

// Prototype look: one brand colour for every layer ('brand' = 纯蓝图标), or brand + red for add/remove marks ('accent' = 蓝＋红图标).
const BRAND='#123F91',RED='#C5464A';
function toneSvg(name,tone,size){
 const g=GLYPHS[name],red=tone==='accent';
 const attrs={'gl-f':`fill="${BRAND}" fill-opacity=".1" fill-rule="evenodd" stroke="none"`,'gl-gf':`fill="${BRAND}" fill-opacity=".12" stroke="none"`,'gl-d':`stroke="${BRAND}"`,'gl-n':`stroke="${BRAND}" stroke-dasharray="2 2.2"`,'gl-h':`stroke="${BRAND}" stroke-dasharray="2 2.2"`,'gl-a':`stroke="${red?RED:BRAND}"`,'gl-s':`fill="${BRAND}" stroke="none"`,'gl-b':`stroke="${BRAND}"`,'gl-r':`stroke="${red?RED:BRAND}"`,'gl-g':`stroke="${BRAND}"`};
 const body=LAYERS.filter(([k])=>g[k]).map(([k,cls])=>`<path d="${g[k]}" ${attrs[cls]}/>`).join('');
 const txt=(g.t||[]).map(([x,y,fs,v,a])=>`<text x="${x}" y="${y}" font-size="${fs}" font-weight="700" font-family="Arial,sans-serif" text-anchor="middle" stroke="none" fill="${a&&red?RED:BRAND}">${esc(v)}</text>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}${txt}</svg>`;
}
