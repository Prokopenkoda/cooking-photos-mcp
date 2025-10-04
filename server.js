const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const axios = require('axios');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Твой Unsplash API ключ
const UNSPLASH_KEY = process.env.UNSPLASH_KEY || 'EXlghtEi5-s5EPG-Kri7DRmCLFRNfBhuPikMVdDnetQ';

const server = new Server(
  {
    name: 'cooking-photos-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Поиск фото блюд
server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'searchFoodPhoto') {
    try {
      console.log(`Ищу фото для: ${args.dishName}`);
      
      const response = await axios.get(
        `https://api.unsplash.com/search/photos`, {
          params: {
            query: `${args.dishName} food dish meal`,
            per_page: 3,
            client_id: UNSPLASH_KEY
          }
        }
      );
      
      if (response.data.results.length > 0) {
        const photo = response.data.results[0];
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                photoUrl: photo.urls.regular,
                smallPhoto: photo.urls.small,
                description: photo.alt_description || `Фото блюда ${args.dishName}`,
                photographer: photo.user.name,
                unsplashUrl: photo.links.html
              }, null, 2)
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                message: `Фото для "${args.dishName}" не найдено`
              }, null, 2)
            }
          ]
        };
      }
    } catch (error) {
      console.error('Ошибка поиска фото:', error.message);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: `Ошибка API: ${error.message}`
            }, null, 2)
          }
        ]
      };
    }
  }

  throw new Error(`Неизвестное действие: ${name}`);
});

// Список доступных инструментов
server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'searchFoodPhoto',
        description: 'Найти красивое фото готового блюда',
        inputSchema: {
          type: 'object',
          properties: {
            dishName: {
              type: 'string',
              description: 'Название блюда на английском или русском языке'
            }
          },
          required: ['dishName']
        }
      }
    ]
  };
});

// Веб-интерфейс для тестирования
app.get('/', (req, res) => {
  res.json({
    status: 'working',
    message: 'MCP сервер для фото блюд работает!',
    endpoints: {
      test: '/test-photo?dish=pasta'
    }
  });
});

// Тестовый endpoint
app.get('/test-photo', async (req, res) => {
  const dishName = req.query.dish || 'pasta';
  
  try {
    const response = await axios.get(
      `https://api.unsplash.com/search/photos`, {
        params: {
          query: `${dishName} food dish meal`,
          per_page: 1,
          client_id: UNSPLASH_KEY
        }
      }
    );
    
    if (response.data.results.length > 0) {
      const photo = response.data.results[0];
      res.json({
        success: true,
        dish: dishName,
        photo: {
          url: photo.urls.regular,
          small: photo.urls.small,
          description: photo.alt_description,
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
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 MCP сервер для фото запущен на порту ${PORT}`);
  console.log(`📸 Тест: http://localhost:${PORT}/test-photo?dish=pizza`);
});

module.exports = server;
