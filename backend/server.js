const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ Mancata configurazione: imposta MONGO_URI nel file .env o su Render');
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then((conn) => {
    console.log(`📦 Connesso a MongoDB -> DB: ${conn.connection.name}`);
  })
  .catch((err) => {
    console.error('❌ Errore di connessione a MongoDB:', err.message);
    process.exit(1);
  });

// Rotte API
app.use('/api/products', require('./routes/products'));
app.use('/api/movements', require('./routes/movements'));

// Rotta di test base
app.get('/', (req, res) => {
  res.send('API Magazzino Bolnet attiva e funzionante 🚀');
});

// Gestione 404 per rotte inesistenti
app.use((req, res) => {
  res.status(404).json({ message: 'Rotta non trovata' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server in ascolto sulla porta ${PORT}`);
});
