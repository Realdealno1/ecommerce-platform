import { useEffect } from 'react';

function PageTitle({ title }) {
  useEffect(() => {
    document.title = title ? `${title} — ShopEase` : 'ShopEase | Online Shopping';
  }, [title]);
  return null;
}

export default PageTitle;
