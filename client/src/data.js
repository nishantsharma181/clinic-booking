import { Steth, Tooth, Face, Pulse, Child, Eye, Body, Women } from './icons.jsx';

// Aam jaankari; ilaaj ka faisla doctor hi karta hai
export const SPECIALITIES = [
  { slug: 'general', name: 'General Medicine', doctor: 'General Physician', Icon: Steth, tone: '#007ba7', text: 'Fever, cough, stomach and routine care.',
    treatments: ['Fever and infections', 'Cough and cold', 'Stomach problems', 'Routine health check'],
    faqs: [['When should I see a physician?', 'For fever, cough, weakness or a routine check. In an emergency call 112.'], ['What should I bring?', 'Old prescriptions and reports, if you have them.']] },
  { slug: 'dental', name: 'Dental Care', doctor: 'Dentist', Icon: Tooth, tone: '#0f766e', text: 'Tooth pain, cleaning and gum care.',
    treatments: ['Teeth cleaning', 'Cavity filling', 'Gum care', 'Tooth pain advice'],
    faqs: [['How often should I get a check-up?', 'Many dentists suggest once or twice a year. Your dentist will tell you.'], ['Can I eat before the visit?', 'Usually yes. Brush before you come.']] },
  { slug: 'skin', name: 'Dermatology', doctor: 'Dermatologist', Icon: Face, tone: '#b45309', text: 'Acne, rash and hair fall.',
    treatments: ['Acne care', 'Skin rash and allergy', 'Hair fall consultation', 'Skin check'],
    faqs: [['Should I apply cream before coming?', 'It is better to show the skin without new creams.'], ['Will one visit be enough?', 'Some skin concerns need follow-up visits.']] },
  { slug: 'child', name: 'Child Care', doctor: 'Pediatrician', Icon: Child, tone: '#7c3aed', text: 'Health care for babies and children.',
    treatments: ['Child fever and cough', 'Growth check', 'Vaccination advice', 'Nutrition advice'],
    faqs: [['Can I book for my child?', 'Yes. Add your child under Family in your profile.'], ['What should I carry?', 'The vaccination card and old reports.']] },
  { slug: 'eye', name: 'Eye Care', doctor: 'Ophthalmologist', Icon: Eye, tone: '#0369a1', text: 'Vision check, redness and irritation.',
    treatments: ['Vision test', 'Glasses advice', 'Red or itchy eyes', 'Screen strain'],
    faqs: [['Should I bring my glasses?', 'Yes, bring your current glasses or lenses.'], ['Is sudden vision loss urgent?', 'Yes. Go to a hospital at once or call 112.']] },
  { slug: 'physio', name: 'Physiotherapy', doctor: 'Physiotherapist', Icon: Body, tone: '#15803d', text: 'Back, neck and joint pain.',
    treatments: ['Back and neck pain', 'Joint stiffness', 'Sports injury recovery', 'Posture guidance'],
    faqs: [['What should I wear?', 'Comfortable clothes that let you move.'], ['How many sessions?', 'The physiotherapist decides after checking you.']] },
  { slug: 'women', name: "Women's Health", doctor: 'Gynecologist', Icon: Women, tone: '#be185d', text: 'Care and advice for women.',
    treatments: ['Period problems', 'Pregnancy consultation', 'Routine check-up', 'Hormonal concerns'],
    faqs: [['Can I see the doctor in private?', 'Yes, consultation is private.'], ['What should I note before the visit?', 'Your last period date and any medicines you take.']] },
  { slug: 'heart', name: 'Cardiology', doctor: 'Cardiologist', Icon: Pulse, tone: '#b91c1c', text: 'BP checks and heart health advice.',
    treatments: ['Blood pressure check', 'Cholesterol advice', 'Heart health review', 'Follow-up care'],
    faqs: [['I have chest pain now. Should I book?', 'No. Do not wait. Call 112 right away.'], ['What should I bring?', 'BP readings, ECG and reports, if any.']] },
];
export const specialityOf = doctor => SPECIALITIES.find(s => s.doctor === doctor?.specialty);
export const RELATIONS = ['Mother', 'Father', 'Spouse', 'Child', 'Brother', 'Sister', 'Grandparent', 'Other'];
// Aaj se n din baad ki tareekh IST me
export const day = n => new Date(Date.now() + 5.5 * 3600000 + n * 86400000).toISOString().slice(0, 10);
