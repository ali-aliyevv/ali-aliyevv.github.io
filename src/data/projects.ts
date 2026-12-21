import { GITHUB } from './profile';

/** A project as the palette, the terminal, the CV and the assistant list it. */
export interface Project {
  readonly id: string;
  /** display name */
  readonly n: string;
  readonly demo?: string;
  readonly code: string;
  /** one-line summary per language */
  readonly en: string;
  readonly az: string;
}

export const projects: readonly Project[] = [
  { id: 'kadrradar', n: 'KadrRadar', code: `${GITHUB}/KadrRadar`, en: 'HR attrition prediction, explained with SHAP', az: 'işçi ayrılması proqnozu, SHAP izahları ilə' },
  { id: 'chat', n: 'Chat App', demo: 'https://chat-app-nine-peach-92.vercel.app', code: `${GITHUB}/Chat-App`, en: 'real-time messenger with QR room invites and calls', az: 'QR dəvətli otaqlar və zənglərlə real-time messenjer' },
  { id: 'watchparty', n: 'WatchParty', demo: 'https://watch-party-rqe6.onrender.com', code: `${GITHUB}/Watch-Party`, en: 'watch-together app: films in sync, voice chat and a Netflix extension', az: 'birlikdə izləmə tətbiqi: sinxron film, səsli söhbət və Netflix genişlənməsi' },
  { id: 'barbershop', n: 'BarberShop App', demo: 'https://barber-shop-app-sable.vercel.app', code: `${GITHUB}/BarberShop-App`, en: 'bookings, barber profiles and an admin revenue page', az: 'rezervasiya, bərbər profilləri və admin gəlir səhifəsi' },
  { id: 'emi', n: 'Nanokompozit EMI Shielding Designer', demo: 'https://ali-aliyevv--nanokompozit-emi-shielding-designer-app-zqn6vn.streamlit.app/', code: `${GITHUB}/Nanokompozit-EMI-Shielding-Designer`, en: 'models how nanocomposites shield EM radiation', az: 'nanokompozitlərin EM şüalanmadan qorumasını modelləşdirir' },
  { id: 'magcool', n: 'MagCool Pro', code: `${GITHUB}/MagCool-Pro`, en: 'decision support for magnetic refrigeration materials', az: 'maqnit soyutma materialları üçün qərar dəstəyi' },
  { id: 'weather', n: 'Weather App', demo: 'https://weather-app-five-omega-17.vercel.app', code: `${GITHUB}/weather-app`, en: 'Next.js 14 weather app that keeps its API key hidden', az: 'API açarını gizli saxlayan Next.js 14 hava tətbiqi' },
  { id: 'final', n: 'Final Project', code: `${GITHUB}/Final-Project`, en: 'full web app with C# on the server', az: 'server tərəfi C# olan tam veb tətbiq' },
  { id: 'sikayetvar', n: 'SikayetVar', code: `${GITHUB}/SikayetVar`, en: 'main page of a complaint platform', az: 'şikayət platformasının əsas səhifəsi' },
];

/** Looks a project up by id. Throws at build time if the id is wrong. */
export function project(id: string): Project {
  const p = projects.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown project: ${id}`);
  return p;
}
