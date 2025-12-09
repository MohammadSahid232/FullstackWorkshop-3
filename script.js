const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];
// Render Movies
function renderMovies(movies) {
    movieListDiv.innerHTML = '';
    if (movies.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found.</p>';
        return;
    }

    movies.forEach((movie, index) => {
        const div = document.createElement('div');
        div.className = 'movie-item';
        div.innerHTML = `
            <p><strong>${index + 1}. ${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button class="edit-btn" data-id="${movie.id}" data-title="${movie.title}" data-year="${movie.year}" data-genre="${movie.genre}">Edit</button>
            <button class="delete-btn" data-id="${movie.id}">Delete</button>
        `;
        movieListDiv.appendChild(div);
    });
}
// Fetch Movies
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(movies => {
            allMovies = movies.sort((a, b) => a.id - b.id); // Sort by numeric ID
            renderMovies(allMovies);
        })
        .catch(err => console.error(err));
}

// Initial fetch
fetchMovies();
// Search Movies

searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const filtered = allMovies.filter(m => 
        m.title.toLowerCase().includes(term) || 
        m.genre.toLowerCase().includes(term)
    );
    renderMovies(filtered);
});
// Add Movie
form.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const genre = document.getElementById('genre').value.trim();
    const year = parseInt(document.getElementById('year').value);

    if (!title || !year) return;

    const newMovie = { title, genre, year }; // Let json-server create numeric ID

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
    .then(res => res.json())
    .then(() => {
        form.reset();
        fetchMovies(); // Refresh list immediately
    })
    .catch(err => console.error(err));
});

// Edit Movie
function editMovie(id, title, year, genre) {
    const newTitle = prompt('New Title:', title);
    const newYear = prompt('New Year:', year);
    const newGenre = prompt('New Genre:', genre);

    if (!newTitle || !newYear || !newGenre) return;

    const updatedMovie = { 
        title: newTitle.trim(), 
        year: parseInt(newYear), 
        genre: newGenre.trim() 
    };

    fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovie)
    })
    .then(res => res.json())
    .then(() => fetchMovies())
    .catch(err => console.error(err));
}
// Delete Movie
function deleteMovie(id) {
    fetch(`${API_URL}/${id}`, { method: 'DELETE' })
        .then(res => {
            if (!res.ok) throw new Error('Delete failed');
            fetchMovies(); // Refresh list after deletion
        })
        .catch(err => console.error(err));
}

// Event Delegation
movieListDiv.addEventListener('click', e => {
    if (e.target.classList.contains('edit-btn')) {
        const { id, title, year, genre } = e.target.dataset;
        editMovie(id, title, year, genre);
    }

    if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        if (confirm('Are you sure you want to delete this movie?')) {
            deleteMovie(id);
        }
    }
});
