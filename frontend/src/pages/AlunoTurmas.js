
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Alert, Spinner, Modal } from 'react-bootstrap';
import { listarTurmas, realizarMatricula, listarTurmasAluno, buscarAlunoPorId } from '../services/api';
import { useAuth } from '../utils/authContext';
import Navbar from '../components/Navbar';
import { FaPlus, FaSearch, FaClock, FaChair, FaBook } from 'react-icons/fa';

const AlunoTurmas = () => {
  const [turmas, setTurmas] = useState([]);
  const [turmasFiltradas, setTurmasFiltradas] = useState([]);
  const [minhasTurmas, setMinhasTurmas] = useState([]);
  const [aluno, setAluno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [termoBusca, setTermoBusca] = useState('');
  const [filtroDepartamento, setFiltroDepartamento] = useState('');
  const [mostrarApenasDisponiveis, setMostrarApenasDisponiveis] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [turmaParaMatricular, setTurmaParaMatricular] = useState(null);

  const { usuario } = useAuth();

  useEffect(() => {
    carregarDados();
  }, [usuario]);

  useEffect(() => {
    filtrarTurmas();
  }, [turmas, termoBusca, filtroDepartamento, mostrarApenasDisponiveis]);

  const carregarDados = async () => {
    if (!usuario?.alunoId) return;

    setLoading(true);
    setError('');

    try {
      const [turmasData, minhasTurmasData, alunoData] = await Promise.all([
        listarTurmas(),
        listarTurmasAluno(usuario.alunoId),
        buscarAlunoPorId(usuario.alunoId)
      ]);

      setTurmas(turmasData);
      setMinhasTurmas(minhasTurmasData);
      setAluno(alunoData);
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

    if (mostrarApenasDisponiveis) {
      resultado = resultado.filter(t => t.vagasOcupadas < t.vagasTotal);
    }

    setTurmasFiltradas(resultado);
  };

  const estaMatriculado = (turmaId) => {
    return minhasTurmas.some(t => t.id === turmaId);
  };

  const cumprePrerequisitos = (turma) => {
    if (!turma.prerequisitos || turma.prerequisitos.length === 0) return true;
    if (!aluno?.disciplinasCursadas) return false;

    return turma.prerequisitos.every(prereq =>
      aluno.disciplinasCursadas.includes(prereq)
    );
  };

  const handleSolicitarMatricula = (turma) => {
    setTurmaParaMatricular(turma);
    setShowModal(true);
  };

  const handleConfirmarMatricula = async () => {
    if (!turmaParaMatricular) return;

    setError('');
    setSuccess('');

    try {
      await realizarMatricula(usuario.alunoId, turmaParaMatricular.id);
      setSuccess(`Matrícula realizada com sucesso em ${turmaParaMatricular.codigo}!`);
      setShowModal(false);
      carregarDados();

      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.message);
      setShowModal(false);
    }
  };

  const departamentos = [...new Set(turmas.map(t => t.departamento))];

  if (loading) {
    return (
      <>
        <Navbar />
        <Container className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando turmas disponíveis...</p>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container>
        <h2 className="mb-4">Turmas Disponíveis</h2>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        {/* Filtros e Busca */}
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <Row>
              <Col md={5}>
                <Form.Group>
                  <Form.Label>
                    <FaSearch className="me-2" />
                    Buscar Turma
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Código, nome ou professor..."
                    value={termoBusca}
                    onChange={(e) => setTermoBusca(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Departamento</Form.Label>
                  <Form.Select
                    value={filtroDepartamento}
                    onChange={(e) => setFiltroDepartamento(e.target.value)}
                  >
                    <option value="">Todos</option>
                    {departamentos.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>&nbsp;</Form.Label>
                  <Form.Check
                    type="checkbox"
                    label="Apenas com vagas"
                    checked={mostrarApenasDisponiveis}
                    onChange={(e) => setMostrarApenasDisponiveis(e.target.checked)}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Lista de Turmas */}
        <Row>
          {turmasFiltradas.length === 0 ? (
            <Col>
              <Alert variant="info">
                Nenhuma turma encontrada com os filtros selecionados.
              </Alert>
            </Col>
          ) : (
            turmasFiltradas.map((turma) => {
              const jaMatriculado = estaMatriculado(turma.id);
              const temPrerequisitos = cumprePrerequisitos(turma);
              const temVagas = turma.vagasOcupadas < turma.vagasTotal;
              const podeMatricular = !jaMatriculado && temPrerequisitos && temVagas;

              return (
                <Col key={turma.id} md={6} lg={4} className="mb-4">
                  <Card className="h-100 shadow-sm">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="mb-0">{turma.codigo}</h5>
                        <Badge bg={temVagas ? 'success' : 'danger'}>
                          <FaChair className="me-1" />
                          {turma.vagasOcupadas}/{turma.vagasTotal}
                        </Badge>
                      </div>

                      <h6 className="text-muted mb-3">{turma.nome}</h6>

                      <div className="mb-2">
                        <small className="text-muted">
                          <strong>Professor:</strong> {turma.professor}
                        </small>
                      </div>

                      <div className="mb-2">
                        <small className="text-muted">
                          <FaClock className="me-1" />
                          {turma.horario}
                        </small>
                      </div>

                      <div className="mb-3">
                        <Badge bg="secondary" className="me-1">
                          {turma.departamento}
                        </Badge>
                        <Badge bg="info">
                          {turma.semestre}
                        </Badge>
                      </div>

                      {turma.prerequisitos && turma.prerequisitos.length > 0 && (
                        <div className="mb-3">
                          <small>
                            <FaBook className="me-1" />
                            <strong>Pré-requisitos:</strong>
                          </small>
                          <div>
                            {turma.prerequisitos.map((prereq, idx) => (
                              <Badge
                                key={idx}
                                bg={aluno?.disciplinasCursadas?.includes(prereq) ? 'success' : 'warning'}
                                className="me-1 mt-1"
                              >
                                {prereq}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {jaMatriculado && (
                        <Alert variant="info" className="mb-2 py-2">
                          <small>Você já está matriculado</small>
                        </Alert>
                      )}

                      {!temPrerequisitos && !jaMatriculado && (
                        <Alert variant="warning" className="mb-2 py-2">
                          <small>Pré-requisitos não atendidos</small>
                        </Alert>
                      )}

                      {!temVagas && !jaMatriculado && (
                        <Alert variant="danger" className="mb-2 py-2">
                          <small>Sem vagas disponíveis</small>
                        </Alert>
                      )}

                      <Button
                        variant={podeMatricular ? 'primary' : 'secondary'}
                        className="w-100"
                        disabled={!podeMatricular}
                        onClick={() => handleSolicitarMatricula(turma)}
                      >
                        <FaPlus className="me-2" />
                        {jaMatriculado ? 'Matriculado' : 'Matricular'}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })
          )}
        </Row>

        {/* Modal de Confirmação */}
        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Confirmar Matrícula</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {turmaParaMatricular && (
              <div>
                <p>Você confirma a matrícula na seguinte turma?</p>
                <Card className="bg-light">
                  <Card.Body>
                    <h5>{turmaParaMatricular.codigo} - {turmaParaMatricular.nome}</h5>
                    <p className="mb-1"><strong>Professor:</strong> {turmaParaMatricular.professor}</p>
                    <p className="mb-1"><strong>Horário:</strong> {turmaParaMatricular.horario}</p>
                    <p className="mb-0"><strong>Departamento:</strong> {turmaParaMatricular.departamento}</p>
                  </Card.Body>
                </Card>
                <Alert variant="info" className="mt-3 mb-0">
                  <small>
                    <strong>Atenção:</strong> O sistema irá validar automaticamente:
                    <ul className="mb-0 mt-2">
                      <li>Conflitos de horário com suas outras turmas</li>
                      <li>Cumprimento de pré-requisitos</li>
                      <li>Disponibilidade de vagas</li>
                    </ul>
                  </small>
                </Alert>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleConfirmarMatricula}>
              Confirmar Matrícula
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
};

export default AlunoTurmas;
