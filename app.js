import * as API from './api.js';
import * as Components from './components.js';
import * as SeriesAPI from './series-api.js';

// Router state
let currentPage = 1;
let currentQuery = '';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupRouter();
    setupSearch();
    setupScrollHeader();
    handleRoute();
});

// Navigation function (exposed globally)
window.navigateTo = (path) => {
    window.history.pushState({}, '', path);
    handleRoute();
};

// Router setup
function setupRouter() {
    window.addEventListener('popstate', handleRoute);
}

async function handleRoute() {
    const path = window.location.pathname;
    const app = document.getElementById('app');
    
    Components.showLoading();
    
    try {
        if (path === '/' || path === '/index.html') {
            await renderHome();
        } else if (path.startsWith('/movie/')) {
            const movieId = path.split('/')[2];
            await renderMovieDetail(movieId);
        } else if (path === '/series' || path === '/series/') {
            const params = new URLSearchParams(window.location.search);
            const page = parseInt(params.get('page') || '1');
            await renderSeriesList(page);
        } else if (path.startsWith('/series/')) {
            const seriesId = path.split('/')[2];
            await renderSeriesDetail(seriesId);
        } else if (path.startsWith('/search')) {
            const params = new URLSearchParams(window.location.search);
            const query = params.get('q');
            const page = parseInt(params.get('page') || '1');
            await renderSearch(query, page);
        } else {
            Components.showError('Página no encontrada');
        }
    } catch (error) {
        console.error('Error rendering page:', error);
        Components.showError('😕 Oops!\nContacta con m8 la web esta coocked 💀');
    } finally {
        Components.hideLoading();
    }
    
    // Scroll to top
    window.scrollTo(0, 0);
}

async function renderHome() {
    const app = document.getElementById('app');
    app.innerHTML = '';
    
    try {
        // Load all data in parallel
        const [trending, popular, topRated, nowPlaying, action, comedy, horror, drama, year2024, year2025] = await Promise.all([
            API.getTrendingMovies(),
            API.getPopularMovies(),
            API.getTopRatedMovies(),
            API.getNowPlayingMovies(),
            API.getMoviesByGenre(28),
            API.getMoviesByGenre(35),
            API.getMoviesByGenre(27),
            API.getMoviesByGenre(18),
            API.getMoviesByYear(2024),
            API.getMoviesByYear(2025)
        ]);
        
        // Get multiple hero movies for the slider (top 5 trending with full details)
        const heroMovieIds = trending.slice(0, 5).map(m => m.id);
        const heroMovies = await Promise.all(
            heroMovieIds.map(id => API.getMovieDetails(id))
        );
        
        // Create and append hero slider
        app.appendChild(Components.createHero(heroMovies));
        
        // Create and append carousels
        app.appendChild(Components.createCarousel('Tendencias', trending, 'trending'));
        app.appendChild(Components.createCarousel('En Cines Ahora', nowPlaying, 'now-playing'));
        app.appendChild(Components.createCarousel('Popular en m8flix', popular, 'popular'));
        app.appendChild(Components.createCarousel('Mejor Valoradas', topRated, 'top-rated'));
        app.appendChild(Components.createCarousel('Acción', action, 'action'));
        app.appendChild(Components.createCarousel('Comedia', comedy, 'comedy'));
        app.appendChild(Components.createCarousel('Terror', horror, 'horror'));
        app.appendChild(Components.createCarousel('Drama', drama, 'drama'));
        app.appendChild(Components.createCarousel('Películas de 2024', year2024, 'year-2024'));
        app.appendChild(Components.createCarousel('Estrenos 2025', year2025, 'year-2025'));
        
    } catch (error) {
        console.error('Error loading home:', error);
        Components.showError('😕 Oops!\nContacta con m8 la web esta coocked 💀');
    }
}

