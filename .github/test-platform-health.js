const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
test('Current ecosystem exposes only company and science subjects while preserving quantum education',()=>{
 const source=read('experience/ecosystem.html'),html=read('index.html');
 assert.ok(html.includes(source));
 assert.deepEqual([...source.matchAll(/\{ id:'([^']+)'/g)].map(m=>m[1]),['network','physics','biology']);
 assert.doesNotMatch(source,/\bquant\b|quantentelloq|quant\.entelloq|Markets, trading/i);
 assert.doesNotMatch(html,/Quant Entelloq|quant\.entelloq\.com|Quant, Physics|id:'quant'/i);
 assert.match(html,/quantum mechanics/i);
});
test('Press links retain attribution, publication dates and accessible labels without loading article media at startup',()=>{
 const launch=read('experience/launch.js');
 assert.match(launch,/https:\/\/www\.theceo\.in\/industry\/education\/entelloq-networks/);
 assert.match(launch,/https:\/\/southasianherald\.com\/the-ai-tutor-has-entered-the-classroom\//);
 assert.match(launch,/datetime="2026-09-29"/);assert.match(launch,/datetime="2026-12-20"/);
 assert.match(launch,/Jai Prakash/);assert.match(launch,/Vivek Das/);
 assert.match(launch,/17–23 December 2026/);assert.match(launch,/page 10/);
 assert.match(launch,/aria-labelledby="pe-press-title"/);
 assert.match(launch,/href="assets\/press\/south-asian-herald-2026-12-17-23\.jpg"/);
 assert.doesNotMatch(launch,/<img[^>]+(?:southasianherald|theceo|assets\/press)/);
 assert.ok(fs.statSync(path.join(root,'assets/press/south-asian-herald-2026-12-17-23.jpg')).size>0);
});
