const API_KEY = '4508f585ee3a25bf2f1f552fc26b488d';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_URL = 'https://image.tmdb.org/t/p/w500';

let moviesData = [];
let allMovies = [];
let visibleMovies = 6;
let searching = false;

document.addEventListener("DOMContentLoaded", () => {
    fetchMovies();
    document.getElementById('show-more').addEventListener('click', showMoreMovies);
    document.getElementById('search').addEventListener('input', searchMovies);
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', confirmFormSubmission);
    }
});

async function fetchMovies() {
    try {
        const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);
        const data = await res.json();
        moviesData = data.results;
        allMovies = [...moviesData]; // Store all movies for restoring after search
        displayMovies();
    } catch (error) {
        console.error('Error fetching movies:', error);
    }
}

function displayMovies() {
    const movieContainer = document.getElementById('movies');
    movieContainer.innerHTML = '';
    moviesData.slice(0, visibleMovies).forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie');
        if (searching) {
            movieElement.classList.add('small-movie'); // Add small size class during search
        }
        movieElement.innerHTML = `
            <img src="${IMAGE_URL}${movie.poster_path}" alt="${movie.title}">
            <h2>${movie.title}</h2>
            <p>${movie.overview.substring(0, 100)}...</p>
            <button onclick="fetchTrailer(${movie.id})">Watch Trailer</button>
            <a href="https://www.google.com/search?q=${movie.title}+watch+online" target="_blank" class="watch-link">Watch Full Movie</a>
            <div id="trailer-${movie.id}" class="trailer"></div>
        `;
        movieContainer.appendChild(movieElement);
    });
}

function showMoreMovies() {
    visibleMovies += 6;
    displayMovies();
}

async function fetchTrailer(movieId) {
    try {
        const res = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`);
        const data = await res.json();
        const trailer = data.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');
        if (trailer) {
            document.getElementById(`trailer-${movieId}`).innerHTML = `
                <iframe width="100%" height="200" src="https://www.youtube.com/embed/${trailer.key}" frameborder="0" allowfullscreen></iframe>
            `;
        }
    } catch (error) {
        console.error('Error fetching trailer:', error);
    }
}

function searchMovies() {
    const query = document.getElementById('search').value.toLowerCase();
    if (query.length > 0) {
        searching = true;
        moviesData = allMovies.filter(movie => movie.title.toLowerCase().includes(query));
    } else {
        searching = false;
        moviesData = [...allMovies]; // Restore all movies
    }
    visibleMovies = moviesData.length;
    displayMovies();
}

function confirmFormSubmission(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    if (confirm('Are you sure you want to submit this form?')) {
        alert(`Message received, ${name}!`);
        event.target.submit();
    } else {
        alert('Form submission canceled.');
    }
}
