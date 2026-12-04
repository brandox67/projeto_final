const express = require('express');
const app = express();
const PORT = process.env.PORT || 3031;

// [FLUXO] Middleware para leitura e parsing de payloads JSON nas requisições
app.use(express.json());

// ==========================================
// BANCO DE DADOS EM MEMÓRIA (4 CATEGORIAS / 12 PRODUTOS)
// ==========================================
// [FLUXO] Fonte de dados primária em memória (Categorias)
let categorias = [
  { id: 1, nome: "Calçados", descricao: "Tênis de corrida, chuteiras e sapatilhas esportivas" },
  { id: 2, nome: "Vestuário", descricao: "Camisas de times, bermudas, regatas e agasalhos" },
  { id: 3, nome: "Equipamentos", descricao: "Bolas, raquetes, luvas de boxe e equipamentos de proteção" },
  { id: 4, nome: "Acessórios", descricao: "Mochilas, garrafas térmicas, meias e munhequeiras" }
];

// [FLUXO] Fonte de dados primária em memória (Produtos Esportivos)
let produtos = [
  // Categoria 1: Calçados
  { id: 1, nome: "Tênis Nike Air Zoom Pegasus 40", categoriaId: 1, preco: 599.90, quantidadeEstoque: 15, marca: "Nike", status: "DISPONIVEL" },
  { id: 2, nome: "Chuteira Adidas Predator Edge", categoriaId: 1, preco: 449.90, quantidadeEstoque: 8, marca: "Adidas", status: "DISPONIVEL" },
  { id: 3, nome: "Tênis Mizuno Wave Creation 24", categoriaId: 1, preco: 899.90, quantidadeEstoque: 4, marca: "Mizuno", status: "DISPONIVEL" },

  // Categoria 2: Vestuário
  { id: 4, nome: "Camisa Seleção Brasileira 2024", categoriaId: 2, preco: 349.90, quantidadeEstoque: 25, marca: "Nike", status: "DISPONIVEL" },
  { id: 5, nome: "Bermuda Esportiva Puma Dry", categoriaId: 2, preco: 129.90, quantidadeEstoque: 12, marca: "Puma", status: "DISPONIVEL" },
  { id: 6, nome: "Agasalho Corta-Vento Adidas", categoriaId: 2, preco: 279.90, quantidadeEstoque: 0, marca: "Adidas", status: "ESGOTADO" },

  // Categoria 3: Equipamentos
  { id: 7, nome: "Bola de Futebol Adidas Al Rihla", categoriaId: 3, preco: 199.90, quantidadeEstoque: 0, marca: "Adidas", status: "ESGOTADO" },
  { id: 8, nome: "Luva de Boxe Venum Challenger 3.0", categoriaId: 3, preco: 289.90, quantidadeEstoque: 10, marca: "Venum", status: "DISPONIVEL" },
  { id: 9, nome: "Raquete de Tênis Wilson Pro Staff", categoriaId: 3, preco: 1199.90, quantidadeEstoque: 3, marca: "Wilson", status: "DISPONIVEL" },

  // Categoria 4: Acessórios
  { id: 10, nome: "Mochila Esportiva Nike Brasilia", categoriaId: 4, preco: 219.90, quantidadeEstoque: 18, marca: "Nike", status: "DISPONIVEL" },
  { id: 11, nome: "Garrafa Térmica Under Armour 1L", categoriaId: 4, preco: 119.90, quantidadeEstoque: 30, marca: "Under Armour", status: "DISPONIVEL" },
  { id: 12, nome: "Caneleira Futebol Puma Ultra", categoriaId: 4, preco: 79.90, quantidadeEstoque: 14, marca: "Puma", status: "DISPONIVEL" }
];

let proximoCategoriaId = 5;
let proximoProdutoId = 13;

// ==========================================
// ROTAS: CATEGORIAS
// ==========================================
app.get('/api/categorias', (req, res) => {
  // [FLUXO] Leitura e retorno de todas as categorias cadastradas
  return res.status(200).json(categorias);
});

app.get('/api/categorias/:id', (req, res) => {
  // [FLUXO] Captura do parâmetro ID da URL e busca na base
  const id = parseInt(req.params.id);
  const categoria = categorias.find(c => c.id === id);

  // [ERRO] Validação de existência do recurso (404 Not Found)
  if (!categoria) {
    return res.status(404).json({ mensagem: "Categoria não encontrada." });
  }
  return res.status(200).json(categoria);
});

app.post('/api/categorias', (req, res) => {
  // [FLUXO] Entrada de dados via corpo da requisição (req.body)
  const { nome, descricao } = req.body;

  // [ERRO] Validação crítica de campos obrigatórios (400 Bad Request)
  if (!nome || !descricao) {
    return res.status(400).json({ mensagem: "Erro de Validação: Os campos 'nome' e 'descricao' são obrigatórios." });
  }

  // [TRANSF] Estruturação do novo registro com incremento de ID
  const novaCategoria = { id: proximoCategoriaId++, nome, descricao };
  categorias.push(novaCategoria);
  return res.status(201).json(novaCategoria);
});

