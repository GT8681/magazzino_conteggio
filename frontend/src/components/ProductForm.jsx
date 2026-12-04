import React, { useState } from 'react';
import { Form, Button, Modal, Spinner, Row, Col, Alert } from 'react-bootstrap';
import axios from 'axios';
import { createProduct } from '../services/api';

const INITIAL_FORM_STATE = {
  name: '',
  brand: '',
  sku: '',
  category: 'Detergenti',
  unit: 'pz',
  quantity: 0,
  minStock: 2,
  imageUrl: '',
  notes: ''
};

export default function ProductForm({ show, handleClose, onProductCreated }) {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', 'bolnet_preset');

    try {
      setUploading(true);
      setErrorMsg('');
      const res = await axios.post(
        'https://api.cloudinary.com/v1_1/db4uicads/image/upload',
        data
      );
      setFormData((prev) => ({ ...prev, imageUrl: res.data.secure_url }));
    } catch (err) {
      console.error("Errore durante l'upload dell'immagine", err);
      setErrorMsg("Errore nel caricamento dell'immagine su Cloudinary.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setErrorMsg('');

      const payload = {
        ...formData,
        name: formData.name.trim(),
        brand: formData.brand.trim(),
        sku: formData.sku.trim() ? formData.sku.trim() : undefined,
        quantity: Number(formData.quantity) || 0,
        minStock: Number(formData.minStock) || 0,
      };

      await createProduct(payload);
      onProductCreated();
      setFormData(INITIAL_FORM_STATE);
      handleClose();
    } catch (err) {
      console.error("Errore salvataggio prodotto", err);
      setErrorMsg(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Errore durante il salvataggio del prodotto."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>➕ Nuovo Prodotto</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {errorMsg && (
            <Alert variant="danger" className="py-2 small">
              {errorMsg}
            </Alert>
          )}

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nome Prodotto *</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Marca</Form.Label>
                <Form.Control
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="es. Kiter, Kemika"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Categoria</Form.Label>
                <Form.Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="Detergenti">Detergenti</option>
                  <option value="Attrezzature">Attrezzature</option>
                  <option value="Dischi e Pad">Dischi e Pad</option>
                  <option value="Consumabili">Consumabili</option>
                  <option value="DPI">DPI</option>
                  <option value="Altro">Altro</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>SKU / Codice</Form.Label>
                <Form.Control
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Unità di Misura</Form.Label>
                <Form.Select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  <option value="pz">pz</option>
                  <option value="lt">lt</option>
                  <option value="tanica">Tanica</option>
                  <option value="flacone">flacone</option>
                  <option value="scatola">scatola</option>
                  <option value="rotolo">rotolo</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Giacenza Iniziale</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Scorta Minima (Alert)</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  name="minStock"
                  value={formData.minStock}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Foto Prodotto</Form.Label>
            <Form.Control
              type="file"
              onChange={handleImageUpload}
              accept="image/*"
            />
            {uploading && (
              <div className="text-primary small mt-1">
                <Spinner animation="border" size="sm" /> Caricamento in corso su Cloudinary...
              </div>
            )}
            {formData.imageUrl && !uploading && (
              <div className="text-success small mt-1">
                ✓ Immagine caricata correttamente!
              </div>
            )}
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Note</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="notes"
              value={formData.notes}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Annulla
          </Button>
          <Button variant="primary" type="submit" disabled={uploading || submitting}>
            {submitting ? 'Salvataggio...' : 'Salva Prodotto'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}