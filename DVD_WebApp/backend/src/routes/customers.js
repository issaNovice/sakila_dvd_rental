// backend/src/routes/customer.js
import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// Optional: Register a new customer (minimal fields)
// POST /api/customers
router.post('/', async (req, res, next) => {
  try {
    const { store_id = 1, first_name, last_name, email, address_id } = req.body || {};
    if (!first_name || !last_name || !address_id) {
      return res.status(400).json({ error: 'first_name, last_name, address_id required' });
    }
    const [result] = await pool.query(
      `INSERT INTO customer (store_id, first_name, last_name, email, address_id, create_date)
       VALUES (:store_id, :first_name, :last_name, :email, :address_id, NOW())`,
      { store_id, first_name, last_name, email, address_id }
    );
    res.status(201).json({ customer_id: result.insertId });
  } catch (err) {
    next(err);
  }
});

// GET /api/customers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const customerId = Number(req.params.id);
    const [[customer]] = await pool.query(
      `SELECT customer_id, store_id, first_name, last_name, email, address_id, active
       FROM customer WHERE customer_id = :customerId`,
      { customerId }
    );
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const [openRentals] = await pool.query(
      `SELECT r.rental_id, r.rental_date, f.title
       FROM rental r
       JOIN inventory i ON r.inventory_id = i.inventory_id
       JOIN film f ON i.film_id = f.film_id
       WHERE r.customer_id = :customerId AND r.return_date IS NULL
       ORDER BY r.rental_date DESC`,
      { customerId }
    );
    res.json({ customer, openRentals });
  } catch (err) {
    next(err);
  }
});

export default router;


