// Halke line icons (ek hi style poori site me)
const Icon = ({ size = 20, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const make = body => props => <Icon {...props}>{body}</Icon>;
export const Home = make(<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />);
export const Calendar = make(<><rect x="3" y="4.5" width="18" height="17" rx="3" /><path d="M8 2.5v4M16 2.5v4M3 10h18" /></>);
export const Pill = make(<path d="M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7zM8.5 8.5l7 7" />);
export const Pulse = make(<path d="M3 12h4l2.5-7 5 14 2.5-7h4" />);
export const File = make(<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />);
export const Pin = make(<><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>);
export const User = make(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.5-6 8-6s7 1.5 8 6" /></>);
export const Steth = make(<><path d="M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11.5" r="2.5" /></>);
export const Grid = make(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>);
export const Shield = make(<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4" />);
export const Chat = make(<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5A8 8 0 1 1 21 12z" />);
export const Phone = make(<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />);
export const Mail = make(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>);
export const Clock = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const Tooth = make(<path d="M7 3c2 0 3 1 5 1s3-1 5-1c2.5 0 4 2 3.5 5-.4 2.5-1.5 3.5-2 6-.5 3-1 7-2.5 7s-1.5-6-4-6-2.500 6-4 6-2-4-2.5-7c-.5-2.500-1.600-3.500-2-6C3 5 4.500 3 7 3z" />);
export const Face = make(<><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5c2 2 5 2 7 0M9 9.5h.01M15 9.5h.01" /></>);
export const Child = make(<><circle cx="12" cy="12" r="9" /><path d="M12 3c2 1 2 3.500 0 3.500M9 11h.01M15 11h.01M9.500 15.500c1.500 1 3.500 1 5 0" /></>);
export const Eye = make(<><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>);
export const Body = make(<><circle cx="13" cy="4.500" r="2" /><path d="M5 21l5-6 1-6 6 3 3-2M11 9 6 11M10 15l5 2v4" /></>);
export const Women = make(<><circle cx="12" cy="8" r="5.500" /><path d="M12 13.500V22M8.500 18h7" /></>);
export const Search = make(<><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>);
export const Facebook = make(<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />);
export const Instagram = make(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></>);
export const Youtube = make(<><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9 5 3-5 3z" /></>);
