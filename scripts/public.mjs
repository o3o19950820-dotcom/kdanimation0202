const links = [
 ['og:image','<meta property="og:image" content="https://junokd02.com/og-image.jpg">'],
 ['twitter:card','<meta name="twitter:card" content="summary_large_image">'],
 ['rel="icon"','<link rel="icon" href="/favicon.ico">'],
 ['apple-touch-icon','<link rel="apple-touch-icon" href="/apple-touch-icon.png">']
];
const booking = `<div id="kdSpace" aria-hidden="true"></div>
<div role="navigation" aria-label="매장 바로가기" id="kdBooking">
<a data-analytics-event="phone_click" href="tel:024976050" aria-label="전화 02-497-6050">전화</a>
<a data-analytics-event="map_click" href="https://map.naver.com/p/entry/place/33431131">길찾기</a>
<a data-analytics-event="reserve_click" href="https://map.naver.com/p/entry/place/33431131?placePath=%2Fstylist">네이버 예약 ↗</a></div>`;
export function decorate(html){
 if(!/<\/head>/i.test(html)||html.includes('id="kdBooking"'))return html;
 const tags=links.filter(([key])=>!html.includes(key)).map(([,tag])=>tag).join('\n');
 return html.replace(/<\/head>/i,()=>tags+'\n<link rel="stylesheet" href="/assets/mobile-booking.css"><script defer src="/assets/analytics.js"></script></head>')
 .replace(/<\/body>\s*(?:<\/html>)?\s*$/i,()=>booking+'</body></html>')
 .replaceAll('/#location','/#contact');
}
