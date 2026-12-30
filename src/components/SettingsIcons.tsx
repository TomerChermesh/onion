import { ReactNode } from "react";

/*
 * Settings icons in the same flat style as the tab icons: solid fills in the onion palette,
 * no outlines. Sized in em.
 */

const Art = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 32 32" width="1em" height="1em" aria-hidden="true" focusable="false" className="block">
    {children}
  </svg>
);

export const SETTINGS_ART = {
  /** A bell with a sprout */
  reminder: (
    <Art>
      <path d="M16 4.2c-.7-1.5-2-2.1-3.2-1.9.9.8 2 1.4 3.2 1.9zM16 4.2c.8-1.7 2.2-2.3 3.5-2-1 .9-2.2 1.5-3.5 2z" fill="#5E8C3A"/>
      <circle cx="16" cy="25.6" r="2.6" fill="#C8782F"/>
      <path d="M16 5c-5 0-8.2 3.8-8.2 8.6v5.2L5.6 22.4a1 1 0 0 0 .9 1.5h19a1 1 0 0 0 .9-1.5l-2.2-3.6v-5.2C24.2 8.8 21 5 16 5z" fill="#E3A453"/>
      <path d="M11.2 12.6c.3-2.6 2-4.6 4.4-5" fill="none" stroke="#FBE3B4" strokeWidth="1.8" strokeLinecap="round"/>
    </Art>
  ),
  /** A knit beanie */
  feel: (
    <Art>
      <circle cx="16" cy="5.6" r="3.2" fill="#F4CE87"/>
      <path d="M5.5 21c0-7 4.6-12.4 10.5-12.4S26.5 14 26.5 21z" fill="#9B3354"/>
      <path d="M10 11.5v9.5M14 9.2V21M18 9.2V21M22 11.5v9.5" stroke="#6E1F3B" strokeWidth="1.3" strokeLinecap="round" opacity=".55"/>
      <rect x="4" y="20" width="24" height="7" rx="3.5" fill="#E3A453"/>
      <path d="M8 23.5h16" stroke="#C8782F" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="1.4 1.8"/>
    </Art>
  ),
  /** A bike */
  mode: (
    <Art>
      <circle cx="8.5" cy="21.5" r="5.6" fill="none" stroke="#2A1F17" strokeWidth="2.2"/>
      <circle cx="23.5" cy="21.5" r="5.6" fill="none" stroke="#2A1F17" strokeWidth="2.2"/>
      <path d="M8.5 21.5 13 12.5h8.6l2 9M13 12.5 16.6 21.5h7M16.6 21.5l4.2-9" fill="none" stroke="#9B3354" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M11.2 9.8h4" stroke="#2A1F17" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M21 12.4 20 8.6h3.2" fill="none" stroke="#2A1F17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="16.6" cy="21.5" r="1.6" fill="#E3A453"/>
    </Art>
  ),
  /** A tee on a hanger */
  style: (
    <Art>
      <path d="M16 9.2V8a2.4 2.4 0 1 1 2.4-2.4" fill="none" stroke="#C8782F" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M11.5 10.5 16 9l4.5 1.5 6.2 3.3-2.3 5-3-1.3V28h-10.8V17.5l-3 1.3-2.3-5z" fill="#E3A453"/>
      <path d="M13.2 10c.6 1.6 1.6 2.4 2.8 2.4s2.2-.8 2.8-2.4" fill="none" stroke="#C8782F" strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M10.6 22h10.8" stroke="#F4CE87" strokeWidth="1.6"/>
    </Art>
  ),
  /** A red-onion pin */
  place: (
    <Art>
      <ellipse cx="16" cy="28" rx="6" ry="1.6" fill="#2A1F17" opacity=".15"/>
      <path d="M16 27.5c-6-6.6-8.4-10.3-8.4-14a8.4 8.4 0 0 1 16.8 0c0 3.7-2.4 7.4-8.4 14z" fill="#9B3354"/>
      <circle cx="16" cy="13.5" r="3.6" fill="#F4CE87"/>
      <path d="M16 5.4c-.8-1.8-2.2-2.5-3.6-2.3 1.1 1 2.3 1.7 3.6 2.3zM16 5.4c.9-2 2.5-2.7 3.9-2.4-1.1 1.1-2.5 1.8-3.9 2.4z" fill="#5E8C3A"/>
    </Art>
  ),
  /** Sun behind a cloud */
  sources: (
    <Art>
      <circle cx="20.5" cy="11" r="6" fill="#E3A453"/>
      <path d="M20.5 2.5v1.8M27.5 5l-1.3 1.3M30 11h-1.8" stroke="#E3A453" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M9 26.5a5.5 5.5 0 0 1-.6-11 7 7 0 0 1 13.4 1.6 4.7 4.7 0 0 1 .7 9.4z" fill="#86A9D2"/>
      <path d="M9.5 26.5h12.2" stroke="#4A78AC" strokeWidth="1.4" strokeLinecap="round" opacity=".6"/>
    </Art>
  ),
  /** A thermometer */
  units: (
    <Art>
      <rect x="12.4" y="3.5" width="7.2" height="20" rx="3.6" fill="#FBE3B4"/>
      <rect x="14.4" y="10" width="3.2" height="13" rx="1.6" fill="#9B3354"/>
      <circle cx="16" cy="24" r="5.2" fill="#9B3354"/>
      <circle cx="14.4" cy="22.6" r="1.3" fill="#F4CE87" opacity=".8"/>
      <path d="M20.6 8h2.4M20.6 12h3.4M20.6 16h2.4" stroke="#C8782F" strokeWidth="1.5" strokeLinecap="round"/>
    </Art>
  ),
  /** Two speech bubbles, Hebrew and English */
  lang: (
    <Art>
      <path d="M4 7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v5a3.5 3.5 0 0 1-3.5 3.5H10l-4 3.2V16h0A3.5 3.5 0 0 1 4 12.5z" fill="#E3A453"/>
      <path d="M12 16.5v-.5h4.5A3.5 3.5 0 0 0 20 12.5V11h4.5A3.5 3.5 0 0 1 28 14.5v5a3.5 3.5 0 0 1-3.5 3.5H26v3.2L22 23h-6.5a3.5 3.5 0 0 1-3.5-3.5z" fill="#4A78AC"/>
      <text x="12" y="13.6" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#2A1F17" fontFamily="Rubik, sans-serif">א</text>
      <text x="20" y="20.6" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#FBE3B4" fontFamily="Rubik, sans-serif">A</text>
    </Art>
  ),
  /** A calendar page */
  calendar: (
    <Art>
      <rect x="5" y="6.5" width="22" height="21.5" rx="4" fill="#FBE3B4"/>
      <path d="M5 10.5a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4V13H5z" fill="#4A78AC"/>
      <rect x="10" y="3.5" width="2.4" height="6" rx="1.2" fill="#2F5480"/>
      <rect x="19.6" y="3.5" width="2.4" height="6" rx="1.2" fill="#2F5480"/>
      <circle cx="10.5" cy="17.5" r="1.4" fill="#E3A453"/>
      <circle cx="16" cy="17.5" r="1.4" fill="#E3A453"/>
      <circle cx="21.5" cy="17.5" r="1.4" fill="#E3A453"/>
      <circle cx="10.5" cy="22.6" r="1.4" fill="#E3A453"/>
      <circle cx="16" cy="22.6" r="2" fill="#9B3354"/>
      <circle cx="21.5" cy="22.6" r="1.4" fill="#E3A453"/>
    </Art>
  ),
  /** A phone with the onion on screen */
  install: (
    <Art>
      <rect x="8.5" y="2.5" width="15" height="27" rx="4" fill="#6E1F3B"/>
      <rect x="10.3" y="5.5" width="11.4" height="19.5" rx="1.8" fill="#FBE3B4"/>
      <path d="M16 9.6c1.3 2.6 4.6 3.9 4.6 7.6 0 2.6-2 4.4-4.6 4.4s-4.6-1.8-4.6-4.4c0-3.7 3.3-5 4.6-7.6z" fill="#E3A453"/>
      <path d="M16 9.8c-.5-1.3-1.5-1.8-2.5-1.6.7.7 1.5 1.2 2.5 1.6zM16 9.8c.5-1.4 1.6-1.9 2.6-1.7-.8.8-1.7 1.3-2.6 1.7z" fill="#5E8C3A"/>
      <rect x="14" y="26.6" width="4" height="1.2" rx=".6" fill="#F4CE87"/>
    </Art>
  ),
  /** A light bulb */
  how: (
    <Art>
      <path d="M16 3.5a8.5 8.5 0 0 0-5 15.4c.9.7 1.5 1.7 1.5 2.8v.8h7v-.8c0-1.1.6-2.1 1.5-2.8A8.5 8.5 0 0 0 16 3.5z" fill="#F4CE87"/>
      <path d="M11.8 9.8a5 5 0 0 1 3.4-2.8" fill="none" stroke="#FBF1DE" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M14 22.5 13.2 14l1.4 1.2 1.4-1.4 1.4 1.4 1.4-1.2-.8 8.5" fill="none" stroke="#C8782F" strokeWidth="1.2" strokeLinejoin="round"/>
      <rect x="12.3" y="22.5" width="7.4" height="3" rx="1" fill="#C8782F"/>
      <rect x="13.2" y="25.5" width="5.6" height="2.8" rx="1.2" fill="#6E1F3B"/>
    </Art>
  ),
  /** A smiling star */
  rate: (
    <Art>
      <path d="m16 3.8 3.7 7.6 8.3 1.2-6 5.9 1.4 8.3L16 22.9l-7.4 3.9L10 18.5l-6-5.9 8.3-1.2z" fill="#E3A453" stroke="#E3A453" strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="m16 3.8 3.7 7.6 8.3 1.2-6 5.9 1.4 8.3L16 22.9z" fill="#C8782F" opacity=".45"/>
      <circle cx="13" cy="15" r="1.2" fill="#2A1F17"/>
      <circle cx="19" cy="15" r="1.2" fill="#2A1F17"/>
      <path d="M13.8 18.2c1.3 1.1 3.1 1.1 4.4 0" fill="none" stroke="#2A1F17" strokeWidth="1.2" strokeLinecap="round"/>
    </Art>
  ),
  /** An open book */
  about: (
    <Art>
      <path d="M16 8.5C13.5 6.5 9.5 6 4.5 6.8V25c5-.8 9-.3 11.5 1.7z" fill="#FBE3B4"/>
      <path d="M16 8.5c2.5-2 6.5-2.5 11.5-1.7V25c-5-.8-9-.3-11.5 1.7z" fill="#F4CE87"/>
      <path d="M4.5 25c5-.8 9-.3 11.5 1.7 2.5-2 6.5-2.5 11.5-1.7v2c-5-.8-9-.3-11.5 1.7C13.5 26.7 9.5 26.2 4.5 27z" fill="#9B3354"/>
      <path d="M7.5 11.5c2.5-.3 4.8 0 6.4.8M7.5 15.5c2.5-.3 4.8 0 6.4.8M18.1 12.3c1.6-.8 3.9-1.1 6.4-.8M18.1 16.3c1.6-.8 3.9-1.1 6.4-.8" fill="none" stroke="#C8782F" strokeWidth="1.2" strokeLinecap="round"/>
    </Art>
  ),
  /** A shield with a lock */
  data: (
    <Art>
      <path d="M16 3.5 26 7.3v7.4c0 6.4-4.2 11.2-10 13.8C10.2 25.9 6 21.1 6 14.7V7.3z" fill="#5E8C3A"/>
      <path d="M16 3.5 26 7.3v7.4c0 6.4-4.2 11.2-10 13.8z" fill="#4C7A2E"/>
      <rect x="11.5" y="13.8" width="9" height="7.4" rx="1.8" fill="#F4CE87"/>
      <path d="M13.4 13.8v-1.6a2.6 2.6 0 0 1 5.2 0v1.6" fill="none" stroke="#F4CE87" strokeWidth="1.6"/>
      <circle cx="16" cy="17.4" r="1.2" fill="#6E1F3B"/>
    </Art>
  ),
};
