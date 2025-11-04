import { getPosterUrl, getBackdropUrl } from './api.js';

export function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card cursor-pointer fade-in';
    card.setAttribute('data-movie-id', movie.id);
    
    card.innerHTML = `
        <div class="relative overflow-hidden rounded-lg">
            <img 
                src="${getPosterUrl(movie.poster_path)}" 
                alt="${movie.title}"
                class="w-full h-auto object-cover"
                loading="lazy"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 flex items-end p-4">
                <div>
                    <h3 class="text-white font-bold text-sm mb-1">${movie.title}</h3>
                    <div class="flex items-center space-x-2 text-xs">
                        <span class="text-orange-400 font-semibold">${movie.vote_average?.toFixed(1) || 'N/A'}/10</span>
                        <span class="text-gray-300">${movie.release_date?.split('-')[0] || ''}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => {
        window.navigateTo(`/movie/${movie.id}`);
    });
    
    return card;
}

export function createCarousel(title, movies, id) {
    const section = document.createElement('section');
    section.className = 'mb-12 fade-in';
    section.id = id;
    
    const moviesHtml = movies.map(movie => {
        return `
            <div class="movie-card min-w-[200px] cursor-pointer" data-movie-id="${movie.id}">
                <div class="relative overflow-hidden rounded-lg">
                    <img 
                        src="${getPosterUrl(movie.poster_path, 'w342')}" 
                        alt="${movie.title}"
                        class="w-full h-auto object-cover"
                        loading="lazy"
                    >
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 flex items-end p-3">
                        <div class="w-full">
                            <h3 class="text-white font-bold text-sm mb-1 truncate">${movie.title}</h3>
                            <div class="flex items-center space-x-2 text-xs">
                                <span class="text-orange-400 font-semibold">${movie.vote_average?.toFixed(1) || 'N/A'}/10</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    section.innerHTML = `
        <div class="container mx-auto px-4">
            <h2 class="text-2xl font-bold mb-4">${title}</h2>
            <div class="carousel-container flex space-x-4 overflow-x-auto pb-4">
                ${moviesHtml}
            </div>
        </div>
    `;
    
    // Add click event listeners
    section.querySelectorAll('[data-movie-id]').forEach(card => {
        card.addEventListener('click', () => {
            const movieId = card.getAttribute('data-movie-id');
            window.navigateTo(`/movie/${movieId}`);
        });
    });
    
    return section;
}

