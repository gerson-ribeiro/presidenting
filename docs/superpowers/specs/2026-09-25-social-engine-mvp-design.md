# MVP do Motor Social de Relacionamentos — Especificação de Design

**Data:** 25/09/2026  
**Status:** Proposta para revisão do produto

## Problema

Os colaboradores já possuem traços de drama, moral, energia e o status `gossiping`, mas as relações entre eles ainda não produzem consequências persistentes. A copa e os eventos corporativos existem visualmente, porém o jogador não consegue perceber uma rede social contínua de amizades, rivalidades ou romances.

## Objetivo

Adicionar uma primeira camada persistente de vida social ao escritório, fazendo com que relações entre colaboradores influenciem o estado da equipe e possam gerar eventos de copa/conflito com decisões presidenciais.

## Usuário-alvo e resultado esperado

O jogador que administra o escritório e espera que as decisões de RH tenham consequências emergentes.

Ao final do MVP, o jogador deve conseguir observar que:

- colaboradores diferentes podem ter relações sociais persistentes;
- encontros na copa alteram moral, energia ou drama de forma previsível;
- conflitos sociais podem pausar o expediente e exigir uma decisão;
- as relações sobrevivem ao fechamento do dia e ao save/load.

## Escopo incluído

### 1. Modelo de relacionamento

Cada colaborador terá uma relação simétrica com os demais colaboradores ativos:

```ts
type RelationshipKind = 'amigo' | 'rival' | 'romance' | 'neutro';

interface Employee {
  relationshipIds: Record<string, RelationshipKind>;
  relationshipScores?: Record<string, number>;
}
```

`relationshipScores` representa intensidade e fica limitado a `[-100, 100]`. O campo atual `relationshipIds` será preservado para compatibilidade com saves e fixtures existentes.

Regras:

- relações são sempre gravadas nos dois colaboradores envolvidos;
- relação consigo mesmo não existe;
- colaborador demitido ou inativo não participa de novos cálculos sociais;
- novos colaboradores recebem relações `neutro` com os ativos;
- a classificação é derivada da pontuação por faixas explícitas:
  - `score >= 35`: `amigo`;
  - `score <= -35`: `rival`;
  - `romance`: somente quando um evento social explícito converter a relação;
  - demais valores: `neutro`.

### 2. Motor social horário

Criar um módulo isolado em `src/GameEngine/Social/socialEngine.ts`.

O motor recebe `dispatch` e `RootState`, como os demais engines, e deve:

- ignorar o processamento durante `planning`, `recap` ou quando não houver ao menos dois colaboradores ativos;
- selecionar somente pares que estejam na copa ou em `gossiping` no mesmo ciclo;
- aplicar no máximo uma interação social por hora;
- atualizar score e efeitos de estado via actions Redux;
- usar sorteio injetável/monkey-patchável nos testes, sem depender de relógio real;
- não disparar interações quando houver `activeUrgentAlert`, `activeDialogue` ou `activeOfficeEvent`.

Efeitos iniciais:

| Relação | Efeito por interação | Efeito adicional |
|---|---:|---|
| `amigo` | +2 moral, +1 energia em cada envolvido | score +2 |
| `rival` | -3 moral, +2 drama em cada envolvido | score -2 |
| `romance` | +2 moral, -1 produtividade em cada envolvido | score +1 |
| `neutro` | sem efeito direto | pequena chance de evolução |

Os valores devem ser constantes nomeadas e testáveis. Todos os atributos permanecem limitados a `[0, 100]`.

### 3. Eventos sociais

Adicionar ao catálogo de eventos um conjunto inicial de três eventos:

- `evento_conflito_cafeteira`;
- `evento_almoco_desaparecido`;
- `evento_fofoca_promocao`.

Cada evento deve usar `OfficeEventModal` e incluir contexto opcional:

```ts
interface OfficeEventSocialContext {
  actorEmployeeId: string;
  targetEmployeeId?: string;
  relationshipKind?: RelationshipKind;
}
```

O `OfficeEvent` poderá receber `socialContext?: OfficeEventSocialContext`.

As escolhas terão efeitos explícitos:

- neutralizar o conflito, reduzindo drama;
- favorecer um envolvido, alterando moral e relação;
- ignorar o caso, aumentando drama ou reduzindo produtividade.

As consequências devem ser processadas pelo mesmo fluxo existente de resolução de `OfficeEvent`, sem criar um modal novo.

### 4. Persistência e integração

