import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Modal, Form } from 'react-bootstrap';
import { getMeals, createOrder, createRating, getRatings } from '../api';

function MealsList() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    loadMeals();
  }, []);

  const loadMeals = async () => {
    try {
      const response = await getMeals();
      setMeals(response.data);
      setLoading(false);
    } catch (err) {
      setError('Klaida įkeliant pietų sąrašą');
      setLoading(false);
    }
  };

  const handleOrder = async (mealId, mealName) => {
    try {
      await createOrder(mealId, 1);
      setSuccess(`Sėkmingai užsakėte: ${mealName}`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Klaida kuriant užsakymą');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleOpenRatingModal = async (meal) => {
    setSelectedMeal(meal);
    setShowRatingModal(true);
    try {
      const response = await getRatings(meal.id);
      setRatings(response.data);
    } catch (err) {
      console.error('Klaida gaunant įvertinimus:', err);
    }
  };

  const handleSubmitRating = async () => {
    try {
      await createRating(selectedMeal.id, rating, comment);
      setShowRatingModal(false);
      setRating(5);
      setComment('');
      setSuccess('Įvertinimas sėkmingai pridėtas!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Klaida pridedant įvertinimą');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('lt-LT');
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Kraunama...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Dienos pietų valgiaraštis</h2>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

      {meals.length === 0 ? (
        <Alert variant="info">
          Šiuo metu nėra prieinamų pietų. Grįžkite vėliau!
        </Alert>
      ) : (
        <Row>
          {meals.map((meal) => (
            <Col md={6} lg={4} key={meal.id} className="mb-4">
              <Card className="meal-card h-100">
                <div className="meal-image">
                  🍽️
                </div>
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{meal.name}</Card.Title>
                  <Card.Text className="text-muted flex-grow-1">
                    {meal.description}
                  </Card.Text>
                  <div className="mb-3">
                    <small className="text-muted">Data: {formatDate(meal.date)}</small>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="meal-price">{meal.price.toFixed(2)} €</span>
                    <Badge bg={meal.available ? 'success' : 'secondary'}>
                      {meal.available ? 'Prieinamas' : 'Neprieinamas'}
                    </Badge>
                  </div>
                  <div className="d-grid gap-2">
                    <Button
                      variant="primary"
                      onClick={() => handleOrder(meal.id, meal.name)}
                      disabled={!meal.available}
                    >
                      🛒 Užsakyti
                    </Button>
                    <Button
                      variant="outline-warning"
                      onClick={() => handleOpenRatingModal(meal)}
                    >
                      ⭐ Įvertinti
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Įvertinimo modalas */}
      <Modal show={showRatingModal} onHide={() => setShowRatingModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Įvertinkite: {selectedMeal?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Įvertinimas (1-5 žvaigždutės)</Form.Label>
              <Form.Select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                <option value="1">⭐ 1 žvaigždutė</option>
                <option value="2">⭐⭐ 2 žvaigždutės</option>
                <option value="3">⭐⭐⭐ 3 žvaigždutės</option>
                <option value="4">⭐⭐⭐⭐ 4 žvaigždutės</option>
                <option value="5">⭐⭐⭐⭐⭐ 5 žvaigždutės</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Komentaras (neprivalomas)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Pasidalinkite savo nuomone..."
              />
            </Form.Group>
          </Form>

          {ratings.length > 0 && (
            <div className="mt-4">
              <h6>Ankstesni įvertinimai:</h6>
              {ratings.slice(0, 3).map((r) => (
                <div key={r.id} className="mb-2 p-2 border-start border-3 border-warning">
                  <div className="rating-stars">
                    {'⭐'.repeat(r.rating)}
                  </div>
                  <small className="text-muted">
                    {r.username} - {new Date(r.created_at).toLocaleDateString('lt-LT')}
                  </small>
                  {r.comment && <p className="mb-0 mt-1"><small>{r.comment}</small></p>}
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRatingModal(false)}>
            Uždaryti
          </Button>
          <Button variant="primary" onClick={handleSubmitRating}>
            Pateikti įvertinimą
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default MealsList;
