// Menu, home aur booking ke liye Hindi. Jo shabd yahan nahi hai wo English me dikhta hai.
const HI = {
  'Home': 'होम', 'Specialities': 'विभाग', 'Doctors': 'डॉक्टर', 'Health Checkup': 'हेल्थ चेकअप', 'Medicines': 'दवाइयाँ', 'More': 'और',
  'Login': 'लॉगिन', 'Logout': 'लॉगआउट', 'Book Appointment': 'अपॉइंटमेंट बुक करें', 'Find a Doctor': 'डॉक्टर खोजें', 'Book': 'बुक', 'My bookings': 'मेरी बुकिंग', 'Call': 'कॉल',
  'About and Certificates': 'हमारे बारे में और सर्टिफिकेट', 'Contact and Map': 'संपर्क और नक्शा', 'Patient Care': 'मरीज़ देखभाल', 'Medicine Membership': 'दवा मेंबरशिप',
  'Medicine Reminder': 'दवा रिमाइंडर', 'Health Blog': 'हेल्थ ब्लॉग', 'Token Display': 'टोकन स्क्रीन', 'My Appointments': 'मेरी अपॉइंटमेंट', 'Profile and Family': 'प्रोफ़ाइल और परिवार',
  'Order Medicines': 'दवा मंगाएँ', 'Home delivery': 'घर पर डिलीवरी', 'By speciality': 'विभाग के अनुसार', 'Choose a package': 'पैकेज चुनें', 'Emergency': 'इमरजेंसी',
  'Our Specialities': 'हमारे विभाग', 'Our Doctors': 'हमारे डॉक्टर', 'Why choose us': 'हमें क्यों चुनें', 'Our Facilities': 'हमारी सुविधाएँ',
  'Health Checkup Packages': 'हेल्थ चेकअप पैकेज', 'Book in 3 easy steps': '3 आसान कदमों में बुकिंग', 'Common Questions': 'आम सवाल', 'Find slots': 'समय देखें',
  'Doctor': 'डॉक्टर', 'Date': 'तारीख', 'Any doctor': 'कोई भी डॉक्टर', 'Book an Appointment': 'अपॉइंटमेंट बुक करें', 'Appointment for': 'किसके लिए',
  'Myself': 'खुद के लिए', 'Choose doctor': 'डॉक्टर चुनें', 'Choose service': 'सेवा चुनें', 'Pick a date': 'तारीख चुनें', 'Pick a time': 'समय चुनें',
  'Payment': 'भुगतान', 'Confirm Booking': 'बुकिंग पक्की करें', '24x7 Emergency': '24x7 इमरजेंसी',
};
const saved = () => { try { return localStorage.getItem('lang'); } catch { return ''; } };
export const LANG = saved() === 'hi' ? 'hi' : 'en';
export const t = text => (LANG === 'hi' && HI[text]) || text;
export function switchLang() {
  try { localStorage.setItem('lang', LANG === 'hi' ? 'en' : 'hi'); } catch { return; }
  window.location.reload();
}
