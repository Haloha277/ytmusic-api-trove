const express = require('express');
const cors = require('cors');
const yts = require('yt-search');

const app = express();
app.use(cors({ origin: '*', optionsSuccessStatus: 200 }));

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

app.get('/api/yt/search', async (req, res) => {
    const { query, limit } = req.query;
    if (!query) return fail(res, 400, 'Parameter query wajib diisi');

    const maxResults = Math.min(parseInt(limit) || 10, 20);

    try {
        const r = await yts(query);
        const videos = r.videos.slice(0, maxResults).map(v => ({
            videoId: v.videoId,
            title: v.title,
            thumbnail: v.thumbnail,
            duration: v.timestamp,
            views: v.views,
            author: v.author.name,
            url: v.url
        }));

        if (videos.length === 0) {
            return fail(res, 404, 'Video tidak ditemukan');
        }

        ok(res, { query, count: videos.length, videos });
    } catch (error) {
        console.error('YT Search Error:', error.message);
        fail(res, 500, 'Gagal mencari video. Coba lagi.');
    }
});

app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'YouTube Search API',
        endpoints: [
            { path: '/api/yt/search', param: '?query=lagu&limit=10', desc: 'Cari video YouTube' }
        ]
    });
});

app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`YT Search API on ${PORT}`));
}
module.exports = app;
