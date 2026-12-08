import express from 'express';
import cors from 'cors';
import { Innertube } from 'youtubei.js';

const app = express();
app.use(cors());

// Inisialisasi Innertube (bisa di-cache di luar handler agar tidak init berulang)
let youtubeClient = null;
const getClient = async () => {
    if (!youtubeClient) {
        youtubeClient = await Innertube.create();
    }
    return youtubeClient;
};

app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.status(400).json({ error: 'Parameter q wajib diisi' });

    try {
        const youtube = await getClient();
        // Gunakan .music.search() untuk hasil dari YouTube Music
        const searchResults = await youtube.music.search(query, { type: 'song' });
        
        // Parsing hasil (struktur youtubei.js sedikit berbeda)
        const songs = (searchResults.songs || []).map(song => ({
            videoId: song.id,
            title: song.title,
            artist: song.artists?.map(a => a.name).join(', ') || 'Unknown',
            thumbnail: song.thumbnails?.[0]?.url || ''
        }));
        
        res.json({ success: true, data: songs });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/audio', async (req, res) => {
    const videoId = req.query.id;
    if (!videoId) return res.status(400).json({ error: 'Parameter id wajib diisi' });

    try {
        const youtube = await getClient();
        // Ambil info video, lalu pilih format audio
        const info = await youtube.getInfo(videoId);
        const audioFormat = info.chooseFormat({ type: 'audio', quality: 'best' });
        
        // youtubei.js mengembalikan URL yang sudah di-decipher
        res.json({ success: true, url: audioFormat.decipher(youtube.session.player) });
    } catch (error) {
        console.error('Audio error:', error);
        res.status(500).json({ success: false, error: 'Gagal mengekstrak audio: ' + error.message });
    }
});

export default app;
