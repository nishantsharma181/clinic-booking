import { useState } from 'react';

export default function Bmi() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const valid = height >= 100 && height <= 250 && weight >= 20 && weight <= 300;
  const bmi = valid ? weight / (height / 100) ** 2 : 0;
  const label = bmi < 18.5 ? 'Underweight range' : bmi < 25 ? 'Normal range' : bmi < 30 ? 'Overweight range' : 'Obesity range';

  return (
    <section className="wrap medium">
      <h2>BMI Calculator</h2>
      <div className="card stack">
        <label>Height (cm)<input type="number" min="100" max="250" value={height} onChange={e => setHeight(e.target.value)} /></label>
        <label>Weight (kg)<input type="number" min="20" max="300" value={weight} onChange={e => setWeight(e.target.value)} /></label>
        {valid && <p className="center" role="status"><strong>{bmi.toFixed(1)}</strong> {label}</p>}
        <p className="muted">For adults only. BMI is a rough guide, not a diagnosis. Please ask a doctor.</p>
      </div>
    </section>
  );
}
