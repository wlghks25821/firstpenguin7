const{chromium}=require('playwright');const{spawn}=require('child_process');const D=__dirname;
(async()=>{const[,,mode,a,b]=process.argv;const br=await chromium.launch({args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(String(e));process.exitCode=1});
await p.goto('file://'+D+'/scene.html');console.log('font',await p.evaluate(()=>window.ready));
const shot=async(t,q)=>Buffer.from(await p.evaluate(([t,q])=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',q).split(',')[1]},[t,q]),'base64');
if(mode==='still'){for(const t of a.split(','))require('fs').writeFileSync(`${D}/s_${t.padStart(5,'0')}.jpg`,await shot(+t,.9))}
else{const n=+a,k=+b,tot=Math.round(await p.evaluate(()=>DUR)*30),s=Math.floor(tot*k/n),e=Math.floor(tot*(k+1)/n);
const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',`${D}/part${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=s;i<e;i++)if(!f.stdin.write(await shot(i/30,.96)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r));console.log(k,s,e)}
await br.close()})();
