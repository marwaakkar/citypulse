const STEPS = [
  {
    title: 'Photographiez',
    text: 'Prenez une photo du problème dans votre rue.',
    color: '#903f00',
    bg: '#feeae1',
    icon: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  },
  {
    title: 'Localisez',
    text: 'Placez le point exact sur la carte.',
    color: '#005998',
    bg: '#d7e8f7',
    icon: 'M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.800 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  },
  {
    title: 'Suivez',
    text: "L'administration traite votre alerte et vous suivez son avancement.",
    color: '#006d30',
    bg: '#d5f6dd',
    icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12.5l2.8 2.8L16.500 9.500',
  },
];

export default function HowItWorks() {
  return (
    <section className="how">
      <header>
        <span>Simple et rapide</span>
        <h2>Comment ça marche ?</h2>
        <p>Trois étapes suffisent pour améliorer votre quartier.</p>
      </header>

      <ol className="how-grid">
        {STEPS.map((s, i) => (
          <li key={s.title} style={{ '--accent': s.color, '--soft': s.bg }}>
            <b>{i + 1}</b>
            <div className="how-icon">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={s.icon} />
              </svg>
            </div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}