import { useState } from 'react';
import { SITE } from '../site.js';
import { Facilities, WhyUs } from '../sections.jsx';

export default function About() {
  const rows = [['Hospital registration no.', SITE.regNo], ['GST number', SITE.gstNo]];
  const empanel = (SITE.empanel || '').split(',').map(x => x.trim()).filter(Boolean);
  const [today] = useState(() => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10));
  const valid = SITE.certName && SITE.certValidTill >= today;
  return (
    <>
      <WhyUs />
      <Facilities />
      <section className="wrap two-col">
        <div className="card">
          <h3>Registration details</h3>
          {rows.map(([label, value]) => <p key={label}><span>{`${label}:`}</span> <b>{value || 'To be updated'}</b></p>)}
          <h3 className="gap">Empanelment</h3>
          {empanel.length ? <div className="chips start">{empanel.map(x => <span className="tag" key={x}>{x}</span>)}</div> : <p>To be updated</p>}
        </div>
        <div className="card center cert">
          <h3>Registered Pharmacist</h3>
          {valid ? <>
            <strong>{SITE.certName}</strong>
            <p>{SITE.certQual}</p>
            <p>Reg. no. {SITE.certRegNo}<br />Valid till {SITE.certValidTill}</p>
          </> : <p>The certificate will be added after renewal.</p>}
          <a className="btn outline" href="https://uppc.up.gov.in" target="_blank" rel="noreferrer">Verify on UP Pharmacy Council website</a>
        </div>
      </section>
    </>
  );
}
