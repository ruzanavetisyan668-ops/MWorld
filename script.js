const tracks = [
  {
    id: 0,
    title: "Beat It",
    artist: "Michael Jackson",
    album: "Thriller",
    audioUrl: "music/song1.mp3",
    color: "linear-gradient(135deg, #4a2820, #201311)"
  },
  {
    id: 1,
    title: "Thriller",
    artist: "Michael Jackson",
    album: "Thriller",
    audioUrl: "music/song2.mp3",
    color: "linear-gradient(135deg, #203a43, #0f2027)"
  },
  {
    id: 2,
    title: "Hello",
    artist: "Adele",
    album: "25",
    audioUrl: "music/song3.mp3",
    color: "linear-gradient(135deg, #3a3d20, #191b0e)"
  },
  {
    id: 3,
    title: "Skyfall",
    artist: "Adele",
    album: "Skyfall",
    audioUrl: "music/song4.mp3",
    color: "linear-gradient(135deg, #3e2043, #1a0e1c)"
  },
  {
    id: 4,
    title: "Rolling in the Deep",
    artist: "Adele",
    album: "21",
    audioUrl: "music/song5.mp3",
    color: "linear-gradient(135deg, #433320, #1c140e)"
  },
  {
    id: 5,
    title: "Someone Like You",
    artist: "Adele",
    album: "21",
    audioUrl: "music/song6.mp3",
    color: "linear-gradient(135deg, #1f2a44, #0d121f)"
  },
  {
    id: 6,
    title: "Die With A Smile",
    artist: "Lady Gaga, Bruno Mars",
    album: "Die With A Smile",
    audioUrl: "music/song7.mp3",
    color: "linear-gradient(135deg, #441f28, #1f0d11)"
  },
  {
    id: 7,
    title: "Empire State Of Mind",
    artist: "JAY-Z ft. Alicia Keys",
    album: "The Blueprint 3",
    audioUrl: "music/song8.mp3",
    color: "linear-gradient(135deg, #28441f, #111f0d)"
  },
  {
    id: 8,
    title: "Love The Way You Lie",
    artist: "Eminem ft. Rihanna",
    album: "Recovery",
    audioUrl: "music/song9.mp3",
    color: "linear-gradient(135deg, #443c1f, #1f1b0d)"
  },
  {
    id: 9,
    title: "I Will Always Love You",
    artist: "Whitney Houston",
    album: "The Bodyguard",
    audioUrl: "music/song10.mp3",
    color: "linear-gradient(135deg, #1f4442, #0d1f1e)"
  }
];

let currentTrackIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

let myLibraryIds = JSON.parse(localStorage.getItem('myLibraryTrackIds')) || [];

const audio = new Audio();
const durationsCache = {};

const tracksContainer = document.getElementById('tracksContainer');
const playerBar = document.getElementById('playerBar');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const likeBtn = document.getElementById('likeBtn');

const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');
const playerThumb = document.getElementById('playerThumb');

const progress = document.getElementById('progress');
const volume = document.getElementById('volume');
const timeNow = document.getElementById('timeNow');
const timeEnd = document.getElementById('timeEnd');
const searchInput = document.getElementById('searchInput');

function formatTime(seconds) {
  if (isNaN(seconds) || seconds === Infinity) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function updateSliderFill(slider) {
  if (!slider) return;
  const pct = slider.value;
  slider.style.setProperty('--fill', pct + '%');
}

function saveLibraryToStorage() {
  localStorage.setItem('myLibraryTrackIds', JSON.stringify(myLibraryIds));
}

function renderTrackRows(tracksToRender = tracks) {
  if (!tracksContainer) return;
  tracksContainer.innerHTML = '';

  if (tracksToRender.length === 0) {
    tracksContainer.innerHTML = '<p style="color: var(--text-faint); padding: 16px; font-size: 14px;">Ոչինչ չի գտնվել</p>';
    return;
  }

  tracksToRender.forEach((track, idx) => {
    const isLiked = myLibraryIds.includes(track.id);
    const cachedDuration = durationsCache[track.id] ? formatTime(durationsCache[track.id]) : '--:--';

    const row = document.createElement('div');
    row.className = `track-row ${track.id === currentTrackIndex ? 'is-active' : ''}`;
    row.setAttribute('data-id', track.id);

    row.innerHTML = `
      <span class="idx">${String(idx + 1).padStart(2, '0')}</span>
      <div class="thumb" style="background: ${track.color};"></div>
      <div class="meta">
        <div class="t-title">${track.title}</div>
        <div class="t-artist">${track.artist}</div>
      </div>
      <span class="album">${track.album}</span>
      <span class="duration">${cachedDuration}</span>
      <button class="row-like-btn ${isLiked ? 'active' : ''}" title="${isLiked ? 'Հեռացնել գրադարանից' : 'Ավելացնել գրադարանում'}">
        <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </button>
    `;

    row.addEventListener('click', (e) => {
      if (e.target.closest('.row-like-btn')) return; 
      loadAndPlayTrack(track.id);
    });

    // Toggle Library button
    const rowLikeBtn = row.querySelector('.row-like-btn');
    rowLikeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLibraryTrack(track.id);
    });

    tracksContainer.appendChild(row);
  });
}

function toggleLibraryTrack(trackId) {
  const index = myLibraryIds.indexOf(trackId);
  if (index > -1) {
    myLibraryIds.splice(index, 1);
  } else {
    myLibraryIds.push(trackId);
  }
  saveLibraryToStorage();
  
  if (trackId === currentTrackIndex) {
    updatePlayerLikeState();
  }

  filterAndRenderTracks();
}

