import { useState, useEffect, useMemo } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useSearchParams } from 'react-router-dom';
import { db } from '../firebase';
import Modal from './Modal';

const MONTH_PARAM_PATTERN = /^(\d{4})-(\d{2})$/;

// Lit un paramètre d'URL "?month=YYYY-MM" et renvoie le 1er jour du mois.
function parseMonthParam(value) {
  const match = MONTH_PARAM_PATTERN.exec(value ?? '');
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return new Date(year, month - 1, 1);
}

function toMonthParam(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function startOfCurrentMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export default function PublicCalendar({ category }) {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [readError, setReadError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const monthParam = searchParams.get('month');

  const activeStartDate = useMemo(
    () => parseMonthParam(monthParam) ?? startOfCurrentMonth(),
    [monthParam]
  );

  function handleActiveStartDateChange({ activeStartDate: nextDate, view }) {
    if (view !== 'month' || !nextDate) return;
    const nextMonth = toMonthParam(nextDate);
    if (nextMonth === monthParam) return;
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        params.set('month', nextMonth);
        return params;
      },
      { replace: true }
    );
  }

  // Listen to Firestore slots collection
  useEffect(() => {
    const q = query(
      collection(db, 'slots'),
      where('category', '==', category.slug)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setSlots(data);
        setReadError('');
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          setReadError('Accès refusé à Firestore. Vérifiez les règles de sécurité.');
        } else {
          setReadError('Impossible de charger les créneaux.');
        }
        console.error(err);
      }
    );
    return () => unsub();
  }, [category.slug]);

  // Build a map for quick lookup: date string -> slot
  const slotMap = {};
  slots.forEach((slot) => {
    slotMap[slot.date] = slot;
  });

  function toLocalDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTileClassName({ date, view }) {
    if (view !== 'month') return null;
    const key = toLocalDateString(date);
    const slot = slotMap[key];
    if (!slot) return null;
    if (slot.animators && slot.animators.length >= 2) return 'tile-full';
    if (slot.animators && slot.animators.length < 2) return 'tile-available';
    return null;
  }

  function getTileDisabled({ date, view }) {
    if (view !== 'month') return false;
    const key = toLocalDateString(date);
    const slot = slotMap[key];
    // Disable if no slot exists for this date, or if slot is full
    if (!slot) return true;
    if (slot.animators && slot.animators.length >= 2) return true;
    return false;
  }

  function handleDayClick(date) {
    const key = toLocalDateString(date);
    const slot = slotMap[key];
    if (slot && slot.animators && slot.animators.length < 2) {
      setSelectedSlot(slot);
    }
  }

  return (
    <div className="calendar-wrapper">
      <div className="calendar-hero">
        <h1 className="calendar-title">
          <span className="calendar-title-icon" aria-hidden="true">
            {category.icon}
          </span>
          {category.label}
        </h1>
        <p className="calendar-subtitle">{category.description}</p>
        <p className="calendar-hint">
          Cliquez sur un jour disponible pour vous inscrire
        </p>
      </div>
      {readError && <p className="form-message">{readError}</p>}
      <div className="calendar-legend">
        <span className="legend-item">
          <span className="legend-dot available"></span> Disponible
        </span>
        <span className="legend-item">
          <span className="legend-dot full"></span> Complet
        </span>
      </div>
      <div className="calendar-container">
        <Calendar
          activeStartDate={activeStartDate}
          onActiveStartDateChange={handleActiveStartDateChange}
          onClickDay={handleDayClick}
          tileClassName={getTileClassName}
          tileDisabled={getTileDisabled}
          locale="fr-FR"
        />
      </div>
      {selectedSlot && (
        <Modal
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
        />
      )}
    </div>
  );
}
