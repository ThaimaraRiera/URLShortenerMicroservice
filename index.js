require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const urlParser = require('url');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

let urls = [];
let nextId = 1;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.post('/api/shorturl', function(req, res) {
  const originalUrl = req.body.url;

  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsedUrl.hostname, function(err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    } else {
      const found = urls.find(function(item) {
        return item.original_url === originalUrl;
      });

      if (found) {
        return res.json({
          original_url: found.original_url,
          short_url: found.short_url
        });
      }

      const shortUrl = nextId;
      nextId++;

      const newItem = {
        original_url: originalUrl,
        short_url: shortUrl
      };

      urls.push(newItem);

      res.json({
        original_url: newItem.original_url,
        short_url: newItem.short_url
      });
    }
  });
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const short = parseInt(req.params.short_url, 10);

  const found = urls.find(function(item) {
    return item.short_url === short;
  });

  if (found) {
    return res.redirect(found.original_url);
  } else {
    return res.json({ error: 'invalid url' });
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
