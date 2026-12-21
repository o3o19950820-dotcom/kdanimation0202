import {db,doc,onSnapshot} from '/firebase.js';
const profiles = [...document.querySelectorAll('[data-profile]')];
const defaultNames={sia:'시아','park-sangil':'박상일'};
onSnapshot(doc(db,'site','designers'),snap=>{
  const items=snap.data()?.items;
  if(!Array.isArray(items))return;
  for(const root of profiles){
    const slug=root.dataset.profile;
    const item=items.find(x=>x.profileKey===slug)||
      items.find(x=>!x.profileKey&&x.name?.trim()===defaultNames[slug]);
    if(!item)continue;
    const name=item.name?.trim()||defaultNames[slug];
    const job=item.position?.trim()||(slug==='sia'?'디자이너':'대표원장');
    const label=name+' '+job;
    root.querySelector('[data-label]').textContent=label;
    // Keep the director's default page limited to the approved branch and title.
    const showCopy=slug==='sia'||item.profileKey===slug;
    const keywords=showCopy?item.keyword?.trim():'';
    root.querySelector('[data-keywords]').textContent=keywords||'준오헤어 건대역2호점';
    const img=root.querySelector('[data-photo]');
    if(!img)continue;
    const intro=root.querySelector('[data-intro]');
    intro.textContent=showCopy?item.intro?.trim()||'':'';
    intro.hidden=!intro.textContent;
    document.querySelector('[data-crumb]').textContent=label;
    img.alt=label;
    const photo=item.photo||item.image||'';
    if(/^https:\/\/|^\/(?!\/)/i.test(photo)&&!photo.includes('\\')){
      const original=img.getAttribute('src');
      img.onerror=()=>{img.onerror=null;img.src=original};
      img.src=photo;
    }
    const json=document.querySelector('script[type="application/ld+json"]');
    const schema=JSON.parse(json.textContent);
    Object.assign(schema.mainEntity,{name,jobTitle:job,image:img.src});
    json.textContent=JSON.stringify(schema).replaceAll('<','\\u003c');
  }
},()=>console.warn('저장된 디자이너 소개를 표시합니다.'));
