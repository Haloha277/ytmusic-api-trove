const express = require('express');
const cors = require('cors');
const ytSearch = require('yt-search');

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// YTPLAY SEARCH
// GET /api/ytplay?q=alone
// ==========================================

app.get('/api/ytplay', async (req, res) => {
    const query = typeof req.query.q === 'string'
        ? req.query.q.trim()
        : '';

    if (!query) {
        return res.status(400).json({
            success: false,
            error: 'Parameter q wajib diisi'
        });
    }

    try {
        const result = await ytSearch({
            query,
            pages: 1
        });

        const videos = (result.videos || []).slice(0, 10);

        res.json({
            success: true,
            query,
            total: videos.length,
            result: videos.map(video => ({
                videoId: video.videoId,
                title: video.title,
                url: video.url,
                thumbnail: video.thumbnail,
                duration: {
                    timestamp: video.duration?.timestamp || null,
                    seconds: video.seconds || null
                },
                views: video.views || 0,
                author: {
                    name: video.author?.name || null,
                    url: video.author?.url || null
                },
                playback: {
                    type: 'youtube-iframe',
                    embedUrl: `https://www.youtube.com/embed/${video.videoId}`
                }
            }))
        });

    } catch (error) {
        console.error(error);

        res.status(502).json({
            success: false,
            error: 'Gagal mencari musik'
        });
    }
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        service: 'YTPlay API',
        status: 'online'
    });
});

// ==========================================
// LOCALHOST & VERCEL
// ==========================================

if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`YTPlay API berjalan di port ${PORT}`);
    });
}

module.exports = app;
