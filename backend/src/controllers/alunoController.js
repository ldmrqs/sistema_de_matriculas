const Aluno = require('../models/Aluno');

let alunos = [
  {
    id: '1',
    nome: 'Ana Paula',
    matricula: '2024001',
    email: 'ana.paula@edu.unisinos.br',
    curso: 'Ciência da Computação',
    turmasMatriculadas: [],
    disciplinasCursadas: ['INF101']
  },
  {
    id: '2',
    nome: 'Bruno Costa',
    matricula: '2024002',
    email: 'bruno.costa@edu.unisinos.br',
    curso: 'Engenharia de Software',
    turmasMatriculadas: [],
    disciplinasCursadas: []
  },
  {
    id: '3',
    nome: 'Carla Dias',
    matricula: '2024003',
    email: 'carla.dias@edu.unisinos.br',
    curso: 'Sistemas de Informação',
    turmasMatriculadas: [],
    disciplinasCursadas: ['INF101', 'MAT101']
  }
];

const listarAlunos = (req, res) => {
  try {
    const alunosFormatados = alunos.map(a => new Aluno(a).toJSON());
    res.json(alunosFormatados);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const buscarAlunoPorId = (req, res) => {
  try {
    const { id } = req.params;
    const aluno = alunos.find(a => a.id === id);

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    res.json(new Aluno(aluno).toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const criarAluno = (req, res) => {
  try {
    const novoAluno = new Aluno(req.body);

    if (!novoAluno.nome || !novoAluno.matricula) {
      return res.status(400).json({ error: 'Nome e matrícula são obrigatórios' });
    }

    const existe = alunos.find(a => a.matricula === novoAluno.matricula);
    if (existe) {
      return res.status(400).json({ error: 'Já existe um aluno com esta matrícula' });
    }

    alunos.push(novoAluno.toJSON());
    res.status(201).json(novoAluno.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const obterEstatisticasAluno = (req, res) => {
  try {
    const { id } = req.params;
    const aluno = alunos.find(a => a.id === id);

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    res.json({
      totalMatriculas: aluno.turmasMatriculadas.length,
      totalDisciplinasCursadas: aluno.disciplinasCursadas.length,
      nome: aluno.nome,
      matricula: aluno.matricula,
      curso: aluno.curso
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listarAlunos,
  buscarAlunoPorId,
  criarAluno,
  obterEstatisticasAluno,
  getAlunos: () => alunos,
  setAlunos: (novosAlunos) => { alunos = novosAlunos; }
};
