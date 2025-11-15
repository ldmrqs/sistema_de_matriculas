
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Alert, Badge, Spinner } from 'react-bootstrap';
import { listarTurmas, criarTurma, atualizarTurma, deletarTurma, listarAlunosTurma } from '../services/api';
import Navbar from '../components/Navbar';
import { FaPlus, FaEdit, FaTrash, FaUsers, FaSearch } from 'react-icons/fa';

const AdminTurmas = () => {
  const [turmas, setTurmas] = useState([]);
  const [turmasFiltradas, setTurmasFiltradas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [turmaAtual, setTurmaAtual] = useState(null);

  const [showAlunosModal, setShowAlunosModal] = useState(false);
  const [alunosMatriculados, setAlunosMatriculados] = useState([]);

  const [termoBusca, setTermoBusca] = useState('');
  const [filtroDepartamento, setFiltroDepartamento] = useState('');

  const [formData, setFormData] = useState({
    codigo: '',
    nome: '',
    professor: '',
    horario: '',
    vagasTotal: '',
    semestre: '2025.1',
    departamento: '',
    prerequisitos: '',
    diasSemana: [],
    horaInicio: '',
    horaFim: ''
  });

  useEffect(() => {
    carregarTurmas();
  }, []);

  useEffect(() => {
    filtrarTurmas();
  }, [turmas, termoBusca, filtroDepartamento]);

  const carregarTurmas = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await listarTurmas();
      setTurmas(data);
    } catch (err) {
      setError('Erro ao carregar turmas: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filtrarTurmas = () => {
    let resultado = [...turmas];

    if (termoBusca) {
      resultado = resultado.filter(t =>
        t.codigo.toLowerCase().includes(termoBusca.toLowerCase()) ||
        t.nome.toLowerCase().includes(termoBusca.toLowerCase()) ||
        t.professor.toLowerCase().includes(termoBusca.toLowerCase())
      );
    }

    if (filtroDepartamento) {
      resultado = resultado.filter(t => t.departamento === filtroDepartamento);
    }

    setTurmasFiltradas(resultado);
  };

  const handleNovaTurma = () => {
    setModoEdicao(false);
    setTurmaAtual(null);
    setFormData({
      codigo: '',
      nome: '',
      professor: '',
      horario: '',
      vagasTotal: '',
      semestre: '2025.1',
      departamento: '',
      prerequisitos: '',
      diasSemana: [],
      horaInicio: '',
      horaFim: ''
    });
    setShowModal(true);
  };

  const handleEditarTurma = (turma) => {
    setModoEdicao(true);
    setTurmaAtual(turma);
    setFormData({
      codigo: turma.codigo,
      nome: turma.nome,
      professor: turma.professor,
      horario: turma.horario,
      vagasTotal: turma.vagasTotal.toString(),
      semestre: turma.semestre,
      departamento: turma.departamento,
      prerequisitos: turma.prerequisitos.join(', '),
      diasSemana: turma.diasSemana || [],
      horaInicio: turma.horaInicio || '',
      horaFim: turma.horaFim || ''
    });
    setShowModal(true);
  };

  const handleSalvarTurma = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.codigo || !formData.nome || !formData.professor || !formData.vagasTotal) {
      setError('Preencha todos os campos obrigatórios');
      return;
    }

    const horario = formData.diasSemana.length > 0 && formData.horaInicio && formData.horaFim
      ? `${formData.diasSemana.join(', ')} ${formData.horaInicio}-${formData.horaFim}`
      : formData.horario;

    const turmaData = {
      codigo: formData.codigo,
      nome: formData.nome,
      professor: formData.professor,
      horario: horario,
      vagasTotal: parseInt(formData.vagasTotal),
      semestre: formData.semestre,
      departamento: formData.departamento,
      prerequisitos: formData.prerequisitos
        ? formData.prerequisitos.split(',').map(p => p.trim()).filter(p => p)
        : [],
      diasSemana: formData.diasSemana,
      horaInicio: formData.horaInicio,
      horaFim: formData.horaFim
    };

    try {
      if (modoEdicao) {
        await atualizarTurma(turmaAtual.id, turmaData);
        setSuccess('Turma atualizada com sucesso!');
      } else {
        await criarTurma(turmaData);
        setSuccess('Turma criada com sucesso!');
      }

      setShowModal(false);
      carregarTurmas();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletarTurma = async (turma) => {
    if (!window.confirm(`Tem certeza que deseja deletar a turma ${turma.codigo}?`)) {
      return;
    }

    try {
      await deletarTurma(turma.id);
      setSuccess('Turma deletada com sucesso!');
      carregarTurmas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVisualizarAlunos = async (turma) => {
    try {
      const alunos = await listarAlunosTurma(turma.id);
      setAlunosMatriculados(alunos);
      setTurmaAtual(turma);
      setShowAlunosModal(true);
    } catch (err) {
      setError('Erro ao carregar alunos: ' + err.message);
    }
  };

  const handleDiaChange = (dia) => {
    const diasAtuais = [...formData.diasSemana];
    const index = diasAtuais.indexOf(dia);

    if (index > -1) {
      diasAtuais.splice(index, 1);
    } else {
      diasAtuais.push(dia);
    }

    setFormData({ ...formData, diasSemana: diasAtuais });
  };

  const departamentos = [...new Set(turmas.map(t => t.departamento))];

  if (loading) {
    return (
      <>
        <Navbar />
        <Container className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando turmas...</p>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container>
        <Row className="mb-4">
          <Col>
            <h2>Gerenciar Turmas</h2>
          </Col>
          <Col className="text-end">
            <Button variant="primary" onClick={handleNovaTurma}>
              <FaPlus className="me-2" />
              Nova Turma
            </Button>
          </Col>
        </Row>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        {/* Filtros e Busca */}
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>
                    <FaSearch className="me-2" />
                    Buscar
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Buscar por código, nome ou professor..."
                    value={termoBusca}
                    onChange={(e) => setTermoBusca(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Filtrar por Departamento</Form.Label>
                  <Form.Select
                    value={filtroDepartamento}
                    onChange={(e) => setFiltroDepartamento(e.target.value)}
                  >
                    <option value="">Todos os departamentos</option>
                    {departamentos.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Tabela de Turmas */}
        <Card className="shadow-sm">
          <Card.Body>
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nome</th>
                    <th>Professor</th>
                    <th>Horário</th>
                    <th>Vagas</th>
                    <th>Departamento</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {turmasFiltradas.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted">
                        Nenhuma turma encontrada
                      </td>
                    </tr>
                  ) : (
                    turmasFiltradas.map((turma) => (
                      <tr key={turma.id}>
                        <td><strong>{turma.codigo}</strong></td>
                        <td>{turma.nome}</td>
                        <td>{turma.professor}</td>
                        <td><small>{turma.horario}</small></td>
                        <td>
                          <Badge bg={turma.vagasOcupadas >= turma.vagasTotal ? 'danger' : 'success'}>
                            {turma.vagasOcupadas}/{turma.vagasTotal}
                          </Badge>
                        </td>
                        <td>{turma.departamento}</td>
                        <td>
                          <Button
                            variant="info"
                            size="sm"
                            className="me-2"
                            onClick={() => handleVisualizarAlunos(turma)}
                            title="Ver alunos"
                          >
                            <FaUsers />
                          </Button>
                          <Button
                            variant="warning"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditarTurma(turma)}
                            title="Editar"
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeletarTurma(turma)}
                            disabled={turma.vagasOcupadas > 0}
                            title={turma.vagasOcupadas > 0 ? 'Não é possível deletar turma com alunos' : 'Deletar'}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>

        {/* Modal de Criação/Edição */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>{modoEdicao ? 'Editar Turma' : 'Nova Turma'}</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSalvarTurma}>
            <Modal.Body>
              {error && <Alert variant="danger">{error}</Alert>}

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Código *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.codigo}
                      onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                      placeholder="Ex: INF101"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Vagas Total *</Form.Label>
                    <Form.Control
                      type="number"
                      value={formData.vagasTotal}
                      onChange={(e) => setFormData({ ...formData, vagasTotal: e.target.value })}
                      min="1"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Nome da Disciplina *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: Introdução à Programação"
                  required
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Professor *</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.professor}
                      onChange={(e) => setFormData({ ...formData, professor: e.target.value })}
                      placeholder="Ex: Prof. João Silva"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Departamento</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.departamento}
                      onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                      placeholder="Ex: Informática"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Dias da Semana</Form.Label>
                <div>
                  {['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map(dia => (
                    <Form.Check
                      key={dia}
                      inline
                      type="checkbox"
                      label={dia}
                      checked={formData.diasSemana.includes(dia)}
                      onChange={() => handleDiaChange(dia)}
                    />
                  ))}
                </div>
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Hora Início</Form.Label>
                    <Form.Control
                      type="time"
                      value={formData.horaInicio}
                      onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Hora Fim</Form.Label>
                    <Form.Control
                      type="time"
                      value={formData.horaFim}
                      onChange={(e) => setFormData({ ...formData, horaFim: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Horário (alternativo)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.horario}
                  onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
                  placeholder="Ex: SEG 14:00-16:00, QUA 14:00-16:00"
                />
                <Form.Text className="text-muted">
                  Use este campo se preferir digitar o horário completo
                </Form.Text>
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Semestre</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.semestre}
                      onChange={(e) => setFormData({ ...formData, semestre: e.target.value })}
                      placeholder="Ex: 2025.1"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Pré-requisitos</Form.Label>
                    <Form.Control
                      type="text"
                      value={formData.prerequisitos}
                      onChange={(e) => setFormData({ ...formData, prerequisitos: e.target.value })}
                      placeholder="Ex: INF101, MAT101"
                    />
                    <Form.Text className="text-muted">
                      Separe os códigos por vírgula
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                {modoEdicao ? 'Atualizar' : 'Criar'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Modal de Alunos Matriculados */}
        <Modal show={showAlunosModal} onHide={() => setShowAlunosModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>
              Alunos Matriculados - {turmaAtual?.codigo}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {alunosMatriculados.length === 0 ? (
              <p className="text-muted text-center">Nenhum aluno matriculado nesta turma</p>
            ) : (
              <Table striped hover>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Matrícula</th>
                    <th>Curso</th>
                  </tr>
                </thead>
                <tbody>
                  {alunosMatriculados.map(aluno => (
                    <tr key={aluno.id}>
                      <td>{aluno.nome}</td>
                      <td>{aluno.matricula}</td>
                      <td>{aluno.curso}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAlunosModal(false)}>
              Fechar
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
};

export default AdminTurmas;
