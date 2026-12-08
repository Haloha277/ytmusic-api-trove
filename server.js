const express = require('express');
const cors = require('cors');
const YTMusic = require('ytmusic-advanced');

const app = express();
app.use(cors());
const client = new YTMusic();

// Endpoint Pencarian Lagu
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: 'Parameter q wajib diisi' });

    try {
        const results = await client.search(query);
        // Filter hanya lagu (SONG) dan format data agar rapi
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
        const audioUrl = await client.getAudioURL(videoId);
        res.json({ success: true, url: audioUrl });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Gagal mengekstrak audio' });
    }
});

// Untuk testing lokal (tidak perlu di Vercel)
if (process.env.NODE_ENV !== 'production') {
    const PORT = 3000;
    app.listen(PORT, () => console.log(`API berjalan di http://localhost:${PORT}`));
}

// Wajib untuk Vercel
module.exports = app;