async function renderMovieDetail(movieId) {
    const app = document.getElementById('app');
    app.innerHTML = '';
    
    try {
        const movie = await API.getMovieDetails(movieId);
        app.appendChild(Components.createMovieDetail(movie));
        
        // Load recommendations
        const recommendations = await API.getMovieRecommendations(movieId);
        if (recommendations.length > 0) {
            const recSection = Components.createCarousel('Recomendaciones', recommendations, 'recommendations-carousel');
            document.getElementById('recommendations').appendChild(recSection);
        }
    } catch (error) {
        console.error('Error loading movie:', error);
        Components.showError('😕 Oops!\nContacta con m8 la web esta coocked 💀');
    }
}

async function renderSearch(query, page = 1) {
    const app = document.getElementById('app');
    app.innerHTML = '';
    
    if (!query) {
        navigateTo('/');
        return;
    }
    
    try {
        const { results, total_pages } = await API.searchMovies(query, page);
        app.appendChild(Components.createSearchResults(query, results, total_pages, page));
    } catch (error) {
        console.error('Error searching:', error);
        Components.showError('😕 Oops!\nContacta con m8 la web esta coocked 💀');
    }
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            window.searchMovies();
        }
    });
}

window.searchMovies = (page = 1) => {
    const query = document.getElementById('searchInput').value.trim();
    if (query) {
        currentQuery = query;
        currentPage = page;
        navigateTo(`/search?q=${encodeURIComponent(query)}&page=${page}`);
    }
};

// Header scroll effect
function setupScrollHeader() {
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }
    });
}

// Navigate to section - goes home if not on home page, otherwise scrolls
window.navigateToSection = (sectionId) => {
    const currentPath = window.location.pathname;
    
    // If not on home page, navigate to home first
    if (currentPath !== '/' && currentPath !== '/index.html') {
        window.navigateTo('/');
        // Wait for page load, then scroll to section
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                const headerHeight = 80;
                const elementPosition = section.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }, 300);
    } else {
        // Already on home page, just scroll
        const section = document.getElementById(sectionId);
        if (section) {
            const headerHeight = 80;
            const elementPosition = section.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
};

// ========== SERIES FUNCTIONS ==========

async function renderSeriesList(page = 1) {
    const app = document.getElementById('app');
    app.innerHTML = '';
    
    try {
        console.log(`🔍 Scrapeando series de RePelisHD - Página ${page}...`);
        
        // Scrapear series en tiempo real desde RePelisHD
        const series = await SeriesAPI.scrapeSeriesList(page);
        
        // Obtener total de páginas (asumimos 14 como máximo)
        const totalPages = 14;
        
        app.appendChild(Components.createSeriesGrid(series, page, totalPages));
    } catch (error) {
        console.error('Error scrapeando series:', error);
        Components.showError('Error al cargar las series. Por favor, intenta de nuevo.');
    }
}

async function renderSeriesDetail(seriesId) {
    const app = document.getElementById('app');
    app.innerHTML = '';
    
    try {
        console.log(`🔍 Scrapeando detalles de serie ${seriesId}...`);
        
        // Primero scrapear la lista para obtener la URL de la serie
        const seriesList = await SeriesAPI.scrapeSeriesList(1);
        let basicInfo = seriesList.find(s => s.id === seriesId);
        
        // Si no está en página 1, buscar en más páginas
        if (!basicInfo) {
            console.log('Serie no encontrada en página 1, buscando en más páginas...');
            for (let page = 2; page <= 3; page++) {
                const moreSeries = await SeriesAPI.scrapeSeriesList(page);
                basicInfo = moreSeries.find(s => s.id === seriesId);
                if (basicInfo) break;
            }
        }
        
        if (!basicInfo) {
            Components.showError('Serie no encontrada');
            return;
        }
        
        // Scrapear detalles completos de la serie
        const detailInfo = await SeriesAPI.scrapeSeriesDetail(basicInfo.link);
        
        // Combinar información básica y detallada
        const series = {
            id: seriesId,
            ...basicInfo,
            ...detailInfo,
            // Asegurar que usamos el título de la info básica si el detallado está vacío
            title: detailInfo.title || basicInfo.title
        };
        
        app.appendChild(Components.createSeriesDetail(series));
    } catch (error) {
        console.error('Error scrapeando serie:', error);
        Components.showError('Error al cargar los detalles de la serie. Por favor, intenta de nuevo.');
    }
}