- `employeeSlice` receberá actions específicas para atualizar relações simétricas e aplicar efeitos sociais.
- `gameLoop` chamará o motor social uma vez por tick horário, depois do processamento de NPCs e antes da progressão final do relógio.
- `GameStorage` continuará serializando o estado completo existente; nenhum formato alternativo de save será criado.
- saves antigos sem `relationshipScores` devem carregar com mapa vazio e relações atuais preservadas.

### 5. Observabilidade mínima na UI

O MVP não terá uma tela nova. Os efeitos aparecerão através de:

- `currentThought` dos envolvidos;
- status `coffee`/`gossiping`/`incident` já existentes;
- notificações do escritório;
- `OfficeEventModal` para decisões que exigem ação.

## Fora de escopo

- tela ou gráfico de relações;
- panelinhas e influência por departamento;
- romances com casamento, gravidez, assédio ou consequências jurídicas;
- geração de texto por IA;
- fofoca sobre todas as decisões da diretoria;
- novos sistemas de áudio;
- alterações no backlog de jurídico, frota, IPO ou tributação.

## Critérios de aceite

### AC-01 — Relações simétricas

```gherkin
Dado que João e Maria são colaboradores ativos
Quando uma relação entre eles é criada ou atualizada
Então João deve possuir a mesma relação com Maria que Maria possui com João
```

### AC-02 — Evolução da classificação

```gherkin
Dado que um par possui score 34
Quando o score recebe delta +2
Então a relação deve ser classificada como amigo para os dois colaboradores
```

### AC-03 — Influência positiva

```gherkin
Dado que dois amigos estão juntos na copa
Quando o motor social processa a hora
Então ambos devem receber +2 de moral e +1 de energia, respeitando o limite 100
```

### AC-04 — Influência negativa

```gherkin
Dado que dois rivais estão juntos na copa
Quando o motor social processa a hora
Então ambos devem receber -3 de moral e +2 de drama, respeitando os limites 0 e 100
```

### AC-05 — Evento social pausável

```gherkin
Dado que o expediente está trabalhando e não há outro modal ativo
Quando um evento social elegível é sorteado
Então o evento deve ser aberto, o expediente deve ser pausado e uma notificação deve ser criada
```

### AC-06 — Bloqueio de evento concorrente

```gherkin
Dado que existe alerta urgente, diálogo ou evento ativo
Quando o motor social é executado
Então nenhuma nova interação ou janela social deve ser criada
```

### AC-07 — Persistência

```gherkin
Dado que uma relação foi alterada durante o expediente
Quando o estado é salvo e carregado
Então tipo e score da relação devem ser preservados
```

### AC-08 — Regressão de fluxos existentes

```gherkin
Dado que os fluxos atuais de NPC, eventos caóticos e fechamento diário continuam disponíveis
Quando a suíte completa é executada
Então nenhum fluxo existente deve falhar ou mudar seus critérios de aceite
```

## Testes planejados

- testes unitários do `socialEngine` para cada tipo de relação e limites;
- testes do `employeeSlice` para atualização simétrica, classificação e efeitos;
- testes do `gameLoop`/integração para bloqueios por fase e modais ativos;
- testes do catálogo para IDs únicos e estrutura obrigatória;
- teste de save/load com `relationshipScores` e compatibilidade de save antigo;
- teste visual do `OfficeEventModal` com contexto social;
- suíte completa Vitest, lint, build e Playwright visual.

## Métricas de sucesso

- 100% dos critérios AC-01 a AC-08 cobertos por testes automatizados.
- Zero regressões nos 114 testes Vitest atuais.
- Pelo menos três eventos sociais jogáveis e determinísticos.
- Relações preservadas em save/load.
- Nenhum novo warning de hook ou erro de build.

## Dependências e riscos

- O campo `relationshipIds` já existe, mas não há engine de relações; fixtures existentes precisam continuar válidas.
- A resolução de eventos atual aplica efeitos principalmente em equipe; efeitos direcionados aos envolvidos precisarão ser modelados explicitamente.
- O loop usa sorteio horário; testes devem controlar `Math.random` ou receber uma fonte de aleatoriedade substituível.
- O catálogo social deve respeitar o limite existente de no máximo um evento caótico por dia.

## Decisões registradas

- Reutilizar `OfficeEventModal` e o fluxo de `gameSlice`, evitando um modal paralelo.
- Criar um engine social isolado em vez de ampliar excessivamente `npcEngine.ts`.
- Manter o MVP sem nova tela para validar primeiro se as consequências sociais tornam o jogo mais interessante.
