const A=require('../analyzer.js'), fs=require('fs');
const dir='../casos-curso/';
for(const f of fs.readdirSync(dir).sort()){ const r=A.analyze(fs.readFileSync(dir+f,'utf8'));
 console.log(`\n== ${f} [${r.lang}] score=${r.score} ${r.verdict} sem=${r.semaforo}`);
 r.signals.forEach(s=>console.log(`  ${s.dir==='ia'?'+IA':'+HU'}(${s.w}) ${s.name}: ${s.why}`));
 r.errors.forEach(e=>console.log(`  ERR[${e.sev}] L${e.line} ${e.name}: ${e.why}`));
 r.practices.forEach(p=>console.log(`  BP L${p.line} ${p.cat}: ${p.name}`)); }
