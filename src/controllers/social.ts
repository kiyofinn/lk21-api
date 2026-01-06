import axios from 'axios';
import { Request, Response } from 'express';
import { scrapeSocialProfile } from '@/scrapers/social';

type TController = (req: Request, res: Response) => Promise<void>;

/**
 * Controller for /social/:platform/:username route
 * @param {Request} req
 * @param {Response} res
 */
export const getSocialProfile: TController = async (req, res) => {
    try {
        const { platform, username } = req.params;
        let targetUrl = '';

        switch (platform.toLowerCase()) {
            case 'soundcloud':
                targetUrl = `https://soundcloud.com/${username}`;
                break;
            case 'github':
                targetUrl = `https://github.com/${username}`;
                break;
            case 'instagram':
                targetUrl = `https://www.instagram.com/${username}/`;
                break;
            case 'twitter':
                targetUrl = `https://twitter.com/${username}`;
                break;
            case 'twitch':
                targetUrl = `https://www.twitch.tv/${username}`;
                break;
            default:
                res.status(400).json({ error: 'Unsupported platform' });
                return;
        }

        // Add headers to mimic a browser, otherwise some sites (IG/Twitter) might block immediately
        // Note: Real scraping of IG/Twitter usually requires residential proxies and more complex evasion.
        // But GitHub and SoundCloud are usually lenient.
        const axiosRequest = await axios.get(targetUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            // Don't throw on 404 immediately so we can handle it
            validateStatus: (status) => status < 500
        });

        if (axiosRequest.status === 404) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const imageUrl = await scrapeSocialProfile(axiosRequest);

        if (!imageUrl) {
             res.status(404).json({ error: 'Image not found' });
             return;
        }

        res.status(200).json({
            platform,
            username,
            imageUrl
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};
