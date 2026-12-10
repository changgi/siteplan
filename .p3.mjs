import { analyze } from './assets/siteplan.js';
import { SAMPLE_BAD_KO } from './data/samples.js';
const r=analyze(SAMPLE_BAD_KO);
for (const f of r.findings.slice(0,6)) console.log(f.code, JSON.stringify(f.data));