function updatePlayerLikeState() {
  if (!likeBtn) return;
  const isLiked = myLibraryIds.includes(currentTrackIndex);
  likeBtn.classList.toggle('active', isLiked);
}

function filterAndRenderTracks() {
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  const filtered = tracks.filter(t => 
    t.title.toLowerCase().includes(query) || 
    t.artist.toLowerCase().includes(query) ||
    t.album.toLowerCase().includes(query)
  );

  renderTrackRows(filtered);
}

if (searchInput) {
  searchInput.addEventListener('input', filterAndRenderTracks);
}

const libraryMenuLink = document.querySelector('a[href="#library"]');
if (libraryMenuLink) {
  libraryMenuLink.addEventListener('click', (e) => {
    e.preventDefault();
    const libraryTracks = tracks.filter(t => myLibraryIds.includes(t.id));
    renderTrackRows(libraryTracks);
  });
}

const homeMenuLink = document.querySelector('a[href="#home"]');
if (homeMenuLink) {
  homeMenuLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (searchInput) searchInput.value = '';
    renderTrackRows(tracks);
  });
}

function loadTrack(index) {
  currentTrackIndex = index;
  const track = tracks[currentTrackIndex];

  audio.src = track.audioUrl;
  if (playerTitle) playerTitle.textContent = track.title;
  if (playerArtist) playerArtist.textContent = track.artist;
  if (playerThumb) playerThumb.style.background = track.color;

  updatePlayerLikeState();

  document.querySelectorAll('.track-row').forEach(row => {
    const rowId = parseInt(row.getAttribute('data-id'), 10);
    row.classList.toggle('is-active', rowId === currentTrackIndex);
  });

  if (progress) {
    progress.value = 0;
    updateSliderFill(progress);
  }
  if (timeNow) timeNow.textContent = "0:00";
  if (timeEnd) timeEnd.textContent = "0:00";
}

function loadAndPlayTrack(index) {
  loadTrack(index);
  playTrack();
}

function playTrack() {
  audio.play()
    .then(() => {
      isPlaying = true;
      renderPlayState();
    })
    .catch(err => {
      console.warn("Աուդիոյի նվագարկման խափանում:", err);
      isPlaying = false;
      renderPlayState();
    });
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  renderPlayState();
}

function togglePlay() {
  isPlaying ? pauseTrack() : playTrack();
}

function renderPlayState() {
  if (playPauseBtn) {
    playPauseBtn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>'
      : '<svg class="icon-play" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5v15l13-7.5-13-7.5z"/></svg>';
  }
  if (playerBar) {
    playerBar.classList.toggle('is-playing', isPlaying);
  }
}

function nextTrack() {
  if (isShuffle) {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * tracks.length);
    } while (newIndex === currentTrackIndex && tracks.length > 1);
    currentTrackIndex = newIndex;
  } else {
    currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
  }
  loadAndPlayTrack(currentTrackIndex);
}

function prevTrack() {
  currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
  loadAndPlayTrack(currentTrackIndex);
}

function initCardEvents() {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => {
    const trackId = parseInt(card.getAttribute('data-track-id'), 10);
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isNaN(trackId) && trackId < tracks.length) {
        loadAndPlayTrack(trackId);
      }
    });
  });
}

function preloadTrackDurations() {
  tracks.forEach(track => {
    const tempAudio = new Audio();
    tempAudio.src = track.audioUrl;
    tempAudio.addEventListener('loadedmetadata', () => {
      durationsCache[track.id] = tempAudio.duration;
      const durationElem = document.querySelector(`.track-row[data-id="${track.id}"] .duration`);
      if (durationElem) {
        durationElem.textContent = formatTime(tempAudio.duration);
      }
    });
  });
}

if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlay);
if (nextBtn) nextBtn.addEventListener('click', nextTrack);
if (prevBtn) prevBtn.addEventListener('click', prevTrack);

if (likeBtn) {
  likeBtn.addEventListener('click', () => {
    toggleLibraryTrack(currentTrackIndex);
  });
}

if (shuffleBtn) {
  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
  });
}

if (repeatBtn) {
  repeatBtn.addEventListener('click', () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
  });
}

audio.addEventListener('timeupdate', () => {
  if (audio.duration && progress) {
    const pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    updateSliderFill(progress);
    if (timeNow) timeNow.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener('loadedmetadata', () => {
  if (timeEnd) timeEnd.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  isRepeat ? playTrack() : nextTrack();
});

if (progress) {
  progress.addEventListener('input', () => {
    if (audio.duration) {
      audio.currentTime = (progress.value / 100) * audio.duration;
    }
    updateSliderFill(progress);
  });
}

if (volume) {
  volume.addEventListener('input', () => {
    audio.volume = volume.value / 100;
    updateSliderFill(volume);
  });
}

document.addEventListener('keydown', (e) => {
  if (document.activeElement === searchInput) return;

  if (e.code === 'Space') {
    e.preventDefault();
    togglePlay();
  } else if (e.code === 'ArrowRight') {
    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
  } else if (e.code === 'ArrowLeft') {
    audio.currentTime = Math.max(0, audio.currentTime - 5);
  }
});

renderTrackRows();
initCardEvents();
loadTrack(0);
preloadTrackDurations();

if (volume) {
  audio.volume = volume.value / 100;
  updateSliderFill(volume);
}