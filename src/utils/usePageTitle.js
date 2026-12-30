import { useEffect } from 'react';
import { restaurant } from '../config/restaurant';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} | ${restaurant.name}`;
  }, [title]);
}
