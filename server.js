const ytmusicModule = require('ytmusic-advanced');
// Kadang class-nya ada di properti .default, kadang di properti .YTMusic
const YTMusic = ytmusicModule.default || ytmusicModule.YTMusic || ytmusicModule;

const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

// Endpoint Pencarian Lagu
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: 'Parameter q wajib diisi' });

    try {
        // Initialize on demand rather than during serverless function startup.
        const client = new YTMusic();
        const results = await client.search(query);

        const songs = results
            .filter(item => item.type === 'SONG')
            .map(song => ({
                videoId: song.videoId,
                title: song.name,
                artist: song.artist.name,
                thumbnail: song.thumbnails?.[0]?.url || ''
            }));

        res.json({ success: true, data: songs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Endpoint untuk Mendapatkan URL Audio
app.get('/api/audio', async (req, res) => {
    const videoId = req.query.id;
    if (!videoId) return res.status(400).json({ error: 'Parameter id wajib diisi' });

    try {
        const client = new YTMusic();
        const audioUrl = await client.getAudioURL(videoId);
        res.json({ success: true, url: audioUrl });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Gagal mengekstrak audio: ' + error.message });
    }
});

// Vercel Node.js function handler
module.exports = app;
