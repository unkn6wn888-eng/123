// API para scrapear series de RePelisHD desde el navegador (client-side)

const REPELISHD_BASE = 'https://repelishd.city';
const SERIES_URL = `${REPELISHD_BASE}/pelicula/?genere=9&language=Castellano&sorting=news_read`;

// Usar nuestro propio proxy backend
async function fetchWithProxy(url) {
    const proxyUrl = `/api/scrape?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const html = await response.text();
    return html;
}

// Parsear HTML en el navegador
function parseHTML(html) {
    const parser = new DOMParser();
    return parser.parseFromString(html, 'text/html');
}

// Scrapear listado de series
export async function scrapeSeriesList(page = 1) {
    try {
        const url = page === 1 
            ? SERIES_URL 
            : `${REPELISHD_BASE}/pelicula/page/${page}/?genere=9&language=Castellano&sorting=news_read`;
        console.log('Scrapeando series de:', url);
        
        const html = await fetchWithProxy(url);
        const doc = parseHTML(html);
        
        const series = [];
        const articles = doc.querySelectorAll('article.item.movies');
        
        articles.forEach(article => {
            const titleElem = article.querySelector('.data h3 a');
            const title = titleElem?.textContent.trim();
            const link = titleElem?.getAttribute('href');
            
            const year = article.querySelector('.data span')?.textContent.trim();
            const poster = article.querySelector('.poster img')?.getAttribute('src');
            const rating = article.querySelector('.rating')?.textContent.replace('★', '').trim();
            const latestEpisode = article.querySelector('.quality')?.textContent.trim();
            
            // Extraer ID de la URL
            const id = link?.match(/\/(\d+)-/)?.[1];
            
            if (title && link && id) {
                series.push({
                    id,
                    title,
                    year: year || '',
                    link: link.startsWith('http') ? link : REPELISHD_BASE + link,
                    poster: poster ? (poster.startsWith('http') ? poster : REPELISHD_BASE + poster) : null,
                    rating: rating || 'N/A',
                    latestEpisode: latestEpisode || '',
                    language: 'Castellano'
                });
            }
        });
        
        console.log(`✅ ${series.length} series encontradas en página ${page}`);
        return series;
        
    } catch (error) {
        console.error('Error scrapeando series:', error);
        throw error;
    }
}

// Scrapear detalles de una serie específica
export async function scrapeSeriesDetail(seriesUrl) {
    try {
        console.log('Scrapeando detalles de:', seriesUrl);
        
        const html = await fetchWithProxy(seriesUrl);
        const doc = parseHTML(html);
        
        // Extraer información básica
        const title = doc.querySelector('h1.entry-title')?.textContent.trim() || '';
        const synopsis = doc.querySelector('.wp-content.sinopxs')?.textContent.trim() || 
                        doc.querySelector('.sinopxs p')?.textContent.trim() || '';
        
        const imdbRating = doc.querySelector('#repimdb strong')?.textContent.trim() || 'N/A';
        
        // Director
        let director = '';
        const directorFields = doc.querySelectorAll('.custom_fields');
        directorFields.forEach(field => {
            if (field.textContent.includes('Director')) {
                director = field.querySelector('.name a')?.textContent.trim() || '';
            }
        });
        
        // Reparto
        const cast = [];
        const starsHeader = Array.from(doc.querySelectorAll('h2')).find(h => h.textContent.includes('Stars'));
        if (starsHeader) {
            const nameDiv = starsHeader.nextElementSibling;
            if (nameDiv && nameDiv.classList.contains('name')) {
                const actors = nameDiv.querySelectorAll('a');
                actors.forEach(a => cast.push(a.textContent.trim()));
            }
        }
        
        // Extraer temporadas y episodios
        const seasons = [];
        const seasonTabs = doc.querySelectorAll('.tt_season ul li a');
        
        seasonTabs.forEach(tab => {
            const seasonText = tab.textContent.trim();
            const seasonId = tab.getAttribute('href')?.replace('#', '');
            const seasonNumber = parseInt(seasonText);
            
            if (seasonId && seasonNumber) {
                const episodes = [];
                
                // Buscar el contenedor de episodios
                const seasonContent = doc.querySelector(`#${seasonId}`);
                if (seasonContent) {
                    // Los episodios son <a> directos con data-link
                    const episodeLinks = seasonContent.querySelectorAll('a[data-link]');
                    
                    episodeLinks.forEach(epLink => {
                        const epNumber = epLink.textContent.trim();
                        const epTitle = epLink.getAttribute('data-title') || `Episode ${epNumber}`;
                        const epNum = epLink.getAttribute('data-num') || `${seasonNumber}x${epNumber}`;
                        const embedUrl = epLink.getAttribute('data-link');
                        
                        if (embedUrl && epNumber) {
                            episodes.push({
                                number: epNumber,
                                title: epTitle,
                                episodeCode: epNum,
                                embeds: [{
                                    server: 'Supervideo',
                                    url: embedUrl
                                }]
                            });
                        }
                    });
                }
                
                if (episodes.length > 0) {
                    seasons.push({
                        season: seasonNumber,
                        episodes
                    });
                }
            }
        });
        
        console.log(`✅ ${title}: ${seasons.length} temporadas, ${seasons.reduce((sum, s) => sum + s.episodes.length, 0)} episodios`);
        
        return {
            title,
            synopsis,
            rating: imdbRating,
            director,
            cast,
            seasons
        };
        
    } catch (error) {
        console.error('Error scrapeando detalles:', error);
        throw error;
    }
}

// Función para obtener el número total de páginas (opcional)
export async function getTotalPages() {
    try {
        const html = await fetchWithProxy(SERIES_URL);
        const doc = parseHTML(html);
        
        // Buscar paginación
        const pagination = doc.querySelector('.pagination');
        if (!pagination) return 14; // Valor por defecto si no se encuentra
        
        const pageLinks = pagination.querySelectorAll('a');
        let maxPage = 1;
        
        pageLinks.forEach(link => {
            const pageNum = parseInt(link.textContent.trim());
            if (!isNaN(pageNum) && pageNum > maxPage) {
                maxPage = pageNum;
            }
        });
        
        return maxPage || 14;
    } catch (error) {
        console.error('Error obteniendo total de páginas:', error);
        return 14; // Valor por defecto
    }
}
