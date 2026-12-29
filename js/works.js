// A pot in a photograph opens its own picture in a window (hovering previews it, see style.css).
const workDialog=document.querySelector('#work-dialog');
let workOpener=null;
// glaze and forming method, listed under the name both on hover and in the window
const facts=spot=>{
  const list=document.createElement('dl');list.className='work-facts';
  for(const [term,value] of [['유약',spot.dataset.glaze],['성형',spot.dataset.form]]){
    const row=list.appendChild(document.createElement('div'));
    row.append(Object.assign(document.createElement('dt'),{textContent:term}),Object.assign(document.createElement('dd'),{textContent:value}));
  }
  return list;
};
const pots=document.querySelectorAll('.work-display .spot,.work-crop');
pots.forEach(spot=>{
  const name=spot.querySelector('.spot-preview>span')||spot.querySelector(':scope>span');
  const caption=Object.assign(document.createElement('span'),{className:'work-caption'});
  name.className='work-name';name.replaceWith(caption);caption.append(name,facts(spot));
});
pots.forEach(spot=>spot.addEventListener('click',e=>{
  // on the home page a pot is a link to the works page, so let it go there
  if(spot.getAttribute('href')==='works.html')return;
  e.preventDefault();
  const picture=spot.querySelector('img'),large=workDialog.querySelector('img');
  large.src=spot.getAttribute('href');large.alt=picture.alt;
  workDialog.querySelector('h2').textContent=spot.dataset.name;
  workDialog.querySelector('.work-facts')?.remove();workDialog.append(facts(spot));
  workOpener=spot;workDialog.showModal();
}));
workDialog.querySelector('button').addEventListener('click',()=>workDialog.close());
// only a tap outside the window closes it; its own margin also reports the dialog as the target
workDialog.addEventListener('click',e=>{
  if(e.target!==workDialog)return;
  const r=workDialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)workDialog.close();
});
workDialog.addEventListener('close',()=>workOpener?.focus({preventScroll:true}));
