import { ReactNode } from "react";

/*
 * Tab icons drawn in the mascot's flat style: solid fills in the onion palette, no outlines.
 * They are sized in em, so they follow the font size of the button they sit in.
 */

const Art = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 32 32" width="1em" height="1em" aria-hidden="true" focusable="false" className="block">
    {children}
  </svg>
);

/** Folded jeans with copper stitching */
export const OutfitArt = () => (
  <Art>
    <path d="M8.6 4h14.8l.4 4H8.2z" fill="#2F5480"/>
    <path d="M8.2 8h15.6l1.7 19.2a1 1 0 0 1-1 1.1h-5.3a1 1 0 0 1-1-.8L16 13.6l-2.2 13.9a1 1 0 0 1-1 .8H7.5a1 1 0 0 1-1-1.1z" fill="#4A78AC"/>
    <path d="M8.2 8h3.4l-.4 2.4c-1.2 6-1.9 11.6-2.2 17.9H7.5a1 1 0 0 1-1-1.1z" fill="#3B6596"/>
    <path d="M16 13.6 18 26c.3-5.8 0-11-.8-15.6z" fill="#3B6596"/>
    <path d="M6.6 25.6h6.6l-.3 1.9a1 1 0 0 1-1 .8H7.5a1 1 0 0 1-1-1.1zM18.8 25.6h6.6l.1 1.6a1 1 0 0 1-1 1.1h-5.3a1 1 0 0 1-1-.8z" fill="#86A9D2"/>
    <path d="M10.3 8.3c.2 1.8 1 2.8 2.6 3.1M21.7 8.3c-.2 1.8-1 2.8-2.6 3.1M16 8v5" fill="none" stroke="#E3A453" strokeWidth=".9" strokeLinecap="round"/>
    <circle cx="16" cy="6" r="1.15" fill="#E3A453"/>
  </Art>
);

/** A winding road from a green start to an onion-red pin */
export const PlanArt = () => (
  <Art>
    <path d="M8 27c0-6 16-5.5 16-12.5 0-4.4-5.6-5-5.6-8" fill="none" stroke="#C8782F" strokeWidth="5.2" strokeLinecap="round"/>
    <path d="M8 27c0-6 16-5.5 16-12.5 0-4.4-5.6-5-5.6-8" fill="none" stroke="#FBE3B4" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1.8 2.2"/>
    <circle cx="8" cy="27" r="3" fill="#5E8C3A"/>
    <circle cx="8" cy="27" r="1.2" fill="#FBE3B4"/>
    <path d="M18.4 11.5c-2.9-3.3-3.7-5-3.7-6.6a3.7 3.7 0 0 1 7.4 0c0 1.6-.8 3.3-3.7 6.6z" fill="#9B3354"/>
    <circle cx="18.4" cy="4.9" r="1.4" fill="#F4CE87"/>
  </Art>
);

/** A rolling suitcase with a red onion sticker */
export const TripArt = () => (
  <Art>
    <path d="M13 11V4.5h6V11" fill="none" stroke="#6E1F3B" strokeWidth="1.8" strokeLinejoin="round"/>
    <circle cx="12" cy="28" r="1.5" fill="#2A1F17"/>
    <circle cx="20" cy="28" r="1.5" fill="#2A1F17"/>
    <rect x="7.5" y="10.5" width="17" height="17" rx="4.5" fill="#C8782F"/>
    <path d="M11.5 13v12M16 13v12M20.5 13v12" stroke="#E3A453" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="20.5" cy="22.5" r="3" fill="#9B3354"/>
    <path d="M20.5 20.3c.9 1.4 1.8 2 1.8 3a1.8 1.8 0 0 1-3.6 0c0-1 .9-1.6 1.8-3z" fill="#F4CE87"/>
  </Art>
);

/** A gear cut like an onion slice, rings and all */
export const SettingsArt = () => (
  <Art>
    <path d="M26.30 13.48 L29.05 14.03 L29.05 17.97 L26.30 18.52 L25.06 21.50 L26.62 23.83 L23.83 26.62 L21.50 25.06 L18.52 26.30 L17.97 29.05 L14.03 29.05 L13.48 26.30 L10.50 25.06 L8.17 26.62 L5.38 23.83 L6.94 21.50 L5.70 18.52 L2.95 17.97 L2.95 14.03 L5.70 13.48 L6.94 10.50 L5.38 8.17 L8.17 5.38 L10.50 6.94 L13.48 5.70 L14.03 2.95 L17.97 2.95 L18.52 5.70 L21.50 6.94 L23.83 5.38 L26.62 8.17 L25.06 10.50Z" fill="#E3A453" stroke="#E3A453" strokeWidth="1.6" strokeLinejoin="round"/>
    <circle cx="16" cy="16" r="8.6" fill="#F7DDA6"/>
    <circle cx="16" cy="16" r="6.4" fill="none" stroke="#E3A453" strokeWidth="1.3"/>
    <circle cx="16" cy="16" r="3.9" fill="none" stroke="#E3A453" strokeWidth="1.3"/>
    <circle cx="16" cy="16" r="1.5" fill="#C8782F"/>
  </Art>
);
