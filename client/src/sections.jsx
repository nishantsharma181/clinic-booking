import { useState } from 'react';
import { t } from './i18n.js';
import { Words } from './extras.jsx';
import { Pill, Shield, File, Phone, Steth, Calendar, Pulse, Pin } from './icons.jsx';

const facilities = [
  [Pill, 'Pharmacy', 'Order medicines online.', '#store'],
  [Shield, 'Health Checkup', 'Packages you can book.', '#checkup'],
  [File, 'Online Reports', 'See them after login.', '#care'],
  [Phone, '24x7 Emergency', 'Call 112 at any time.', 'tel:112'],
  [Pulse, 'Ambulance', 'Government ambulance: call 108.', 'tel:108'],
  [Pin, 'Wheelchair and Parking', 'Sample: please confirm with the clinic.', '#info'],
];
export function Facilities() {
  return (
    <section className="wrap">
      <Words text={t('Our Facilities')} />
      <div className="facilities">
        {facilities.map(([Icon, title, text, href]) => (
          <a className="card facility" href={href} key={title}><span className="icon small-icon"><Icon size={20} /></span><span><h3>{title}</h3><p>{text}</p></span></a>
        ))}
      </div>
    </section>
  );
}

const reasons = [
  [Calendar, 'Book in a minute', 'Pick a free slot without waiting on a phone call.'],
  [Steth, 'Choose your doctor', 'See timing, fee and ratings before you book.'],
  [File, 'Records in one place', 'Prescriptions and reports stay in your account.'],
  [Shield, 'For the whole family', 'One login for parents and children.'],
];
export function WhyUs() {
  const [missing, setMissing] = useState(false);
  return (
    <section className="wrap why">
      <div className="why-photo">{!missing && <img src="/photos/why.jpg" alt="Our clinic" onError={() => setMissing(true)} />}{missing && <span>Photo: why.jpg</span>}</div>
      <div>
        <h2 className="left">{t('Why choose us')}</h2>
        {reasons.map(([Icon, title, text]) => (
          <div className="reason" key={title}><span className="icon small-icon"><Icon size={20} /></span><div><h3>{title}</h3><p>{text}</p></div></div>
        ))}
        <a className="btn cta-btn why-cta" href="#book">{t('Book Appointment')}</a>
      </div>
    </section>
  );
}
