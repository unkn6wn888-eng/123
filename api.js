import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_BASE_URL } from './config.js';

async function tmdbFetch(endpoint, params = {}) {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', TMDB_API_KEY);
    
    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(url.toString(), { signal: controller.signal });
        
        if (!response.ok) {
            throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('TMDB API timeout');
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}

export async function searchMovies(query, page = 1) {
    const data = await tmdbFetch('/search/movie', {
        query,
        page: page.toString(),
        language: 'es-ES'
    });
    
    return {
        results: data.results,
        total_pages: data.total_pages,
        total_results: data.total_results
    };
}

export async function getTrendingMovies(timeWindow = 'week') {
    const data = await tmdbFetch(`/trending/movie/${timeWindow}`, {
        language: 'es-ES'
    });
    
    return data.results;
}

export async function getPopularMovies(page = 1) {
    const data = await tmdbFetch('/movie/popular', {
        page: page.toString(),
        language: 'es-ES'
    });
    
    return data.results;
}

export async function getTopRatedMovies(page = 1) {
    const data = await tmdbFetch('/movie/top_rated', {
        page: page.toString(),
        language: 'es-ES'
    });
    
    return data.results;
}

export async function getNowPlayingMovies(page = 1) {
    const data = await tmdbFetch('/movie/now_playing', {
        page: page.toString(),
        language: 'es-ES'
    });
    
    return data.results;
}

export async function getMovieDetails(movieId) {
    const data = await tmdbFetch(`/movie/${movieId}`, {
        language: 'es-ES',
        append_to_response: 'credits,external_ids'
    });
    
    return data;
}

export async function getMovieRecommendations(movieId) {
    const data = await tmdbFetch(`/movie/${movieId}/recommendations`, {
        language: 'es-ES'
    });
    
    return data.results;
}

export async function getMoviesByGenre(genreId, page = 1) {
    const data = await tmdbFetch('/discover/movie', {
        with_genres: genreId.toString(),
        page: page.toString(),
        language: 'es-ES',
        sort_by: 'popularity.desc'
    });
    
    return data.results;
}

export async function getMoviesByYear(year, page = 1) {
    const data = await tmdbFetch('/discover/movie', {
        primary_release_year: year.toString(),
        page: page.toString(),
        language: 'es-ES',
        sort_by: 'popularity.desc'
    });
    
    return data.results;
}

export function getPosterUrl(path, size = 'w500') {
    if (!path) return 'https://via.placeholder.com/500x750?text=No+Poster';
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function getBackdropUrl(path, size = 'w1280') {
    if (!path) return 'https://via.placeholder.com/1280x720?text=No+Backdrop';
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}