app.put('/api/categorias/:id', (req, res) => {
  // [FLUXO] Leitura do ID na rota e localização do índice no array
  const id = parseInt(req.params.id);
  const index = categorias.findIndex(c => c.id === id);

  // [ERRO] Falha caso a categoria não exista para substituição (404)
  if (index === -1) {
    return res.status(404).json({ mensagem: "Categoria não encontrada." });
  }

  // [FLUXO] Extração dos novos dados enviados no req.body
  const { nome, descricao } = req.body;

  // [ERRO] Validação de campos obrigatórios no payload (400)
  if (!nome || !descricao) {
    return res.status(400).json({ mensagem: "Erro de Validação: Os campos 'nome' e 'descricao' são obrigatórios." });
  }

  // [TRANSF] Substituição completa do objeto da categoria
  categorias[index] = { id, nome, descricao };
  return res.status(200).json(categorias[index]);
});

app.patch('/api/categorias/:id', (req, res) => {
  // [FLUXO] Busca da categoria pelo ID informado em req.params
  const id = parseInt(req.params.id);
  const categoria = categorias.find(c => c.id === id);

  // [ERRO] Recurso inexistente para atualização parcial (404)
  if (!categoria) {
    return res.status(404).json({ mensagem: "Categoria não encontrada." });
  }

  // [TRANSF] Atualização seletiva apenas dos campos enviados no req.body
  const { nome, descricao } = req.body;
  if (nome !== undefined) categoria.nome = nome;
  if (descricao !== undefined) categoria.descricao = descricao;
  return res.status(200).json(categoria);
});

app.delete('/api/categorias/:id', (req, res) => {
  // [FLUXO] Leitura do ID da categoria para exclusão
  const id = parseInt(req.params.id);
  const index = categorias.findIndex(c => c.id === id);

  // [ERRO] Bloqueio caso o ID não exista na base (404)
  if (index === -1) {
    return res.status(404).json({ mensagem: "Categoria não encontrada." });
  }

  // [TRANSF] Remoção do registro da lista em memória
  categorias.splice(index, 1);
  return res.status(200).json({ mensagem: `Categoria com ID ${id} removida com sucesso.` });
});

// ==========================================
// ROTAS: PRODUTOS
// ==========================================
app.get('/api/produtos', (req, res) => {
  // [FLUXO] Leitura da base de produtos e parâmetros de consulta (req.query)
  let resultado = [...produtos];
  const { categoriaId, status, marca, nome, precoMax } = req.query;

  // [TRANSF] Filtragem e normalização de strings (toUpperCase / toLowerCase)
  if (categoriaId) {
    resultado = resultado.filter(p => p.categoriaId === parseInt(categoriaId));
  }
  if (status) {
    resultado = resultado.filter(p => p.status.toUpperCase() === status.toUpperCase());
  }
  if (marca) {
    resultado = resultado.filter(p => p.marca.toLowerCase() === marca.toLowerCase());
  }
  if (nome) {
    resultado = resultado.filter(p => p.nome.toLowerCase().includes(nome.toLowerCase()));
  }
  if (precoMax) {
    resultado = resultado.filter(p => p.preco <= parseFloat(precoMax));
  }

  return res.status(200).json(resultado);
});

app.get('/api/produtos/:id', (req, res) => {
  // [FLUXO] Leitura do ID do produto via req.params
  const id = parseInt(req.params.id);
  const produto = produtos.find(p => p.id === id);

  // [ERRO] Produto não localizado no catálogo (404)
  if (!produto) {
    return res.status(404).json({ mensagem: "Produto esportivo não encontrado." });
  }
  return res.status(200).json(produto);
});

app.post('/api/produtos', (req, res) => {
  // [FLUXO] Ingestão dos dados do novo produto via req.body
  const { nome, categoriaId, preco, quantidadeEstoque, marca, status } = req.body;

  // [ERRO] Validação de campos obrigatórios ausentes (400)
  if (!nome || categoriaId === undefined || preco === undefined || quantidadeEstoque === undefined || !marca) {
    return res.status(400).json({
      mensagem: "Erro de Validação: Os campos 'nome', 'categoriaId', 'preco', 'quantidadeEstoque' e 'marca' são obrigatórios."
    });
  }

  // [ERRO] Regra de integridade: valores numéricos negativos (400)
  if (parseFloat(preco) < 0 || parseInt(quantidadeEstoque) < 0) {
    return res.status(400).json({
      mensagem: "Erro de Validação: Preço e quantidade em estoque não podem ser negativos."
    });
  }

  // [ERRO] Validação de chave estrangeira: existência da categoriaId (400)
  const categoriaExiste = categorias.some(c => c.id === parseInt(categoriaId));
  if (!categoriaExiste) {
    return res.status(400).json({ mensagem: "Erro de Validação: A 'categoriaId' informada não existe no banco de dados." });
  }

  // [TRANSF] Conversão de tipos (parseInt/parseFloat) e regra automática de status de estoque
  const novoProduto = {
    id: proximoProdutoId++,
    nome,
    categoriaId: parseInt(categoriaId),
    preco: parseFloat(preco),
    quantidadeEstoque: parseInt(quantidadeEstoque),
    marca,
    status: status || (parseInt(quantidadeEstoque) > 0 ? "DISPONIVEL" : "ESGOTADO")
  };
  produtos.push(novoProduto);
  return res.status(201).json(novoProduto);
});

