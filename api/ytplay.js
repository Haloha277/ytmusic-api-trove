const ytSearch = require('yt-search');

module.exports = async (req, res) => {
    // CORS header manual
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');

        return res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }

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

        return res.status(200).json({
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

        return res.status(502).json({
            success: false,
            error: 'Gagal mencari musik'
        });
    }
};
