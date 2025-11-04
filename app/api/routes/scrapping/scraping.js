// routes/scraping.js
import express from 'express';
import { scrapeData } from '../../scraping.js';

const router = express.Router();

router.post('/scrape', async (req, res) => {
    const { nombreInput, apellidoInput, anioInput, lugarInput } = req.body;

    if (!nombreInput || !apellidoInput) {
        return res.status(400).json({ error: 'Nombre y Apellido son obligatorios.' });
    }

    try {
        const data = await scrapeData(nombreInput, apellidoInput, anioInput, lugarInput);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
