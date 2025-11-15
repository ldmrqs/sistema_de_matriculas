const Turma = require('../models/Turma');

let turmas = [
  {
    id: '1',
    codigo: 'INF101',
    nome: 'Introdução à Programação',
    professor: 'Prof. João Silva',
    horario: 'SEG 14:00-16:00, QUA 14:00-16:00',
    vagasTotal: 40,
    vagasOcupadas: 0,
    semestre: '2025.1',
    departamento: 'Informática',
    prerequisitos: [],
    alunosMatriculados: [],
    diasSemana: ['SEG', 'QUA'],
    horaInicio: '14:00',
    horaFim: '16:00'
  },
  {
    id: '2',
    codigo: 'INF201',
    nome: 'Estruturas de Dados',
    professor: 'Prof. Maria Santos',
    horario: 'TER 16:00-18:00, QUI 16:00-18:00',
    vagasTotal: 35,
    vagasOcupadas: 0,
    semestre: '2025.1',
    departamento: 'Informática',
    prerequisitos: ['INF101'],
    alunosMatriculados: [],
    diasSemana: ['TER', 'QUI'],
    horaInicio: '16:00',
    horaFim: '18:00'
  },
  {
    id: '3',
    codigo: 'MAT101',
    nome: 'Cálculo I',
    professor: 'Prof. Carlos Mendes',
    horario: 'SEG 08:00-10:00, QUA 08:00-10:00',
    vagasTotal: 50,
    vagasOcupadas: 0,
    semestre: '2025.1',
    departamento: 'Matemática',
    prerequisitos: [],
    alunosMatriculados: [],
    diasSemana: ['SEG', 'QUA'],
    horaInicio: '08:00',
    horaFim: '10:00'
  }
];

const listarTurmas = (req, res) => {
  try {
    const turmasFormatadas = turmas.map(t => new Turma(t).toJSON());
    res.json(turmasFormatadas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const buscarTurmaPorId = (req, res) => {
  try {
    const { id } = req.params;
    const turma = turmas.find(t => t.id === id);

    if (!turma) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    res.json(new Turma(turma).toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const criarTurma = (req, res) => {
  try {
    const novaTurma = new Turma(req.body);

    if (!novaTurma.codigo || !novaTurma.nome || !novaTurma.professor) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const existe = turmas.find(t => t.codigo === novaTurma.codigo);
    if (existe) {
      return res.status(400).json({ error: 'Já existe uma turma com este código' });
    }

    turmas.push(novaTurma.toJSON());
    res.status(201).json(novaTurma.toJSON());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const atualizarTurma = (req, res) => {
  try {
    const { id } = req.params;
    const index = turmas.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const turmaAtualizada = {
      ...req.body,
      id,
      alunosMatriculados: turmas[index].alunosMatriculados,
      vagasOcupadas: turmas[index].vagasOcupadas
    };

    turmas[index] = new Turma(turmaAtualizada).toJSON();
    res.json(turmas[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deletarTurma = (req, res) => {
  try {
    const { id } = req.params;
    const index = turmas.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    if (turmas[index].alunosMatriculados.length > 0) {
      return res.status(400).json({
        error: 'Não é possível deletar turma com alunos matriculados'
      });
    }

    turmas.splice(index, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const obterEstatisticas = (req, res) => {
  try {
    const totalTurmas = turmas.length;
    const totalVagas = turmas.reduce((sum, t) => sum + t.vagasTotal, 0);
    const totalVagasOcupadas = turmas.reduce((sum, t) => sum + t.vagasOcupadas, 0);
    const turmasPorDepartamento = turmas.reduce((acc, t) => {
      acc[t.departamento] = (acc[t.departamento] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalTurmas,
      totalVagas,
      totalVagasOcupadas,
      totalVagasDisponiveis: totalVagas - totalVagasOcupadas,
      turmasPorDepartamento,
      taxaOcupacao: totalVagas > 0 ? (totalVagasOcupadas / totalVagas * 100).toFixed(2) : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  listarTurmas,
  buscarTurmaPorId,
  criarTurma,
  atualizarTurma,
  deletarTurma,
  obterEstatisticas,
  getTurmas: () => turmas
};
