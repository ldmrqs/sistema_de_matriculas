
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Spinner } from 'react-bootstrap';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { obterEstatisticasTurmas, listarTurmas } from '../services/api';
import Navbar from '../components/Navbar';
import { FaChalkboardTeacher, FaUsers, FaChair, FaPercentage } from 'react-icons/fa';

const AdminDashboard = () => {
  const [estatisticas, setEstatisticas] = useState(null);
  const [turmas, setTurmas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    setLoading(true);
    setError('');

    try {
      const [estatData, turmasData] = await Promise.all([
        obterEstatisticasTurmas(),
        listarTurmas()
      ]);

      setEstatisticas(estatData);
      setTurmas(turmasData);
    } catch (err) {
      setError('Erro ao carregar estatísticas: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const prepararDadosVagasPorTurma = () => {
    return turmas.map(turma => ({
      nome: turma.codigo,
      ocupadas: turma.vagasOcupadas,
      disponiveis: turma.vagasTotal - turma.vagasOcupadas
    })).slice(0, 10); // Mostra apenas 10 turmas
  };

  const prepararDadosDepartamentos = () => {
    if (!estatisticas?.turmasPorDepartamento) return [];

    return Object.entries(estatisticas.turmasPorDepartamento).map(([dept, total]) => ({
      name: dept,
      value: total
    }));
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <Container className="text-center mt-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Carregando estatísticas...</p>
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
        <h2 className="mb-4">Dashboard - Visão Geral</h2>

        {/* Cards de Estatísticas */}
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaChalkboardTeacher className="text-primary mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.totalTurmas || 0}</h3>
                <p className="text-muted mb-0">Total de Turmas</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaChair className="text-success mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.totalVagas || 0}</h3>
                <p className="text-muted mb-0">Total de Vagas</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaUsers className="text-warning mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.totalVagasOcupadas || 0}</h3>
                <p className="text-muted mb-0">Vagas Ocupadas</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="text-center h-100 shadow-sm">
              <Card.Body>
                <FaPercentage className="text-info mb-2" size={40} />
                <h3 className="mb-0">{estatisticas?.taxaOcupacao || 0}%</h3>
                <p className="text-muted mb-0">Taxa de Ocupação</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Gráficos */}
        <Row>
          <Col lg={7} className="mb-4">
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title>Vagas por Turma (Top 10)</Card.Title>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={prepararDadosVagasPorTurma()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nome" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="ocupadas" fill="#ff8042" name="Vagas Ocupadas" />
                    <Bar dataKey="disponiveis" fill="#00c49f" name="Vagas Disponíveis" />
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5} className="mb-4">
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title>Turmas por Departamento</Card.Title>
                <ResponsiveContainer width="100%" height={300}>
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
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Tabela de Turmas Recentes */}
        <Row>
          <Col>
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title>Turmas Recentes</Card.Title>
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nome</th>
                        <th>Professor</th>
                        <th>Departamento</th>
                        <th>Vagas</th>
                        <th>Ocupação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {turmas.slice(0, 5).map((turma) => {
                        const ocupacao = ((turma.vagasOcupadas / turma.vagasTotal) * 100).toFixed(0);
                        return (
                          <tr key={turma.id}>
                            <td><strong>{turma.codigo}</strong></td>
                            <td>{turma.nome}</td>
                            <td>{turma.professor}</td>
                            <td>{turma.departamento}</td>
                            <td>{turma.vagasOcupadas}/{turma.vagasTotal}</td>
                            <td>
                              <div className="progress" style={{ height: '20px' }}>
                                <div
                                  className={`progress-bar ${
                                    ocupacao >= 80 ? 'bg-danger' :
                                    ocupacao >= 50 ? 'bg-warning' : 'bg-success'
                                  }`}
                                  role="progressbar"
                                  style={{ width: `${ocupacao}%` }}
                                >
                                  {ocupacao}%
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default AdminDashboard;
