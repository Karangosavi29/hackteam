require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const { connectDB } = require('./config/db');
const { validateEnv } = require('./config/env');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');
const { initSocket } = require('./sockets/socket');

validateEnv();
connectDB();

const app = express();
// One reverse proxy in production, so rate limits see the real client IP
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.use('/api', routes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));