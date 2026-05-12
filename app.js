import express from 'express';
import fs from 'fs';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';
import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.join(__dirname, 'db');
const dbPath = path.join(dbDir, 'sqlite.db');

fs.mkdirSync(dbDir, { recursive: true });

const sqlite = sqlite3.verbose();
const db = new sqlite.Database(
	dbPath,
	sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
	(error) => {
		if (error) {
			console.error('Failed to open database:', error.message);
			return;
		}

		console.log(`Database opened successfully: ${dbPath}`);
	}
);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.post('/api/insert', (req, res) => {
	const { date, product, price } = req.body;

	if (!date || !product || price === undefined) {
		res.status(400).send('Missing required fields: date, product, price');
		return;
	}

	db.get(
		'SELECT id FROM Fifty_Lan WHERE date = ? AND product = ? LIMIT 1',
		[date, product],
		(existsError, row) => {
			if (existsError) {
				console.error('Failed to check duplicate drink data:', existsError.message);
				res.status(500).send(`Failed to insert drink data: ${existsError.message}`);
				return;
			}

			if (row) {
				res.status(409).send('Drink data already exists');
				return;
			}

			db.run(
				'INSERT INTO Fifty_Lan (date, product, price) VALUES (?, ?, ?)',
				[date, product, price],
				(error) => {
					if (error) {
						console.error('Failed to insert into Fifty_Lan:', error.message);
						res.status(500).send(`Failed to insert drink data: ${error.message}`);
						return;
					}

					res.send('Drink data inserted successfully');
				}
			);
		}
	);
});

app.get('/api', (req, res) => {
	const { product } = req.query;

	if (!product) {
		return res.status(400).json({
			error: 'Missing product query parameter'
		});
	}

	db.all('SELECT * FROM Fifty_Lan WHERE product = ? ORDER BY id', [product], (error, rows) => {
		if (error) {
			console.error('Failed to query Fifty_Lan by product:', error.message);
			return res.status(500).json({
				error: 'Failed to query Fifty_Lan by product',
				details: error.message
			});
		}

		res.json(rows);
	});
});

app.get('/api/search', (req, res) => {
	const { product } = req.query;

	if (!product) {
		return res.status(400).json({
			error: 'Missing product query parameter'
		});
	}

	db.all(
		'SELECT * FROM Fifty_Lan WHERE product LIKE ? ORDER BY date ASC, id ASC',
		[`%${product}%`],
		(error, rows) => {
			if (error) {
				console.error('Failed to fuzzy query Fifty_Lan:', error.message);
				return res.status(500).json({
					error: 'Failed to query Fifty_Lan by partial product',
					details: error.message
				});
			}

			res.json(rows);
		}
	);
});

app.get('/api/product', (req, res) => {
	db.all("SELECT * FROM Fifty_Lan WHERE date = '2026' ORDER BY id", (error, rows) => {
		if (error) {
			console.error('Failed to query Fifty_Lan for 2026 products:', error.message);
			return res.status(500).json({
				error: 'Failed to query Fifty_Lan for 2026 products',
				details: error.message
			});
		}

		res.json(rows);
	});
});

app.delete('/api/delete/:id', (req, res) => {
	const { id } = req.params;

	db.get('SELECT id FROM Fifty_Lan WHERE id = ?', [id], (lookupError, row) => {
		if (lookupError) {
			console.error('Failed to look up drink row for delete:', lookupError.message);
			return res.status(500).send(`Failed to delete drink data: ${lookupError.message}`);
		}

		if (!row) {
			return res.status(404).send('Drink data not found');
		}

		db.run('DELETE FROM Fifty_Lan WHERE id = ?', [id], (deleteError) => {
			if (deleteError) {
				console.error('Failed to delete drink row:', deleteError.message);
				return res.status(500).send(`Failed to delete drink data: ${deleteError.message}`);
			}

			res.send('Drink data deleted successfully');
		});
	});
});

app.use(logger('dev'));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

export default app;
