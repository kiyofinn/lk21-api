import cheerio from 'cheerio';
import { AxiosResponse } from 'axios';

/**
 * Scrape social profile asynchronously
 * @param {AxiosResponse} AxiosResponse
 * @returns {Promise.<string>} profile image url
 */
export const scrapeSocialProfile = async (
    res: AxiosResponse
): Promise<string> => {
    const $: cheerio.Root = cheerio.load(res.data);

    // Most social media sites use OpenGraph
    let imageUrl = $('meta[property="og:image"]').attr('content');

    // Fallback for twitter if og:image is missing (though usually it's there)
    if (!imageUrl) {
        imageUrl = $('meta[name="twitter:image"]').attr('content');
    }

    return imageUrl || '';
};
