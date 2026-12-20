import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,rmSync} from 'node:fs';
import {decorate} from './public.mjs';
const redirects=JSON.parse(readFileSync('vercel.json')).redirects.map(r=>r.source);
rmSync('dist',{recursive:true,force:true});
function build(dir=''){
 mkdirSync('dist/'+dir,{recursive:true});
 for(const entry of readdirSync(dir||'.',{withFileTypes:true})){
  const path=dir+entry.name;
  if(entry.isDirectory()){
   if(['styles','designers','hair-tips','data','assets'].includes(path)||dir)build(path+'/');
   continue;
  }
  if(path==='price.html'||redirects.includes('/'+path)||['vercel.json','package.json','package-lock.json','firebase.json'].includes(path))continue;
  if(path.endsWith('.html')&&!path.startsWith('naver')){
   const source=readFileSync(path,'utf8');
   const html=decorate(source);
   if(/<\/head>/i.test(source)&&!html.includes('id="kdBooking"'))console.warn('Check markup:',path);
   writeFileSync('dist/'+path,html);
  }else if(/\.(html|css|js|json|png|jpg|jpeg|gif|webp|svg|ico|avif|woff2?|ttf|xml|mp4|webmanifest|otf|pdf)$/i.test(path)||['robots.txt','llms.txt'].includes(path))copyFileSync(path,'dist/'+path);
 }
}
build();
