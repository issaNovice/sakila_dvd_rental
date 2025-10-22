// backend/src/routes/rentals.js
import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// POST /api/rentals
// body: { customer_id, inventory_id, staff_id }
router.post('/', async (req, res, next) => {
  const { customer_id, inventory_id, staff_id } = req.body || {};
  if (!customer_id || !inventory_id || !staff_id) {
    return res.status(400).json({ error: 'customer_id, inventory_id, staff_id are required' });
  }
  try {
    // Ensure inventory is available (no open rental)
    const [[row]] = await pool.query(
      `SELECT NOT EXISTS (
          SELECT 1 FROM rental r WHERE r.inventory_id = :inventory_id AND r.return_date IS NULL
        ) AS available`,
      { inventory_id }
    );
    if (!row || row.available !== 1) {
      return res.status(409).json({ error: 'Inventory not available' });
    }

    const [result] = await pool.query(
      `INSERT INTO rental (rental_date, inventory_id, customer_id, staff_id)
       VALUES (NOW(), :inventory_id, :customer_id, :staff_id)`,
      { inventory_id, customer_id, staff_id }
    );
    res.status(201).json({ rental_id: result.insertId });
  } catch (err) {
    next(err);
  }
});

// GET /api/rentals/customer/:id
router.get('/customer/:id', async (req, res, next) => {
  try {
    const customerId = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT r.rental_id, r.rental_date, r.return_date, r.customer_id, f.title
       FROM rental r
       JOIN inventory i ON r.inventory_id = i.inventory_id
       JOIN film f ON i.film_id = f.film_id
       WHERE r.customer_id = :customerId
       ORDER BY r.rental_date DESC`,
      { customerId }
    );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
});

export default router;


