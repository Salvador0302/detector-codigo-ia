const A=require('../analyzer.js'), fs=require('fs'), path=require('path');
const base='../corpus/'; const rows=[];
for (const [lab,dir] of [['IA','ia'],['Humano','humano']]) for (const lang of ['java','python']) {
  const d=base+dir+'/'+lang+'/'; for (const f of fs.readdirSync(d).sort()) { const code=fs.readFileSync(d+f,'utf8'); const r=A.analyze(code);
    rows.push({file:dir+'/'+lang+'/'+f, label:lab, lang, langDet:r.lang, lines:r.codeLines, score:r.score, verdict:r.verdict, errors:r.errors.length, errList:r.errors.map(e=>e.name+'@L'+e.line).join('; '), bp:r.practices.length, signals:r.signals.map(s=>(s.dir==='ia'?'+':'-')+s.name).join('; ')}); } }
fs.writeFileSync('eval_results.json', JSON.stringify(rows,null,1));
const tbl=(sub,name)=>{ let tp=0,fn=0,fp=0,tn=0,ind=0,indIA=0,indH=0; for(const r of sub){ const pIA=r.verdict==='IA probable', pH=r.verdict==='Humano probable'; if(r.verdict==='Indeterminado'){ind++; r.label==='IA'?indIA++:indH++; continue;} if(r.label==='IA'){pIA?tp++:fn++;} else {pIA?fp++:tn++;} }
 const dec=tp+fn+fp+tn, acc=(tp+tn)/dec, prec=tp/(tp+fp), rec=tp/(tp+fn), f1=2*prec*rec/(prec+rec);
 // AUC from scores
 const ia=sub.filter(r=>r.label==='IA').map(r=>r.score), hu=sub.filter(r=>r.label!=='IA').map(r=>r.score); let auc=0; for(const a of ia) for(const h of hu) auc+= a>h?1:a===h?0.5:0; auc/= (ia.length*hu.length);
 console.log(`${name}: n=${sub.length} decididos=${dec} indeterminados=${ind} (IA ${indIA}, H ${indH}) | TP=${tp} FN=${fn} FP=${fp} TN=${tn} | acc=${(acc*100).toFixed(1)} prec=${(prec*100).toFixed(1)} rec=${(rec*100).toFixed(1)} F1=${(f1*100).toFixed(1)} AUC=${auc.toFixed(3)}`);
 return {n:sub.length,dec,ind,indIA,indH,tp,fn,fp,tn,acc,prec,rec,f1,auc}; };
const M={all:tbl(rows,'TODO'), java:tbl(rows.filter(r=>r.lang==='java'),'Java'), python:tbl(rows.filter(r=>r.lang==='python'),'Python')};
fs.writeFileSync('eval_metrics.json', JSON.stringify(M,null,1));
console.log('\nPor archivo:'); rows.forEach(r=>console.log(`${r.label.padEnd(6)} ${r.file.padEnd(40)} ${String(r.score).padStart(3)} ${r.verdict.padEnd(15)} err=${r.errors} bp=${r.bp} | ${r.signals}`));
console.log('\nErrores marcados:'); rows.filter(r=>r.errors).forEach(r=>console.log(r.label, r.file, r.errList));
