require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const serverless = require('serverless-http');

const app = express();
const router = express.Router();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const cursorApi = axios.create({
  baseURL: 'https://api.cursor.com/v0',
  headers: {
    'Authorization': `Bearer ${process.env.CURSOR_API_KEY}`,
  },
});

router.get('/agents', async (req, res) => {
  try {
    const { limit = 10, cursor } = req.query;
    const params = { limit };
    if (cursor) {
      params.cursor = cursor;
    }
    const response = await cursorApi.get('/agents', { params });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch agents from Cursor API' });
  }
});

router.post('/agents', async (req, res) => {
  try {
    const { prompt, repository, ref } = req.body;
    const data = {
      prompt: {
        text: prompt,
      },
      source: {
        repository,
        ref: ref || 'main',
      },
    };
    const response = await cursorApi.post('/agents', data);
    res.status(201).json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to launch agent' });
  }
});

router.get('/agents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const response = await cursorApi.get(`/agents/${id}`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch agent from Cursor API' });
  }
});

router.delete('/agents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await cursorApi.delete(`/agents/${id}`);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete agent' });
  }
});

app.use('/api', router);

module.exports.handler = serverless(app);
