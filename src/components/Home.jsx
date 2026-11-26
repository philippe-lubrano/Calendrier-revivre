import { Link } from 'react-router-dom';
import { CATEGORIES } from '../categories';

export default function Home() {
  return (
    <div className="home-wrapper">
      <div className="home-hero">
        <h1 className="home-title">Calendriers Revivre</h1>
        <p className="home-subtitle">
          Choisissez un calendrier pour consulter les créneaux disponibles et vous
          inscrire.
        </p>
      </div>
      <div className="home-grid">
        {CATEGORIES.map((category) => (
          <article key={category.slug} className="home-card">
            <span className="home-card-icon" aria-hidden="true">
              {category.icon}
            </span>
            <h2 className="home-card-title">{category.label}</h2>
            <p className="home-card-desc">{category.description}</p>
            <div className="home-card-actions">
              <Link
                to={`/${category.slug}`}
                className="home-card-link home-card-link--primary"
              >
                Voir le calendrier
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
