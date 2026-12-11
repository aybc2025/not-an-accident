// Inline SVG icons on a 24px grid, 1.75px stroke. Decorative unless a title is given.
const PATHS = {
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  data: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  crossing: 'M5 4v16M9.5 4v16M14 4v16M18.5 4v16',
  road: 'M8 3 5 21M16 3l3 18M12 4v3M12 11v3M12 18v2',
  act: 'M3 11l18-7-7 18-2-8z',
  about: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5',
  timeline: 'M6 3v1M6 8v2M6 14v2M6 20v1M4 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M11 6h9M11 12h7M11 18h9',
  close: 'M6 6l12 12M18 6 6 18',
  play: 'M7 4.5v15l12.5-7.5z',
  pause: 'M8 5v14M16 5v14',
  list: 'M9 6h12M9 12h12M9 18h12M4 6h.5M4 12h.5M4 18h.5',
  layers: 'M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5',
  filter: 'M4 6h16M7 12h10M10 18h4',
  share: 'M12 3v12M7 8l5-5 5 5M5 14v5h14v-5',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  chevron: 'M9 6l6 6-6 6',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  walk: 'M13 4.5a1.5 1.5 0 1 0 0-.01M10 21l2.5-6.5L15 17v4M9 12l2-4.5 3 1.5 2 3M11 7.5 8.5 9.5 7 13',
  bike: 'M6 18a3 3 0 1 0 0-.01M18 18a3 3 0 1 0 0-.01M6 18l4-8h6l2 8M10 10 8.5 6H7M16 10l-2-4h2.5',
  moto: 'M5.5 17.5a2.5 2.5 0 1 0 0-.01M18.5 17.5a2.5 2.5 0 1 0 0-.01M5.5 17.5h4l3-5h4l2 5M12.5 12.5 11 9h-3M16.5 12.5 15 8h2.5',
  car: 'M4 16v-4l2-5h12l2 5v4M4 16h16M7 16v2M17 16v2M7 12.5h.5M16.5 12.5h.5',
  unknown: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5',
};

export function Icon({ name, size = 20, title, className }) {
  return (
    <svg
      className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}

const MODE_ICON = { walking: 'walk', skateboard: 'walk', cycling: 'bike', motorcycle: 'moto', vehicle: 'car', unknown: 'unknown' };
export const ModeIcon = ({ mode, size }) => <Icon name={MODE_ICON[mode] ?? 'unknown'} size={size} />;
