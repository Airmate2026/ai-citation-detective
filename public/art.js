const paths={
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5q0-2 2-2h10q1 0 1 2"/>',
  share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-3M9 14l6 3"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  link:'<path d="m9 15 6-6m-4-2 3-3a4 4 0 0 1 6 6l-3 3m-4 4-3 3a4 4 0 0 1-6-6l3-3"/>',
  undo:'<path d="M4 10h11a5 5 0 1 1 0 10h-3M9 5l-5 5 5 5"/>',
  hint:'<path d="M9 17c0-5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 4-4 9zm1 4h4"/>',
  view:'<path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  open:'<path d="M13 4h7v7m-9 2 9-9m-4 10v6H4V8h6"/>',
  edit:'<path d="m4 15 12-12 5 5L9 20l-6 1Zm9-9 5 5M5 15l4 4"/>',
  bag:'<path d="M4 6h16v15l-4-2-4 2-4-2-4 2ZM8 6V3h8v3M8 11h8m-8 4h5"/>',
  fold:'<path d="m5 4 7 6 7-6M5 20l7-6 7 6"/>'
}
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[name]+'</svg>'
const art={
 daegu:'<path d="M39 21h5a6 6 0 0 1 0 13h-6" stroke-width="3"/><path d="M10 18h30l-2 16q-1 8-13 8t-13-8z" fill="#fff9e5"/><ellipse cx="25" cy="18" rx="15" ry="4" fill="currentColor"/><path d="M7 43h38l-6 4H14z" fill="#a5c4c0"/><path d="M21 11c5-4-4-4 1-9m7 9c5-4-4-4 1-9" stroke="#ce4527"/><path d="M14 26h24v5H15z" fill="#de5937" stroke="none"/>',
 ulsan:'<path d="M13 8q14-6 16 10v5l18 16q5 5 0 10-4 4-9 0L20 31Q4 33 5 17l9 6 7-7Z" fill="#a5c4c0"/><circle cx="42" cy="44" r="2"/><path d="m33 8 6-4 11 7-1 12-10 5-8-8Z" fill="#f18d64"/><circle cx="40" cy="16" r="5" fill="#fff6e3"/>',
 jeju:'<path d="M36 32h15L44 20h4L40 6l-8 14h4l-7 12" fill="#8db9ac"/><path d="M42 32v9M4 46h48"/><path d="M5 45 21 16l15 29Z" fill="#fff7df"/><path d="m21 16 12 1 16 28H36z" fill="#ee764e"/><path d="m14 45 7-16 7 16Z" fill="currentColor"/><circle cx="14" cy="9" r="5" fill="#ed7454" stroke="none"/>',
 incheon:'<g transform="rotate(-10 28 28)"><rect x="4" y="11" width="48" height="34" rx="4" fill="#fff7e7"/><path d="M5 16h46" stroke="#cf4527" stroke-width="5"/><circle cx="17" cy="27" r="4" fill="#9fc8be"/><path d="M10 39q0-8 7-8t7 8z" fill="#9fc8be"/><path d="M30 26h15m-15 6h11m-11 6h6"/></g>',
 busan:'<path d="m18 25 17 25M39 23 24 51M28 12l1 34"/><path d="M25 41Q6 39 5 27q15 0 20 14M32 43q6-13 18-13-4 13-18 13" fill="#82b4a6"/><path d="m14 25 1-3-6-3 5-3-2-6 7 2 3-4 2 6 5 2-4 5 1 6-7-2-3 4Z" fill="#ef7754"/><circle cx="19" cy="18" r="3" fill="#ffefc8"/><path d="M31 20q-3-9 3-13l4 5 6-6q6 14-5 18z" fill="#ef7754"/><path d="m20 39 8 5 9-7-1 10-8-3-7 5z" fill="#fff5dd"/>'
}
export const drawing=id=>'<svg class="drawing" viewBox="0 0 56 56" aria-hidden="true">'+art[id]+'</svg>'
