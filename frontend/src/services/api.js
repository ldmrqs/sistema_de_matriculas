const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return null;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erro na requisição');
    }

    return data;
  } catch (error) {
    console.error('Erro na requisição:', error);
    throw error;
  }
};

export const login = (nome, tipo) => {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ nome, tipo }),
  });
};

export const logout = (sessionId) => {
  return request('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ sessionId }),
  });
};

export const verificarSessao = (sessionId) => {
  return request(`/auth/session/${sessionId}`);
};

export const listarTurmas = () => {
  return request('/turmas');
};

export const buscarTurmaPorId = (id) => {
  return request(`/turmas/${id}`);
};

export const criarTurma = (turmaData) => {
  return request('/turmas', {
    method: 'POST',
    body: JSON.stringify(turmaData),
  });
};

export const atualizarTurma = (id, turmaData) => {
  return request(`/turmas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(turmaData),
  });
};

export const deletarTurma = (id) => {
  return request(`/turmas/${id}`, {
    method: 'DELETE',
  });
};

export const obterEstatisticasTurmas = () => {
  return request('/turmas/estatisticas');
};

export const listarAlunos = () => {
  return request('/alunos');
};

export const buscarAlunoPorId = (id) => {
  return request(`/alunos/${id}`);
};

export const obterEstatisticasAluno = (id) => {
  return request(`/alunos/${id}/estatisticas`);
};

export const realizarMatricula = (alunoId, turmaId) => {
  return request('/matriculas', {
    method: 'POST',
    body: JSON.stringify({ alunoId, turmaId }),
  });
};

export const cancelarMatricula = (alunoId, turmaId) => {
  return request('/matriculas', {
    method: 'DELETE',
    body: JSON.stringify({ alunoId, turmaId }),
  });
};

export const listarTurmasAluno = (alunoId) => {
  return request(`/matriculas/aluno/${alunoId}`);
};

export const listarAlunosTurma = (turmaId) => {
  return request(`/matriculas/turma/${turmaId}`);
};

const api = {
  login,
  logout,
  verificarSessao,
  listarTurmas,
  buscarTurmaPorId,
  criarTurma,
  atualizarTurma,
  deletarTurma,
  obterEstatisticasTurmas,
  listarAlunos,
  buscarAlunoPorId,
  obterEstatisticasAluno,
  realizarMatricula,
  cancelarMatricula,
  listarTurmasAluno,
  listarAlunosTurma,
};

export default api;
