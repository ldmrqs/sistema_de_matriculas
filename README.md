# Sistema de Matrículas Universitárias

Sistema web para gerenciamento de matrículas universitárias com duas visões principais: coordenador (admin) e aluno.

## Funcionalidades

### Coordenador (Admin)
- Login diferenciado
- Dashboard com estatísticas e gráficos
- CRUD completo de turmas
- Visualização de alunos matriculados por turma
- Configuração de vagas, horários, professores e pré-requisitos

### Aluno
- Login simplificado
- Visualização e busca de turmas disponíveis
- Matrícula em turmas com validações automáticas
- Visualização e cancelamento de matrículas
- Dashboard pessoal

### Validações Implementadas
- Conflito de horários: impede matrícula em turmas com horários sobrepostos
- Pré-requisitos: verifica disciplinas necessárias antes de permitir matrícula
- Controle de vagas: verifica disponibilidade
- Proteção de rotas por tipo de usuário

## Tecnologias

**Frontend:** React 18.2, React Router 6, Bootstrap 5.3, Recharts

**Backend:** Node.js, Express 4, CORS

**Comunicação:** Fetch API, Context API

## Estrutura do Projeto

```
backend/
├── src/
│   ├── controllers/    # authController, turmaController, alunoController, matriculaController
│   ├── models/         # Turma, Aluno, Usuario
│   ├── routes/         # Rotas da API
│   └── server.js

frontend/
├── src/
│   ├── components/     # Navbar
│   ├── pages/          # Login, AdminDashboard, AdminTurmas, AlunoTurmas, AlunoMatriculas, AlunoDashboard
│   ├── services/       # api.js
│   ├── utils/          # authContext
│   └── App.js
```

## Como Executar

**Pré-requisitos:** Node.js 14+

**Backend:**
```bash
cd backend
npm install
npm start
```
Servidor: http://localhost:3001

**Frontend:**
```bash
cd frontend
npm install
npm start
```
Aplicação: http://localhost:3000

## API Endpoints

**Autenticação:**
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/session/:sessionId`

**Turmas:**
- GET/POST `/api/turmas`
- GET/PUT/DELETE `/api/turmas/:id`
- GET `/api/turmas/estatisticas`

**Alunos:**
- GET `/api/alunos`
- GET `/api/alunos/:id`
- GET `/api/alunos/:id/estatisticas`

**Matrículas:**
- POST/DELETE `/api/matriculas`
- GET `/api/matriculas/aluno/:alunoId`
- GET `/api/matriculas/turma/:turmaId`

## Dados de Teste

**Turmas:** INF101 (Introdução à Programação), INF201 (Estruturas de Dados - requer INF101), MAT101 (Cálculo I)

**Alunos:** Ana Paula (cursou INF101), Bruno Costa, Carla Dias (cursou INF101 e MAT101)

## Observações Técnicas

- Dados armazenados em memória (não persiste após reiniciar)
- Sessões no localStorage
- Rotas protegidas por tipo de usuário
