const Usuario = require('../models/Usuario');
const alunoController = require('./alunoController');

let sessoes = {};

const login = (req, res) => {
  try {
    const { nome, tipo } = req.body;

    if (!nome || !tipo) {
      return res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
    }

    if (tipo !== 'admin' && tipo !== 'aluno') {
      return res.status(400).json({ error: 'Tipo deve ser "admin" ou "aluno"' });
    }

    let alunoId = null;
    if (tipo === 'aluno') {
      const alunos = alunoController.getAlunos();
      let aluno = alunos.find(a => a.nome.toLowerCase() === nome.toLowerCase());

      if (!aluno) {
        const novoAluno = {
          nome,
          matricula: `2025${String(alunos.length + 1).padStart(3, '0')}`,
          email: `${nome.toLowerCase().replace(/\s+/g, '.')}@edu.unisinos.br`,
          curso: 'Curso Padrão',
          turmasMatriculadas: [],
          disciplinasCursadas: []
        };

        alunos.push(novoAluno);
        aluno = novoAluno;
      }

      alunoId = aluno.id;
    }

    const usuario = new Usuario({
      nome,
      tipo,
      alunoId
    });

    const sessionId = Date.now().toString() + Math.random().toString(36).substring(2);
    sessoes[sessionId] = usuario.toJSON();

    res.json({
      message: 'Login realizado com sucesso',
      sessionId,
      usuario: usuario.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const logout = (req, res) => {
  try {
    const { sessionId } = req.body;

    if (sessoes[sessionId]) {
      delete sessoes[sessionId];
    }

    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const verificarSessao = (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessoes[sessionId]) {
      return res.status(401).json({ error: 'Sessão inválida ou expirada' });
    }

    res.json({
      valida: true,
      usuario: sessoes[sessionId]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  login,
  logout,
  verificarSessao
};
