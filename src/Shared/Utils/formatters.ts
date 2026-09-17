export const formatCurrency = (amount: number, currency: 'BRL' | 'USD' = 'BRL'): string => {
  return new Intl.NumberFormat(currency === 'BRL' ? 'pt-BR' : 'en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatGameTime = (hour: number, day: number, month: number, year: number): string => {
  const formattedHour = `${hour.toString().padStart(2, '0')}:00`;
  const formattedDay = day.toString().padStart(2, '0');
  const monthNames = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];
  const monthName = monthNames[month - 1] || 'Jan';
  return `Dia ${formattedDay} ${monthName} (Ano ${year}) - ${formattedHour}`;
};

export const getRoleTitle = (role: string): string => {
  const map: Record<string, string> = {
    estagiario: 'Estagiário(a)',
    auxiliar: 'Auxiliar Operacional',
    assistente: 'Assistente Administrativo',
    analista: 'Analista Pleno',
    coordenador: 'Coordenador(a)',
    supervisor: 'Supervisor(a)',
    gerente: 'Gerente Geral',
    diretor: 'Diretor(a) Executivo(a)',
    vice_presidente: 'Vice-Presidente',
  };
  return map[role] || role;
};

export const getStatusBadge = (status: string): { label: string; color: string } => {
  switch (status) {
    case 'working':
      return { label: 'Trabalhando', color: 'bg-emerald-600 text-white' };
    case 'coffee':
      return { label: 'Tomando Café', color: 'bg-amber-600 text-white' };
    case 'toilet':
      return { label: 'No Banheiro', color: 'bg-cyan-600 text-white' };
    case 'gossiping':
      return { label: 'Fofocando', color: 'bg-fuchsia-600 text-white' };
    case 'slacking':
      return { label: 'Procrastinando', color: 'bg-rose-600 text-white' };
    case 'in_meeting':
      return { label: 'Em Reunião', color: 'bg-blue-600 text-white' };
    case 'requesting_leave':
      return { label: 'Pedindo Folga', color: 'bg-purple-600 text-white' };
    case 'requesting_raise':
      return { label: 'Pedindo Aumento', color: 'bg-yellow-500 text-black' };
    case 'incident':
      return { label: 'Quebrou Mobília', color: 'bg-red-700 text-white' };
    default:
      return { label: status, color: 'bg-slate-600 text-white' };
  }
};
