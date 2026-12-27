const {mkdirSync, writeFileSync} = require('node:fs');
const {join} = require('node:path');
require('./equipment.js');
const {slots,parts,presets,styles,filename,suites,guardians,viewFor} = globalThis.tetEquipment;

mkdirSync(join(__dirname,'parts'), {recursive:true});
const components = Object.values(parts).map(({art,designs,...meta}) => {
  const files = {};
  for (const style of Object.keys(styles)) {
    const file = 'parts/' + filename(meta.id,style);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewFor(meta.slot)}" shape-rendering="crispEdges">${designs[style]}</svg>`;
    writeFileSync(join(__dirname,file),svg);
    files[style] = file;
  }
  return {...meta,parent:slots[meta.slot],file:files.classic,files};
});
const manifest = {grid:64,origin:[0,0],drawOrder:['back','base',...Object.keys(slots).slice(1)],styles,components,presets,suites,guardians};
writeFileSync(join(__dirname,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
