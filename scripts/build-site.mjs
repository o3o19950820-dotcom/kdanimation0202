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

// Fail the build if sitemap pages or common click tracking are missing.
const xml=readFileSync('dist/sitemap.xml','utf8');
for(const [,address] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)){
 const url=new URL(address), route=url.pathname;
 if(route==='/price.html')continue; // Rendered by api/price-page.js
 const html=readFileSync('dist'+route+(route.endsWith('/')?'index.html':''),'utf8');
 if(!html.includes('GTM-N8RH5D47')||html.split('/assets/analytics.js').length!==2||!['phone_click','map_click','reserve_click'].every(event=>html.includes('data-analytics-event="'+event+'"')))throw Error('Check tracking on '+route);
}
