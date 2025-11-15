
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Modal, Badge, Table } from 'react-bootstrap';
import { listarTurmasAluno, cancelarMatricula } from '../services/api';
import { useAuth } from '../utils/authContext';
import Navbar from '../components/Navbar';
import { FaTrash, FaClock, FaChalkboardTeacher, FaBook } from 'react-icons/fa';

const AlunoMatriculas = () => {
  const [turmas, setTurmas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [turmaCancelar, setTurmaCancelar] = useState(null);

  const { usuario } = useAuth();

  useEffect(() => {
    carregarMinhasTurmas();
  }, [usuario]);

  const carregarMinhasTurmas = async () => {
    if (!usuario?.alunoId) return;

    setLoading(true);
    setError('');

    try {
      const data = await listarTurmasAluno(usuario.alunoId);
      setTurmas(data);
    } catch (err) {
      setError('Erro ao carregar suas matrículas: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSolicitarCancelamento = (turma) => {
    setTurmaCancelar(turma);
    setShowModal(true);
  };

  const handleConfirmarCancelamento = async () => {
    if (!turmaCancelar) return;

    setError('');
    setSuccess('');

    try {
      await cancelarMatricula(usuario.alunoId, turmaCancelar.id);
      setSuccess(`Matrícula cancelada com sucesso em ${turmaCancelar.codigo}!`);
      setShowModal(false);
      carregarMinhasTurmas();

      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.message);
      setShowModal(false);
    }
  };

  const agruparPorDia = () => {
    const dias = {
      'SEG': [],
      'TER': [],
      'QUA': [],
      'QUI': [],
      'SEX': [],
      'SAB': []
    };

    turmas.forEach(turma => {
      if (turma.diasSemana && turma.diasSemana.length > 0) {
        turma.diasSemana.forEach(dia => {
          if (dias[dia]) {
            dias[dia].push(turma);
          }
        });
      }
    });

    return dias;
  };

  const turmasPorDia = agruparPorDia();

  if (loading) {
    return (
      <>
        <Navbar />
        <Container className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando suas matrículas...</p>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container>
        <h2 className="mb-4">Minhas Matrículas</h2>

        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        {turmas.length === 0 ? (
          <Alert variant="info">
            <h5>Você ainda não está matriculado em nenhuma turma.</h5>
            <p className="mb-0">
              Acesse a página "Turmas Disponíveis" para realizar suas matrículas.
            </p>
          </Alert>
        ) : (
          <>
            {/* Estatísticas Rápidas */}
            <Row className="mb-4">
              <Col md={4}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-primary mb-0">{turmas.length}</h3>
                    <p className="text-muted mb-0">Turmas Matriculadas</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-success mb-0">
                      {new Set(turmas.flatMap(t => t.diasSemana || [])).size}
                    </h3>
                    <p className="text-muted mb-0">Dias de Aula</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center shadow-sm">
                  <Card.Body>
                    <h3 className="text-info mb-0">
                      {new Set(turmas.map(t => t.departamento)).size}
                    </h3>
                    <p className="text-muted mb-0">Departamentos</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Grade Horária */}
            <Card className="mb-4 shadow-sm">
              <Card.Body>
                <Card.Title>
                  <FaClock className="me-2" />
                  Grade Horária Semanal
                </Card.Title>
                <div className="table-responsive">
                  <Table bordered hover>
                    <thead className="table-light">
                      <tr>
                        <th>Dia</th>
                        <th>Turmas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(turmasPorDia).map(([dia, turmasDia]) => (
                        <tr key={dia}>
                          <td><strong>{dia}</strong></td>
                          <td>
                            {turmasDia.length === 0 ? (
                              <span className="text-muted">Sem aulas</span>
                            ) : (
                              turmasDia.map((turma, idx) => (
                                <Badge key={idx} bg="primary" className="me-2 mb-1">
                                  {turma.codigo} ({turma.horaInicio}-{turma.horaFim})
                                </Badge>
                              ))
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>

            {/* Lista Detalhada de Turmas */}
            <h4 className="mb-3">Detalhes das Turmas</h4>
            <Row>
              {turmas.map((turma) => (
                <Col key={turma.id} md={6} lg={4} className="mb-4">
                  <Card className="h-100 shadow-sm">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h5 className="mb-0">{turma.codigo}</h5>
                          <small className="text-muted">{turma.semestre}</small>
                        </div>
                        <Badge bg="success">Matriculado</Badge>
                      </div>

                      <h6 className="mb-3">{turma.nome}</h6>

                      <div className="mb-2">
                        <small className="text-muted">
                          <FaChalkboardTeacher className="me-1" />
                          <strong>Professor:</strong>
                        </small>
                        <div>{turma.professor}</div>
                      </div>

                      <div className="mb-2">
                        <small className="text-muted">
                          <FaClock className="me-1" />
                          <strong>Horário:</strong>
                        </small>
                        <div>{turma.horario}</div>
                      </div>

                      <div className="mb-3">
                        <small className="text-muted">
                          <FaBook className="me-1" />
                          <strong>Departamento:</strong>
                        </small>
                        <div>{turma.departamento}</div>
                      </div>

                      <Button
                        variant="danger"
                        size="sm"
                        className="w-100"
                        onClick={() => handleSolicitarCancelamento(turma)}
                      >
                        <FaTrash className="me-2" />
                        Cancelar Matrícula
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </>
        )}

        {/* Modal de Confirmação de Cancelamento */}
        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Confirmar Cancelamento</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {turmaCancelar && (
              <div>
                <Alert variant="warning">
                  <strong>Atenção!</strong> Você está prestes a cancelar sua matrícula.
                </Alert>
                <p>Você confirma o cancelamento da matrícula na turma:</p>
                <Card className="bg-light">
                  <Card.Body>
                    <h5>{turmaCancelar.codigo} - {turmaCancelar.nome}</h5>
                    <p className="mb-1"><strong>Professor:</strong> {turmaCancelar.professor}</p>
                    <p className="mb-0"><strong>Horário:</strong> {turmaCancelar.horario}</p>
                  </Card.Body>
                </Card>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Não, manter matrícula
            </Button>
            <Button variant="danger" onClick={handleConfirmarCancelamento}>
              Sim, cancelar matrícula
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
};

export default AlunoMatriculas;
