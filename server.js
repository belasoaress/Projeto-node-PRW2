import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(express.json());

const users = [];

const alunos = [
  {
    id: 1,
    nome: 'Asdrubal',
    ra: '11111',
    nota1: 8.5,
    nota2: 9.5,
  },
  {
    id: 2,
    nome: 'Lupita',
    ra: '22222',
    nota1: 7.5,
    nota2: 7,
  },
  {
    id: 3,
    nome: 'Zoroastro',
    ra: '33333',
    nota1: 3,
    nota2: 4,
  },
];

app.listen(
  3000,

  () => {
    console.log('Servidor ativo e aguardando requisições...');
  },
);

app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: 'Usuário e senha são obrigatórios.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  users.push({ username, password: hashedPassword });
  console.log(users);

  res.status(201).json({ message: 'User registered' });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const user = users.find((user) => user.username === username);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Login Incorreto!' });
  }

  const token = jwt.sign({ username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    algorithm: 'HS256',
  });

  console.log('Login efetuado pelo usuário ' + user.username);

  res.json({ token });
});

const authenticateJWT = (req, res, next) => {
  const authHeader = req.header('Authorization');
  console.log('Authorization: ' + authHeader);

  let token;

  if (authHeader) {
    const parts = authHeader.split(' ');
    if (parts.length === 2) {
      token = parts[1];
    }
  }

  if (!token) {
    return res
      .status(401)
      .json({ message: 'Acesso negado. Token não fornecido.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res
          .status(401)
          .json({ message: 'Acesso negado. Token expirado.' });
      } else if (err.name === 'JsonWebTokenError') {
        return res
          .status(403)
          .json({ message: 'Acesso negado. Token inválido.' });
      } else {
        return res
          .status(403)
          .json({ message: 'Acesso negado. Erro na verificação do token.' });
      }
    }

    req.user = user;
    const issuedAtISO = new Date(user.iat * 1000).toISOString();
    const expiresAtISO = new Date(user.exp * 1000).toISOString();

    console.log(`Token validado para usuário: ${user.username}
            Emitido em: ${issuedAtISO}
            Expira em: ${expiresAtISO}
        `);

    next();
  });
};

app.use('/alunos', authenticateJWT);

function calcularMedia(aluno) {
  return (aluno.nota1 + aluno.nota2) / 2;
}

app.get('/alunos/medias', (req, res) => {
  const medias = alunos.map((aluno) => ({
    nome: aluno.nome,
    media: calcularMedia(aluno),
  }));

  res.json(medias);
});

app.get('/alunos/aprovados', (req, res) => {
  const aprovados = alunos.map((aluno) => {
    const media = calcularMedia(aluno);

    return {
      nome: aluno.nome,
      status: media >= 6 ? 'aprovado' : 'reprovado',
    };
  });

  res.json(aprovados);
});

app.get('/alunos', (req, res) => {
  res.json(alunos);
});

app.get('/alunos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const aluno = alunos.find((aluno) => aluno.id === id);

  if (!aluno) {
    return res.status(404).json({ message: 'Aluno não encontrado!' });
  }

  res.json(aluno);
});

app.post('/alunos', (req, res) => {
  const { id, nome, ra, nota1, nota2 } = req.body;

  if (
    id === undefined ||
    !nome ||
    !ra ||
    nota1 === undefined ||
    nota2 === undefined
  ) {
    return res.status(400).json({
      message: 'Dados incompletos. Informe id, nome, ra, nota1 e nota2.',
    });
  }

  const existe = alunos.find((aluno) => aluno.id === id);

  if (existe) {
    return res.status(409).json({ message: 'Já existe um aluno com esse id.' });
  }

  const novoAluno = { id, nome, ra, nota1, nota2 };
  alunos.push(novoAluno);

  res
    .status(201)
    .json({ message: 'Aluno cadastrado com sucesso!', aluno: novoAluno });
});

app.put('/alunos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const aluno = alunos.find((aluno) => aluno.id === id);

  if (!aluno) {
    return res.status(404).json({ message: 'Aluno não encontrado!' });
  }

  const { nome, ra, nota1, nota2 } = req.body;

  if (nome !== undefined) aluno.nome = nome;
  if (ra !== undefined) aluno.ra = ra;
  if (nota1 !== undefined) aluno.nota1 = nota1;
  if (nota2 !== undefined) aluno.nota2 = nota2;

  res.json({ message: 'Aluno atualizado com sucesso!', aluno });
});

app.delete('/alunos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = alunos.findIndex((aluno) => aluno.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Aluno não encontrado!' });
  }

  const removido = alunos.splice(index, 1)[0];

  res.json({ message: 'Aluno removido com sucesso!', aluno: removido });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' });
});
