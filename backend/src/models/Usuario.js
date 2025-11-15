class Usuario {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.nome = data.nome;
    this.tipo = data.tipo;
    this.alunoId = data.alunoId || null;
  }

  isAdmin() {
    return this.tipo === 'admin';
  }

  isAluno() {
    return this.tipo === 'aluno';
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      tipo: this.tipo,
      alunoId: this.alunoId
    };
  }
}

module.exports = Usuario;
