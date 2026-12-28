// Company ki details yahan badlo
export const SITE = {
  name: 'Nexavise Healthcare',
  email: 'Nexaviseconsulting@gmail.com',
  phone: '9720772035',
  address: 'Bareilly, Uttar Pradesh',
  hours: '10 AM – 6 PM',
};
const place = encodeURIComponent(SITE.address);
export const MAP_EMBED = `https://www.google.com/maps?q=${place}&output=embed`;
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${place}`;
