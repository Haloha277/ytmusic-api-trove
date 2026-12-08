const express = require('express');
const cors = require('cors');
const YTMusic = require('ytmusic-api');

const app = express();
app.use(cors({ origin: '*', optionsSuccessStatus: 200 }));

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

let ytmusic;
let isInitialized = false;

const initYTMusic = async () => {
    if (!ytmusic) {
        ytmusic = new YTMusic();
        // 🔴 GANTI DENGAN COOKIE ASLI DARI BROWSER 🔴
        const YT_COOKIES = process.env.YT_COOKIES || "SID=...; SAPISID=...; __Secure-3PAPISID=...";
        
        try {
            await ytmusic.initialize({ cookies: YT_COOKIES });
            isInitialized = true;
            console.log('✅ YTMusic API berhasil diinisialisasi dengan cookies');
        } catch (initError) {
            console.error('❌ Gagal inisialisasi YTMusic:', initError.message);
            // Jangan set isInitialized = true jika gagal
            throw new Error('Gagal terhubung ke YouTube Music. Periksa cookies.');
        }
    }
    return ytmusic;
};

app.get('/api/ytmusic/search', async (req, res) => {
    const { query, limit } = req.query;
    if (!query) return fail(res, 400, 'Parameter query wajib diisi');

    const maxResults = Math.min(parseInt(limit) || 10, 20);

    try {
        const yt = await initYTMusic();
        // Gunakan searchSongs untuk hasil yang lebih terfilter
        const results = await yt.searchSongs(query, { limit: maxResults }); 

        if (!results || results.length === 0) {
            return fail(res, 404, 'Lagu tidak ditemukan');
        }

        const songs = results.map(song => ({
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
        // Tampilkan pesan error yang lebih informatif ke frontend
        fail(res, 500, error.message.includes('cookies') 
            ? 'API membutuhkan cookies yang valid. Periksa konfigurasi server.' 
            : 'Gagal mencari lagu. YouTube mungkin memblokir permintaan.');
    }
});

// Endpoint Root
app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'YouTube Music Search API',
        status: isInitialized ? 'ready' : 'needs_initialization',
        endpoints: [
            { path: '/api/ytmusic/search', param: '?query=never+gonna+give+you+up&limit=10', desc: 'Cari lagu di YouTube Music' }
        ]
    });
});

app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`YTMusic API on http://localhost:${PORT}`));
}

module.exports = app;
