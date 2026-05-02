const express = require('express');
const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const app = express();
app.use(express.json());


mongoose.connect('mongodb://localhost:27017/urlShortener');


const Url = mongoose.model('Url', {
    shortId: { type: String, unique: true },
    longUrl: String,
    accessCount: { type: Number, default: 0 }
});


app.post('/shortUrl', async (req, res) => {
    try {
        const { longUrl } = req.body;
        if (!longUrl || !longUrl.startsWith('http'))
            return res.status(400).json({ error: 'Invalid URL' });

        const exist = await Url.findOne({ longUrl });
        if (exist)
            return res.json({ shortUrl: `http://localhost:3000/r/${exist.shortId}` });

        const shortId = nanoid(6);
        await Url.create({ shortId, longUrl });

        res.json({ shortUrl: `http://localhost:3000/r/${shortId}` });

    } catch {
        res.status(500).json({ error: 'Server error' });
    }
});


app.get('/r/:shortId', async (req, res) => {
    try {
        const data = await Url.findOneAndUpdate(
            { shortId: req.params.shortId },
            { $inc: { accessCount: 1 } }
        );

        if (!data) return res.status(404).send('Not found');
        res.redirect(data.longUrl);

    } catch {
        res.status(500).send('Error');
    }
});


app.patch('/:shortId', async (req, res) => {
    try {
        const { longUrl, accessCount } = req.body;
        const update = {};

        if (longUrl) update.longUrl = longUrl;
        if (accessCount !== undefined) update.accessCount = accessCount;

        const data = await Url.findOneAndUpdate(
            { shortId: req.params.shortId },
            update,
            { new: true }
        );

        if (!data) return res.status(404).send('Not found');
        res.json(data);

    } catch {
        res.status(500).send('Error');
    }
});

app.listen(3000);