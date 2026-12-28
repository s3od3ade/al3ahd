import fs from 'node:fs';
const key=process.env.GOOGLE_API_KEY,id=process.env.PLACE_ID||'ChIJBTwwNQD_wRURfbY6asLgSeU';
let out={};
if(key){
  const r=await fetch(`https://places.googleapis.com/v1/places/${id}?languageCode=ar`,{headers:{'x-goog-api-key':key,'x-goog-fieldmask':'rating,userRatingCount,reviews,regularOpeningHours,photos'}});
  if(!r.ok)throw new Error('Google '+r.status+' '+await r.text());
  const d=await r.json();
  const photos=[];for(const x of(d.photos||[]).slice(0,8)){const q=await(await fetch('https://places.googleapis.com/v1/'+x.name+'/media?maxWidthPx=600&skipHttpRedirect=true',{headers:{'x-goog-api-key':key}})).json();if(q.photoUri)photos.push({url:q.photoUri,by:x.authorAttributions?.[0]?.displayName||''})}
  out={photos,rating:d.rating,total:d.userRatingCount,periods:d.regularOpeningHours?.periods,weekdays:d.regularOpeningHours?.weekdayDescriptions,
    reviews:(d.reviews||[]).map(v=>({name:v.authorAttribution?.displayName||'زائر',photo:v.authorAttribution?.photoUri||'',rating:v.rating,text:v.text?.text||''}))};
}
fs.writeFileSync('_site/google.json',JSON.stringify(out));
