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

/** A folded map with a dotted route to an onion-topped pin */
export const PlanArt = () => (
  <Art>
    <path d="M4 8.5 11 5.5v20l-7 3z" fill="#E9B66B"/>
    <path d="M11 5.5 21 8.5v20l-10-3z" fill="#F7DDA6"/>
    <path d="M21 8.5 28 5.5v20l-7 3z" fill="#E9B66B"/>
    <path d="M7 23.5c3-.5 4.5-2.5 7-3.5s5-.5 7.5-3" fill="none" stroke="#C8782F" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1.6 2"/>
    <circle cx="7" cy="23.5" r="1.4" fill="#C8782F"/>
    <path d="M22 19.5c-3.4-3.9-4.4-5.9-4.4-7.9a4.4 4.4 0 0 1 8.8 0c0 2-1 4-4.4 7.9z" fill="#9B3354"/>
    <circle cx="22" cy="11.6" r="1.7" fill="#F4CE87"/>
    <path d="M22 7.3c-.6-1.6-1.8-2.2-3-2 .9.7 1.9 1.3 3 2zM22 7.3c.6-1.8 2-2.4 3.2-2.2-1 .8-2 1.5-3.2 2.2z" fill="#5E8C3A"/>
  </Art>
);

/** A backpack with a red-onion flap */
export const TripArt = () => (
  <Art>
    <path d="M12.5 7.5V6a3.5 3.5 0 0 1 7 0v1.5" fill="none" stroke="#6E1F3B" strokeWidth="1.8" strokeLinecap="round"/>
    <rect x="5.5" y="12.5" width="3" height="11" rx="1.5" fill="#A9612A"/>
    <rect x="23.5" y="12.5" width="3" height="11" rx="1.5" fill="#A9612A"/>
    <rect x="7" y="7.5" width="18" height="21" rx="6" fill="#C8782F"/>
    <path d="M7 13.5a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v1.2c-2.6 1.3-5.6 2-9 2s-6.4-.7-9-2z" fill="#9B3354"/>
    <rect x="14.6" y="14.2" width="2.8" height="3.6" rx=".8" fill="#F4CE87"/>
    <rect x="10" y="19.5" width="12" height="7" rx="3" fill="#E3A453"/>
    <path d="M12.5 22h7" stroke="#C8782F" strokeWidth="1.1" strokeLinecap="round"/>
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
