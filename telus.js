const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 3000;

app.get('/', async (req, res) => {
  try {
    // 1. Leer parámetros de la URL
    const { user, pass } = req.query;

    if (!user || !pass) {
      return res.status(400).json({ error: 'Faltan parámetros user o pass' });
    }

    // 2. Decode URL (Express ya lo hace, pero lo dejamos explícito)
    const email = decodeURIComponent(user);
    const password = decodeURIComponent(pass);

    // 3. Payload para TELUS
    const payload = {
      loginid: email,
      authdomain: 'koodo',
      password: password
    };

    // 4. POST al endpoint real
    const response = await axios.post(
      'https://auth-gateway.telus.com/v1/flows/password_login_v1',
      payload,
      {
        headers: {
          'accept': '*/*',
          'content-type': 'application/json',
          'user-agent': 'MyTELUS/6 CFNetwork/3860.400.22 Darwin/25.3.0',
          'accept-language': 'es-419,es;q=0.9'
        }
      }
    );

    // 5. Responder al cliente
    res.json({
      success: true,
      sent: payload,
      telusResponse: response.data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error llamando al endpoint',
      error: error.response?.data || error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
