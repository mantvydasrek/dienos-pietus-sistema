import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">
          🍽️ Dienos Pietūs
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Pradžia</Nav.Link>
            <Nav.Link as={Link} to="/meals">Valgiaraštis</Nav.Link>
            <Nav.Link as={Link} to="/orders">Mano užsakymai</Nav.Link>
            {user?.role === 'admin' && (
              <Nav.Link as={Link} to="/admin">Administracija</Nav.Link>
            )}
          </Nav>
          <Nav>
            <Navbar.Text className="me-3">
              Prisijungęs: <strong>{user?.username}</strong> ({user?.role})
            </Navbar.Text>
            <Button variant="outline-light" size="sm" onClick={onLogout}>
              Atsijungti
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navigation;
