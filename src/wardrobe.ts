export const characters = ['Pucca', 'Garu'] as const;
export type Character = typeof characters[number];

export const wardrobe = {
  outfit: [
    { name: 'Classic', color: '#ec3551', detail: 'The signature look' },
    { name: 'Moon ninja', color: '#514473', detail: 'Nighttime stealth' },
    { name: 'Matcha knit', color: '#488561', detail: 'A cozy sweater' },
    { name: 'Sailor blue', color: '#4279be', detail: 'A seaside collar' },
    { name: 'Peach party', color: '#f08b71', detail: 'Dots and ruffles' },
    { name: 'Berry varsity', color: '#9b4176', detail: 'Team jacket' },
  ],
  accessory: [
    { name: 'None', color: '#f4e8df', detail: 'Keep it simple' },
    { name: 'Gold star', color: '#ffbf47', detail: 'A little sparkle' },
    { name: 'Heart shades', color: '#ee547d', detail: 'Rose-colored lenses' },
    { name: 'Bloom', color: '#d88ddd', detail: 'A flower hair clip' },
    { name: 'Cloud scarf', color: '#74adc9', detail: 'Wrap up warm' },
    { name: 'Lucky bow', color: '#ed5659', detail: 'A big red bow' },
  ],
  backdrop: [
    { name: 'Strawberry milk', color: '#f5bdc9', detail: 'Soft pink' },
    { name: 'Mint cream', color: '#c5e5cf', detail: 'Fresh green' },
    { name: 'Blue hour', color: '#c8d7f6', detail: 'Powder blue' },
    { name: 'Buttercup', color: '#f6db9d', detail: 'Warm yellow' },
    { name: 'Lilac mist', color: '#dfc9f1', detail: 'Light purple' },
    { name: 'Transparent', color: '#f4e8df', detail: 'No background' },
  ],
} as const;

export type Category = keyof typeof wardrobe;
export type Look = Record<Category, number>;
export const categories = Object.keys(wardrobe) as Category[];
export const defaultLook: Look = { outfit: 0, accessory: 0, backdrop: 0 };

export function randomLook(current: Look, random = Math.random): Look {
  const next = { ...current };
  for (const category of categories) {
    const count = wardrobe[category].length;
    next[category] = (current[category] + 1 + Math.floor(random() * (count - 1))) % count;
  }
  return next;
}

export function avatarFilename(character: Character): string {
  return `${character.toLowerCase()}-avatar.png`;
}

const ink = '#271d30';
const skin = '#ffd5ae';
const center = (content: string) => `<g stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${content}</g>`;
const star = 'M0 -17 5 -6 17 -5 8 3 10 15 0 9 -10 15 -8 3 -17 -5 -5 -6Z';