export function createHero(movies) {
    const hero = document.createElement('section');
    hero.className = 'relative h-[70vh] mb-12 fade-in';
    hero.id = 'home';
    
    const slidesHtml = movies.map((movie, index) => {
        const backdropUrl = getBackdropUrl(movie.backdrop_path, 'original');
        const isActive = index === 0 ? 'opacity-100' : 'opacity-0';
        
        return `
            <div class="hero-slide absolute inset-0 transition-opacity duration-1000 ${isActive}" data-slide-index="${index}">
                <div class="absolute inset-0">
                    <img 
                        src="${backdropUrl}" 
                        alt="${movie.title}"
                        class="w-full h-full object-cover"
                    >
                    <div class="hero-gradient absolute inset-0"></div>
                </div>
                <div class="relative container mx-auto px-4 h-full flex items-center">
                    <div class="max-w-2xl">
                        <h1 class="text-5xl md:text-7xl font-bold mb-4">${movie.title}</h1>
                        <div class="flex items-center space-x-4 mb-4">
                            <span class="rating-badge text-lg">${movie.vote_average?.toFixed(1)}/10</span>
                            <span class="text-gray-300">${movie.release_date?.split('-')[0]}</span>
                            <span class="text-gray-300">${movie.runtime ? `${movie.runtime} min` : ''}</span>
                        </div>
                        <p class="text-lg mb-6 line-clamp-3">${movie.overview}</p>
                        <div class="flex space-x-4">
                            <button data-movie-link="${movie.id}" class="btn-primary hero-play-btn">
                                Reproducir
                            </button>
                            <button data-movie-link="${movie.id}" class="btn-secondary hero-info-btn">
                                Más Información
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    const dotsHtml = movies.map((_, index) => {
        const isActive = index === 0 ? 'bg-primary' : 'bg-gray-400';
        return `<button class="hero-dot w-3 h-3 rounded-full ${isActive} transition-all duration-300" data-dot-index="${index}"></button>`;
    }).join('');
    
    hero.innerHTML = `
        ${slidesHtml}
        <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
            ${dotsHtml}
        </div>
    `;
    
    let currentSlide = 0;
    const slides = hero.querySelectorAll('.hero-slide');
    const dots = hero.querySelectorAll('.hero-dot');
    let autoplayInterval;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            if (i === index) {
                slide.classList.remove('opacity-0');
                slide.classList.add('opacity-100');
            } else {
                slide.classList.remove('opacity-100');
                slide.classList.add('opacity-0');
            }
        });
        
        dots.forEach((dot, i) => {
            if (i === index) {
                dot.classList.remove('bg-gray-400');
                dot.classList.add('bg-primary');
            } else {
                dot.classList.remove('bg-primary');
                dot.classList.add('bg-gray-400');
            }
        });
        
        currentSlide = index;
    }
    
    function nextSlide() {
        const next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }
    
    function startAutoplay() {
        autoplayInterval = setInterval(nextSlide, 6000);
    }
    
    function stopAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
        }
    }
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            stopAutoplay();
            showSlide(index);
            startAutoplay();
        });
    });
    
    hero.addEventListener('mouseenter', stopAutoplay);
    hero.addEventListener('mouseleave', startAutoplay);
    
    startAutoplay();
    
    hero.querySelectorAll('[data-movie-link]').forEach(btn => {
        btn.addEventListener('click', () => {
            const movieId = btn.getAttribute('data-movie-link');
            window.navigateTo(`/movie/${movieId}`);
        });
    });
    
    return hero;
}

export function createMovieDetail(movie) {
    const container = document.createElement('div');
    container.className = 'fade-in';
    
    const backdropUrl = getBackdropUrl(movie.backdrop_path, 'original');
    const director = movie.credits?.crew?.find(person => person.job === 'Director')?.name || 'Desconocido';
    const cast = movie.credits?.cast?.slice(0, 5).map(actor => actor.name).join(', ') || 'No disponible';
    const genres = movie.genres?.map(g => g.name).join(', ') || 'No disponible';
    const imdbId = movie.external_ids?.imdb_id;
    
    const playerHtml = imdbId 
        ? `<div class="relative">
            <div id="iframe-loader" class="absolute inset-0 bg-transparent rounded-lg flex items-center justify-center z-10">
                <div class="text-center">
                    <div class="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
                    <p class="mt-4 text-lg text-gray-300">Cargando reproductor...</p>
                </div>
            </div>
            <iframe id="movie-iframe" sandbox = "allow-forms allow-pointer-lock allow-same-origin allow-scripts allow-top-navigation"
                src="https://verhdlink.cam/movie/${imdbId}" 
                class="w-full aspect-video rounded-lg"
                allowfullscreen
                allow="autoplay; encrypted-media"
                onload="document.getElementById('iframe-loader').style.display='none'"
           ></iframe>
           </div>`
        : `<div class="w-full aspect-video bg-gray-800 rounded-lg flex items-center justify-center">
            <p class="text-gray-400">Reproductor no disponible para esta película</p>
           </div>`;
    
    container.innerHTML = `
        <div class="movie-detail-backdrop" style="background-image: url('${backdropUrl}')">
            <div class="relative container mx-auto px-4 h-full flex items-end pb-8">
                <div>
                    <h1 class="text-5xl font-bold mb-2">${movie.title}</h1>
                    <div class="flex items-center space-x-4 text-lg">
                        <span class="rating-badge">${movie.vote_average?.toFixed(1)}/10</span>
                        <span>${movie.release_date?.split('-')[0]}</span>
                        <span>${movie.runtime} min</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="container mx-auto px-4 py-8">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div class="lg:col-span-2">
                    <div class="mb-8">
                        ${playerHtml}
                    </div>
                    
                    <h2 class="text-2xl font-bold mb-4">Sinopsis</h2>
                    <p class="text-gray-300 mb-6">${movie.overview || 'No hay sinopsis disponible.'}</p>
                </div>
                
                <div>
                    <div class="bg-gray-900 rounded-lg p-6">
                        <h3 class="text-xl font-bold mb-4">Detalles</h3>
                        <div class="space-y-3">
                            <div>
                                <p class="text-gray-400 text-sm">Director</p>
                                <p class="font-semibold">${director}</p>
                            </div>
                            <div>
                                <p class="text-gray-400 text-sm">Reparto</p>
                                <p class="font-semibold">${cast}</p>
                            </div>
                            <div>
                                <p class="text-gray-400 text-sm">Géneros</p>
                                <p class="font-semibold">${genres}</p>
                            </div>
                            <div>
                                <p class="text-gray-400 text-sm">Fecha de Estreno</p>
                                <p class="font-semibold">${movie.release_date || 'No disponible'}</p>
                            </div>
                        </div>
                        <button onclick="history.back()" class="w-full mt-6 btn-secondary">
                            ← Volver
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="recommendations" class="mt-12">
                <!-- Recommendations will be loaded here -->
            </div>
        </div>
    `;
    
    return container;
}

export function createSearchResults(query, movies, totalPages, currentPage) {
    const container = document.createElement('div');
    container.className = 'container mx-auto px-4 py-8 fade-in';
    
    const moviesHtml = movies.map(movie => {
        return `
            <div class="movie-card cursor-pointer" data-movie-id="${movie.id}">
                <div class="relative overflow-hidden rounded-lg">
                    <img 
                        src="${getPosterUrl(movie.poster_path)}" 
                        alt="${movie.title}"
                        class="w-full h-auto object-cover"
                        loading="lazy"
                    >
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 flex items-end p-4">
                        <div>
                            <h3 class="text-white font-bold text-sm mb-1">${movie.title}</h3>
                            <div class="flex items-center space-x-2 text-xs">
                                <span class="text-orange-400 font-semibold">${movie.vote_average?.toFixed(1) || 'N/A'}/10</span>
                                <span class="text-gray-300">${movie.release_date?.split('-')[0] || ''}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    const paginationHtml = totalPages > 1 ? `
        <div class="flex justify-center items-center space-x-4 mt-8">
            <button 
                onclick="searchMovies(${currentPage - 1})"
                class="btn-secondary px-4 py-2 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}"
                ${currentPage === 1 ? 'disabled' : ''}
            >
                ← Anterior
            </button>
            <span class="text-gray-300">Página ${currentPage} de ${totalPages}</span>
            <button 
                onclick="searchMovies(${currentPage + 1})"
                class="btn-secondary px-4 py-2 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}"
                ${currentPage === totalPages ? 'disabled' : ''}
            >
                Siguiente →
            </button>
        </div>
    ` : '';
    
    container.innerHTML = `
        <h1 class="text-3xl font-bold mb-6">Resultados para "${query}"</h1>
        ${movies.length > 0 
            ? `<div class="movie-grid">${moviesHtml}</div>${paginationHtml}`
            : '<p class="text-gray-400 text-center py-12">No se encontraron películas.</p>'
        }
    `;
    
    // Add click event listeners to movie cards
    container.querySelectorAll('[data-movie-id]').forEach(card => {
        card.addEventListener('click', () => {
            const movieId = card.getAttribute('data-movie-id');
            window.navigateTo(`/movie/${movieId}`);
        });
    });
    
    return container;
}

export function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

export function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

export function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container mx-auto px-4 py-20 text-center">
            <h1 class="text-4xl font-bold mb-4">😕 Oops!</h1>
            <p class="text-xl text-gray-400 mb-6">${message}</p>
            <button onclick="navigateTo('/')" class="btn-primary">
                Volver al inicio
            </button>
        </div>
    `;
}

// ========== SERIES COMPONENTS ==========

export function createSeriesCard(series) {
    const card = document.createElement('div');
    card.className = 'movie-card cursor-pointer fade-in';
    card.setAttribute('data-series-id', series.id);
    
    card.innerHTML = `
        <div class="relative overflow-hidden rounded-lg">
            <img 
                src="${series.poster || 'https://via.placeholder.com/300x450?text=Sin+Portada'}" 
                alt="${series.title}"
                class="w-full h-auto object-cover"
                loading="lazy"
            >
            <div class="absolute top-2 right-2 bg-primary px-2 py-1 rounded text-xs font-bold">
                ${series.latestEpisode}
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 flex items-end p-4">
                <div>
                    <h3 class="text-white font-bold text-sm mb-1">${series.title}</h3>
                    <div class="flex items-center space-x-2 text-xs">
                        <span class="text-orange-400 font-semibold">${series.rating}/10</span>
                        <span class="text-gray-300">${series.year}</span>
                    </div>
                    <div class="mt-2 text-xs text-gray-400">${series.language}</div>
                </div>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => {
        window.navigateTo(`/series/${series.id}`);
    });
    
    return card;
}

