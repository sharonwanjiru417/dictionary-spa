// API base URL
const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// DOM Elements
const searchForm           = document.getElementById('search-form');
const searchInput          = document.getElementById('search-input');
const errorMessage         = document.getElementById('error-message');
const results              = document.getElementById('results');
const wordTitle            = document.getElementById('word-title');
const phonetic             = document.getElementById('phonetic');
const audioPlayer          = document.getElementById('audio-player');
const definitionsContainer = document.getElementById('definitions-container');
const synonymsContainer    = document.getElementById('synonyms-container');
const synonymsList         = document.getElementById('synonyms-list');
const sourceLink           = document.getElementById('source-link');

// Fetch word data from API
async function fetchWord(word) {
  const response = await fetch(`${API_URL}${word}`);
  if (!response.ok) throw new Error(`Word "${word}" not found. Please try another word.`);
  return response.json();
}

// Display results on the page
function displayResults(data) {
  const entry = data[0];

  // Clear previous results
  definitionsContainer.innerHTML = '';
  synonymsContainer.classList.add('hidden');

  // Word and phonetic
  wordTitle.textContent = entry.word;
  phonetic.textContent  = entry.phonetic || '';

  // Audio pronunciation
  const audioUrl = entry.phonetics?.find(p => p.audio)?.audio;
  if (audioUrl) {
    audioPlayer.src = audioUrl;
    audioPlayer.classList.remove('hidden');
  } else {
    audioPlayer.classList.add('hidden');
  }

  // Definitions
  entry.meanings.forEach(meaning => {
    const card = document.createElement('div');
    card.classList.add('definition-card');

    const pos = document.createElement('p');
    pos.classList.add('part-of-speech');
    pos.textContent = meaning.partOfSpeech;
    card.appendChild(pos);

    meaning.definitions.slice(0, 3).forEach(def => {
      const defText = document.createElement('p');
      defText.classList.add('definition-text');
      defText.textContent = `• ${def.definition}`;
      card.appendChild(defText);

      if (def.example) {
        const example = document.createElement('p');
        example.classList.add('example-text');
        example.textContent = `"${def.example}"`;
        card.appendChild(example);
      }
    });

    // Synonyms
    if (meaning.synonyms?.length > 0) {
      synonymsContainer.classList.remove('hidden');
      synonymsList.textContent = meaning.synonyms.slice(0, 8).join(', ');
    }

    definitionsContainer.appendChild(card);
  });

  // Source
  if (entry.sourceUrls?.length > 0) {
    sourceLink.innerHTML = `Source: <a href="${entry.sourceUrls[0]}" target="_blank">${entry.sourceUrls[0]}</a>`;
  }

  // Show results, hide error
  results.classList.remove('hidden');
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
  results.classList.add('hidden');
}

// Form submit event
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const word = searchInput.value.trim();

  if (!word) {
    showError('Please enter a word to search.');
    return;
  }

  // Clear input
  searchInput.value = '';

  try {
    const data = await fetchWord(word);
    displayResults(data);
  } catch (error) {
    showError(error.message);
  }
});