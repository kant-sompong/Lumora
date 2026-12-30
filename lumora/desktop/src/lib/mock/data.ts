export interface MockTitle {
  id: string;
  title: string;
  year: number;
  rating: number;
  runtime: string;
  genres: string[];
  overview: string;
  trailerUrl: string;
}

// Mock data only. No network calls in Phase 1.
export const mockTitles: MockTitle[] = [
  {
    id: 'dune-part-two',
    title: 'Dune: Part Two',
    year: 2024,
    rating: 8.5,
    runtime: '2h 46m',
    genres: ['Sci-Fi', 'Adventure'],
    overview: 'Paul Atreides unites with the Fremen while facing the future he sees.',
    trailerUrl: 'mock://trailer/dune-part-two'
  },
  {
    id: 'arrival',
    title: 'Arrival',
    year: 2016,
    rating: 7.9,
    runtime: '1h 56m',
    genres: ['Sci-Fi', 'Drama'],
    overview: 'A linguist works with the military to speak with visitors.',
    trailerUrl: 'mock://trailer/arrival'
  },
  {
    id: 'blade-runner-2049',
    title: 'Blade Runner 2049',
    year: 2017,
    rating: 8.0,
    runtime: '2h 44m',
    genres: ['Sci-Fi', 'Mystery'],
    overview: 'A new blade runner finds a secret that can change the world.',
    trailerUrl: 'mock://trailer/blade-runner-2049'
  },
  {
    id: 'spirited-away',
    title: 'Spirited Away',
    year: 2001,
    rating: 8.6,
    runtime: '2h 5m',
    genres: ['Animation', 'Fantasy'],
    overview: 'A young girl enters a world of spirits and must free her parents.',
    trailerUrl: 'mock://trailer/spirited-away'
  },
  {
    id: 'the-batman',
    title: 'The Batman',
    year: 2022,
    rating: 7.8,
    runtime: '2h 56m',
    genres: ['Action', 'Crime'],
    overview: 'Batman follows a trail of clues left by a serial killer.',
    trailerUrl: 'mock://trailer/the-batman'
  },
  {
    id: 'past-lives',
    title: 'Past Lives',
    year: 2023,
    rating: 7.8,
    runtime: '1h 45m',
    genres: ['Romance', 'Drama'],
    overview: 'Two childhood friends meet again after twenty years.',
    trailerUrl: 'mock://trailer/past-lives'
  },
  {
    id: 'everything-everywhere',
    title: 'Everything Everywhere All at Once',
    year: 2022,
    rating: 7.8,
    runtime: '2h 19m',
    genres: ['Sci-Fi', 'Comedy'],
    overview: 'A laundromat owner discovers she must save parallel worlds.',
    trailerUrl: 'mock://trailer/everything-everywhere'
  },
  {
    id: 'coco',
    title: 'Coco',
    year: 2017,
    rating: 8.4,
    runtime: '1h 45m',
    genres: ['Animation', 'Family'],
    overview: 'A boy travels to the Land of the Dead to find his family.',
    trailerUrl: 'mock://trailer/coco'
  }
];

export const mockCalendar = [
  { id: 'cal-1', title: 'Dune: Part Two', date: 'Mon, Jan 4', label: 'In watchlist' },
  { id: 'cal-2', title: 'Arrival', date: 'Thu, Jan 7', label: 'Rewatch' },
  { id: 'cal-3', title: 'Spirited Away', date: 'Sat, Jan 9', label: 'Movie night' },
  { id: 'cal-4', title: 'Past Lives', date: 'Tue, Jan 12', label: 'In watchlist' }
];