export function avatarSvg(character: Character, look: Look): string {
  const pucca = character === 'Pucca';
  const outfit = wardrobe.outfit[look.outfit];
  const color = look.outfit === 0 && !pucca ? '#4b4162' : outfit.color;
  const background = wardrobe.backdrop[look.backdrop];
  const backdrop = background.name === 'Transparent' ? '' : `
    <path fill="${background.color}" d="M0 0h512v512H0z"/>
    <circle cx="256" cy="237" r="177" fill="#fff" opacity=".20"/>
    <circle cx="256" cy="237" r="174" fill="none" stroke="#fff" opacity=".52" stroke-width="3" stroke-dasharray="5 9"/>
    <path d="M0 407Q90 366 181 405T364 405T512 386V512H0Z" fill="#fff" opacity=".2"/>
    <g fill="#fff" opacity=".88"><path d="${star}" transform="translate(94 173)"/><path d="${star}" transform="translate(412 233) scale(.8)"/><path d="${star}" transform="translate(367 90) scale(.55)"/><path d="${star}" transform="translate(106 317) scale(.45)"/></g>
    <ellipse cx="256" cy="422" rx="105" ry="15" fill="${ink}" opacity=".12"/>`;
  const trims = [
    pucca ? '<path d="M230 301q26 21 52 0" fill="none" stroke="#ffb2bf"/>' : '<path d="M217 319l76 53m3-51-74 50" fill="none" stroke="#bfa5ee"/>',
    '<circle cx="256" cy="337" r="14" fill="#f7dc91"/><circle cx="262" cy="332" r="11" fill="#514473" stroke="none"/><path d="M212 371h88" stroke="#a599d2"/>',
    '<path d="M229 306q27 21 54 0m-69 65h84m-62-45v30m20-28v30m20-32v30" fill="none" stroke="#caefbb"/>',
    '<path d="M223 303l33 29 33-29-9 37-24-8-24 8Z" fill="#fff3dc" stroke-width="4"/><path d="M256 331v30" stroke="#fff3dc"/>',
    '<path d="M210 369q12 15 23 0 12 15 23 0 12 15 23 0 12 15 23 0" fill="none" stroke="#fff3dc"/><g fill="#fff3dc" stroke="none"><circle cx="230" cy="336" r="5"/><circle cx="256" cy="348" r="5"/><circle cx="282" cy="336" r="5"/></g>',
    '<path d="M256 315v61m-43-8h86" stroke="#ffdce5"/><path d="M275 327h12v12h-12z" fill="#ffdce5" stroke="none"/>',
  ];
  const accessories = [
    '',
    `<path d="${star}" transform="translate(328 158) rotate(13)" fill="#ffce57" stroke-width="4"/>`,
    '<path d="M249 216h14"/><path d="M212 207c-15-13-31 7 15 30 45-23 30-43 14-30l-14 9Z M270 207c-15-13-31 7 15 30 45-23 30-43 14-30l-14 9Z" fill="#ec547e" stroke-width="4"/>',
    '<path d="M332 153c-21-30-38 1-18 8-29 12-5 34 13 17 0 26 29 20 25-4 25 4 23-26 0-21 8-24-19-25-20 0Z" fill="#e196e6" stroke-width="4"/><circle cx="336" cy="166" r="9" fill="#ffe592" stroke-width="4"/>',
    '<path d="M280 299l20 43-19 10-18-46Z" fill="#9dd7f1"/><path d="M211 293q44 18 91 0l2 18q-48 21-94 0Z" fill="#b9e7fb"/>',
    '<path d="M328 158q-45-41-40-3l4 23q6 13 36-13 36 25 41 6l-2-27q-4-13-39 14Z" fill="#ec4965" stroke-width="4"/><circle cx="328" cy="160" r="8" fill="#ffacb7" stroke-width="4"/>',
  ];
  const hair = pucca ? `
    <circle cx="171" cy="132" r="43"/><circle cx="341" cy="132" r="43"/>
    <path d="M139 123q11-28 38-24m164 1q26 0 35 23" fill="none" stroke="#53415b"/>
    <path d="M173 166l15-18m136 0 15 18" stroke="#f34357" stroke-width="11"/>` : `
    <path d="M170 161q-49-25-54-75 29 20 57 15 32-3 39 33m130 27q49-25 54-75-29 20-57 15-32-3-39 33"/>
    <path d="M166 148l18-21m144 0 18 21" stroke="#db344c" stroke-width="10"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">${backdrop}${center(`
    <path d="M219 365h34l-5 43q-26 13-54 0-5-12 21-22Zm40 0h34l4 21q26 10 21 22-28 13-54 0Z" fill="${ink}"/>
    <path d="M206 317q-18 7-31 30-7 14 9 20 14 5 32-23m90-27q18 7 31 30 7 14-9 20-14 5-32-23" fill="${skin}"/>
    <path d="M224 291q-28 15-40 42l25 14-7 32q55 17 108 0l-7-32 25-14q-12-27-40-42Z" fill="${color}"/>
    ${trims[look.outfit]}
    <g fill="${ink}">${hair}<path d="M130 229c0-73 52-111 126-111s126 38 126 111c0 41-38 74-126 74s-126-33-126-74Z"/></g>
    <path d="M146 225q5-28 28-46 12 11 33 10 29 0 49-23 20 23 49 23 21 1 33-10 23 18 28 46 9 64-110 65t-110-65Z" fill="${skin}"/>
    <g fill="#f48f98" stroke="none"><ellipse cx="177" cy="246" rx="16" ry="9"/><ellipse cx="335" cy="246" rx="16" ry="9"/></g>
    ${pucca ? '<path d="M190 225q15-16 29 0m74 0q14-16 29 0m-78 24q12 16 24 0" fill="none"/>' : '<path d="M190 216l29 7m74 0 29-7m-78 40q12-6 24 0" fill="none"/><path d="M205 225v10m102-10v10" stroke-width="8"/>'}
    ${accessories[look.accessory]}
  `)}</svg>`;
}
