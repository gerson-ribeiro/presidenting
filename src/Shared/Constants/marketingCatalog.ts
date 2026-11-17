import type { MarketingCampaignOption } from '@/Shared/Types';

export const MARKETING_CAMPAIGN_OPTIONS: MarketingCampaignOption[] = [
  {
    id: 'camp_panfletagem',
    name: 'Panfletagem de Semáforo & Comércio Local',
    description: 'Distribuição de filipetas e panfletos nos principais cruzamentos comerciais da região.',
    cost: 200,
    durationDays: 2,
    salesBoostPercent: 20,
    icon: '📄',
  },
  {
    id: 'camp_redes_sociais',
    name: 'Tráfego Pago & Anúncios nas Redes',
    description: 'Campanha segmentada de anúncios patrocinados para público corporativo e compradores.',
    cost: 650,
    durationDays: 3,
    salesBoostPercent: 45,
    icon: '📱',
  },
  {
    id: 'camp_outdoor',
    name: 'Outdoor na Av. Principal & Rodovia',
    description: 'Grande painel iluminado em ponto de tráfego intenso com a marca e os produtos da empresa.',
    cost: 2200,
    durationDays: 5,
    salesBoostPercent: 80,
    icon: '🏢',
  },
  {
    id: 'camp_influenciador',
    name: 'Parceria com Influenciador de Negócios',
    description: 'Endosso público e podcast patrocinado por um criador influente do ecossistema de startups.',
    cost: 5500,
    durationDays: 6,
    salesBoostPercent: 130,
    icon: '🎙️',
  },
];