export function createSeriesGrid(series, page = 1, totalPages = 1) {
    const container = document.createElement('div');
    container.className = 'container mx-auto px-4 py-8';
    
    const seriesCards = series.map(s => {
        return `
            <div class="movie-card cursor-pointer" data-series-id="${s.id}">
                <div class="relative overflow-hidden rounded-lg">
                    <img 
                        src="${s.poster || 'https://via.placeholder.com/300x450?text=Sin+Portada'}" 
                        alt="${s.title}"
                        class="w-full h-auto object-cover"
                        loading="lazy"
                    >
                    <div class="absolute top-2 right-2 bg-primary px-2 py-1 rounded text-xs font-bold">
                        ${s.latestEpisode}
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 flex items-end p-4">
                        <div>
                            <h3 class="text-white font-bold text-sm mb-1">${s.title}</h3>
                            <div class="flex items-center space-x-2 text-xs">
                                <span class="text-orange-400 font-semibold">${s.rating}/10</span>
                                <span class="text-gray-300">${s.year}</span>
                            </div>
                            <div class="mt-2 text-xs text-gray-400">${s.language}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    const paginationHtml = totalPages > 1 ? `
        <div class="flex justify-center items-center space-x-4 mt-8">
            ${page > 1 ? `<button onclick="window.navigateTo('/series?page=${page - 1}')" class="btn-secondary">Anterior</button>` : ''}
            <span class="text-gray-400">Página ${page} de ${totalPages}</span>
            ${page < totalPages ? `<button onclick="window.navigateTo('/series?page=${page + 1}')" class="btn-primary">Siguiente</button>` : ''}
        </div>
    ` : '';
    
    container.innerHTML = `
        <h1 class="text-4xl font-bold mb-8">Series</h1>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            ${seriesCards}
        </div>
        ${paginationHtml}
    `;
    
    // Add click events
    container.querySelectorAll('[data-series-id]').forEach(card => {
        card.addEventListener('click', () => {
            const seriesId = card.getAttribute('data-series-id');
            window.navigateTo(`/series/${seriesId}`);
        });
    });
    
    return container;
}

export function createSeriesDetail(series) {
    const container = document.createElement('div');
    container.className = 'fade-in';
    
    const seasonsHtml = series.seasons && series.seasons.length > 0 ? series.seasons.map(season => {
        const episodesHtml = season.episodes.map(episode => {
            const embedsHtml = episode.embeds.map((embed, i) => {
                return `<button class="px-3 py-1 bg-gray-700 hover:bg-primary rounded text-sm transition" onclick="loadEmbed('${embed.url}')">${embed.server}</button>`;
            }).join('');
            
            return `
                <div class="border border-gray-700 rounded-lg p-4 hover:border-primary transition">
                    <div class="flex justify-between items-center mb-2">
                        <h4 class="font-semibold">${episode.episodeCode} - ${episode.title}</h4>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        ${embedsHtml}
                    </div>
                </div>
            `;
        }).join('');
        
        return `
            <div class="mb-6">
                <h3 class="text-2xl font-bold mb-4">Temporada ${season.season}</h3>
                <div class="space-y-3">
                    ${episodesHtml}
                </div>
            </div>
        `;
    }).join('') : '<p class="text-gray-400">No hay episodios disponibles</p>';
    
    const castHtml = series.cast && series.cast.length > 0 ? 
        series.cast.slice(0, 5).map(actor => `<span class="text-gray-300">${actor}</span>`).join(', ') : 
        'No disponible';
    
    container.innerHTML = `
        <div class="container mx-auto px-4 py-8">
            <button onclick="window.history.back()" class="btn-secondary mb-6">
                ← Volver
            </button>
            
            <div class="grid md:grid-cols-3 gap-8 mb-8">
                <div class="md:col-span-1">
                    <img src="${series.poster || 'https://via.placeholder.com/300x450?text=Sin+Portada'}" alt="${series.title}" class="w-full rounded-lg shadow-lg">
                </div>
                <div class="md:col-span-2">
                    <h1 class="text-4xl font-bold mb-4">${series.title}</h1>
                    <div class="flex items-center space-x-4 mb-4">
                        <span class="rating-badge text-xl">${series.rating}/10</span>
                        <span class="text-gray-300 text-lg">${series.year || ''}</span>
                    </div>
                    <p class="text-lg text-gray-300 mb-6">${series.synopsis || 'Sin sinopsis disponible'}</p>
                    <div class="space-y-2">
                        ${series.director ? `<p><span class="text-gray-500">Director:</span> <span class="text-white">${series.director}</span></p>` : ''}
                        <p><span class="text-gray-500">Reparto:</span> ${castHtml}</p>
                    </div>
                </div>
            </div>
            
            <div id="player-container" class="mb-8 hidden">
                <div class="aspect-video bg-black rounded-lg overflow-hidden relative">
                    <div id="loading-spinner" class="absolute inset-0 flex items-center justify-center bg-black">
                        <div class="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
                    </div>
                    <iframe id="series-player" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            
            <div class="bg-gray-900 rounded-lg p-6">
                <h2 class="text-3xl font-bold mb-6">Episodios</h2>
                ${seasonsHtml}
            </div>
        </div>
    `;
    
    return container;
}

// Global function to load embed
window.loadEmbed = function(url) {
    const playerContainer = document.getElementById('player-container');
    const iframe = document.getElementById('series-player');
    const spinner = document.getElementById('loading-spinner');
    
    playerContainer.classList.remove('hidden');
    spinner.classList.remove('hidden');
    
    iframe.src = url;
    
    iframe.onload = () => {
        spinner.classList.add('hidden');
    };
    
    // Scroll to player
    playerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
