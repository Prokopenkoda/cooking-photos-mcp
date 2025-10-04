const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const UNSPLASH_KEY = process.env.UNSPLASH_KEY || 'EXlghtEi5-s5EPG-Kri7DRmCLFRNfBhuPikMVdDnetQ';

// Главная страница
app.get('/', (req, res) => {
  res.json({
    status: 'working',
    message: 'MCP сервер для фото блюд работает!',
    version: '1.0.0',
    test_url: '/test-photo?dish=pizza'
  });
});

// Тестовый поиск фото
app.get('/test-photo', async (req, res) => {
  const dishName = req.query.dish || 'pasta';
  
  try {
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query: `${dishName} food dish meal`,
        per_page: 1,
        client_id: UNSPLASH_KEY
      }
    });
    
    if (response.data.results.length > 0) {
      const photo = response.data.results[0];
      res.json({
        success: true,
        dish: dishName,
        photo: {
          url: photo.urls.regular,
          small: photo.urls.small,
          description: photo.alt_description || `Фото ${dishName}`,
          photographer: photo.user.name
        }
      });
    } else {
      res.json({
        success: false,
        message: `Фото для "${dishName}" не найдено`
      });
    }
  } catch (error) {
    console.error('Ошибка:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Поиск фото для SendPulse
app.post('/search-photo', async (req, res) => {
  const { dishName } = req.body;
  
  try {
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query: `${dishName} food dish meal`,
        per_page: 1,
        client_id: UNSPLASH_KEY
      }
    });
    
    if (response.data.results.length > 0) {
      const photo = response.data.results[0];
      res.json({
        photo_url: photo.urls.regular,
        caption: `📸 ${dishName} - фото: ${photo.user.name}`
      });
    } else {
      res.json({
        photo_url: '',
        caption: 'Фото не найдено'
      });
    }
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
});
