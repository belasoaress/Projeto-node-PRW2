# PRW2 - Avaliação 3 - API de Alunos com JWT

API REST em Node.js + Express para gerenciar alunos, com autenticação via JWT.

## Como rodar

```bash
npm install
node server.js
```

O servidor sobe em `http://localhost:3000`.

Crie um arquivo `.env` na raiz do projeto com a chave secreta do JWT:

```
JWT_SECRET = sua_senha_aqui
```

## Como usar

1. Crie um usuário em `POST /register`.
2. Faça login em `POST /login` para receber o token.
3. Use o token nas rotas de `/alunos`, enviando o header:

```
Authorization: Bearer <token>
```

## Rotas

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| POST | `/register` | Não | Cria um usuário |
| POST | `/login` | Não | Retorna o token JWT |
| GET | `/alunos` | Sim | Lista todos os alunos |
| GET | `/alunos/:id` | Sim | Retorna um aluno específico |
| GET | `/alunos/medias` | Sim | Retorna nome e média de cada aluno |
| GET | `/alunos/aprovados` | Sim | Retorna nome e status (aprovado/reprovado) |
| POST | `/alunos` | Sim | Cria um aluno |
| PUT | `/alunos/:id` | Sim | Atualiza um aluno |
| DELETE | `/alunos/:id` | Sim | Remove um aluno |

## Formato de um aluno

```json
{
  "id": 1,
  "nome": "Asdrubal",
  "ra": "11111",
  "nota1": 8.5,
  "nota2": 9.5
}
```

Aprovação: média das duas notas `>= 6` é "aprovado", caso contrário "reprovado".

## Exemplos rápidos (curl)

```bash
curl -X POST http://localhost:3000/register -H "Content-Type: application/json" -d '{"username":"carlao","password":"123"}'

curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"username":"carlao","password":"123"}'

curl http://localhost:3000/alunos -H "Authorization: Bearer SEU_TOKEN_AQUI"
```
