async function arrive() {
  const {id} = await browser.windows.getCurrent();
  const {visits: count, draft} = await browser.runtime.sendMessage({type:'arrival', id});
  const field = document.querySelector('textarea');
  field.value = draft;
  field.oninput = () => browser.runtime.sendMessage({type:'draft', id, text:field.value});
  if (count === 3) {
    document.querySelector('h1').textContent = 'Et hop !';
    document.querySelector('p').textContent = 'Au début, ça demande un petit effort… Mais une fois qu’on a pris le coup, c’est facile !';
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const duration = [0, 1700, 900, 600][count] || 240;
  document.querySelector('img').animate([
    {transform:'scale(.12)',filter:'brightness(3)'},
    {transform:'scale(.84)',filter:'brightness(1.1)',offset:.4},
    {transform:'scale(.75)',filter:'brightness(1.9) drop-shadow(0 0 26px cyan)',offset:.58},
    {transform:'scale(1)',filter:'brightness(1)'}
  ], {duration,easing:'ease-out'});
  document.querySelector('main').animate([
    {clipPath:'inset(0 95% 0 0)'},{clipPath:'inset(0)'}
  ], {duration:duration*.65,easing:'ease-out'});
}
arrive();
