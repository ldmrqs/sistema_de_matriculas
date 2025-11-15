import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/authContext';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';

const Navbar = () => {
  const { usuario, logout, isAdmin, isAluno } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <BootstrapNavbar bg="primary" variant="dark" expand="lg" className="mb-4">
      <Container>
        <BootstrapNavbar.Brand as={Link} to={isAdmin() ? '/admin/dashboard' : '/aluno/turmas'}>
          Sistema de Matrículas
        </BootstrapNavbar.Brand>

        <BootstrapNavbar.Toggle aria-controls="navbar-nav" />

        <BootstrapNavbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            {isAdmin() && (
              <>
                <Nav.Link as={Link} to="/admin/dashboard">
                  Dashboard
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/turmas">
                  Gerenciar Turmas
                </Nav.Link>
              </>
            )}

            {isAluno() && (
              <>
                <Nav.Link as={Link} to="/aluno/turmas">
                  Turmas Disponíveis
                </Nav.Link>
                <Nav.Link as={Link} to="/aluno/minhas-matriculas">
                  Minhas Matrículas
                </Nav.Link>
                <Nav.Link as={Link} to="/aluno/dashboard">
                  Meu Dashboard
                </Nav.Link>
              </>
            )}
          </Nav>

          <Nav className="ms-auto align-items-center">
            <Nav.Item className="text-light me-3 d-flex align-items-center">
              <FaUser className="me-2" />
              <span>
                {usuario?.nome} ({isAdmin() ? 'Admin' : 'Aluno'})
              </span>
            </Nav.Item>

            <Button variant="outline-light" size="sm" onClick={handleLogout}>
              <FaSignOutAlt className="me-2" />
              Sair
            </Button>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
