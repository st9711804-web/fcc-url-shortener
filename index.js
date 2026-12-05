require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;
const dns = require('dns');
app.use(cors());
app.use(express.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});
let urls = [];
let counter = 1;

app.post('/api/shorturl', function(req, res) {
  const original_url = req.body.url;

  let parsed;

 try {
  parsed = new URL(original_url);

  if (
    parsed.protocol !== 'http:' &&
    parsed.protocol !== 'https:'
  ) {
    return res.json({ error: 'invalid url' });
  }
} catch {
  return res.json({ error: 'invalid url' });
}

  dns.lookup(parsed.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const short_url = counter++;

    urls.push({
      short_url,
      original_url
    });

    res.json({
      original_url,
      short_url
    });
  });
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const short_url = Number(req.params.short_url);

  const found = urls.find(
    url => url.short_url === short_url
  );

  if (!found) {
    return res.json({ error: 'invalid url' });
  }

  res.redirect(found.original_url);
});
app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
