import { useState } from 'react';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';

export default function Modal({ slot, onClose }) {
  const animators = slot?.animators ?? [];
  const observers = slot?.observers ?? [];
  const isFull = animators.length >= 2;
  const [role, setRole] = useState(isFull ? 'observer' : 'animator');
  const [prenom, setPrenom] = useState('');
  const [engaged, setEngaged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!prenom.trim()) {
      setError('Le prénom est obligatoire.');
      return;
    }
    if (!engaged) {
      setError('Vous devez vous engager à être disponible ce jour.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const slotRef = doc(db, 'slots', slot.id);
      const field = role === 'observer' ? 'observers' : 'animators';
      await updateDoc(slotRef, {
        [field]: arrayUnion({ name: prenom.trim() }),
      });
      onClose();
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setError('Inscription refusée par les règles Firestore.');
      } else {
        setError("Une erreur s'est produite. Veuillez réessayer.");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Format date for display
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            &times;
          </button>
          <h2 className="modal-title">
            {isFull ? 'Groupe complet' : "S'inscrire au créneau"}
          </h2>
          <p className="modal-date">{formatDate(slot.date)}</p>
        </div>
        <div className="modal-body">
          <p className="modal-time">
            <strong>Horaire :</strong> {slot.time}
          </p>

          <div className="modal-participants">
            <p className="modal-participants-title">
              Animateurs / animatrices ({animators.length}/2)
            </p>
            {animators.length > 0 ? (
              <ul className="modal-animators">
                {animators.map((animator, index) => (
                  <li key={`${animator.name}-${index}`}>
                    👤 <span>{animator.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="modal-participants-empty">Aucun animateur inscrit.</p>
            )}

            {observers.length > 0 && (
              <>
                <p className="modal-participants-title">
                  Observateurs / observatrices ({observers.length})
                </p>
                <ul className="modal-animators modal-animators--observers">
                  {observers.map((observer, index) => (
                    <li key={`${observer.name}-${index}`}>
                      👁️ <span>{observer.name}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {isFull && (
            <p className="modal-readonly-note">
              Ce groupe est complet. Vous pouvez toutefois vous inscrire comme
              observateur / observatrice.
            </p>
          )}

          <div
            className="modal-role-selector"
            role="group"
            aria-label="Choisir le type d'inscription"
          >
            <button
              type="button"
              className={`modal-role-btn ${role === 'animator' ? 'modal-role-btn--active' : ''}`}
              onClick={() => setRole('animator')}
              disabled={isFull}
            >
              Animateur / Animatrice
            </button>
            <button
              type="button"
              className={`modal-role-btn ${role === 'observer' ? 'modal-role-btn--active' : ''}`}
              onClick={() => setRole('observer')}
            >
              Observateur / Observatrice
            </button>
          </div>
          <p className="modal-role-hint">
            {role === 'observer'
              ? "L'inscription comme observateur / observatrice ne compte pas comme une place du créneau."
              : 'Vous vous engagez à animer ce créneau (une place sur les deux).'}
          </p>

          <form onSubmit={handleSubmit} className="modal-form">
            <div>
              <label className="modal-label" htmlFor="prenom">
                Prénom <span className="required">*</span>
              </label>
              <input
                id="prenom"
                type="text"
                className="modal-input"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                placeholder="Votre prénom"
                required
              />
            </div>
            <label className="modal-checkbox-label">
              <input
                type="checkbox"
                checked={engaged}
                onChange={(e) => setEngaged(e.target.checked)}
                required
              />
              <span>Je m&apos;engage à être disponible ce jour</span>
            </label>
            {error && <p className="modal-error">{error}</p>}
            <button
              type="submit"
              className="modal-submit"
              disabled={loading}
            >
              {loading
                ? 'Envoi en cours…'
                : role === 'observer'
                  ? "M'inscrire comme observateur / observatrice"
                  : 'Confirmer mon inscription'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
