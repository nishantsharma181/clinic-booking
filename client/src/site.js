// Company ki default details. Super admin panel se badli ja sakti hain.
export const SITE = {
  name: 'Nexavise Healthcare',
  email: 'Nexaviseconsulting@gmail.com',
  phone: '9720772035',
  address: 'Bareilly, Uttar Pradesh',
  hours: '10 AM – 6 PM',
  notice: '',
  regNo: '', gstNo: '', empanel: '', facebook: '', instagram: '', youtube: '',
  certName: '', certQual: '', certRegNo: '', certValidTill: '',
};
const place = () => encodeURIComponent(SITE.address);
export const mapEmbed = () => `https://www.google.com/maps?q=${place()}&output=embed`;
export const directions = () => `https://www.google.com/maps/dir/?api=1&destination=${place()}`;