app.put('/api/produtos/:id', (req, res) => {
  // [FLUXO] Captura do ID na URL e localização do produto
  const id = parseInt(req.params.id);
  const index = produtos.findIndex(p => p.id === id);

  // [ERRO] Produto inexistente para atualização completa (404)
  if (index === -1) {
    return res.status(404).json({ mensagem: "Produto esportivo não encontrado." });
  }

  // [FLUXO] Leitura do payload completo em req.body
  const { nome, categoriaId, preco, quantidadeEstoque, marca, status } = req.body;

  // [ERRO] Validação de obrigatoriedade e valores negativos (400)
  if (!nome || categoriaId === undefined || preco === undefined || quantidadeEstoque === undefined || !marca) {
    return res.status(400).json({
      mensagem: "Erro de Validação: Os campos 'nome', 'categoriaId', 'preco', 'quantidadeEstoque' e 'marca' são obrigatórios."
    });
  }
  if (parseFloat(preco) < 0 || parseInt(quantidadeEstoque) < 0) {
    return res.status(400).json({
      mensagem: "Erro de Validação: Preço e quantidade em estoque não podem ser negativos."
    });
  }

  // [TRANSF] Tipagem dos campos e cálculo automático de disponibilidade
  produtos[index] = {
    id,
    nome,
    categoriaId: parseInt(categoriaId),
    preco: parseFloat(preco),
    quantidadeEstoque: parseInt(quantidadeEstoque),
    marca,
    status: status || (parseInt(quantidadeEstoque) > 0 ? "DISPONIVEL" : "ESGOTADO")
  };
  return res.status(200).json(produtos[index]);
});

app.patch('/api/produtos/:id', (req, res) => {
  // [FLUXO] Busca do produto pelo parâmetro ID
  const id = parseInt(req.params.id);
  const produto = produtos.find(p => p.id === id);

  // [ERRO] Produto não encontrado na base (404)
  if (!produto) {
    return res.status(404).json({ mensagem: "Produto esportivo não encontrado." });
  }

  const { nome, categoriaId, preco, quantidadeEstoque, marca, status } = req.body;

  // [ERRO] Bloqueio de valores negativos na atualização parcial (400)
  if ((preco !== undefined && parseFloat(preco) < 0) || (quantidadeEstoque !== undefined && parseInt(quantidadeEstoque) < 0)) {
    return res.status(400).json({
      mensagem: "Erro de Validação: Preço e quantidade em estoque não podem ser negativos."
    });
  }

  // [TRANSF] Atualização parcial de campos e sincronização automática de status
  if (nome !== undefined) produto.nome = nome;
  if (categoriaId !== undefined) produto.categoriaId = parseInt(categoriaId);
  if (preco !== undefined) produto.preco = parseFloat(preco);
  if (quantidadeEstoque !== undefined) {
    produto.quantidadeEstoque = parseInt(quantidadeEstoque);
    if (status === undefined) {
      produto.status = produto.quantidadeEstoque > 0 ? "DISPONIVEL" : "ESGOTADO";
    }
  }
  if (marca !== undefined) produto.marca = marca;
  if (status !== undefined) produto.status = status;
  return res.status(200).json(produto);
});

app.delete('/api/produtos/:id', (req, res) => {
  // [FLUXO] Leitura do ID para remoção do produto
  const id = parseInt(req.params.id);
  const index = produtos.findIndex(p => p.id === id);

  // [ERRO] Falha caso o produto não exista no estoque (404)
  if (index === -1) {
    return res.status(404).json({ mensagem: "Produto esportivo não encontrado." });
  }

  // [TRANSF] Exclusão do item do array em memória
  produtos.splice(index, 1);
  return res.status(200).json({ mensagem: `Produto com ID ${id} removido do estoque com sucesso.` });
});

// [FLUXO] Inicialização do servidor HTTP na porta configurada
app.listen(PORT, () => {
  console.log(`[SERVIDORES] API RESTful de Artigos Esportivos rodando na porta ${PORT}`);
});
