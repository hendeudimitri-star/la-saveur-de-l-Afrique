import { Link } from 'react-router-dom';
import Dialog from '../Dialog';
import { price } from '../../shared/format';
import { dishLabels } from '../../shared/format';

export default function DishDialog({ dish, onClose }) {
  return (
    <Dialog label={dish.name} onClose={onClose} className="dish-dialog">
      {dish.image && <img src={dish.image} alt="" />}
      <div className="dish-dialog-body">
        <h2>{dish.name}</h2>
        <p className="dish-price">{price(dish)}</p>
        <p>{dish.description}</p>
        {dishLabels(dish).length > 0 && <ul className="chips">{dishLabels(dish).map((t) => <li key={t}>{t}</li>)}</ul>}
        {!dish.available && <p className="sold">Épuisé pour le moment</p>}
        <div className="actions">
          <Link to="/reservation" className="btn">Réserver une table</Link>
          <button type="button" className="btn btn-line" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </Dialog>
  );
}
