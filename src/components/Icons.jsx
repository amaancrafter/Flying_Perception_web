const P = (d) => (props) => (
  <svg viewBox="0 0 24 24" width={props.size || 18} height={props.size || 18} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{d}</svg>
);
export const IconPlane = P(<path d="M2 16l20-8-4 10-5-3-3 4-1-5z" />);
export const IconMap = P(<><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>);
export const IconBook = P(<><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M4 19V5" /></>);
export const IconSearch = P(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>);
export const IconGear = P(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></>);
export const IconPlus = P(<path d="M12 5v14M5 12h14" />);
export const IconTrash = P(<><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>);
export const IconUp = P(<path d="M6 15l6-6 6 6" />);
export const IconDown = P(<path d="M6 9l6 6 6-6" />);
export const IconNotes = P(<><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h7M9 8h3" /></>);
export const IconBoard = P(<><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /><path d="M11 7h4v6" /></>);
export const IconTodo = P(<><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="10" rx="1" /><rect x="17" y="4" width="4" height="7" rx="1" /></>);
export const IconImage = P(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 17l-5-5-9 8" /></>);
export const IconLink = P(<><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></>);
export const IconX = P(<path d="M6 6l12 12M18 6L6 18" />);
export const IconCheck = P(<path d="M5 12l5 5 9-10" />);
export const IconSticky = P(<><path d="M4 4h16v10l-6 6H4z" /><path d="M14 20v-6h6" /></>);
export const IconBox = P(<rect x="4" y="6" width="16" height="12" rx="3" />);
export const IconText = P(<path d="M5 6h14M12 6v13" />);
export const BLOCK_ICONS = { notes: IconNotes, board: IconBoard, todo: IconTodo, papers: IconBook, image: IconImage };
