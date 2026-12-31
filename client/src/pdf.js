import { jsPDF } from 'jspdf';
import { SITE } from './site.js';
import { qrMatrix, verifyUrl } from './qr.js';

// Lambi lines apne aap todta hai; page bhar jaye to naya page
function make(title, lines, file, qr) {
  const pdf = new jsPDF();
  pdf.setFontSize(16);
  pdf.text(`${SITE.name} - ${title}`, 20, 22);
  pdf.setFontSize(11);
  let y = 36;
  lines.flatMap(line => pdf.splitTextToSize(line, 170)).forEach(line => {
    if (y > 280) { pdf.addPage(); y = 22; }
    pdf.text(line, 20, y);
    y += 8;
  });
  if (qr) {
    // QR ke kale chhote box seedha PDF me
    const m = qrMatrix(qr);
    const cell = 50 / m.length;
    pdf.setFillColor(0, 0, 0);
    m.forEach((row, r) => row.forEach((on, c) => { if (on) pdf.rect(20 + c * cell, y + 4 + r * cell, cell, cell, 'F'); }));
    pdf.text('Scan at reception', 75, y + 30);
  }
  pdf.save(file);
}

export const slipPdf = a => make('Appointment Slip', [
  `Booking ID: ${a._id.slice(-6).toUpperCase()}`, `Token number: ${a.token}`, ...(a.patientName ? [`Patient: ${a.patientName} (${a.patientRelation})`] : []), `Doctor: ${a.doctorName}`,
  `Service: ${a.serviceName}`, `Date: ${a.date}  Time: ${a.slot}`,
  `Fee: Rs. ${a.price} (${a.payment === 'demo' ? 'demo payment, no real money' : 'pay at clinic'})`,
], 'appointment-slip.pdf', verifyUrl(a));

export const prescriptionPdf = (a, patient) => make('Prescription', [
  `Date: ${a.prescription.date}`, `Patient: ${patient || ''}`, `Doctor: ${a.doctorName}`, ' ',
  `Diagnosis: ${a.prescription.diagnosis || '-'}`, ' ', 'Medicines:', ...a.prescription.medicines.split('\n'), ' ',
  `Advice: ${a.prescription.advice || '-'}`,
], 'prescription.pdf');

// Phone ke calendar me jodne ke liye .ics file (30 minute, IST)
export function addToCalendar(a) {
  const stamp = d => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const start = new Date(`${a.date}T${a.slot}:00+05:30`);
  const text = v => String(v).replace(/([\\,;])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nexavise//EN', 'BEGIN:VEVENT', `UID:${a._id}@nexavise`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 1800000))}`,
    `SUMMARY:${text(`${a.doctorName} - ${a.serviceName}`)}`, `LOCATION:${text(`${SITE.name}, ${SITE.address}`)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Appointment', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  link.download = 'appointment.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Roz ki dawa ka alarm (calendar file)
export function reminderIcs({ name, time, start, days }) {
  const stamp = d => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const from = new Date(`${start}T${time}:00+05:30`);
  const title = `Medicine: ${name}`.replace(/([\\,;])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nexavise//EN', 'BEGIN:VEVENT', `UID:med-${+from}@nexavise`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(from)}`, `DTEND:${stamp(new Date(+from + 600000))}`,
    `RRULE:FREQ=DAILY;COUNT=${Math.min(90, Math.max(1, Number(days) || 1))}`, `SUMMARY:${title}`,
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  link.download = 'medicine-reminder.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Admin: ek din ki booking aur order ek PDF me
export function dailyReport(date, appointments, orders) {
  const booked = appointments.filter(a => a.date === date).sort((a, b) => a.slot.localeCompare(b.slot));
  const istDay = d => new Date(+new Date(d) + 5.5 * 3600000).toISOString().slice(0, 10);
  const placed = orders.filter(o => istDay(o.createdAt) === date);
  const sum = list => list.reduce((total, x) => total + x, 0);
  make(`Daily Report ${date}`, [
    `Bookings: ${booked.length}  |  Completed: ${booked.filter(a => a.status === 'completed').length}  |  Cancelled: ${booked.filter(a => a.status === 'cancelled').length}`,
    `Fees (confirmed and completed): Rs. ${sum(booked.filter(a => ['confirmed', 'completed'].includes(a.status)).map(a => a.price))}`,
    ' ', ...booked.map(a => `${a.slot}  ${a.patientName || a.user?.name || 'Patient'}  -  ${a.doctorName}  (${a.status})`),
    ' ', `Medicine orders: ${placed.length}  |  Value: Rs. ${sum(placed.filter(o => o.status !== 'cancelled').map(o => o.total))}`,
    ...placed.map(o => `${o.user?.name || 'Patient'}: ${o.items.map(i => `${i.name} x ${i.qty}`).join(', ')} - Rs. ${o.total} (${o.status})`),
  ], `report-${date}.pdf`);
}
