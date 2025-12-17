import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Form, Modal, Alert, Badge } from 'react-bootstrap';
import { getMeals, createMeal, updateMeal, deleteMeal, getOrders, updateOrderStatus } from '../api';

function Admin() {
  const [meals, setMeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showMealModal, setShowMealModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [mealForm, setMealForm] = useState({
    name: '',
    description: '',
    price: '',
    date: new Date().toISOString().split('T')[0],
    available: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [mealsRes, ordersRes] = await Promise.all([
        getMeals(),
        getOrders(),
      ]);
      setMeals(mealsRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      setError('Klaida įkeliant duomenis');
    }
  };

  const handleShowMealModal = (meal = null) => {
    if (meal) {
      setEditingMeal(meal);
      setMealForm({
        name: meal.name,
        description: meal.description,
        price: meal.price,
        date: meal.date,
        available: meal.available,
      });
    } else {
      setEditingMeal(null);
      setMealForm({
        name: '',
        description: '',
        price: '',
        date: new Date().toISOString().split('T')[0],
        available: true,
      });
    }
    setShowMealModal(true);
  };

  const handleSaveMeal = async () => {
    try {
      if (editingMeal) {
        await updateMeal(editingMeal.id, mealForm);
        setSuccess('Pietūs sėkmingai atnaujinti!');
      } else {
        await createMeal(mealForm);
        setSuccess('Nauji pietūs sėkmingai pridėti!');
      }
      setShowMealModal(false);
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Klaida išsaugant pietus');
    }
  };

  const handleDeleteMeal = async (id) => {
    if (window.confirm('Ar tikrai norite ištrinti šiuos pietus?')) {
      try {
        await deleteMeal(id);
        setSuccess('Pietūs sėkmingai ištrinti!');
        loadData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.response?.data?.error || 'Klaida trinant pietus');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setSuccess('Užsakymo statusas atnaujintas!');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Klaida atnaujinant statusą');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { variant: 'warning', text: 'Laukiama' },
      confirmed: { variant: 'info', text: 'Patvirtinta' },
      completed: { variant: 'success', text: 'Įvykdyta' },
      cancelled: { variant: 'danger', text: 'Atšaukta' },
    };
    const statusInfo = statusMap[status] || { variant: 'secondary', text: status };
    return <Badge bg={statusInfo.variant}>{statusInfo.text}</Badge>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('lt-LT');
  };

  const calculateDailyStats = () => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total_price, 0);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    return { totalOrders, totalRevenue, pendingOrders };
  };

  const stats = calculateDailyStats();

  return (
    <Container className="mt-4">
      <h2 className="mb-4">🔧 Administratoriaus skydelis</h2>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

      {/* Statistika */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-primary">{stats.totalOrders}</h3>
              <p className="text-muted mb-0">Iš viso užsakymų</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-success">{stats.totalRevenue.toFixed(2)} €</h3>
              <p className="text-muted mb-0">Bendra pajamų suma</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-warning">{stats.pendingOrders}</h3>
              <p className="text-muted mb-0">Laukiantys užsakymai</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pietų valdymas */}
      <Card className="mb-4">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Pietų valgiaraščio valdymas</h5>
          <Button variant="primary" onClick={() => handleShowMealModal()}>
            + Pridėti naujus pietus
          </Button>
        </Card.Header>
        <Card.Body>
          {meals.length === 0 ? (
            <Alert variant="info">Dar nėra pridėtų pietų</Alert>
          ) : (
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Pavadinimas</th>
                  <th>Aprašymas</th>
                  <th>Kaina</th>
                  <th>Data</th>
                  <th>Statusas</th>
                  <th>Veiksmai</th>
                </tr>
              </thead>
              <tbody>
                {meals.map((meal, index) => (
                  <tr key={meal.id}>
                    <td>{index + 1}</td>
                    <td><strong>{meal.name}</strong></td>
                    <td>{meal.description}</td>
                    <td>{meal.price.toFixed(2)} €</td>
                    <td>{formatDate(meal.date)}</td>
                    <td>
                      <Badge bg={meal.available ? 'success' : 'secondary'}>
                        {meal.available ? 'Prieinamas' : 'Neprieinamas'}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        variant="warning"
                        size="sm"
                        className="me-2"
                        onClick={() => handleShowMealModal(meal)}
                      >
                        Redaguoti
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteMeal(meal.id)}
                      >
                        Ištrinti
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Užsakymų valdymas */}
      <Card>
        <Card.Header>
          <h5 className="mb-0">Užsakymų valdymas</h5>
        </Card.Header>
        <Card.Body>
          {orders.length === 0 ? (
            <Alert variant="info">Dar nėra užsakymų</Alert>
          ) : (
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Vartotojas</th>
                  <th>Patiekalas</th>
                  <th>Kiekis</th>
                  <th>Suma</th>
                  <th>Statusas</th>
                  <th>Data</th>
                  <th>Veiksmai</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <tr key={order.id}>
                    <td>{index + 1}</td>
                    <td>{order.user_name}</td>
                    <td><strong>{order.meal_name}</strong></td>
                    <td className="text-center">{order.quantity}</td>
                    <td>{order.total_price.toFixed(2)} €</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="pending">Laukiama</option>
                        <option value="confirmed">Patvirtinta</option>
                        <option value="completed">Įvykdyta</option>
                        <option value="cancelled">Atšaukta</option>
                      </Form.Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Pietų pridėjimo/redagavimo modalas */}
      <Modal show={showMealModal} onHide={() => setShowMealModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingMeal ? 'Redaguoti pietus' : 'Pridėti naujus pietus'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Pavadinimas *</Form.Label>
              <Form.Control
                type="text"
                value={mealForm.name}
                onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
                placeholder="Pvz.: Vištienos kepsniai su bulvytėmis"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Aprašymas</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={mealForm.description}
                onChange={(e) => setMealForm({ ...mealForm, description: e.target.value })}
                placeholder="Detalus patiekalo aprašymas..."
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Kaina (€) *</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={mealForm.price}
                    onChange={(e) => setMealForm({ ...mealForm, price: e.target.value })}
                    placeholder="5.50"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Data *</Form.Label>
                  <Form.Control
                    type="date"
                    value={mealForm.date}
                    onChange={(e) => setMealForm({ ...mealForm, date: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Prieinamas užsakymui"
                checked={mealForm.available}
                onChange={(e) => setMealForm({ ...mealForm, available: e.target.checked })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMealModal(false)}>
            Atšaukti
          </Button>
          <Button variant="primary" onClick={handleSaveMeal}>
            {editingMeal ? 'Išsaugoti pakeitimus' : 'Pridėti pietus'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default Admin;
