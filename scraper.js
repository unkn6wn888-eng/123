// Scraper para generar datos estáticos de series de RePelisHD
// Este script se ejecuta MANUALMENTE para generar archivos JSON
// Uso: node scraper.js

import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs/promises';

const BASE_URL = 'https://repelishd.city';
const SERIES_URL = `${BASE_URL}/pelicula/?genere=9&language=Castellano&sorting=news_read`;

// Función para hacer delay entre requests
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Scraper de listado de series
async function scrapeSeriesList(maxPages = 3) {
    console.log('🎬 Iniciando scraping de series...\n');
    const allSeries = [];
    
    for (let page = 1; page <= maxPages; page++) {
        try {
            console.log(`📄 Scrapeando página ${page}...`);
            const url = page === 1 ? SERIES_URL : `${SERIES_URL}&page=${page}`;
            
            const { data } = await axios.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });
            
            const $ = cheerio.load(data);
            
            // Extraer series de la página
            $('article.item.movies').each((i, elem) => {
                const $elem = $(elem);
                
                // Extraer datos
                const title = $elem.find('.data h3 a').text().trim();
                const year = $elem.find('.data span').text().trim();
                const link = $elem.find('.data h3 a').attr('href');
                const posterPath = $elem.find('.poster img').attr('src');
                const rating = $elem.find('.rating').text().replace('★', '').trim();
                const seasonEpisode = $elem.find('.quality').text().trim();
                
                // Extraer ID de la URL
                const id = link ? link.match(/\/(\d+)-/)?.[1] : null;
                
                if (title && link && id) {
                    // Corregir la URL (link ya incluye /)
                    const fullLink = link.startsWith('http') ? link : (link.startsWith('/') ? BASE_URL + link : BASE_URL + '/' + link);
                    const fullPoster = posterPath ? (posterPath.startsWith('http') ? posterPath : (posterPath.startsWith('/') ? BASE_URL + posterPath : BASE_URL + '/' + posterPath)) : null;
                    
                    allSeries.push({
                        id,
                        title,
                        year,
                        link: fullLink,
                        poster: fullPoster,
                        rating: rating || 'N/A',
                        latestEpisode: seasonEpisode || '',
                        language: 'Castellano'
                    });
                }
            });
            
            console.log(`✅ Página ${page}: ${$('article.item.movies').length} series encontradas`);
            
            // Delay entre páginas para no sobrecargar el servidor
            if (page < maxPages) {
                await delay(2000);
            }
            
        } catch (error) {
            console.error(`❌ Error en página ${page}:`, error.message);
        }
    }
    
    console.log(`\n✨ Total de series scrapeadas: ${allSeries.length}\n`);
    return allSeries;
}

// Scraper de detalles de una serie
async function scrapeSeriesDetail(seriesUrl, seriesId) {
    try {
        console.log(`  📥 Scrapeando detalles de serie ${seriesId}...`);
        
        const { data } = await axios.get(seriesUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        const $ = cheerio.load(data);
        
        // Extraer información básica
        const title = $('h1.entry-title').text().trim();
        const synopsis = $('.wp-content.sinopxs').text().trim() || $('.sinopxs p').text().trim();
        const imdbRating = $('#repimdb strong').first().text().trim();
        const director = $('.custom_fields:contains("Director")').find('.name a').text().trim();
        const cast = [];
        
        $('h2:contains("Stars")').next('.name').find('a').each((i, elem) => {
            cast.push($(elem).text().trim());
        });
        
        // Extraer temporadas y episodios
        const seasons = [];
        
        $('.nav.nav-tabs li a').each((i, elem) => {
            const seasonText = $(elem).text().trim();
            const seasonId = $(elem).attr('href')?.replace('#', '');
            const seasonNumber = seasonText.match(/\d+/)?.[0];
            
            if (seasonId && seasonNumber) {
                const episodes = [];
                
                // Buscar episodios de esta temporada
                $(`#${seasonId} ul li`).each((j, episodeElem) => {
                    const $ep = $(episodeElem);
                    const epLink = $ep.find('a').first();
                    const epNumber = epLink.text().trim();
                    const epTitle = epLink.attr('data-title') || `Episode ${epNumber}`;
                    const epNum = epLink.attr('data-num') || `${seasonNumber}x${epNumber}`;
                    
                    // Extraer embeds/mirrors
                    const embeds = [];
                    $ep.find('.mirrors a').each((k, mirrorElem) => {
                        const $mirror = $(mirrorElem);
                        const embedUrl = $mirror.attr('data-link');
                        const serverName = $mirror.text().trim();
                        
                        if (embedUrl) {
                            embeds.push({
                                server: serverName,
                                url: embedUrl
                            });
                        }
                    });
                    
                    // Si no hay mirrors, usar el link principal
                    if (embeds.length === 0) {
                        const mainLink = epLink.attr('data-link');
                        if (mainLink) {
                            embeds.push({
                                server: 'Default',
                                url: mainLink
                            });
                        }
                    }
                    
                    if (embeds.length > 0) {
                        episodes.push({
                            number: epNumber,
                            title: epTitle,
                            episodeCode: epNum,
                            embeds
                        });
                    }
                });
                
                if (episodes.length > 0) {
                    seasons.push({
                        season: parseInt(seasonNumber),
                        episodes
                    });
                }
            }
        });
        
        console.log(`  ✅ ${seasons.length} temporadas, ${seasons.reduce((sum, s) => sum + s.episodes.length, 0)} episodios totales`);
        
        return {
            id: seriesId,
            title,
            synopsis,
            rating: imdbRating || 'N/A',
            director,
            cast,
            seasons
        };
        
    } catch (error) {
        console.error(`  ❌ Error scrapeando serie ${seriesId}:`, error.message);
        return null;
    }
}

// Función principal
async function main() {
    console.log('='.repeat(60));
    console.log('  SCRAPER DE SERIES - RePelisHD');
    console.log('='.repeat(60));
    console.log('\n');
    
    // 1. Scrapear listado de series (primeras 3 páginas)
    const seriesList = await scrapeSeriesList(3);
    
    // Guardar listado de series
    await fs.writeFile(
        'data/series.json',
        JSON.stringify(seriesList, null, 2),
        'utf-8'
    );
    console.log('💾 Guardado: data/series.json\n');
    
    // 2. Scrapear detalles de las primeras 10 series (como ejemplo)
    console.log('📺 Scrapeando detalles de series (primeras 10)...\n');
    const seriesDetails = {};
    const seriesToScrape = seriesList.slice(0, 10);
    
    for (let i = 0; i < seriesToScrape.length; i++) {
        const series = seriesToScrape[i];
        const detail = await scrapeSeriesDetail(series.link, series.id);
        
        if (detail) {
            seriesDetails[series.id] = detail;
        }
        
        // Delay entre cada serie para no sobrecargar
        if (i < seriesToScrape.length - 1) {
            await delay(3000);
        }
    }
    
    // Guardar detalles de series
    await fs.writeFile(
        'data/series-details.json',
        JSON.stringify(seriesDetails, null, 2),
        'utf-8'
    );
    console.log('\n💾 Guardado: data/series-details.json\n');
    
    console.log('='.repeat(60));
    console.log('  ✨ SCRAPING COMPLETADO ✨');
    console.log('='.repeat(60));
    console.log(`\n📊 Estadísticas:`);
    console.log(`   - Series en listado: ${seriesList.length}`);
    console.log(`   - Series con detalles: ${Object.keys(seriesDetails).length}`);
    console.log('\n');
}

// Ejecutar
main().catch(console.error);
