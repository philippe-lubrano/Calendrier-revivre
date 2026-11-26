import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from 'react-router-dom';
import PublicCalendar from './components/PublicCalendar';
import Admin from './components/Admin';
import Home from './components/Home';
import NotFound from './components/NotFound';
import { CATEGORIES } from './categories';
import './App.css';

function NavLinks() {
  const { pathname } = useLocation();

  return (
    <div className="nav-links">
      {CATEGORIES.map((category) => {
        const to = `/${category.slug}`;
        const isActive = pathname === to || pathname === `/consultation${to}`;
        return (
          <Link
            key={category.slug}
            to={to}
            className={`nav-link ${isActive ? 'active' : ''}`}
          >
            {category.shortLabel}
          </Link>
        );
      })}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <nav className="app-nav">
        <Link to="/" className="nav-brand">
          <span className="nav-brand-icon">📅</span>
          <span className="nav-brand-text">Animation Revivre</span>
        </Link>
        <NavLinks />
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        {CATEGORIES.map((category) => (
          <Route
            key={category.slug}
            path={`/${category.slug}`}
            element={<PublicCalendar key={category.slug} category={category} />}
          />
        ))}
        <Route path="/consultation" element={<Navigate to="/" replace />} />
        {CATEGORIES.map((category) => (
          <Route
            key={category.slug}
            path={`/consultation/${category.slug}`}
            element={<Admin key={category.slug} category={category} />}
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
