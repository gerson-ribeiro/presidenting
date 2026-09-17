import React from 'react';
import { CatalogContainer, ProductGrid, ProductCard } from './style';
import type { Product } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { Package, ShoppingCart } from 'lucide-react';

export interface ProductCatalogProps {
  products: Product[];
  cash: number;
  onProduceBatch: (productId: string, quantity: number, totalCost: number) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  cash,
  onProduceBatch,
}) => {
  return (
    <CatalogContainer>
      <div className="bg-slate-900 border border-slate-700 p-4">
        <h2 className="font-pixel text-xs text-sky-400 flex items-center gap-2">
          <Package size={16} />
          Catálogo & Portfólio de Produtos da Companhia
        </h2>
        <p className="font-screen text-xs text-slate-400 mt-1">
          Produtos com dificuldade 'Fácil' possuem alto volume de mercado mas margens enxutas. Produtos 'Difíceis' exigem mais investimento e vendem em menor quantidade, porém geram lucros expressivos por unidade vendida.
        </p>
      </div>

      <ProductGrid>
        {products.map((prod) => {
          const unitProfit = prod.salePrice - prod.productionCost;
          const profitMargin = ((unitProfit / prod.salePrice) * 100).toFixed(1);
          const batchQty = prod.difficulty === 'facil' ? 25 : prod.difficulty === 'medio' ? 10 : 2;
          const batchCost = batchQty * prod.productionCost;

          return (
            <ProductCard key={prod.id} $difficulty={prod.difficulty}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-pixel text-xs text-white">{prod.name}</h3>
                  <span className="font-screen text-[10px] text-slate-400">{prod.category}</span>
                </div>
                <PixelBadge
                  bg={
                    prod.difficulty === 'facil'
                      ? '#064e3b'
                      : prod.difficulty === 'medio'
                      ? '#1e3a8a'
                      : '#581c87'
                  }
                >
                  {prod.difficulty.toUpperCase()}
                </PixelBadge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-950 p-2">
                <div>
                  <span className="text-slate-400 text-[10px]">Custo Insumo:</span>
                  <p className="text-rose-400 font-bold">{formatCurrency(prod.productionCost)}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Preço de Venda:</span>
                  <p className="text-emerald-400 font-bold">{formatCurrency(prod.salePrice)}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Margem Bruta:</span>
                  <p className="text-amber-400 font-bold">+{formatCurrency(unitProfit)} ({profitMargin}%)</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Estoque Atual:</span>
                  <p className="text-sky-400 font-bold">{prod.stock} un</p>
                </div>
              </div>

              <div className="text-xs font-mono text-slate-400 flex justify-between border-t border-slate-800 pt-2">
                <span>Vendido no Total: {prod.soldTotal} un</span>
                <span>Demanda Média: {prod.demandRate}/dia</span>
              </div>

              <PixelButton
                variant="primary"
                disabled={cash < batchCost}
                onClick={() => onProduceBatch(prod.id, batchQty, batchCost)}
              >
                <ShoppingCart size={12} />
                Produzir Lote ({batchQty} un - {formatCurrency(batchCost)})
              </PixelButton>
            </ProductCard>
          );
        })}
      </ProductGrid>
    </CatalogContainer>
  );
};
