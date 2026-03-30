const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const categoryMap = {
  business: { rss: 'business', title: 'Бизнес' },
  economic: { rss: 'economics', title: 'Экономика' },
  economics: { rss: 'economics', title: 'Экономика' },
  finances: { rss: 'finance', title: 'Финансы' },
  finance: { rss: 'finance', title: 'Финансы' },
  politics: { rss: 'politics', title: 'Политика' }
};

app.get('/:count/news/for/:category', async (req, res) => {
  const count = Number(req.params.count);
  const category = String(req.params.category || '').toLowerCase();
  const mapped = categoryMap[category];

  if (!Number.isInteger(count) || count <= 0) {
    return res.status(400).send('<h2>Ошибка: число новостей должно быть положительным целым.</h2>');
  }

  if (!mapped) {
    return res.status(400).send('<h2>Ошибка: неизвестная категория. Доступны: business, economic, finances, politics.</h2>');
  }

  try {
    const rssUrl = `https://www.vedomosti.ru/rss/rubric/${mapped.rss}`;
    const apiUrl = 'https://api.rss2json.com/v1/api.json';

    const response = await axios.get(apiUrl, {
      params: { rss_url: rssUrl }
    });

    const items = Array.isArray(response.data.items) ? response.data.items.slice(0, count) : [];

    res.render('news', {
      count,
      categoryTitle: mapped.title,
      news: items
    });
  } catch (error) {
    res.status(500).send(`<h2>Ошибка при получении новостей.</h2><pre>${error.message}</pre>`);
  }
});

app.get('/', (req, res) => {
  res.send(`
    <h2>Сервис новостей Ведомости</h2>
    <p>Пример запроса:</p>
    <a href="/10/news/for/politics">http://localhost:${PORT}/10/news/for/politics</a>
    <p>Доступные категории: business, economic, finances, politics</p>
  `);
});

app.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
