import * as asar from '@electron/asar';
const [,, op, a, b] = process.argv;
if (op === 'x') asar.extractAll(a, b); else await asar.createPackage(a, b);
console.log('ok', op);
