# Presidenting
## Description

    A ideia deste jogo é simular a vida de um presidente de uma empresa, onde o jogador será responsável por uma compania onde ele tera que liderar obras de expansões, liderar time de produção, contratar supervisores, coordenadores, gerentes e no futuro, até investir em ações de outras empresas, com o simples objetivo de ser a maior e melhor empresa do ramo de vendas de produtos (os produtos podem ser definidos pelos próprios jogadores). O jogo terá foco individual em narrativa, onde as escolhas do jogador vai fazer a total diferença dentro do jogo, tanto nas conversas com os funcionários, tanto nas decisões de negócio que fará ou não sentido para o crescimento da empresa.
    O jogo deverá ter uma inteligencia artificial unica voltada para tratamento de cada NPC, Onde as respostas não poderão ser sempre as mesmas, mas deverá ter um motor de resposta de acordo com a escolha e respostas do jogador. Por tras de tudo, as escolhas vai fazer com que o jogador ganhe mais dinheiro ou perca.

## Stack
    - Deverá ser feito em cima da ultima versão do React;
    - Os frameworks serão definidos nos planos de implementação, para atender a necessidade técnica;
    - O design do jogo deverá respeitar o pixel art;
    - A arquitetura do jogo deverá ser respeitada desde o inicio, utilizando hooks segmentando regra do componente/tela e o design do html, seguindo atomic design em 5 niveis (atoms, molecules, organisms, templates), usando styled components combinado com tailwind css para criar as telas que forem necessárias no jogo;
    - Todo e qualquer react component, deve seguir a seguinte estrutura:
        -> ScreenComponent 
            |-> index.tsx
            \-> style.(ts)
        Esta estrutura garante a originalidade dos componentes e que eles sejam sempre importados da forma correta.
    - Os React Components devem ser criados como Function Component e apenas em 2 diretórios:
        -> Components
            | -> atom
            | -> molecules
            \ -> organisms
        -> Screen (diretório específico da tela)
            \-> templates
        Para as telas, menus e tudo o que for construido com os componentes atomicos, deve se seguir a seguinte estrutura:
        -> <nome da tela> [Company - por exemplo]
            |-> templates
            \-> hooks
    - No geral, teremos a seguinte arquitetura para ser seguida:
        /src
            -> Core
                |-> Redux
                |-> Hooks (aqui ficam as configurações de axios e hooks padrões necessários da aplicação)
                |-> Connectors (aqui ficam os contratos de api, quando necessário)
                ...
            -> UI
                |-> Components
                |-> Assets
                |-> Screens
                ...
            -> GameEngine
                |-> GameStorage
                ...
            -> Shared
                |-> Utils
        Assim mantemos o repositorio organizado o mais próximo possível do Clean Architecture.
    - Todas as specs criadas pelos agentes devem ser armazenadas a nivel root em uma pasta de spec/<tipo>, neste tipo teremos, features, bugs, analises, e todo tipo de documentação gerada por modelos de IA ou agentes.
    - Todos os testes realizados devem ser documentados para que o bug não volte a acontecer.

## Futuro do jogo
    Dado a ideia inicial, construir a empresa e evoluir de nivel ganhando experiencia ao completar pequena tarefa, desde atingir X USD de faturamento, até ter 7mil funcionários... enfim (sempre começando com metas alcançáveis e no futuro aumentando ainda mais). Após determinado nivel, faremos integrações com redes sociais para habilitar o funcionamento online, onde os jogadores poderão integrar sua empresa a outras e receber ajuda, comprar e vender matéria prima, atribuir um funcionário para disponibilizar produtos para venda e até assediar funcionários de outra empresa para contratá-lo.
    No futuro também será possível comprar ações de empresas (até fornecedores) para aumentar o patrimonio da empresa.

## Avanço no jogo
1. Ao escolher quais produtos o jogador vai vender, haverá um nivel de dificuldade para cada produto (produtos que vendem mais, porém a margem de lucro é pequena).
2. Jogador começará com um dinheiro em caixa, provido de um emprestimo empresarial que ele mesmo solicitou para começar a empresa. Então, o jogador já começou devendo esse dinheiro ao banco.
3. Com este dinheiro ele terá que:
    - Arcar com aluguel do local;
    - Pagar salário de funcionários;
    - Pagar compromissos com fornecedores;
    - Quitar divida bancária, ou pagar prestação;
    - Adquirir automóveis para uso da empresa;
    - Adquirir mobilia, equipamentos de escritório;
    Tudo cuidando para fechar no Verde. O que vai ser imprescindível são as habilidades financeiras de cada jogador que no final vai resultar em sucesso ou fracasso;
4. O jogador poderá contratar ou dispensar funcionários, com as seguintes condições:
    4.1. Contratação:
        - Só poderá ocorrer quando o jogador não estiver em saldo negativo, mesmo sabendo que haverá um lucro no futuro, ele não poderá contratar sem dinheiro em conta;
        - O funcionário contratado só ira aparecer na empresa, quando tiver seu lugar definido para realizar o trabalho (sala/mesa/mobilia);
        - Em casos onde o funcionário não precisará ter um lugar definido, o funcionário aparecerá diretamente na empresa dentro do horário estipulado.
        - Sem um departamento de RH na empresa, ainda será possível contratar, mas o jogador estará mais propenso a escolher profissionais menos qualificados;
    4.2. Demissões:
        - Seguindo o modelo de contratação brasileiro CLT, a empresa deverá escolher se for demissão (por ou sem justa causa);
        - Em casos de justa causa, o jogador deverá indicar um funcionário ou contratar um advogado para advogar a causa, dependendo das habilidades do profissional, ele poderá ou não fazer um bom trabalho;
        - Em todos os casos de demissão, existirá uma possibilidade do funcionário acionar a empresa na justiça, e dependendo da situação, o funcionário poderá receber mais dinheiro de indenização da empresa, sendo possível ser até mesmo reintegrado se a inteligencia artificial do juiz determinar.
        - A motivação de cada funcionário interfirirá diretamente nestes casos, se ele estiver muito desmotivado, poderá pedir demissão e ainda acionar a empresa na justiça.
5. Os funcionários terão sua própria inteligencia artificial e o jogador é responsável diretamente pelo desempenho deste funcionário. Dentre as coisas que o funcionário poderá fazer, estão as seguintes:
    - Ir ao banheiro;
    - Pedir folga;
    - Pedir aumento devido produtividade ou não (vai do perfil do profissional);
    - Fazer fofocas a respeito de qualquer pessoa para outra pessoa (inclusive do jogador);
    - Causar intrigas;
    - Trabalhar em funções que não são a dele, mas a chance de fazer algo errado se ele não for instruído, é grande;
    - Aprender a fazer novas funções;
    - Ser promovido a outra função maior do que a dele, até chegar a vice presidente;
    - Pedir demissão;
    - Faltar com ou sem aviso;
    - Supervisionar outros funcionários;
    - Aplicar feedbacks a outros funcionários se tiver a habilidade para faze-lo;
    - Quebrar equipamentos, mobilias e até eletrodomesticos da empresa - propositalmente ou não;
    - Elogiar amigos de trabalho;
    - Se envolverem em relacionamentos com outros funcionários ou fornecedores;
    ...Dentre outras coisas

## Conclusão

Como todos os meus jogos, jogo sem fim, sandbox e com bastante coisa para se fazer. Onde o objetivo é se divertir e mostrar que o jogador é bom em administração de empresas e em finanças.


