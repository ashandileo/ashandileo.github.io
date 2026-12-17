/** Small line icons for the Teazzi screens, drawn on a 24 grid. */
const paths = {
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6', check: 'M5 12.500l4.500 4.500L19 7.500', plus: 'M12 5v14M5 12h14',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', cup: 'M6 8h12l-1.500 13h-9zM5 8h14M12 8l1.500-5H16', doc: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6 8-6s8 2 8 6', users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6', pin: 'M12 21s7-6.500 7-12a7 7 0 1 0-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5', bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2', edit: 'M4 20l1-5L16 4l4 4L9 19z', chat: 'M4 5h16v11H10l-5 4v-4H4z',
  ticket: 'M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10', leaf: 'M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8',
  clipboard: 'M6 5h12v16H6zM9 3h6v4H9zM9 12h6M9 16h4', picture: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.500 10h.01', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
};
export type GlyphName = keyof typeof paths;
export const Glyph = ({ name }: { name: GlyphName }) => <svg className="tz-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;
