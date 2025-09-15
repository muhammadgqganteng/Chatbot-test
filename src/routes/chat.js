const express = require('express');
const axios = require('axios');
const Chat = require('../../models/chat');
const router = express.Router();


function isAuthenticated(req, res, next) {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

router.post('/send', isAuthenticated, async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // Call OpenRouter API
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'qwen/qwen-2.5-coder-32b-instruct', // make ini kalau mau cepet :  openai/gpt-3.5-turbo
      messages: [{ role: 'user', content: message }]
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const aiResponse = response.data.choices[0].message.content;

  
    await Chat.create(req.session.userId, message, aiResponse);

    res.json({ response: aiResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to get AI response' });
  }
});

router.get('/history', isAuthenticated, async (req, res) => {
  try {
    const chats = await Chat.findByUserId(req.session.userId);
    res.json({ chats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

module.exports = router;
