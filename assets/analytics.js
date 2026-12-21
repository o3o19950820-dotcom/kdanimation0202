(()=>{
  if(window.junoClicksInstalled)return;
  window.junoClicksInstalled=true;
  window.dataLayer=window.dataLayer||[];
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(!a||a.closest('#adminDialog,#admin,.adminPanel'))return;
    let url;
    try{url=new URL(a.href)}catch{return}
    let event;
    if(url.protocol==='tel:')event='phone_click';
    else if(/^https?:$/.test(url.protocol)){
      const map=/^(?:m\.)?(?:map|place|m\.place)\.naver\.com$/.test(url.hostname);
      const reserve=/^(?:m\.)?booking\.naver\.com$/.test(url.hostname)||
        (map&&/stylist|booking|reservation/i.test(url.pathname+(url.searchParams.get('placePath')||'')))||
        ((map||url.hostname==='naver.me')&&(/예약|book|reserv/i.test(a.textContent+' '+a.id)));
      if(reserve)event='reserve_click';
      else if(map||url.hostname==='naver.me'&&/지도|길찾기/.test(a.textContent))event='map_click';
    }
    if(!event)return;
    const section=a.closest('#kdBooking,header,footer,dialog,#links,#contact,.cover,.profile,.offer,.priceHero');
    const locationName=section?.id==='kdBooking'?'mobile_bar':
      section?.id||section?.classList[0]||section?.localName||'body';
    const path=location.pathname;
    const structured=document.querySelector('script[type="application/ld+json"]');
    let data;
    try{data=JSON.parse(structured?.textContent||'{}')}catch{}
    const designer=data?.mainEntity?.['@type']==='Person'?data.mainEntity.name:null;
    const service=data?.['@type']==='Service'?data.name:null;
    window.dataLayer.push({event,page_path:path,click_position:locationName,
      designer_name:designer||null,service_name:service||null});
  },true);
})();
