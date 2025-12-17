import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Alert, Card } from 'react-bootstrap';
import { getOrders } from '../api';

function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await getOrders();
      setOrders(response.data);
      setLoading(false);
    } catch (err) {
      setError('Klaida įkeliant užsakymus');
      setLoading(false);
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
    return date.toLocaleString('lt-LT');
  };

  const calculateTotal = () => {
    return orders.reduce((sum, order) => sum + order.total_price, 0);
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
      <h2 className="mb-4">Mano užsakymai</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      {orders.length === 0 ? (
        <Alert variant="info">
          Jūs dar neturite jokių užsakymų. Pradėkite užsakinėti iš mūsų valgiaraščio!
        </Alert>
      ) : (
        <>
          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="mb-0">Iš viso užsakymų: {orders.length}</h5>
                </div>
                <div className="text-end">
                  <h5 className="mb-0 text-success">
                    Bendra suma: {calculateTotal().toFixed(2)} €
                  </h5>
                </div>
              </div>
            </Card.Body>
          </Card>

          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patiekalas</th>
                  <th>Aprašymas</th>
                  <th>Kiekis</th>
                  <th>Kaina</th>
                  <th>Statusas</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <tr key={order.id}>
                    <td>{index + 1}</td>
                    <td><strong>{order.meal_name}</strong></td>
                    <td>{order.meal_description}</td>
                    <td className="text-center">{order.quantity}</td>
                    <td className="text-end">
                      <strong>{order.total_price.toFixed(2)} €</strong>
                    </td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </>
      )}
    </Container>
  );
}

export default OrdersList;
