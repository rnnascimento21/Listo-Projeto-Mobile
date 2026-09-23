const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());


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
app.post("/auth/login", (req, res) => {

  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({
      erro: "Informe e-mail e senha."
    });
  }

  const sql = `
    SELECT *
    FROM usuarios
    WHERE email = ?
  `;

  db.get(sql, [email], async (err, usuario) => {

    if (err) {
      return res.status(500).json({
        erro: "Erro no banco de dados."
      });
    }

    if (!usuario) {
      return res.status(401).json({
        erro: "E-mail ou senha incorretos."
      });
    }

    const senhaCorreta = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        erro: "E-mail ou senha incorretos."
      });
    }

    res.json({
      mensagem: "Login realizado com sucesso!",
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      }
    });
  });
});


const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});