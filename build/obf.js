// Verwürfelt eine einzelne .js-Datei (für update.js). Aufruf: node obf.js <quelle> <ziel>
const fs=require('fs'),JO=require('javascript-obfuscator');
const [src,out]=process.argv.slice(2);
const B="/* (c) 2026 Dennis Hermann, Hermann's Repair, Bremen. Alle Rechte vorbehalten. */\n";
const ob=JO.obfuscate(fs.readFileSync(src,'utf8'),{compact:true,target:'browser',seed:7,identifierNamesGenerator:'hexadecimal',renameGlobals:false,stringArray:true,stringArrayThreshold:0.8,stringArrayRotate:true,stringArrayShuffle:true,stringArrayWrappersCount:1,stringArrayEncoding:[],simplify:true}).getObfuscatedCode();
fs.writeFileSync(out,B+ob);console.log('ok:',out);
