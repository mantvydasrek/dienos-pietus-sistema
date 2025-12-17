import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { login } from '../api';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(username, password);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onLogin(response.data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Prisijungimo klaida');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Container>
        <Card className="login-card mx-auto shadow">
          <Card.Body className="p-5">
            <div className="text-center mb-4">
              <h2 className="mb-2">🍽️ Dienos Pietūs</h2>
              <p className="text-muted">Prisijunkite prie sistemos</p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Vartotojo vardas</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Įveskite vartotojo vardą"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Slaptažodis</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Įveskite slaptažodį"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100"
                disabled={loading}
              >
                {loading ? 'Prisijungiama...' : 'Prisijungti'}
              </Button>
            </Form>

            <div className="mt-4 text-center">
              <small className="text-muted">
                <strong>Test prisijungimai:</strong><br />
                Admin: admin / admin123<br />
                Vartotojas: vartotojas / test123
              </small>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default Login;
