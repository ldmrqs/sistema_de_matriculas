const Turma = require('../models/Turma');
const Aluno = require('../models/Aluno');

let turmas = [];
let alunos = [];

const initData = () => {
  const turmaController = require('./turmaController');
  const alunoController = require('./alunoController');
  turmas = turmaController.getTurmas();
  alunos = alunoController.getAlunos();
};

const verificarConflitoHorario = (turmasDoAluno, novaTurma, todasTurmas) => {
  for (const turmaId of turmasDoAluno) {
    const turmaMatriculada = todasTurmas.find(t => t.id === turmaId);

    if (!turmaMatriculada) continue;

    const diasComuns = novaTurma.diasSemana.filter(dia =>
      turmaMatriculada.diasSemana.includes(dia)
    );

    if (diasComuns.length === 0) continue;

    const novaInicio = converterHoraParaMinutos(novaTurma.horaInicio);
    const novaFim = converterHoraParaMinutos(novaTurma.horaFim);
    const matInicio = converterHoraParaMinutos(turmaMatriculada.horaInicio);
    const matFim = converterHoraParaMinutos(turmaMatriculada.horaFim);

    if (
      (novaInicio >= matInicio && novaInicio < matFim) ||
      (novaFim > matInicio && novaFim <= matFim) ||
      (novaInicio <= matInicio && novaFim >= matFim)
    ) {
      return true;
    }
  }

  return false;
};

const converterHoraParaMinutos = (hora) => {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
};

const realizarMatricula = (req, res) => {
  try {
    initData();

    const { alunoId, turmaId } = req.body;

    if (!alunoId || !turmaId) {
      return res.status(400).json({ error: 'alunoId e turmaId são obrigatórios' });
    }

    const aluno = alunos.find(a => a.id === alunoId);
    const turmaIndex = turmas.findIndex(t => t.id === turmaId);

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    if (turmaIndex === -1) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const turma = turmas[turmaIndex];

    if (aluno.turmasMatriculadas.includes(turmaId)) {
      return res.status(400).json({ error: 'Aluno já matriculado nesta turma' });
    }

    if (turma.vagasOcupadas >= turma.vagasTotal) {
      return res.status(400).json({ error: 'Não há vagas disponíveis nesta turma' });
    }

    if (turma.prerequisitos && turma.prerequisitos.length > 0) {
      const cumpriuPrerequisitos = turma.prerequisitos.every(prereq =>
        aluno.disciplinasCursadas.includes(prereq)
      );

      if (!cumpriuPrerequisitos) {
        return res.status(400).json({
          error: 'Aluno não cumpre os pré-requisitos necessários',
          prerequisitos: turma.prerequisitos
        });
      }
    }

    if (verificarConflitoHorario(aluno.turmasMatriculadas, turma, turmas)) {
      return res.status(400).json({
        error: 'Há conflito de horário com outra turma já matriculada'
      });
    }

    aluno.turmasMatriculadas.push(turmaId);
    turma.alunosMatriculados.push(alunoId);
    turma.vagasOcupadas++;

    res.status(201).json({
      message: 'Matrícula realizada com sucesso',
      aluno: new Aluno(aluno).toJSON(),
      turma: new Turma(turma).toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const cancelarMatricula = (req, res) => {
  try {
    initData();

    const { alunoId, turmaId } = req.body;

    if (!alunoId || !turmaId) {
      return res.status(400).json({ error: 'alunoId e turmaId são obrigatórios' });
    }

    const aluno = alunos.find(a => a.id === alunoId);
    const turma = turmas.find(t => t.id === turmaId);

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    if (!turma) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const alunoIndex = aluno.turmasMatriculadas.indexOf(turmaId);
    const turmaAlunoIndex = turma.alunosMatriculados.indexOf(alunoId);

    if (alunoIndex === -1 || turmaAlunoIndex === -1) {
      return res.status(400).json({ error: 'Aluno não está matriculado nesta turma' });
    }

    aluno.turmasMatriculadas.splice(alunoIndex, 1);
    turma.alunosMatriculados.splice(turmaAlunoIndex, 1);
    turma.vagasOcupadas--;

    res.json({
      message: 'Matrícula cancelada com sucesso',
      aluno: new Aluno(aluno).toJSON(),
      turma: new Turma(turma).toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const listarTurmasAluno = (req, res) => {
  try {
    initData();

    const { alunoId } = req.params;
    const aluno = alunos.find(a => a.id === alunoId);

    if (!aluno) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    const turmasDetalhadas = aluno.turmasMatriculadas
      .map(turmaId => turmas.find(t => t.id === turmaId))
      .filter(t => t !== undefined)
      .map(t => new Turma(t).toJSON());

    res.json(turmasDetalhadas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const listarAlunosTurma = (req, res) => {
  try {
    initData();

    const { turmaId } = req.params;
    const turma = turmas.find(t => t.id === turmaId);

    if (!turma) {
      return res.status(404).json({ error: 'Turma não encontrada' });
    }

    const alunosDetalhados = turma.alunosMatriculados
      .map(alunoId => alunos.find(a => a.id === alunoId))
      .filter(a => a !== undefined)
      .map(a => new Aluno(a).toJSON());

    res.json(alunosDetalhados);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  realizarMatricula,
  cancelarMatricula,
  listarTurmasAluno,
  listarAlunosTurma
};
