const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const axios = require('axios');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Unsplash API ключ (получим на шаге 2)
const UNSPLASH_KEY = process.env.UNSPLASH_KEY || 'твой_ключ_сюда';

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
        const photo = response.data.results;
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                
