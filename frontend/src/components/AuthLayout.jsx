import { CalendarCheck, FileText, ShieldCheck, Stethoscope } from 'lucide-react';

// Mise en page des pages Connexion / Inscription : présentation à gauche, formulaire à droite
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand">
          <div className="brand-logo">
            <Stethoscope size={20} />
          </div>
          Cabinet Médical
        </div>

        <div>
          <h1>
            Votre santé,
            <br />
            simplement organisée.
          </h1>
          <p>Prenez rendez-vous avec votre médecin et retrouvez vos ordonnances en ligne.</p>
          <ul className="auth-features">
            <li>
              <span className="feat-icon">
                <CalendarCheck size={18} />
              </span>
              Rendez-vous en quelques clics
            </li>
            <li>
              <span className="feat-icon">
                <FileText size={18} />
              </span>
              Ordonnances accessibles à tout moment
            </li>
            <li>
              <span className="feat-icon">
                <ShieldCheck size={18} />
              </span>
              Données sécurisées (JWT)
            </li>
          </ul>
        </div>

        <small style={{ opacity: 0.7 }}>© 2026 Cabinet Médical</small>
      </section>

      <section className="auth-form-side">
        <div className="auth-box">
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
