import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Home({ user }) {
  return (
    <Container className="mt-5">
      <Row className="mb-5">
        <Col>
          <div className="text-center">
            <h1 className="display-4 mb-3">Sveiki atvykę į Dienos Pietų sistemą! 🍽️</h1>
            <p className="lead text-muted">
              Užsisakykite skanius dienos pietus greitai ir patogiai
            </p>
          </div>
        </Col>
      </Row>

      <Row>
        <Col md={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <div className="mb-3" style={{ fontSize: '3rem' }}>📋</div>
              <Card.Title>Peržiūrėkite valgiaraštį</Card.Title>
              <Card.Text>
                Išsamiai susipažinkite su šiandienos pietų pasiūlymais
              </Card.Text>
              <Button as={Link} to="/meals" variant="primary">
                Žiūrėti valgiaraštį
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <div className="mb-3" style={{ fontSize: '3rem' }}>🛒</div>
              <Card.Title>Užsisakykite pietus</Card.Title>
              <Card.Text>
                Pasirinkite patiekalus ir greitai juos užsisakykite
              </Card.Text>
              <Button as={Link} to="/meals" variant="success">
                Užsakyti dabar
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <div className="mb-3" style={{ fontSize: '3rem' }}>⭐</div>
              <Card.Title>Įvertinkite pietus</Card.Title>
              <Card.Text>
                Pasidalinkite savo nuomone ir padėkite kitiems
              </Card.Text>
              <Button as={Link} to="/orders" variant="warning">
                Mano užsakymai
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {user?.role === 'admin' && (
        <Row className="mt-5">
          <Col>
            <Card className="bg-primary text-white">
              <Card.Body className="text-center">
                <h3>Administratoriaus skydelis</h3>
                <p>Valdykite pietų valgiaraštį ir stebėkite užsakymus</p>
                <Button as={Link} to="/admin" variant="light">
                  Eiti į administraciją
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default Home;
