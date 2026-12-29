import { jsPDF } from 'jspdf';
import { SITE } from './site.js';

// Lambi lines apne aap todta hai; page bhar jaye to naya page
function make(title, lines, file) {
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
  pdf.save(file);
}

export const slipPdf = a => make('Appointment Slip', [
  `Booking ID: ${a._id.slice(-6).toUpperCase()}`, `Token number: ${a.token}`, `Doctor: ${a.doctorName}`,
  `Service: ${a.serviceName}`, `Date: ${a.date}  Time: ${a.slot}`,
  `Fee: Rs. ${a.price} (${a.payment === 'demo' ? 'demo payment, no real money' : 'pay at clinic'})`,
], 'appointment-slip.pdf');

export const prescriptionPdf = (a, patient) => make('Prescription', [
  `Date: ${a.prescription.date}`, `Patient: ${patient || ''}`, `Doctor: ${a.doctorName}`, ' ',
  `Diagnosis: ${a.prescription.diagnosis || '-'}`, ' ', 'Medicines:', ...a.prescription.medicines.split('\n'), ' ',
  `Advice: ${a.prescription.advice || '-'}`,
], 'prescription.pdf');
