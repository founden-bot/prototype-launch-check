// An original illustrated client review. The example uses no network requests.
function coverArt() {
  return [
    `<rect width="258" height="304" fill="#22366b"/>
    <circle cx="205" cy="142" r="68" fill="#ffb448"/>
    <path d="M0 230L94 101L258 266V304H0" fill="#d04a2e"/>
    <path d="M0 245L109 159L238 304H0" fill="#fe8552"/>
    <path d="M0 272Q103 198 258 201V304H0" fill="#f3bd71"/>
    <path d="M0 295Q120 222 258 229V304H0" fill="#f7e7c7"/>
    <text x="16" y="58" font-family="Georgia,serif" font-size="54" fill="#fff3cf">Sirocco</text>
    <text x="17" y="85" fill="#fff3cf" font-size="14" letter-spacing="3">MOROCCO</text>`,
    `<rect width="258" height="304" fill="#f9deac"/>
    <circle cx="62" cy="142" r="36" fill="#fa5939"/>
    <path d="M0 201L66 169L119 186L258 102V304H0" fill="#3ba992"/>
    <path d="M0 200L87 225L149 180L258 195V304H0" fill="#04676c"/>
    <path d="M0 265L62 213L160 237L258 204V304H0" fill="#003e4a"/>
    <text x="16" y="58" font-family="Georgia,serif" font-size="54" fill="#003e4a">Sirocco</text>
    <text x="17" y="85" fill="#003e4a" font-size="14" letter-spacing="3">MOROCCO</text>`
  ];
}
function sampleTour() {
  const covers = coverArt();
  function poster(n,x,y) {
    return `<g transform="translate(${x} ${y})">${covers[n]}</g>`;
  }
  function page(content) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="472" viewBox="0 0 840 472" font-family="Arial,sans-serif" fill="#1b2340">
      <rect width="840" height="472" fill="white"/>
      <text x="40" y="42" font-size="20" font-weight="bold">Folio / Studio</text>
      <text x="800" text-anchor="end" y="42" font-size="18" fill="#505b73">Client review</text>
      <path d="M40 64H800" stroke="#d6e2f5" stroke-width="2"/>
      ${content}</svg>`);
  }
  const one = page(`<text x="420" y="114" text-anchor="middle" font-weight="bold" font-size="32">Pick the cover for issue 07</text>
    ${poster(0,141,140)}${poster(1,441,140)}`);
  const two = page(`${poster(1,86,113)}
    <text x="395" y="190" font-size="36" font-weight="bold">Coast edition</text>
    <text x="395" y="235" font-size="23">Issue 07 · Morocco</text>
    <text x="395" y="270" font-size="22">Ready to send to print?</text>
    <rect x="395" y="312" width="300" height="66" rx="15" fill="#003e4a"/>
    <text x="425" y="353" font-size="24" font-weight="bold" fill="white">Approve cover</text>`);
  const three = page(`<g transform="translate(116 171) rotate(-8) scale(.71)">${covers[1]}</g>
    <circle cx="382" cy="164" r="32" fill="#ddf5eb"/>
    <path d="M367 162L379 174L398 153" fill="none" stroke="#04676c" stroke-width="6" stroke-linecap="round"/>
    <text x="350" y="260" font-size="42" font-weight="bold">Cover approved</text>
    <text x="350" y="300" font-size="23">The studio has your decision.</text>
    <rect x="350" y="336" width="182" height="62" rx="14" fill="#003e4a"/>
    <text x="380" y="376" font-size="24" font-weight="bold" fill="white">Done</text>`);
  return {title:'Approve a cover design', steps:[
    {sample:true, src:one, x:77, y:77, alt:'Two covers, red dunes on the left and a green coast on the right.', caption:'Choose the green cover on the right.'},
    {sample:true, src:two, x:77, y:73, alt:'The Coast edition is ready for print.', caption:'Approve the cover for issue 07.'},
    {sample:true, src:three, x:59, y:78, alt:'Cover approved. The studio has your decision.', caption:'Select Done to finish the review.'}
  ]};
}
