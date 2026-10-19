const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const { db, run, get, all } = require("./database");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));


// TESTE DO SERVIDOR
app.get("/", (req, res) => {
  res.json({
    mensagem: "API do Checklist funcionando!"
  });
});


// CADASTRO
app.post("/auth/cadastro", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        erro: "Preencha todos os campos."
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        erro: "A senha deve ter pelo menos 6 caracteres."
      });
    }

    const senhaCriptografada = await bcrypt.hash(senha, 10);

    const sql = `
      INSERT INTO usuarios (nome, email, senha)
      VALUES (?, ?, ?)
    `;

    db.run(
      sql,
      [nome, email, senhaCriptografada],
      function (err) {

        if (err) {
          if (err.message.includes("UNIQUE")) {
            return res.status(409).json({
              erro: "Este e-mail já está cadastrado."
            });
          }

          return res.status(500).json({
            erro: "Erro ao cadastrar usuário."
          });
        }

        res.status(201).json({
          mensagem: "Usuário cadastrado com sucesso!",
          usuarioId: this.lastID
        });
      }
    );

  } catch (error) {
    console.error(error);

    res.status(500).json({
      erro: "Erro interno do servidor."
    });
  }
});


// LOGIN
// Além dos dados do usuário, devolve um token de sessão. O app guarda esse
// token para lembrar o login e o envia em todas as rotas abaixo.
app.post("/auth/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        erro: "Informe e-mail e senha."
      });
    }

    const usuario = await get("SELECT * FROM usuarios WHERE email = ?", [email]);

    if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
      return res.status(401).json({
        erro: "E-mail ou senha incorretos."
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    await run(
      "INSERT INTO sessoes (token, usuario_id, criado_em) VALUES (?, ?, ?)",
      [token, usuario.id, agora()]
    );

    res.json({
      mensagem: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro no banco de dados." });
  }
});


// ---------------------------------------------------------------------------
// A partir daqui, todas as rotas exigem login (cabeçalho "Authorization: Bearer <token>").
// ---------------------------------------------------------------------------

function agora() {
  return new Date().toISOString();
}

// Código de compartilhamento: 6 caracteres sem letras/números parecidos (O/0, I/1).
const CARACTERES_CODIGO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function gerarCodigoUnico() {
  while (true) {
    let codigo = "";
    for (let i = 0; i < 6; i++) {
      codigo += CARACTERES_CODIGO[crypto.randomInt(CARACTERES_CODIGO.length)];
    }

    const existe = await get("SELECT 1 FROM listas WHERE codigo = ?", [codigo]);
    if (!existe) return codigo;
  }
}

// Envolve uma rota async: qualquer erro vira resposta 500 em vez de derrubar o servidor.
function rota(funcao) {
  return (req, res, next) =>
    funcao(req, res, next).catch((error) => {
      console.error(error);
      res.status(500).json({ erro: "Erro interno do servidor." });
    });
}

// Middleware: confere o token e coloca o usuário logado em req.usuario.
const exigirLogin = rota(async (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  const usuario = token
    ? await get(
        `SELECT u.id, u.nome, u.email
         FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token = ?`,
        [token]
      )
    : null;

  if (!usuario) {
    return res.status(401).json({ erro: "Sessão expirada. Entre novamente." });
  }

  req.usuario = usuario;
  req.token = token;
  next();
});

// Papel do usuário na pasta ("Administrador" ou "Membro"), ou undefined se não participa.
async function papelNaLista(listaId, usuarioId) {
  const membro = await get(
    "SELECT papel FROM membros WHERE lista_id = ? AND usuario_id = ?",
    [listaId, usuarioId]
  );
  return membro?.papel;
}

async function exigirMembro(req, res, listaId) {
  const papel = await papelNaLista(listaId, req.usuario.id);
  if (!papel) {
    res.status(404).json({ erro: "Pasta não encontrada." });
  }
  return papel;
}

// Converte uma linha da tabela itens para o formato usado no app.
function itemParaJson(linha) {
  return {
    id: linha.id,
    listaId: linha.lista_id,
    nome: linha.nome,
    valor: linha.valor,
    foto: linha.foto,
    data: linha.data ?? undefined,
    concluido: linha.concluido === 1,
    criadoPor: linha.criado_por_nome ?? undefined,
    criadoEm: linha.criado_em,
    concluidoPor: linha.concluido_por_nome ?? undefined,
    concluidoEm: linha.concluido_em ?? undefined,
  };
}

const SELECT_ITENS = `
  SELECT i.*, c.nome AS criado_por_nome, k.nome AS concluido_por_nome
  FROM itens i
  LEFT JOIN usuarios c ON c.id = i.criado_por
  LEFT JOIN usuarios k ON k.id = i.concluido_por
`;

async function buscarItem(id) {
  const linha = await get(`${SELECT_ITENS} WHERE i.id = ?`, [id]);
  return linha && itemParaJson(linha);
}


// SESSÃO
app.post("/auth/sair", exigirLogin, rota(async (req, res) => {
  await run("DELETE FROM sessoes WHERE token = ?", [req.token]);
  res.json({ mensagem: "Sessão encerrada." });
}));


// DADOS DO USUÁRIO
// Todas as pastas de que o usuário participa e os itens delas.
// O app chama esta rota a cada poucos segundos para sincronizar em tempo real.
app.get("/dados", exigirLogin, rota(async (req, res) => {
  const listas = await all(
    `SELECT l.id, l.nome, l.icone, l.codigo, m.papel,
            (SELECT COUNT(*) FROM membros m2 WHERE m2.lista_id = l.id) AS total_membros
     FROM listas l
     JOIN membros m ON m.lista_id = l.id AND m.usuario_id = ?
     ORDER BY l.criado_em`,
    [req.usuario.id]
  );

  const itens = await all(
    `${SELECT_ITENS}
     WHERE i.lista_id IN (SELECT lista_id FROM membros WHERE usuario_id = ?)
     ORDER BY i.criado_em`,
    [req.usuario.id]
  );

  res.json({
    listas: listas.map((l) => ({
      id: l.id,
      nome: l.nome,
      icone: l.icone,
      codigoCompartilhamento: l.codigo,
      papel: l.papel,
      totalMembros: l.total_membros,
    })),
    itens: itens.map(itemParaJson),
  });
}));


// PASTAS
app.post("/listas", exigirLogin, rota(async (req, res) => {
  const { id, nome, icone } = req.body;

  if (!id || !nome?.trim() || !icone) {
    return res.status(400).json({ erro: "Informe o nome e o ícone da pasta." });
  }

  const codigo = await gerarCodigoUnico();
  const criadoEm = agora();

  await run(
    "INSERT INTO listas (id, nome, icone, codigo, dono_id, criado_em) VALUES (?, ?, ?, ?, ?, ?)",
    [id, nome.trim(), icone, codigo, req.usuario.id, criadoEm]
  );
  await run(
    "INSERT INTO membros (lista_id, usuario_id, papel, entrou_em) VALUES (?, ?, 'Administrador', ?)",
    [id, req.usuario.id, criadoEm]
  );

  res.status(201).json({
    lista: { id, nome: nome.trim(), icone, codigoCompartilhamento: codigo, papel: "Administrador", totalMembros: 1 },
  });
}));

// Renomear (ou trocar o ícone): qualquer participante pode.
app.put("/listas/:id", exigirLogin, rota(async (req, res) => {
  if (!(await exigirMembro(req, res, req.params.id))) return;

  const { nome, icone } = req.body;

  if (nome !== undefined && !nome.trim()) {
    return res.status(400).json({ erro: "O nome não pode ficar vazio." });
  }

  await run(
    "UPDATE listas SET nome = COALESCE(?, nome), icone = COALESCE(?, icone) WHERE id = ?",
    [nome?.trim() ?? null, icone ?? null, req.params.id]
  );

  res.json({ mensagem: "Pasta atualizada." });
}));

// O administrador exclui a pasta para todos; um membro apenas sai dela.
app.delete("/listas/:id", exigirLogin, rota(async (req, res) => {
  const papel = await exigirMembro(req, res, req.params.id);
  if (!papel) return;

  if (papel === "Administrador") {
    await run("DELETE FROM listas WHERE id = ?", [req.params.id]);
    return res.json({ acao: "excluida" });
  }

  await run("DELETE FROM membros WHERE lista_id = ? AND usuario_id = ?", [
    req.params.id,
    req.usuario.id,
  ]);
  res.json({ acao: "saiu" });
}));

// Entrar numa pasta usando o código de compartilhamento.
app.post("/listas/entrar", exigirLogin, rota(async (req, res) => {
  const codigo = String(req.body.codigo || "").trim().toUpperCase();

  const lista = await get("SELECT * FROM listas WHERE codigo = ?", [codigo]);

  if (!lista) {
    return res.status(404).json({ erro: "Nenhuma pasta encontrada com esse código." });
  }

  await run(
    "INSERT OR IGNORE INTO membros (lista_id, usuario_id, papel, entrou_em) VALUES (?, ?, 'Membro', ?)",
    [lista.id, req.usuario.id, agora()]
  );

  res.json({ lista: { id: lista.id, nome: lista.nome } });
}));


// MEMBROS
// Participantes da pasta com quantos itens cada um adicionou e concluiu.
app.get("/listas/:id/membros", exigirLogin, rota(async (req, res) => {
  if (!(await exigirMembro(req, res, req.params.id))) return;

  const membros = await all(
    `SELECT u.id, u.nome, m.papel,
            (SELECT COUNT(*) FROM itens i WHERE i.lista_id = m.lista_id AND i.criado_por = u.id) AS adicionados,
            (SELECT COUNT(*) FROM itens i WHERE i.lista_id = m.lista_id AND i.concluido_por = u.id) AS comprados
     FROM membros m JOIN usuarios u ON u.id = m.usuario_id
     WHERE m.lista_id = ?
     ORDER BY m.entrou_em`,
    [req.params.id]
  );

  res.json({ membros });
}));

// Só o administrador remove participantes (e não pode remover a si mesmo).
app.delete("/listas/:id/membros/:usuarioId", exigirLogin, rota(async (req, res) => {
  const papel = await exigirMembro(req, res, req.params.id);
  if (!papel) return;

  if (papel !== "Administrador") {
    return res.status(403).json({ erro: "Só o administrador pode remover participantes." });
  }

  if (Number(req.params.usuarioId) === req.usuario.id) {
    return res.status(400).json({ erro: "O administrador não pode remover a si mesmo." });
  }

  await run("DELETE FROM membros WHERE lista_id = ? AND usuario_id = ?", [
    req.params.id,
    req.params.usuarioId,
  ]);
  res.json({ mensagem: "Participante removido." });
}));


// ITENS
app.post("/listas/:id/itens", exigirLogin, rota(async (req, res) => {
  if (!(await exigirMembro(req, res, req.params.id))) return;

  const { id, nome, valor, data } = req.body;

  if (!id || !nome?.trim()) {
    return res.status(400).json({ erro: "Informe o nome do item." });
  }

  await run(
    `INSERT INTO itens (id, lista_id, nome, valor, data, criado_por, criado_em)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, req.params.id, nome.trim(), Number(valor) || 0, data ?? null, req.usuario.id, agora()]
  );

  res.status(201).json({ item: await buscarItem(id) });
}));

// Remove os itens concluídos de todas as pastas do usuário.
// (Declarada antes de /itens/:id para "concluidos" não ser lido como um id.)
app.delete("/itens/concluidos", exigirLogin, rota(async (req, res) => {
  const resultado = await run(
    `DELETE FROM itens
     WHERE concluido = 1
       AND lista_id IN (SELECT lista_id FROM membros WHERE usuario_id = ?)`,
    [req.usuario.id]
  );
  res.json({ removidos: resultado.changes });
}));

// Edita nome/valor/data e marca ou desmarca como concluído.
app.put("/itens/:id", exigirLogin, rota(async (req, res) => {
  const item = await get("SELECT * FROM itens WHERE id = ?", [req.params.id]);
  if (!item || !(await exigirMembro(req, res, item.lista_id))) {
    if (!res.headersSent) res.status(404).json({ erro: "Item não encontrado." });
    return;
  }

  const { nome, valor, data, concluido } = req.body;

  if (nome !== undefined && !nome.trim()) {
    return res.status(400).json({ erro: "O nome não pode ficar vazio." });
  }

  await run(
    `UPDATE itens
     SET nome = COALESCE(?, nome),
         valor = COALESCE(?, valor),
         data = CASE WHEN ? THEN ? ELSE data END
     WHERE id = ?`,
    [nome?.trim() ?? null, valor ?? null, data !== undefined ? 1 : 0, data ?? null, item.id]
  );

  // Ao concluir, guarda quem concluiu e quando (vai para o Histórico).
  if (concluido !== undefined) {
    await run(
      "UPDATE itens SET concluido = ?, concluido_por = ?, concluido_em = ? WHERE id = ?",
      concluido
        ? [1, req.usuario.id, agora(), item.id]
        : [0, null, null, item.id]
    );
  }

  res.json({ item: await buscarItem(item.id) });
}));

app.delete("/itens/:id", exigirLogin, rota(async (req, res) => {
  const item = await get("SELECT lista_id FROM itens WHERE id = ?", [req.params.id]);
  if (!item || !(await exigirMembro(req, res, item.lista_id))) {
    if (!res.headersSent) res.status(404).json({ erro: "Item não encontrado." });
    return;
  }

  await run("DELETE FROM itens WHERE id = ?", [req.params.id]);
  res.json({ mensagem: "Item excluído." });
}));


// IMPORTAÇÃO
// Envia para o servidor as pastas e itens que a versão anterior do app
// guardava só no celular. Recebem ids novos, para não colidir com os de outros usuários.
app.post("/importar", exigirLogin, rota(async (req, res) => {
  const { listas = [], itens = [] } = req.body;
  const novosIds = {};

  for (const lista of listas) {
    const novoId = crypto.randomUUID();
    const criadoEm = agora();
    novosIds[lista.id] = novoId;

    await run(
      "INSERT INTO listas (id, nome, icone, codigo, dono_id, criado_em) VALUES (?, ?, ?, ?, ?, ?)",
      [novoId, lista.nome, lista.icone, await gerarCodigoUnico(), req.usuario.id, criadoEm]
    );
    await run(
      "INSERT INTO membros (lista_id, usuario_id, papel, entrou_em) VALUES (?, ?, 'Administrador', ?)",
      [novoId, req.usuario.id, criadoEm]
    );
  }

  for (const item of itens) {
    const listaId = novosIds[item.listaId];
    if (!listaId) continue;

    const criadoEm = agora();
    await run(
      `INSERT INTO itens (id, lista_id, nome, valor, foto, data, concluido, criado_por, criado_em, concluido_por, concluido_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        listaId,
        item.nome,
        Number(item.valor) || 0,
        item.foto || "",
        item.data ?? null,
        item.concluido ? 1 : 0,
        req.usuario.id,
        criadoEm,
        item.concluido ? req.usuario.id : null,
        item.concluido ? criadoEm : null,
      ]
    );
  }

  res.json({ importadas: listas.length });
}));


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
