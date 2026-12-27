// Language layer: the game is written in Arabic, English is swapped in as text reaches the screen.
import {EN} from './en.js';
const AR=/[\u0621-\u064a]/;let lang='ar',rx=null;const memo=new Map();
const K=Object.keys(EN).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'));
const map={'،':',','؟':'?','؛':';','٪':'%'};
export const isEn=()=>lang==='en',loc=()=>lang==='en'?'en-GB':'ar-EG-u-nu-latn';
export function tr(s){if(lang!=='en'||!s||!AR.test(s))return s;let r=memo.get(s);if(r!==undefined)return r;const t=s.trim();r=EN[t]!==undefined?s.replace(t,()=>EN[t]):s.replace(rx||(rx=new RegExp('(?<![\\u0621-\\u0652])(?:'+K.join('|')+')(?![\\u0621-\\u0652])','g')),m=>EN[m]);r=r.replace(/[،؟؛٪]/g,c=>map[c]);if(memo.size>4000)memo.clear();memo.set(s,r);return r}
const ATT=['aria-label','placeholder'];
function walk(n){if(n.nodeType===3){const t=tr(n.data);if(t!==n.data)n.data=t;return}if(n.nodeType!==1||n.hasAttribute('data-raw'))return;for(const a of ATT){const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==v)n.setAttribute(a,t)}}for(let c=n.firstChild;c;c=c.nextSibling)walk(c)}
let ob=null;export function setLang(l){lang=l==='en'?'en':'ar';const d=document.documentElement;d.lang=lang;d.dir=lang==='en'?'ltr':'rtl';document.title=lang==='en'?'Aetherfall':'ساحة الأثير – Aetherfall';if(lang==='en'){if(!ob){ob=new MutationObserver(L=>{for(const m of L){if(m.type==='characterData')walk(m.target);else for(const n of m.addedNodes)walk(n)}});ob.observe(document.body,{childList:true,subtree:true,characterData:true})}walk(document.body)}else if(ob){ob.disconnect();ob=null}}
export const CC='adaeafagaialamaoaqarasatauawaxazbabbbdbebfbgbhbibjblbmbnbobqbrbsbtbvbwbybzcacccdcfcgchcickclcmcncocrcucvcwcxcyczdedjdkdmdodzeceeegeheresetfifjfkfmfofrgagbgdgegfggghgiglgmgngpgqgrgsgtgugwgyhkhmhnhrhthuidieiliminioiqirisitjejmjojpkekgkhkikmknkpkrkwkykzlalblclilklrlsltlulvlymamcmdmemfmgmhmkmlmmmnmompmqmrmsmtmumvmwmxmymznancnenfngninlnonpnrnunzompapepfpgphpkplpmpnprpsptpwpyqarerorsrurwsasbscsdsesgshsisjskslsmsnsosrssstsvsxsysztctdtftgthtjtktltmtntotrtttvtwtzuaugumusuyuzvavcvevgvivnvuwfwsxkyeytzazmzw'.match(/../g);
const nm={};export const country=c=>{const l=isEn()?'en':'ar';if(!nm[l])nm[l]=new Intl.DisplayNames(l,{type:'region'});try{return nm[l].of(c.toUpperCase())}catch{return c.toUpperCase()}};
export const flag=c=>{const i=CC.indexOf(c);return i<0?'':`<i class="flg" style="background-position:${i%20/19*100}% ${Math.floor(i/20)/12*100}%"></i>`};
