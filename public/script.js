const express = require('express');
const axios = require('axios');
const xml2js = require('xml2js');
const app = express();
const PORT = 3000;

app.use(express.static('public'));

app.get('/api/news', async (req, res) => {
  try {
    const rssUrl = 'https://feeds.bbci.co.uk/news/world/rss.xml';
    const response = await axios.get(rssUrl);
    const xml = response.data;

    const parser = new xml2js.Parser();
    parser.parseString(xml, (err, result) => {
      if (err) {
        console.error('RSS parse error:', err);
        return res.status(500).send('Failed to parse RSS');
      }

      const items = result.rss.channel[0].item;
      const news = items.map(item => ({
        title: item.title[0],
        description: item.description[0],
        link: item.link[0],
        pubDate: item.pubDate[0]
      }));

      res.json(news);
    });

  } catch (error) {
    console.error('Fetch error:', error.message);
    res.status(500).send('Failed to fetch news');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});