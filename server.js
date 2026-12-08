const express = require('express');
const cors = require('cors');
const YTMusic = require('ytmusic-api');

const app = express();
app.use(cors({ origin: '*', optionsSuccessStatus: 200 }));

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

let ytmusic; // Variabel global untuk menyimpan instance

// Inisialisasi YTMusic sekali saat server mulai
// Jika kamu punya cookie, bisa dimasukkan di sini: { cookies: "..." }
const initYTMusic = async () => {
    if (!ytmusic) {
        ytmusic = new YTMusic();
        await ytmusic.initialize();
        console.log('✅ YTMusic API berhasil diinisialisasi');
    }
    return ytmusic;
};

// Endpoint Pencarian (Path: /api/ytmusic/search)
// Pastikan kamu mengakses URL yang sesuai dengan path ini!
app.get('/api/ytmusic/search', async (req, res) => {
    const { query, limit } = req.query;
    if (!query) return fail(res, 400, 'Parameter query wajib diisi');

    const maxResults = Math.min(parseInt(limit) || 10, 20);

    try {
        const yt = await initYTMusic(); // Pastikan inisialisasi
        const results = await yt.searchSongs(query); // Gunakan searchSongs untuk musik

        if (!results || results.length === 0) {
            return fail(res, 404, 'Lagu tidak ditemukan');
        }

        const songs = results.slice(0, maxResults).map(song => ({
            videoId: song.videoId,
            title: song.name,
            artist: song.artist.name,
            duration: song.duration,
            thumbnail: song.thumbnails?.[0]?.url || null,
            album: song.album?.name || null
        }));

        ok(res, { query, count: songs.length, songs });
    } catch (error) {
        console.error('YTMusic Search Error:', error);
        fail(res, 500, 'Gagal mencari lagu. Coba lagi.');
    }
});

// Endpoint Root (Info)
app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'YouTube Music Search API',
        endpoints: [
            { path: '/api/ytmusic/search', param: '?query=never+gonna+give+you+up&limit=10', desc: 'Cari lagu di YouTube Music' }
        ]
    });
});

// 404 Handler
app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

// Run (localhost)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`YTMusic API on http://localhost:${PORT}`));
}

module.exports = app;
