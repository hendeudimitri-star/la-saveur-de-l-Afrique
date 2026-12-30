import { Link } from 'react-router-dom';
import { useTitle } from './context';

export default function NotFound() {
  useTitle('Page introuvable');
  return (
    <div className="notfound theme-plantain">
      <h1>Cette page n'est pas à la carte</h1>
      <p>Elle a été déplacée ou n'existe pas.</p>
      <div className="actions"><Link to="/menu" className="btn">Voir la carte</Link><Link to="/" className="btn btn-line">Revenir à l'accueil</Link></div>
    </div>
  );
}
