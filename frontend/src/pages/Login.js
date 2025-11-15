
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../utils/authContext';

const Login = () => {
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState('aluno');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!nome.trim()) {
      setError('Por favor, digite seu nome');
      return;
    }

    setLoading(true);

    try {
      const result = await login(nome.trim(), tipo);

      if (result.success) {
        if (tipo === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/aluno/turmas');
        }
      } else {
        setError(result.error || 'Erro ao fazer login');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
      <Row className="w-100">
        <Col xs={12} md={6} lg={4} className="mx-auto">
          <Card className="shadow">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <h2 className="fw-bold text-primary">Sistema de Matrículas</h2>
                <p className="text-muted">Universidade do Vale do Rio dos Sinos (UNISINOS)</p>
              </div>

              {error && (
                <Alert variant="danger" dismissible onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Usuário</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="radio"
                      label="Aluno"
                      name="tipo"
                      id="tipo-aluno"
                      value="aluno"
                      checked={tipo === 'aluno'}
                      onChange={(e) => setTipo(e.target.value)}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      label="Coordenador (Admin)"
                      name="tipo"
                      id="tipo-admin"
                      value="admin"
                      checked={tipo === 'admin'}
                      onChange={(e) => setTipo(e.target.value)}
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Nome</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Digite seu nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    disabled={loading}
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? 'Entrando...' : 'Entrar'}
                </Button>
              </Form>

            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
