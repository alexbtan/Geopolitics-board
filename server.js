const express = require('express');
const axios = require('axios');
const xml2js = require('xml2js');
const app = express();
const PORT = 3000;

app.use(express.static('public'));

const countries = [
    {
      name: "United States",
      adjectives: ["American", "US", "USA", "United States"],
      keywords: ["Washington", "White House", "Pentagon", "CIA", "Trump"],
      code: "840"
    },
    {
      name: "Russia",
      adjectives: ["Russian"],
      keywords: ["Moscow", "Kremlin", "Putin", "Russian forces"],
      code: "643"
    },
    {
      name: "Ukraine",
      adjectives: ["Ukrainian"],
      keywords: ["Kyiv", "Kiev", "Zelensky", "Donbas"],
      code: "804"
    },
    {
      name: "China",
      adjectives: ["Chinese"],
      keywords: ["Beijing", "Xi Jinping", "PLA", "Taiwan", "Hong Kong"],
      code: "156"
    },
    {
      name: "United Kingdom",
      adjectives: ["British", "UK", "Britain", "England", "Scotland", "Wales", "Northern Ireland"],
      keywords: ["London", "Parliament", "Downing Street", "Starmer"],
      code: "826"
    },
    {
      name: "Israel",
      adjectives: ["Israeli"],
      keywords: ["Jerusalem", "IDF", "Hamas", "Palestine", "Gaza"],
      code: "376"
    },
    {
      name: "Palestine",
      adjectives: ["Palestinian"],
      keywords: ["Gaza", "West Bank", "Hamas", "Fatah"],
      code: "275"
    },
    {
      name: "Iran",
      adjectives: ["Iranian"],
      keywords: ["Tehran", "Rouhani", "Revolutionary Guards", "Quds Force"],
      code: "364"
    },
    {
      name: "North Korea",
      adjectives: ["North Korean", "DPRK"],
      keywords: ["Pyongyang", "Kim Jong-un", "Nuclear"],
      code: "408"
    },
    {
      name: "South Korea",
      adjectives: ["South Korean"],
      keywords: ["Seoul", "Moon Jae-in"],
      code: "410"
    },
    {
      name: "Syria",
      adjectives: ["Syrian"],
      keywords: ["Damascus", "Assad", "ISIS"],
      code: "760"
    },
    {
      name: "Turkey",
      adjectives: ["Turkish"],
      keywords: ["Ankara", "Erdogan", "Kurds"],
      code: "792"
    },
    {
      name: "France",
      adjectives: ["French"],
      keywords: ["Paris", "Macron", "EU"],
      code: "250"
    },
    {
      name: "Germany",
      adjectives: ["German"],
      keywords: ["Berlin", "Merkel", "Scholz"],
      code: "276"
    },
    {
      name: "India",
      adjectives: ["Indian"],
      keywords: ["New Delhi", "Modi", "Kashmir"],
      code: "356"
    },
    {
      name: "Brazil",
      adjectives: ["Brazilian"],
      keywords: ["Brasília", "Amazon", "Lula", "Bolsonaro"],
      code: "076"
    },
    {
      name: "Canada",
      adjectives: ["Canadian"],
      keywords: ["Ottawa", "Trudeau"],
      code: "124"
    },
    {
      name: "Japan",
      adjectives: ["Japanese"],
      keywords: ["Tokyo", "Kishida", "Abe"],
      code: "392"
    },
    {
      name: "Saudi Arabia",
      adjectives: ["Saudi", "Saudi Arabian"],
      keywords: ["Riyadh", "MBS", "Oil"],
      code: "682"
    },
    {
      name: "Venezuela",
      adjectives: ["Venezuelan"],
      keywords: ["Caracas", "Maduro"],
      code: "862"
    },
    {
      name: "Australia",
      adjectives: ["Australian"],
      keywords: ["Canberra", "Albanese"],
      code: "036"
    },
    {
      name: "European Union",
      adjectives: ["EU", "European"],
      keywords: ["Brussels", "European Commission", "Von der Leyen"],
      code: "000" // Not a country, so "000" or null
    }
  ];
  

app.get('/api/news', async (req, res) => {
  try {
    const rssUrl = 'https://feeds.bbci.co.uk/news/world/rss.xml';
    const response = await axios.get(rssUrl);
    const xml = response.data;

    const parser = new xml2js.Parser();
    parser.parseString(xml, (err, result) => {
      if (err) {
        console.error('Parse error:', err);
        return res.status(500).send('Failed to parse RSS');
      }

      const items = result.rss.channel[0].item;
      // Filter out titles starting with "Watch:"
      const filteredItems = items.filter(item => !item.title[0].trim().toLowerCase().startsWith('watch:'))
      .map(item => {
        const title = item.title[0];
        const matchedCodes = new Set();

        countries.forEach(country => {
          const allTerms = [country.name, ...country.adjectives, ...country.keywords];
          for (const term of allTerms) {
            if (title.includes(term)) {
              matchedCodes.add(country.code);
              break; // No need to check more terms for this country
            }
          }
        });

        return {
            title: item.title,
            link: item.link,
            description: item.description,
            pubDate: item.pubDate,
            countries: Array.from(matchedCodes)
          };
        });
      res.json(filteredItems);
    });

  } catch (err) {
    console.error('Fetch error:', err.message);
    res.status(500).send('Failed to fetch RSS');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
