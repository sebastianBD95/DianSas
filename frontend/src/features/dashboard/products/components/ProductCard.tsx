import { formatCOP } from '../../../../shared/lib/format';
import type { ProductCardData } from '../types/product.types';

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <div className={`pcard${product.isNew ? ' is-new' : ''}`}>
      <div className="ava">{product.initials}</div>
      <div className="n">{product.name}</div>
      <div className="meta">Código {product.code}</div>
      <div className="foot">
        <span className="tag">{product.taxLabel}</span>
        <span className="price">{formatCOP(product.price)}</span>
      </div>
    </div>
  );
}
