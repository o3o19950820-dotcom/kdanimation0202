import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {getAdminServices} from './_firebaseAdmin.js';
import {getPrices} from './prices.js';
import {decorate} from '../scripts/public.mjs';
const template=decorate(readFileSync(join(process.cwd(),'price.html'),'utf8'));
const labels={cut:'커트',perm:'펌',color:'컬러',care:'케어',extra:'기타'};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function rows(items){
 return Object.entries(labels).map(([key,label])=>{
  const group=items.filter(item=>item.category===key);
  if(!group.length)return '';
  return `<section data-category="${key}"><h2>${label}</h2>`+group.map(x=>
    `<div class="priceRow"><div><div class="priceName">${esc(x.name)}</div>${x.note?'<div class="priceNote">'+esc(x.note)+'</div>':''}</div><div class="priceValue">${esc(x.price)}</div></div>`
  ).join('')+'</section>';
 }).join('');
}
export default {async fetch(request){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 let status=200,items=[];
 try{
   items=await getPrices(getAdminServices().adminDb);
 }catch{
   status=503;
   console.error('Price list unavailable');
 }
 const content=rows(items)||'<p>현재 가격표를 확인하기 어렵습니다. <a href="tel:024976050">매장에 전화로 문의해 주세요.</a></p>';
 const salon={'@type':'HairSalon','@id':'https://junokd02.com/#hair-salon',name:'준오헤어 건대역2호점'};
 const schema={'@context':'https://schema.org','@type':'OfferCatalog',name:'준오헤어 건대역2호점 가격표',
   url:'https://junokd02.com/price.html',itemListElement:items.map(x=>{
     const offer={'@type':'Offer',priceCurrency:'KRW',description:[x.price,x.note].filter(Boolean).join(' · '),
       itemOffered:{'@type':'Service',name:x.name,serviceType:labels[x.category],provider:salon}};
     const price=x.price.replace(/[,원\s]/g,'');
     if(/^\d+$/.test(price))offer.price=Number(price);
     else if(/^\d+~\d*$/.test(price)){
       const [low,high]=price.split('~');
       offer.priceSpecification={'@type':'PriceSpecification',priceCurrency:'KRW',minPrice:Number(low)};
       if(high)offer.priceSpecification.maxPrice=Number(high);
     }
     return offer;
   })};
 const html=template.replace('<!--PRICE_ROWS-->',()=>content).replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script></head>');
 return new Response(request.method==='HEAD'?null:html,{status,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
}};
