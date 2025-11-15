class Aluno {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.nome = data.nome;
    this.matricula = data.matricula;
    this.email = data.email;
    this.curso = data.curso;
    this.turmasMatriculadas = data.turmasMatriculadas || [];
    this.disciplinasCursadas = data.disciplinasCursadas || [];
  }

  adicionarTurma(turmaId) {
    if (this.turmasMatriculadas.includes(turmaId)) {
      throw new Error('Já matriculado nesta turma');
    }
    this.turmasMatriculadas.push(turmaId);
  }

  removerTurma(turmaId) {
    const index = this.turmasMatriculadas.indexOf(turmaId);
    if (index === -1) {
      throw new Error('Não matriculado nesta turma');
    }
    this.turmasMatriculadas.splice(index, 1);
  }

  cumprePrerequisitos(prerequisitos) {
    return prerequisitos.every(prereq =>
      this.disciplinasCursadas.includes(prereq)
    );
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      matricula: this.matricula,
      email: this.email,
      curso: this.curso,
      turmasMatriculadas: this.turmasMatriculadas,
      disciplinasCursadas: this.disciplinasCursadas
    };
  }
}

module.exports = Aluno;
