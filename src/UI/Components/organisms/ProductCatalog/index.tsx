import React, { useState } from 'react';
import {
  CatalogContainer,
  TabNavigation,
  TabButton,
  ProductGrid,
  ProductCard,
  SupplierGrid,
  SupplierCard,
  PatentGrid,
  PatentCard,
} from './style';
import type { Product, Employee, PatentTech } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { SUPPLIER_CATALOG } from '@/Shared/Constants/supplierCatalog';
import { PATENTS_CATALOG } from '@/Shared/Constants/patentsCatalog';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import {
  Package,
  ShoppingCart,
  Truck,
  Plus,
  Minus,
  AlertTriangle,
  Boxes,
  Crown,
  FlaskConical,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

export interface ProductCatalogProps {
  products: Product[];
  cash: number;
  rawMaterials?: number;
  selectedSupplierId?: string;
  delegatedPurchasingManager?: Employee | null;
  delegatedProductionSupervisor?: Employee | null;
  delegatedPricingManager?: Employee | null;
  patents?: PatentTech[];
  activeResearchId?: string | null;
  totalRoyaltiesEarned?: number;
  onProduceBatch: (productId: string, batchUnits: number, rawMaterialsCost: number) => void;
  onUpdateProductPrice?: (productId: string, newPrice: number) => void;
  onBuyRawMaterials?: (supplierId: string, units: number, totalCost: number) => void;
  onSetSelectedSupplier?: (supplierId: string) => void;
  onStartPatentResearch?: (patentId: string) => void;
  onRegisterPatentINPI?: (patentId: string) => void;
  onAddNewProduct?: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  cash,
  rawMaterials = 60,
  selectedSupplierId = 'supplier-distribuidora',
  delegatedPurchasingManager,
  delegatedProductionSupervisor,
  delegatedPricingManager,
  patents = PATENTS_CATALOG,
  activeResearchId,
  totalRoyaltiesEarned = 0,
  onProduceBatch,
  onUpdateProductPrice,
  onBuyRawMaterials,
  onSetSelectedSupplier,
  onStartPatentResearch,
  onRegisterPatentINPI,
  onAddNewProduct,
}) => {
  const [activeTab, setActiveTab] = useState<'produtos' | 'suprimentos' | 'patentes'>('produtos');
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Brindes');
  const [newProdDifficulty, setNewProdDifficulty] = useState<'facil' | 'medio' | 'dificil'>('facil');
  const [newProdCost, setNewProdCost] = useState(25);
  const [newProdRaw, setNewProdRaw] = useState(1);
  const [newProdPrice, setNewProdPrice] = useState(50);

  return (
    <CatalogContainer>
      {/* Abas Superiores */}
      <TabNavigation>
        <TabButton
          $isActive={activeTab === 'produtos'}
          onClick={() => setActiveTab('produtos')}
        >
          <Package size={14} />
          Catálogo & Produção ({products.length})
        </TabButton>
        <TabButton
          $isActive={activeTab === 'suprimentos'}
          onClick={() => setActiveTab('suprimentos')}
        >
          <Truck size={14} />
          Matéria-Prima & Fornecedores ({rawMaterials} un)
        </TabButton>
        <TabButton
          $isActive={activeTab === 'patentes'}
          onClick={() => setActiveTab('patentes')}
        >
          <FlaskConical size={14} />
          P&D & Patentes INPI ({patents.filter((p) => p.status === 'registered_inpi').length}/{patents.length})
        </TabButton>
      </TabNavigation>

      {/* ABA 1: PRODUTOS & PRODUÇÃO */}
      {activeTab === 'produtos' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-700 p-4 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="font-pixel text-xs text-sky-400 flex items-center gap-2">
                <Package size={16} />
                Gestão de Produção, Lotes e Precificação Comercial
                <PixelTooltip
                  title="Precificação & Demanda"
                  content="Preços muito altos reduzem a demanda de clientes no mercado. Preços baixos vendem rápido, mas diminuem o lucro líquido por unidade fabricada."
                />
              </h2>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Ajuste manualmente o preço de venda para regular a demanda e fabrique lotes consumindo matéria-prima.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <Boxes size={14} className="text-amber-400" />
                <span className="text-slate-400">Estoque de Insumos:</span>
                <strong className={rawMaterials < 20 ? 'text-rose-400' : 'text-emerald-400'}>
                  {rawMaterials} un
                </strong>
                <PixelTooltip
                  title="Estoque de Matéria-Prima"
                  content="Quantidade de insumos brutos disponíveis. Cada produto consome insumos ao ser produzido na linha de montagem da fábrica."
                />
              </div>

              {delegatedPricingManager && (
                <PixelBadge bg="#d97706">
                  👑 Pricing: {delegatedPricingManager.name}
                </PixelBadge>
              )}
              {delegatedProductionSupervisor && (
                <PixelBadge bg="#0284c7">
                  👑 Fábrica: {delegatedProductionSupervisor.name}
                </PixelBadge>
              )}
              {onAddNewProduct && (
                <PixelButton
                  variant="gold"
                  size="sm"
                  onClick={() => setIsNewProductModalOpen(true)}
                  title="Desenvolver e homologar novo produto"
                >
                  <Plus size={12} className="inline mr-1" />
                  Novo Produto
                </PixelButton>
              )}
            </div>
          </div>

          <ProductGrid>
            {products.map((prod) => {
              const unitProfit = prod.salePrice - prod.productionCost;
              const profitMargin = ((unitProfit / prod.salePrice) * 100).toFixed(1);
              const batchQty = prod.difficulty === 'facil' ? 25 : prod.difficulty === 'medio' ? 10 : 2;
              const rawNeededPerUnit = prod.rawMaterialsPerUnit || (prod.difficulty === 'facil' ? 1 : prod.difficulty === 'medio' ? 2 : 4);
              const batchRawCost = batchQty * rawNeededPerUnit;
              const hasEnoughRaw = rawMaterials >= batchRawCost;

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

                  {/* Controle de Preço de Venda Praticado */}
                  <div className="bg-slate-950 p-2.5 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-screen">Preço de Venda:</span>
                      <div className="flex items-center gap-1.5">
                        {onUpdateProductPrice && (
                          <button
                            onClick={() => onUpdateProductPrice(prod.id, Math.max(1, prod.salePrice - (prod.difficulty === 'facil' ? 1 : 5)))}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-1 border border-slate-700"
                            title="Reduzir preço de venda"
                          >
                            <Minus size={10} />
                          </button>
                        )}
                        <strong className="font-mono text-emerald-400 text-sm">
                          {formatCurrency(prod.salePrice)}
                        </strong>
                        {onUpdateProductPrice && (
                          <button
                            onClick={() => onUpdateProductPrice(prod.id, prod.salePrice + (prod.difficulty === 'facil' ? 1 : 5))}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-1 border border-slate-700"
                            title="Aumentar preço de venda"
                          >
                            <Plus size={10} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono border-t border-slate-800 pt-1.5">
                      <div>
                        <span className="text-slate-400 text-[10px]">Custo Fabril:</span>
                        <p className="text-rose-400 font-bold">{formatCurrency(prod.productionCost)}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px]">Margem Bruta:</span>
                        <p className={unitProfit >= 0 ? 'text-amber-400 font-bold' : 'text-rose-400 font-bold'}>
                          {unitProfit >= 0 ? '+' : ''}{formatCurrency(unitProfit)} ({profitMargin}%)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Informações de Estoque & Demanda */}
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-900 p-2 border border-slate-800">
                    <div>
                      <span className="text-slate-400 text-[10px]">Estoque Acabado:</span>
                      <p className="text-sky-400 font-bold">{prod.stock} un</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Consumo p/ Lote:</span>
                      <p className="text-amber-300 font-bold">{batchRawCost} un de matéria-prima</p>
                    </div>
                  </div>

                  <div className="text-xs font-mono text-slate-400 flex justify-between pt-1">
                    <span>Vendido no Total: {prod.soldTotal} un</span>
                    <span>Demanda: {prod.demandRate}/dia</span>
                  </div>

                  {/* Botão de Produção Manual de Lote */}
                  <PixelButton
                    variant={hasEnoughRaw ? 'primary' : 'secondary'}
                    disabled={!hasEnoughRaw}
                    onClick={() => onProduceBatch(prod.id, batchQty, batchRawCost)}
                  >
                    <ShoppingCart size={12} />
                    {hasEnoughRaw
                      ? `Fabricar Lote (+${batchQty} un - gasta ${batchRawCost} insumos)`
                      : `Falta Matéria-Prima (${rawMaterials}/${batchRawCost} un)`}
                  </PixelButton>
                </ProductCard>
              );
            })}
          </ProductGrid>

          {isNewProductModalOpen && (
            <PixelModal
              isOpen={isNewProductModalOpen}
              onClose={() => setIsNewProductModalOpen(false)}
              title="📦 Desenvolver Novo Produto Comercial"
              maxWidth="540px"
              borderColor="#0284c7"
            >
              <div className="p-4 space-y-3 font-screen text-xs text-slate-200">
                <p className="text-slate-400">
                  Defina as especificações de produção, consumo de insumos e preço para o novo item de catálogo.
                </p>

                <div className="space-y-1">
                  <label className="text-slate-300 font-pixel text-[10px]">Nome do Produto:</label>
                  <input
                    type="text"
                    value={newProdName}
                    placeholder="Ex: Mousepad Gamer Executivo"
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 p-2 text-white font-mono text-xs focus:border-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-pixel text-[10px]">Categoria:</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 p-2 text-white font-mono text-xs"
                    >
                      <option value="Brindes">Brindes Corporativos</option>
                      <option value="Acessórios">Acessórios de Escritório</option>
                      <option value="Mobiliário">Mobiliário Ergonômico</option>
                      <option value="Tecnologia">Tecnologia & Gadgets</option>
                      <option value="Vestuário">Vestuário Corporativo</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-300 font-pixel text-[10px]">Dificuldade Fabril:</label>
                    <select
                      value={newProdDifficulty}
                      onChange={(e) => setNewProdDifficulty(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 p-2 text-white font-mono text-xs"
                    >
                      <option value="facil">Fácil (Alto Volume / Baixo Custo)</option>
                      <option value="medio">Médio (Volume Balanceado)</option>
                      <option value="dificil">Difícil (Alto Valor / Baixo Volume)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-pixel text-[10px]">Custo Fabril (R$):</label>
                    <input
                      type="number"
                      min="1"
                      value={newProdCost}
                      onChange={(e) => setNewProdCost(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-slate-950 border border-slate-700 p-2 text-white font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-300 font-pixel text-[10px]">Insumos / Unidade:</label>
                    <input
                      type="number"
                      min="1"
                      value={newProdRaw}
                      onChange={(e) => setNewProdRaw(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-slate-950 border border-slate-700 p-2 text-white font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-300 font-pixel text-[10px]">Preço Venda (R$):</label>
                    <input
                      type="number"
                      min="1"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-slate-950 border border-slate-700 p-2 text-emerald-400 font-mono text-xs font-bold"
                    />
                  </div>
                </div>

                {/* Previsão de Margem e Lucro */}
                <div className="bg-slate-950 p-2.5 border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-400 block">Lucro Bruto Unitário:</span>
                    <strong className={newProdPrice > newProdCost ? 'text-emerald-400 font-mono' : 'text-rose-400 font-mono'}>
                      {formatCurrency(newProdPrice - newProdCost)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Margem Comercial:</span>
                    <strong className="text-amber-300 font-mono">
                      {newProdPrice > 0 ? (((newProdPrice - newProdCost) / newProdPrice) * 100).toFixed(1) : '0.0'}%
                    </strong>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-800">
                  <PixelButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsNewProductModalOpen(false)}
                  >
                    Cancelar
                  </PixelButton>
                  <PixelButton
                    variant="success"
                    size="sm"
                    disabled={!newProdName.trim() || newProdPrice <= 0}
                    onClick={() => {
                      if (!newProdName.trim() || !onAddNewProduct) return;
                      const prod: Product = {
                        id: `prod-custom-${Date.now()}`,
                        name: newProdName.trim(),
                        category: newProdCategory,
                        difficulty: newProdDifficulty,
                        productionCost: newProdCost,
                        salePrice: newProdPrice,
                        demandRate: newProdDifficulty === 'facil' ? 30 : newProdDifficulty === 'medio' ? 15 : 5,
                        rawMaterialsPerUnit: newProdRaw,
                        stock: 0,
                        soldTotal: 0,
                      };
                      onAddNewProduct(prod);
                      setNewProdName('');
                      setIsNewProductModalOpen(false);
                    }}
                  >
                    ✓ Homologar Produto
                  </PixelButton>
                </div>
              </div>
            </PixelModal>
          )}
        </div>
      )}

      {/* ABA 2: MATÉRIA-PRIMA & FORNECEDORES */}
      {activeTab === 'suprimentos' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-700 p-4">
            <h2 className="font-pixel text-xs text-amber-400 flex items-center gap-2">
              <Truck size={16} />
              Cadeia de Suprimentos & Seleção de Melhores Fornecedores
            </h2>
            <p className="font-screen text-xs text-slate-300 mt-1">
              Compre matéria-prima industrial diretamente dos fornecedores parceiros. Compare preço unitário, confiabilidade e tamanho do lote.
            </p>
          </div>

          {/* Banner de Status de Delegação de Compras */}
          {delegatedPurchasingManager ? (
            <div className="bg-emerald-950/70 border border-emerald-700 p-3 font-screen text-xs text-emerald-200 flex items-center gap-2">
              <Crown size={16} className="text-amber-400" />
              <span>
                <strong>Gestor de Compras Ativo:</strong> {delegatedPurchasingManager.name} está monitorando o estoque e comprará lotes automaticamente quando a matéria-prima cair abaixo de 25 un!
              </span>
            </div>
          ) : (
            <div className="bg-amber-950/70 border border-amber-700 p-3 font-screen text-xs text-amber-200 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-400" />
              <span>
                <strong>Sem Gestor de Compras Delegado:</strong> Você precisa comprar insumos manualmente abaixo para que a fábrica não paralise as operações!
              </span>
            </div>
          )}

          {/* Grid de Fornecedores */}
          <SupplierGrid>
            {SUPPLIER_CATALOG.map((supplier) => {
              const isSelected = selectedSupplierId === supplier.id;
              const minBatchCost = supplier.minBatch * supplier.unitPrice;
              const largeBatchQty = supplier.minBatch * 2;
              const largeBatchCost = largeBatchQty * supplier.unitPrice;

              return (
                <SupplierCard key={supplier.id} $isSelected={isSelected}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-pixel text-xs text-white">{supplier.name}</h3>
                      <span className="font-screen text-[10px] text-slate-400 mt-0.5 block">
                        {supplier.badge}
                      </span>
                    </div>
                    {isSelected && (
                      <PixelBadge bg="#059669">
                        ✓ FORNECEDOR PADRÃO
                      </PixelBadge>
                    )}
                  </div>

                  <p className="font-screen text-xs text-slate-300 m-0">
                    {supplier.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 bg-slate-950 p-2.5 font-mono text-xs border border-slate-800">
                    <div>
                      <span className="text-slate-400 text-[10px]">Preço Unitário:</span>
                      <strong className="text-emerald-400 block">{formatCurrency(supplier.unitPrice)}/un</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Confiabilidade:</span>
                      <strong className={supplier.reliability >= 90 ? 'text-sky-400 block' : 'text-amber-400 block'}>
                        {supplier.reliability}% entrega
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Prazo de Entrega:</span>
                      <strong className="text-slate-200 block">
                        {supplier.deliveryDays === 0 ? 'Imediata (D+0)' : `D+${supplier.deliveryDays}`}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">Lote Mínimo:</span>
                      <strong className="text-amber-300 block">{supplier.minBatch} un</strong>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <PixelButton
                      variant={cash >= minBatchCost ? 'primary' : 'secondary'}
                      disabled={cash < minBatchCost}
                      onClick={() => onBuyRawMaterials?.(supplier.id, supplier.minBatch, minBatchCost)}
                    >
                      <ShoppingCart size={12} />
                      Comprar Lote Mínimo ({supplier.minBatch} un - {formatCurrency(minBatchCost)})
                    </PixelButton>

                    <PixelButton
                      variant={cash >= largeBatchCost ? 'success' : 'secondary'}
                      disabled={cash < largeBatchCost}
                      onClick={() => onBuyRawMaterials?.(supplier.id, largeBatchQty, largeBatchCost)}
                    >
                      <Boxes size={12} />
                      Comprar Lote Dobrado ({largeBatchQty} un - {formatCurrency(largeBatchCost)})
                    </PixelButton>

                    {onSetSelectedSupplier && (
                      <button
                        onClick={() => onSetSelectedSupplier(supplier.id)}
                        className={`w-full py-1.5 font-screen text-xs border transition-colors ${
                          isSelected
                            ? 'bg-emerald-900/60 border-emerald-500 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {isSelected ? '✓ Fornecedor Padrão das Compras Automáticas' : 'Definir como Fornecedor Padrão'}
                      </button>
                    )}
                  </div>
                </SupplierCard>
              );
            })}
          </SupplierGrid>
        </div>
      )}

      {/* ABA 3: P&D & PATENTES INDUSTRIAIS (INPI) */}
      {activeTab === 'patentes' && (
        <div className="space-y-4">
          {/* Header de Gestão de Inovação & Royalties */}
          <div className="bg-slate-900 border border-slate-700 p-4 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="font-pixel text-xs text-sky-400 flex items-center gap-2">
                <FlaskConical size={16} className="text-amber-400" />
                Laboratório de P&D & Registro de Patentes no INPI
                <PixelTooltip
                  title="Propriedade Industrial & Royalties"
                  content="Desenvolva projetos de Pesquisa & Desenvolvimento para desbloquear tecnologias industriais. Ao registrar a patente no INPI, sua empresa passa a receber Royalties Diários passivos de empresas concorrentes pelo licenciamento de uso!"
                />
              </h2>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Conclua os dias de pesquisa com sua equipe e deposite a patente no INPI para blindar vantagens e faturar royalties diários.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <Award size={14} className="text-emerald-400" />
                <span className="text-slate-400">Patentes no INPI:</span>
                <strong className="text-emerald-400">
                  {patents.filter((p) => p.status === 'registered_inpi').length}/{patents.length}
                </strong>
              </div>

              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <Sparkles size={14} className="text-amber-400" />
                <span className="text-slate-400">Royalties Diários:</span>
                <strong className="text-amber-300">
                  +{formatCurrency(
                    patents
                      .filter((p) => p.status === 'registered_inpi')
                      .reduce((acc, p) => acc + p.dailyRoyaltiesRevenue, 0)
                  )}/dia
                </strong>
              </div>

              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <span className="text-slate-400">Total Faturado:</span>
                <strong className="text-emerald-400">
                  {formatCurrency(totalRoyaltiesEarned)}
                </strong>
              </div>
            </div>
          </div>

          {/* Banner de Pesquisa Ativa em Andamento */}
          {activeResearchId && (() => {
            const activeP = patents.find((p) => p.id === activeResearchId);
            if (!activeP) return null;
            const pct = Math.round((activeP.researchDaysProgress / activeP.researchDaysTotal) * 100);

            return (
              <div className="bg-sky-950/60 border border-sky-600 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical size={18} className="text-sky-400 animate-bounce" />
                    <span className="font-pixel text-xs text-sky-200">
                      Projeto de P&D em Andamento: {activeP.name}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-sky-300">
                    {activeP.researchDaysProgress}/{activeP.researchDaysTotal} Dias Concluídos ({pct}%)
                  </span>
                </div>

                <div className="w-full bg-slate-950 h-3 border border-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <p className="font-screen text-xs text-slate-300">
                  A equipe técnica está trabalhando nesta inovação. Cada virada de dia útil avança o progresso do projeto.
                </p>
              </div>
            );
          })()}

          {/* Grid com as Patentes */}
          <PatentGrid>
            {patents.map((patent) => {
              const isLocked = patent.status === 'locked';
              const isResearching = patent.status === 'researching';
              const isCompleted = patent.status === 'completed';
              const isRegistered = patent.status === 'registered_inpi';

              const canStartResearch = isLocked && !activeResearchId && cash >= patent.researchCost;
              const canRegisterINPI = isCompleted && cash >= patent.inpiRegistrationCost;

              return (
                <PatentCard key={patent.id} $status={patent.status}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{patent.icon}</span>
                      <div>
                        <h3 className="font-pixel text-xs text-white leading-relaxed">
                          {patent.name}
                        </h3>
                        <span className="font-screen text-[10px] text-slate-400 uppercase">
                          Área: {patent.category}
                        </span>
                      </div>
                    </div>

                    <PixelBadge
                      bg={
                        isRegistered
                          ? '#10b981'
                          : isCompleted
                          ? '#eab308'
                          : isResearching
                          ? '#0284c7'
                          : '#475569'
                      }
                    >
                      {isRegistered
                        ? '🏛️ REGISTRADA NO INPI'
                        : isCompleted
                        ? '📜 P&D CONCLUÍDO'
                        : isResearching
                        ? '⏳ PESQUISANDO'
                        : '🔬 BLOQUEADA'}
                    </PixelBadge>
                  </div>

                  <p className="font-screen text-xs text-slate-300 min-h-[38px]">
                    {patent.description}
                  </p>

                  <div className="bg-slate-950 p-2.5 border border-slate-800 space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-400">Benefício Corporativo:</span>
                    </div>
                    <p className="font-screen text-xs text-amber-300 font-bold">
                      {patent.perkSummary}
                    </p>
                    <div className="flex justify-between text-xs font-mono pt-1 border-t border-slate-800">
                      <span className="text-slate-400">Royalties Diários INPI:</span>
                      <strong className="text-emerald-400 font-bold">
                        +{formatCurrency(patent.dailyRoyaltiesRevenue)}/dia
                      </strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
                    {isLocked && (
                      <PixelButton
                        variant={canStartResearch ? 'primary' : 'secondary'}
                        disabled={!canStartResearch}
                        onClick={() => onStartPatentResearch?.(patent.id)}
                      >
                        <FlaskConical size={12} className="inline mr-1" />
                        {activeResearchId
                          ? 'Outro Projeto em Andamento'
                          : cash < patent.researchCost
                          ? `Saldo Insuficiente (${formatCurrency(patent.researchCost)})`
                          : `Iniciar P&D (${formatCurrency(patent.researchCost)} • ${patent.researchDaysTotal} dias)`}
                      </PixelButton>
                    )}

                    {isResearching && (
                      <div className="bg-sky-950/60 border border-sky-700/60 p-2 text-center text-xs font-screen text-sky-200">
                        <Clock size={12} className="inline mr-1" />
                        Pesquisa em progresso: {patent.researchDaysProgress}/{patent.researchDaysTotal} dias úteis
                      </div>
                    )}

                    {isCompleted && (
                      <PixelButton
                        variant={canRegisterINPI ? 'gold' : 'secondary'}
                        disabled={!canRegisterINPI}
                        onClick={() => onRegisterPatentINPI?.(patent.id)}
                      >
                        <Award size={12} className="inline mr-1" />
                        {cash < patent.inpiRegistrationCost
                          ? `Saldo Insuficiente (${formatCurrency(patent.inpiRegistrationCost)})`
                          : `Depositar Patente no INPI (${formatCurrency(patent.inpiRegistrationCost)})`}
                      </PixelButton>
                    )}

                    {isRegistered && (
                      <div className="bg-emerald-950/60 border border-emerald-700/60 p-2 text-center text-xs font-screen text-emerald-300 flex items-center justify-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        <span>Patente protegida no INPI (+{formatCurrency(patent.dailyRoyaltiesRevenue)}/dia)</span>
                      </div>
                    )}
                  </div>
                </PatentCard>
              );
            })}
          </PatentGrid>
        </div>
      )}
    </CatalogContainer>
  );
};
