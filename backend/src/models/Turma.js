class Turma {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.codigo = data.codigo;
    this.nome = data.nome;
    this.professor = data.professor;
    this.horario = data.horario;
    this.vagasTotal = data.vagasTotal;
    this.vagasOcupadas = data.vagasOcupadas || 0;
    this.semestre = data.semestre;
    this.departamento = data.departamento;
    this.prerequisitos = data.prerequisitos || [];
    this.alunosMatriculados = data.alunosMatriculados || [];
    this.diasSemana = data.diasSemana || [];
    this.horaInicio = data.horaInicio || "";
    this.horaFim = data.horaFim || "";
  }

  temVagasDisponiveis() {
    return this.vagasOcupadas < this.vagasTotal;
  }

  adicionarAluno(alunoId) {
    if (!this.temVagasDisponiveis()) {
      throw new Error('Não há vagas disponíveis');
    }
    if (this.alunosMatriculados.includes(alunoId)) {
      throw new Error('Aluno já matriculado nesta turma');
    }
    this.alunosMatriculados.push(alunoId);
    this.vagasOcupadas++;
  }

  removerAluno(alunoId) {
    const index = this.alunosMatriculados.indexOf(alunoId);
    if (index === -1) {
      throw new Error('Aluno não está matriculado nesta turma');
    }
    this.alunosMatriculados.splice(index, 1);
    this.vagasOcupadas--;
  }

  toJSON() {
    return {
      id: this.id,
      codigo: this.codigo,
      nome: this.nome,
      professor: this.professor,
      horario: this.horario,
      vagasTotal: this.vagasTotal,
      vagasOcupadas: this.vagasOcupadas,
      semestre: this.semestre,
      departamento: this.departamento,
      prerequisitos: this.prerequisitos,
      alunosMatriculados: this.alunosMatriculados,
      diasSemana: this.diasSemana,
      horaInicio: this.horaInicio,
      horaFim: this.horaFim
    };
  }
}

module.exports = Turma;
