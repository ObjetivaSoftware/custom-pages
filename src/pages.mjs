const retry = { label: 'Tentar novamente', action: 'reload' };
const back = { label: 'Voltar', action: 'back' };
const home = { label: 'Ir para o início', href: 'https://gestorimobiliaria.com.br' };
const login = { label: 'Entrar no sistema', href: 'https://sis.gestorimob.com.br/' };

const waitAndReport = [
  'Aguarde alguns minutos e tente novamente.',
  'Se o erro continuar, envie os dados desta tela ao suporte.',
];
const reportOnly = ['Envie os dados desta tela ao suporte. Com eles, a equipe localiza a falha.'];

const server = (status) => ({ cloudflare: ['ok', 'Funcionando'], server: ['fail', status] });
const dns = (status) => ({ cloudflare: ['fail', status], server: ['idle', 'Não alcançado'] });

// hazard: `box` names the Cloudflare token that 5xx/1xxx Error Pages must contain, or the dashboard rejects the page.
const BOX_1000 = 'CLOUDFLARE_ERROR_1000S_BOX';
const BOX_500 = 'CLOUDFLARE_ERROR_500S_BOX';

export const pages = [
  {
    code: 1000, title: 'Erro de DNS', box: BOX_1000, path: dns('Erro de DNS'),
    lead: 'O endereço deste site está com um problema de configuração e não pôde ser aberto.',
    cause: 'Registro DNS aponta para um IP que a Cloudflare não permite.',
    tips: reportOnly, actions: [retry, home],
  },
  {
    code: 1001, title: 'Domínio não localizado', box: BOX_1000, path: dns('Domínio não resolvido'),
    lead: 'Não conseguimos localizar o servidor deste site a partir do endereço acessado.',
    cause: 'A Cloudflare não conseguiu resolver o DNS do domínio.',
    tips: ['Confira se o endereço está digitado corretamente.', ...waitAndReport], actions: [retry, home],
  },
  {
    code: 1002, title: 'Domínio restrito', box: BOX_1000, path: dns('Domínio restrito'),
    lead: 'O endereço deste site está com uma restrição de configuração e não pôde ser aberto.',
    cause: 'Registro DNS aponta para um destino restrito pela Cloudflare.',
    tips: reportOnly, actions: [retry, home],
  },
  {
    code: 403, title: 'Acesso negado',
    lead: 'Seu acesso a esta página foi bloqueado, por falta de permissão ou por uma regra de segurança.',
    cause: 'Requisição recusada por permissão ou regra de segurança.',
    tips: [
      'Se você usa VPN ou proxy, desative e tente novamente.',
      'Se sua sessão expirou, entre no sistema outra vez.',
      'Se o bloqueio continuar, envie o Ray ID ao suporte para localizarmos o motivo.',
    ],
    actions: [retry, login, home],
  },
  {
    code: 404, title: 'Página não encontrada',
    path: { cloudflare: ['ok', 'Funcionando'], server: ['fail', 'Página não existe'] },
    lead: 'O endereço que você abriu não existe ou mudou de lugar.',
    cause: 'O servidor respondeu, mas não há conteúdo neste endereço.',
    tips: ['Confira se o endereço está digitado corretamente.', 'Se você chegou por um link nosso, avise o suporte para corrigirmos.'],
    actions: [back, home],
    links: [
      ['Vendas e CRM', 'https://gestorimobiliaria.com.br/modulovendas'],
      ['Locações', 'https://gestorimobiliaria.com.br/modulolocacao'],
      ['Condomínios', 'https://gestorimobiliaria.com.br/modulocondominios'],
      ['Entrar no sistema', 'https://sis.gestorimob.com.br/'],
    ],
  },
  {
    code: 500, title: 'Erro interno do servidor', box: BOX_500, path: server('Erro interno'),
    lead: 'Algo falhou em nosso servidor ao processar o seu pedido. O problema não está no seu computador.',
    cause: 'A aplicação encontrou uma falha não tratada.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 502, title: 'Servidor indisponível', box: BOX_500, path: server('Resposta inválida'),
    lead: 'Não conseguimos uma resposta válida do nosso servidor. Costuma ser passageiro.',
    cause: 'O gateway recebeu uma resposta inválida da origem.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 503, title: 'Serviço indisponível no momento', box: BOX_500, path: server('Indisponível'),
    lead: 'Nosso servidor está em manutenção ou com muitos acessos e não pôde atender agora.',
    cause: 'A origem está em manutenção ou sobrecarregada.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 504, title: 'Tempo de resposta excedido', box: BOX_500, path: server('Não respondeu'),
    lead: 'Nosso servidor demorou mais do que o permitido para responder.',
    cause: 'O gateway não recebeu resposta da origem dentro do limite.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 505, title: 'Versão HTTP não suportada', box: BOX_500, path: server('Versão recusada'),
    lead: 'O servidor não reconhece a forma de conexão usada pelo seu navegador.',
    cause: 'A origem não suporta a versão do protocolo HTTP da requisição.',
    tips: ['Atualize o seu navegador e tente novamente.', waitAndReport[1]], actions: [retry, home],
  },
  {
    code: 520, title: 'Resposta inesperada do servidor', box: BOX_500, path: server('Resposta inesperada'),
    lead: 'Nosso servidor devolveu uma resposta que não pôde ser exibida.',
    cause: 'A origem devolveu à Cloudflare uma resposta vazia ou desconhecida.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 521, title: 'Servidor fora do ar', box: BOX_500, path: server('Conexão recusada'),
    lead: 'Nosso servidor recusou a conexão. Ele pode estar desligado ou em manutenção.',
    cause: 'A origem recusou a conexão da Cloudflare.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 522, title: 'Conexão expirou', box: BOX_500, path: server('Não atendeu'),
    lead: 'Não foi possível conectar ao nosso servidor a tempo.',
    cause: 'A conexão TCP entre a Cloudflare e a origem expirou.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 523, title: 'Servidor inalcançável', box: BOX_500, path: server('Inalcançável'),
    lead: 'Não encontramos um caminho de rede até o nosso servidor.',
    cause: 'A Cloudflare não conseguiu rotear o tráfego até a origem.',
    tips: waitAndReport, actions: [retry, home],
  },
  {
    code: 524, title: 'O servidor demorou a responder', box: BOX_500, path: server('Demorou demais'),
    lead: 'A conexão funcionou, mas o seu pedido levou mais tempo do que o permitido.',
    cause: 'A origem aceitou a conexão, mas não enviou resposta HTTP dentro do limite.',
    tips: [
      'Se era um relatório ou uma consulta grande, tente um período menor.',
      'Antes de repetir um cadastro ou envio, confira se ele já não foi gravado.',
      waitAndReport[1],
    ],
    actions: [retry, home],
  },
];
