import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="not-found-wrapper">
      <h1 className="home-title">Page introuvable</h1>
      <p className="home-subtitle">
        Ce calendrier n&apos;existe pas ou n&apos;est plus disponible.
      </p>
      <Link to="/" className="home-card-link home-card-link--primary">
        Retour aux calendriers
      </Link>
    </div>
  );
}
