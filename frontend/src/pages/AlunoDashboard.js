
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Spinner, ProgressBar } from 'react-bootstrap';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { obterEstatisticasAluno, listarTurmasAluno, buscarAlunoPorId } from '../services/api';
import { useAuth } from '../utils/authContext';
import Navbar from '../components/Navbar';
import { FaBook, FaCheckCircle, FaCalendarAlt, FaGraduationCap } from 'react-icons/fa';

const AlunoDashboard = () => {
  const [estatisticas, setEstatisticas] = useState(null);
  const [turmas, setTurmas] = useState([]);
  const [aluno, setAluno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { usuario } = useAuth();

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    carregarDados();
  }, [usuario]);

  const carregarDados = async () => {
    if (!usuario?.alunoId) return;

    setLoading(true);
    setError('');

    try {
      const [estatData, turmasData, alunoData] = await Promise.all([
        obterEstatisticasAluno(usuario.alunoId),
        listarTurmasAluno(usuario.alunoId),
        buscarAlunoPorId(usuario.alunoId)
      ]);

      setEstatisticas(estatData);
      setTurmas(turmasData);
      setAluno(alunoData);
    } catch (err) {
      setError('Erro ao carregar dados: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const prepararDadosDepartamentos = () => {
    const contagem = {};

    turmas.forEach(turma => {
      contagem[turma.departamento] = (contagem[turma.departamento] || 0) + 1;
    });

    return Object.entries(contagem).map(([dept, total]) => ({
      name: dept,
      value: total
    }));
  };

  const calcularProgressoCreditos = () => {
    const maxTurmas = 8;
    const progresso = (turmas.length / maxTurmas) * 100;
    return Math.min(progresso, 100);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <Container className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando seu dashboard...</p>
        </Container>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <Container>
          <Alert variant="danger">{error}</Alert>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Container>
        <h2 className="mb-4">Meu Dashboard</h2>

        {/* Informações do Aluno */}
        <Card className="mb-4 shadow-sm">
          <Card.Body>
            <Row>
              <Col md={8}>
                <h4 className="mb-3">
                  <FaGraduationCap className="me-2 text-primary" />
                  {estatisticas?.nome || usuario?.nome}
                </h4>
                <Row>
                  <Col sm={6}>
                    <p className="mb-2">
                      <strong>Matrícula:</strong> {estatisticas?.matricula || aluno?.matricula}
                    </p>
                    <p className="mb-0">
                      <strong>Curso:</strong> {estatisticas?.curso || aluno?.curso}
                    </p>
                  </Col>
                  <Col sm={6}>
                    <p className="mb-0">
                      <strong>Email:</strong> {aluno?.email}
                    </p>
                  </Col>
                </Row>
              </Col>
              <Col md={4} className="text-center">
                <div className="d-flex flex-column align-items-center justify-content-center h-100">
                  <FaGraduationCap size={60} className="text-primary mb-2" />
                  <Badge bg="primary" className="fs-6">Aluno Ativo</Badge>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Cards de Estatísticas */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaBook className="text-primary mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.totalMatriculas || 0}</h3>
                <p className="text-muted mb-0">Turmas Atuais</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaCheckCircle className="text-success mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.totalDisciplinasCursadas || 0}</h3>
                <p className="text-muted mb-0">Disciplinas Concluídas</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaCalendarAlt className="text-info mb-2" size={40} />
                <h3 className="mb-0">2025.1</h3>
                <p className="text-muted mb-0">Semestre Atual</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          {/* Progresso de Créditos */}
          <Col lg={7} className="mb-4">
            <Card className="shadow-sm h-100">
              <Card.Body>
                <Card.Title>Progresso de Matrícula</Card.Title>
                <p className="text-muted">
                  Você está matriculado em {turmas.length} de até 8 turmas recomendadas por semestre
                </p>
                <ProgressBar
                  now={calcularProgressoCreditos()}
                  label={`${Math.round(calcularProgressoCreditos())}%`}
                  variant={
                    calcularProgressoCreditos() < 50 ? 'warning' :
                    calcularProgressoCreditos() < 80 ? 'info' : 'success'
                  }
                  style={{ height: '30px' }}
                />

                <div className="mt-4">
                  <h6>Disciplinas já cursadas:</h6>
                  {aluno?.disciplinasCursadas && aluno.disciplinasCursadas.length > 0 ? (
                    <div>
                      {aluno.disciplinasCursadas.map((disc, idx) => (
                        <Badge key={idx} bg="success" className="me-2 mb-2">
                          <FaCheckCircle className="me-1" />
                          {disc}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">Nenhuma disciplina concluída ainda</p>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* Gráfico de Turmas por Departamento */}
          <Col lg={5} className="mb-4">
            <Card className="shadow-sm h-100">
              <Card.Body>
                <Card.Title>Turmas por Departamento</Card.Title>
                {turmas.length === 0 ? (
                  <div className="text-center text-muted mt-5">
                    <p>Você ainda não está matriculado em nenhuma turma</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={prepararDadosDepartamentos()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {prepararDadosDepartamentos().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Próximas Aulas */}
        {turmas.length > 0 && (
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title>Suas Turmas Atuais</Card.Title>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Disciplina</th>
                      <th>Professor</th>
                      <th>Horário</th>
                      <th>Departamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turmas.map((turma) => (
                      <tr key={turma.id}>
                        <td><strong>{turma.codigo}</strong></td>
                        <td>{turma.nome}</td>
                        <td>{turma.professor}</td>
                        <td><small>{turma.horario}</small></td>
                        <td>
                          <Badge bg="secondary">{turma.departamento}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        )}
      </Container>
    </>
  );
};

import { Badge } from 'react-bootstrap';

export default AlunoDashboard;
