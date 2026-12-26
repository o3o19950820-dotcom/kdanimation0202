(()=>{
  if(window.junoClicksInstalled)return;
  window.junoClicksInstalled=true;
  window.dataLayer=window.dataLayer||[];
  const designers={sia:'시아','park-sangil':'박상일',seolbin:'차설빈',jungmin:'정민',seodan:'서단',hyejin:'혜진',jihyung:'지형',hobin:'호빈',baekgun:'백건'};
  const events=new Set(['reserve_click','map_click','phone_click','quiz_start','quiz_complete','inquiry_success']);
  const path=location.pathname;
  const pageDesigner=path.match(/^\/designers\/([^/]+)\.html$/)?.[1]||'';
  let service=null;
  for(const tag of document.querySelectorAll('script[type="application/ld+json"]')){
    try{
      const data=JSON.parse(tag.textContent);
      if(data?.['@type']==='Service'&&typeof data.name==='string'){service=data.name;break}
    }catch{}
  }
  // Explicit browser-local test marker. No IP or identity is collected.
  let internal=false;
  try{
    const mode=new URLSearchParams(location.search).get('juno_test');
    if(mode==='1'||mode==='0')localStorage.setItem('juno_internal_test',mode);
    internal=mode==='1'||(mode!=='0'&&localStorage.getItem('juno_internal_test')==='1');
  }catch{internal=new URLSearchParams(location.search).get('juno_test')==='1'}
  const preview=!['junokd02.com','www.junokd02.com'].includes(location.hostname);
  const visitor=preview?'preview':internal?'internal_test':'public';
  window.dataLayer.push({visitor_type:visitor});
  function send(event,anchor){
    if(!events.has(event))return;
    const section=anchor?.closest('#kdBooking,header,footer,dialog,#links,#contact,.cover,.profile,.offer,.priceHero,.priceBook');
    const dialog=anchor?.closest('dialog');
    const id=dialog?.dataset?.analyticsDesigner||pageDesigner;
    const designer=Object.hasOwn(designers,id)?id:null;
    const position=anchor?(section?.id==='kdBooking'?'mobile_bar':anchor.dataset.analyticsPosition||section?.id||section?.classList[0]||section?.localName||'body'):'form';
    window.dataLayer.push({event,page_path:path,click_position:position,designer_id:designer,
      designer_name:designer?designers[designer]:null,service_name:service,
      booking_scope:event==='reserve_click'?'store_booking':null,visitor_type:visitor});
  }
  window.junoTrack=(event)=>{if(['quiz_start','quiz_complete','inquiry_success'].includes(event))send(event)};
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(!a||a.closest('#adminDialog,#admin,.adminPanel'))return;
    let url;
    try{url=new URL(a.href)}catch{return}
    let event=a.dataset.analyticsEvent;
    if(!['reserve_click','map_click','phone_click'].includes(event)){
      if(url.protocol==='tel:')event='phone_click';
      else if(/^https?:$/.test(url.protocol)){
        const map=/^(?:m\.)?(?:map|place)\.naver\.com$/.test(url.hostname);
        const short=url.hostname==='naver.me';
        const label=[a.textContent,a.id,a.getAttribute('aria-label')].join(' ');
        const reserve=/^(?:m\.)?booking\.naver\.com$/.test(url.hostname)||
          (map&&/stylist|booking|reservation/i.test(url.pathname+(url.searchParams.get('placePath')||'')))||
          ((map||short)&&/예약|book|reserv/i.test(label));
        if(reserve)event='reserve_click';
        else if(map||short&&/지도|길찾기|directions|map/i.test(label))event='map_click';
      }
    }
    if(event)send(event,a);
  },true);
})();
