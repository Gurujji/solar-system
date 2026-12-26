/**
 * Accurate astronomical data for the Cosmic Zoom ("Observable Universe") mode.
 * logScale is log10(diameter in light-years) of the view window.
 *
 * Reference conversions:
 *   1 AU  ≈ 1.581e-5 ly  (log10 ≈ -4.80)
 *   100 AU ≈ 1.581e-3 ly (log10 ≈ -2.80)
 *   1 ly  = 1            (log10 = 0.00)
 *   1 kly = 1e3 ly       (log10 = 3.00)
 *   1 Mly = 1e6 ly       (log10 = 6.00)
 *   1 Gly = 1e9 ly       (log10 = 9.00)
 *   93 Gly (Observable Universe diameter) ≈ 10^10.97 ly
 */

export const UNIVERSE_MIN_LOG = -3.8; // ~10 AU (Solar System)
export const UNIVERSE_MAX_LOG = 11.1; // ~126 Gly (shows entire 93 Gly sphere with margin)

export const COSMIC_TIERS = [
  {
    id: 'solar',
    name: 'Solar System',
    shortLabel: 'Solar',
    logScale: -2.4, // ~250 AU
    spanLabel: '~250 AU',
    description: 'The Sun, planets, Asteroid Belt, Kuiper Belt, and Voyager 1.',
  },
  {
    id: 'oort',
    name: 'Oort Cloud',
    shortLabel: 'Oort',
    logScale: 0.15, // ~1.4 ly
    spanLabel: '~1.4 ly',
    description: 'A vast spherical shell of icy comets enveloping our Solar System.',
  },
  {
    id: 'local-stars',
    name: 'Nearby Stars',
    shortLabel: 'Stars',
    logScale: 1.55, // ~35 ly
    spanLabel: '~35 ly',
    description: 'Our closest stellar neighbors across the Local Interstellar Cloud.',
  },
  {
    id: 'milky-way',
    name: 'Milky Way',
    shortLabel: 'Galaxy',
    logScale: 5.15, // ~141 kly
    spanLabel: '~140 kly',
    description: 'A barred spiral galaxy hosting 100–400 billion stars and our Solar System.',
  },
  {
    id: 'local-group',
    name: 'Local Group',
    shortLabel: 'Local Grp',
    logScale: 6.72, // ~5.2 Mly
    spanLabel: '~5 Mly',
    description: 'Over 80 galaxies gravitationally bound around the Milky Way and Andromeda.',
  },
  {
    id: 'laniakea',
    name: 'Cosmic Web',
    shortLabel: 'Laniakea',
    logScale: 8.75, // ~560 Mly
    spanLabel: '~560 Mly',
    description: 'Superclusters, galaxy filaments, and immense cosmic voids shaping spacetime.',
  },
  {
    id: 'observable',
    name: 'Observable Universe',
    shortLabel: 'Universe',
    logScale: 11.02, // ~105 Gly
    spanLabel: '~93 Gly',
    description: 'Everything whose light has reached Earth since the Big Bang 13.8 billion years ago.',
  },
];

/**
 * Landmarks rendered on the cosmic map.
 * Coordinates (x, y) are in light-years relative to Earth/Sun (0, 0).
 * minLog / maxLog control smooth fade-in / fade-out visibility.
 */
export const COSMIC_LANDMARKS = [
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    type: 'Interstellar Spacecraft',
    x: 0.0018,
    y: -0.0019,
    minLog: -3.8,
    maxLog: -1.1,
    color: '#67e8f9',
    radius: 4.5,
    kind: 'probe',
    tagline: 'Humanity’s farthest emissary, now cruising through interstellar space.',
    description:
      'Launched in 1977, Voyager 1 crossed the heliopause in August 2012 and continues transmitting measurements from beyond the Sun’s protective magnetic bubble. Its radio signals take over 22 hours to reach Earth.',
    metrics: {
      distance: '166 AU (~23 light-hours)',
      size: '3.7 m dish',
      age: 'Launched Sep 1977',
      speed: '17 km/s (61,200 km/h)',
    },
    facts: [
      'Carries the Golden Record with music, greetings in 55 languages, and Earth’s sounds.',
      'It will take roughly 300 years to reach the inner edge of the Oort Cloud.',
      'Its plutonium power source will keep instruments alive until the mid-to-late 2020s.',
    ],
  },
  {
    id: 'oort-cloud',
    name: 'Oort Cloud',
    type: 'Spherical Comet Reservoir',
    x: 0.0,
    y: 0.72,
    minLog: -1.3,
    maxLog: 0.9,
    color: '#7dd3fc',
    radius: 5,
    kind: 'region',
    tagline: 'The icy outer frontier where long-period comets are born.',
    description:
      'Surrounding the Solar System from roughly 2,000 AU out to 100,000 AU (nearly halfway to Proxima Centauri), the Oort Cloud contains trillions of icy bodies loosely bound by the Sun’s gravity.',
    metrics: {
      distance: '2,000 – 100,000 AU',
      size: '~1.6 ly radius',
      age: '4.6 billion years',
      speed: 'Weakly bound (~0.1 km/s)',
    },
    facts: [
      'Passing stars occasionally nudge icy objects inward, creating brilliant comets.',
      'Even at its outer edge, objects are millions of kilometers apart on average.',
      'Marks the true gravitational boundary of the Solar System.',
    ],
  },
  {
    id: 'proxima',
    name: 'Alpha Centauri',
    type: 'Triple Star System',
    x: -2.8,
    y: 3.1,
    minLog: 0.4,
    maxLog: 2.8,
    color: '#fde68a',
    radius: 5.5,
    kind: 'star',
    tagline: 'The closest star system to Earth, home to a rocky exoplanet.',
    description:
      'Alpha Centauri consists of two Sun-like stars (A and B) plus the red dwarf Proxima Centauri, located just 4.24 light-years away. Proxima b orbits inside its host star’s habitable zone.',
    metrics: {
      distance: '4.24 ly (Proxima)',
      size: '3 stars',
      age: '~4.85 billion years',
      speed: '22 km/s approach',
    },
    facts: [
      'Light takes 4.24 years to travel from Proxima Centauri to Earth.',
      'With current spacecraft speeds, a journey there would take ~70,000 years.',
      'Appears as the third brightest star in Earth’s night sky (from the Southern Hemisphere).',
    ],
  },
  {
    id: 'barnard',
    name: "Barnard's Star",
    type: 'Red Dwarf Star',
    x: 4.8,
    y: -3.5,
    minLog: 0.5,
    maxLog: 2.6,
    color: '#fb923c',
    radius: 4.0,
    kind: 'star',
    tagline: 'The fastest-moving star across Earth’s sky.',
    description:
      'A tiny, ancient red dwarf nearly 6 light-years away, Barnard’s Star has the highest proper motion of any known star, shifting noticeably against background stars over a single human lifetime.',
    metrics: {
      distance: '5.96 ly',
      size: '0.19 × Sun radius',
      age: '~10 billion years',
      speed: '142 km/s relative',
    },
    facts: [
      'Only about 14% the mass of our Sun and far dimmer.',
      'Will pass within ~3.8 light-years of Earth around the year 11,800 CE.',
      'Its slow-burning hydrogen supply could last trillions of years.',
    ],
  },
  {
    id: 'sirius',
    name: 'Sirius',
    type: 'Binary Star System',
    x: 6.4,
    y: 5.7,
    minLog: 0.5,
    maxLog: 2.8,
    color: '#bfdbfe',
    radius: 6.2,
    kind: 'star',
    tagline: 'The brightest star in Earth’s night sky.',
    description:
      'Known as the Dog Star, Sirius A is a blazing blue-white star twice as massive as the Sun and 25 times as luminous, paired with Sirius B — an ultra-dense white dwarf remnant.',
    metrics: {
      distance: '8.60 ly',
      size: '1.71 × Sun radius',
      age: '~240 million years',
      speed: '5.5 km/s approach',
    },
    facts: [
      'Ancient Egyptians used Sirius’s helical rising to predict the annual Nile flood.',
      'Sirius B packs a Sun’s mass into a sphere roughly the size of Earth.',
      'Gradually getting closer to our Solar System over the next 60,000 years.',
    ],
  },
  {
    id: 'epsilon-eridani',
    name: 'Epsilon Eridani',
    type: 'Young K-Type Star',
    x: -8.9,
    y: -5.5,
    minLog: 0.7,
    maxLog: 2.8,
    color: '#fdba74',
    radius: 4.4,
    kind: 'star',
    tagline: 'A youthful cousin of our Sun ringed by asteroid and dust belts.',
    description:
      'At under a billion years old, Epsilon Eridani offers a glimpse of what our own Solar System looked like in its turbulent infancy, complete with debris disks and a Jupiter-like planet.',
    metrics: {
      distance: '10.5 ly',
      size: '0.74 × Sun radius',
      age: '~400–800 million yrs',
      speed: '16 km/s receding',
    },
    facts: [
      'One of the closest known stars confirmed to host an exoplanet.',
      'Surrounded by two rocky asteroid belts and an outer icy Kuiper-like disk.',
      'A frequent setting in classic science fiction.',
    ],
  },
  {
    id: 'vega',
    name: 'Vega',
    type: 'A-Type Main-Sequence Star',
    x: -16.2,
    y: -14.8,
    minLog: 1.0,
    maxLog: 3.1,
    color: '#e0f2fe',
    radius: 5.5,
    kind: 'star',
    tagline: 'A fast-spinning sapphire star that served as our north star 14,000 years ago.',
    description:
      'Vega spins so rapidly (every 12.5 hours) that its equator bulges outward by nearly 20%. It is the historical benchmark for zero magnitude on the astronomical brightness scale.',
    metrics: {
      distance: '25.0 ly',
      size: '2.36 × Sun radius',
      age: '~455 million years',
      speed: '20 km/s approach',
    },
    facts: [
      'Because of Earth’s axial precession, Vega will become our North Star again around 13,727 CE.',
      'Roughly 40 times more luminous than our Sun.',
      'Surrounded by a glowing disk of cold dust and comets.',
    ],
  },
  {
    id: 'tau-ceti',
    name: 'Tau Ceti',
    type: 'Exoplanet System (4+ worlds)',
    x: -9.8,
    y: 6.8,
    minLog: 0.65,
    maxLog: 2.85,
    color: '#fde047',
    radius: 5.0,
    kind: 'exoplanet',
    tagline: 'One of the closest Sun-like stars, surrounded by rocky super-Earths and dust.',
    description:
      'Just 11.9 light-years away, Tau Ceti is a yellow G-type star very similar to our Sun, hosting at least four candidate rocky planets — two orbiting near its habitable zone — inside a massive dusty debris disk.',
    metrics: {
      distance: '11.9 ly',
      size: '4+ candidate planets',
      age: '~5.8 billion years',
      speed: '16.4 km/s approach',
    },
    facts: [
      'Tau Ceti e and f sit near the inner and outer edges of the habitable zone.',
      'Its debris disk contains roughly 10 times more dust and comets than our Kuiper Belt.',
      'Visible to the naked eye from Earth in the constellation Cetus.',
    ],
  },
  {
    id: 'luytens-star',
    name: "Luyten's Star",
    type: 'Exoplanet System (2+ worlds)',
    x: 11.2,
    y: 5.2,
    minLog: 0.7,
    maxLog: 2.85,
    color: '#fb923c',
    radius: 4.5,
    kind: 'exoplanet',
    tagline: 'A calm red dwarf hosting a temperate super-Earth just 12 light-years away.',
    description:
      'Luyten’s Star hosts Luyten b, a rocky planet about 2.9 times Earth’s mass that orbits squarely in the habitable zone, receiving almost the same amount of starlight as Earth.',
    metrics: {
      distance: '12.4 ly',
      size: '2 confirmed planets',
      age: '~8 billion years',
      speed: '18 km/s receding',
    },
    facts: [
      'Luyten b completes an entire year in just 18.6 Earth days.',
      'It was targeted by a 2017 interstellar radio message called Sónar Calling GJ273b.',
      'Located less than 1.2 light-years from Procyon.',
    ],
  },
  {
    id: 'teegardens-star',
    name: "Teegarden's Star",
    type: 'Exoplanet System (3 worlds)',
    x: -11.8,
    y: -7.1,
    minLog: 0.75,
    maxLog: 2.9,
    color: '#f87171',
    radius: 4.6,
    kind: 'exoplanet',
    tagline: 'Home to two of the most Earth-like worlds ever discovered.',
    description:
      'Discovered only in 2003 because it is so faint, this ultra-cool red dwarf hosts three small rocky planets. Teegarden’s Star b and c rank among the highest on the Earth Similarity Index.',
    metrics: {
      distance: '12.5 ly',
      size: '3 rocky planets',
      age: '~8 billion years',
      speed: '68 km/s receding',
    },
    facts: [
      'Teegarden’s Star b has an estimated surface temperature right around 28 °C (with an Earth-like atmosphere).',
      'Years on planet b and c last just 4.9 and 11.4 Earth days respectively.',
      'It is the 24th closest star system to our Sun.',
    ],
  },
  {
    id: 'gliese-667c',
    name: 'Gliese 667 C',
    type: 'Exoplanet System (3+ worlds)',
    x: 16.4,
    y: -16.9,
    minLog: 0.9,
    maxLog: 3.1,
    color: '#fca5a5',
    radius: 4.8,
    kind: 'exoplanet',
    tagline: 'A compact alien solar system orbiting inside a dramatic triple-star family.',
    description:
      'Part of a three-star system 23.6 light-years away, Gliese 667 C hosts several super-Earths including Gliese 667 Cc — a rocky world receiving 90% of the sunlight Earth does, with two bright companion suns in its sky.',
    metrics: {
      distance: '23.6 ly',
      size: '3+ super-Earths',
      age: '~2+ billion years',
      speed: '6.5 km/s receding',
    },
    facts: [
      'From the surface of Gliese 667 Cc, its two sister stars would shine like blazing moons.',
      'Planet c completes one orbit every 28.1 Earth days.',
      'One of the earliest nearby habitable-zone exoplanets ever found.',
    ],
  },
  {
    id: 'trappist-1',
    name: 'TRAPPIST-1',
    type: 'Exoplanet System (7 worlds)',
    x: 24.5,
    y: -19.2,
    minLog: 1.2,
    maxLog: 3.2,
    color: '#f87171',
    radius: 5.2,
    kind: 'exoplanet',
    tagline: 'Seven Earth-sized worlds packed tightly around a cool red dwarf.',
    description:
      'One of the most studied planetary systems beyond our own, TRAPPIST-1 hosts seven temperate rocky planets — three of which orbit firmly inside the habitable zone where liquid water could exist.',
    metrics: {
      distance: '40.7 ly',
      size: '7 rocky planets',
      age: '~7.6 billion years',
      speed: '52 km/s receding',
    },
    facts: [
      'All seven planets orbit closer to their star than Mercury orbits our Sun.',
      'From the surface of one planet, neighboring worlds would appear larger than our Moon.',
      'A prime target for atmospheric studies with the James Webb Space Telescope.',
    ],
  },
  {
    id: 'sagittarius-a',
    name: 'Sagittarius A*',
    type: 'Supermassive Black Hole',
    x: 0,
    y: 26600,
    minLog: 3.4,
    maxLog: 5.5,
    color: '#fbbf24',
    radius: 7,
    kind: 'blackhole',
    tagline: 'The gravitational titan at the blazing heart of the Milky Way.',
    description:
      'Packing 4.3 million times the mass of the Sun into a region smaller than Mercury’s orbit, Sagittarius A* anchors the galactic core. The Event Horizon Telescope captured its first direct shadow image in 2022.',
    metrics: {
      distance: '26,670 ly',
      size: '24M km event horizon',
      age: '~13+ billion years',
      speed: '4.3M × Solar mass',
    },
    facts: [
      'Stars like S2 whip past it at up to 7,600 km/s — 2.5% the speed of light.',
      'Appears relatively quiet compared to active quasars in distant galaxies.',
      'Directly photographed by a global network of radio telescopes in 2022.',
    ],
  },
  {
    id: 'milky-way',
    name: 'Milky Way',
    type: 'Barred Spiral Galaxy',
    x: 0,
    y: 26600,
    minLog: 5.5,
    maxLog: 7.4,
    color: '#93c5fd',
    radius: 8,
    kind: 'galaxy',
    tagline: 'Our home galaxy — a swirling island of hundreds of billions of stars.',
    description:
      'Spanning roughly 105,700 light-years across, the Milky Way is a grand barred spiral galaxy housing 100 to 400 billion stars and at least as many planets. Our Solar System sits on the inner edge of the Orion Spur.',
    metrics: {
      distance: '26,670 ly to core',
      size: '~105,700 ly diameter',
      age: '~13.6 billion years',
      speed: '230 km/s (Sun orbit)',
    },
    facts: [
      'It takes our Solar System ~230 million years to complete one galactic orbit (a cosmic year).',
      'Visible on dark nights as a luminous band arching across the sky.',
      'Will merge with the Andromeda Galaxy in about 4.5 billion years.',
    ],
  },
  {
    id: 'sagittarius-dwarf',
    name: 'Sagittarius Dwarf',
    type: 'Satellite Dwarf Galaxy',
    x: 42000,
    y: 48000,
    minLog: 4.6,
    maxLog: 6.4,
    color: '#c084fc',
    radius: 4.8,
    kind: 'dwarf-galaxy',
    tagline: 'A small galaxy currently being torn apart and absorbed by the Milky Way.',
    description:
      'Orbiting on a polar loop right through the outskirts of our galaxy, the Sagittarius Dwarf Elliptical Galaxy is our closest known neighboring galaxy — leaving gigantic ribbons of stripped stars arching across the sky.',
    metrics: {
      distance: '~65,000 ly',
      size: '~10,000 ly diameter',
      age: '~13 billion years',
      speed: '140 km/s',
    },
    facts: [
      'Has repeatedly plunged through the Milky Way’s disk over billions of years.',
      'Its tidal impacts may have helped trigger bursts of star formation — possibly even our Sun’s birth.',
      'Contains the bright globular cluster M54 at its core.',
    ],
  },
  {
    id: 'lmc',
    name: 'Large Magellanic Cloud',
    type: 'Satellite Dwarf Galaxy',
    x: -95000,
    y: 132000,
    minLog: 4.9,
    maxLog: 6.9,
    color: '#a5b4fc',
    radius: 5.8,
    kind: 'dwarf-galaxy',
    tagline: 'A luminous satellite galaxy orbiting right outside the Milky Way.',
    description:
      'The largest of the Milky Way’s active satellite galaxies, home to the Tarantula Nebula — the most vigorous star-forming region in the entire Local Group.',
    metrics: {
      distance: '163,000 ly',
      size: '~32,200 ly diameter',
      age: '~13 billion years',
      speed: '278 km/s',
    },
    facts: [
      'Easily visible to the naked eye from the Southern Hemisphere.',
      'Hosted Supernova 1987A, the closest observed supernova since the invention of the telescope.',
      'Contains roughly 20–30 billion stars.',
    ],
  },
  {
    id: 'smc',
    name: 'Small Magellanic Cloud',
    type: 'Satellite Dwarf Galaxy',
    x: -145000,
    y: 168000,
    minLog: 5.0,
    maxLog: 7.0,
    color: '#818cf8',
    radius: 5.0,
    kind: 'dwarf-galaxy',
    tagline: 'The smaller sibling of the LMC, linked to it by a glowing bridge of gas.',
    description:
      'A dwarf irregular galaxy containing several billion stars. Gravitational tugs from the Milky Way and the Large Magellanic Cloud have stretched it into a distorted cosmic cloud trailing a vast Magellanic Stream.',
    metrics: {
      distance: '200,000 ly',
      size: '~18,900 ly diameter',
      age: '~13 billion years',
      speed: '145 km/s',
    },
    facts: [
      'Studies of Cepheid variable stars here allowed Henrietta Leavitt to measure cosmic distances.',
      'Forms a visible pair with the LMC in the Southern Hemisphere sky.',
      'Will eventually merge with the Milky Way in a few billion years.',
    ],
  },
  {
    id: 'barnards-galaxy',
    name: "Barnard's Galaxy (NGC 6822)",
    type: 'Dwarf Irregular Galaxy',
    x: -980000,
    y: -1250000,
    minLog: 5.6,
    maxLog: 7.6,
    color: '#38bdf8',
    radius: 5.0,
    kind: 'dwarf-galaxy',
    tagline: 'A sparkling young blue dwarf galaxy rich in hydrogen nebulae.',
    description:
      'An isolated barred irregular galaxy about 1.63 million light-years away, similar in structure to what young galaxies in the early universe looked like.',
    metrics: {
      distance: '1.63 Mly',
      size: '~7,000 ly diameter',
      age: '~12+ billion years',
      speed: '57 km/s approaching',
    },
    facts: [
      'Helped Edwin Hubble prove in 1925 that galaxies exist far outside the Milky Way.',
      'Filled with bright pink star-forming nebulae visible in deep telescope images.',
      'Contains roughly 10 million stars.',
    ],
  },
  {
    id: 'ic-10',
    name: 'IC 10',
    type: 'Starburst Dwarf Galaxy',
    x: 920000,
    y: -1720000,
    minLog: 5.7,
    maxLog: 7.7,
    color: '#f472b6',
    radius: 5.2,
    kind: 'dwarf-galaxy',
    tagline: 'The closest known starburst galaxy, churning out new stars furiously.',
    description:
      'Located 2.2 million light-years away near the plane of the Milky Way, IC 10 is forming massive stars at a remarkably high rate for its compact size.',
    metrics: {
      distance: '2.2 Mly',
      size: '~5,000 ly diameter',
      age: '~10+ billion years',
      speed: '348 km/s approaching',
    },
    facts: [
      'It is the only starburst galaxy inside our Local Group.',
      'Packed with rare Wolf-Rayet stars destined to explode as supernovae.',
      'Partially dimmed by dust from the Milky Way’s disk.',
    ],
  },
  {
    id: 'm32',
    name: 'M32',
    type: 'Compact Elliptical Galaxy',
    x: 1410000,
    y: -1830000,
    minLog: 5.8,
    maxLog: 7.5,
    color: '#fcd34d',
    radius: 4.4,
    kind: 'dwarf-galaxy',
    tagline: 'The dense, stripped core of a galaxy orbiting tightly around Andromeda.',
    description:
      'A remarkably compact dwarf elliptical galaxy packed with millions of stars per cubic parsec at its center — likely the surviving core of a larger spiral galaxy shredded by Andromeda.',
    metrics: {
      distance: '2.49 Mly',
      size: '~6,500 ly diameter',
      age: '~10+ billion years',
      speed: '200 km/s approaching',
    },
    facts: [
      'Hosts a central supermassive black hole weighing ~2.5 million solar masses.',
      'Its star density at the core is ~100 million times higher than near Earth.',
      'Easily visible right beside Andromeda’s bright bulge in binoculars.',
    ],
  },
  {
    id: 'm110',
    name: 'M110',
    type: 'Dwarf Elliptical Galaxy',
    x: 1690000,
    y: -2090000,
    minLog: 5.8,
    maxLog: 7.5,
    color: '#e2e8f0',
    radius: 4.6,
    kind: 'dwarf-galaxy',
    tagline: 'A serene, glowing satellite companion resting just beyond Andromeda.',
    description:
      'The brightest dwarf elliptical companion to Andromeda, M110 holds roughly 10 billion stars along with unexpected lanes of dust and young blue stars near its heart.',
    metrics: {
      distance: '2.69 Mly',
      size: '~17,000 ly diameter',
      age: '~12 billion years',
      speed: '241 km/s approaching',
    },
    facts: [
      'Discovered by Charles Messier in 1773 while observing Andromeda.',
      'Surrounded by a halo of eight globular star clusters.',
      'Gradually being reshaped by Andromeda’s gravity.',
    ],
  },
  {
    id: 'andromeda',
    name: 'Andromeda (M31)',
    type: 'Spiral Galaxy',
    x: 1550000,
    y: -1950000,
    minLog: 5.5,
    maxLog: 7.8,
    color: '#c4b5fd',
    radius: 9,
    kind: 'andromeda',
    tagline: 'The largest galaxy in the Local Group, hurtling toward a cosmic merger.',
    description:
      'Containing around one trillion stars — more than double the Milky Way — Andromeda is the farthest object easily visible to the unaided human eye on a dark night.',
    metrics: {
      distance: '2.54 Mly',
      size: '~152,000 ly diameter',
      age: '~10+ billion years',
      speed: '110 km/s approaching',
    },
    facts: [
      'Light leaving Andromeda today began its journey before modern humans existed.',
      'Approaching us at 110 km/s and will merge with the Milky Way in ~4.5 billion years.',
      'Its central supermassive black hole weighs over 100 million solar masses.',
    ],
  },
  {
    id: 'triangulum',
    name: 'Triangulum (M33)',
    type: 'Spiral Galaxy',
    x: 2050000,
    y: -1450000,
    minLog: 5.8,
    maxLog: 7.6,
    color: '#67e8f9',
    radius: 6.5,
    kind: 'galaxy',
    tagline: 'The third-largest member of the Local Group and a stellar nursery.',
    description:
      'A graceful, face-on spiral galaxy likely bound as a distant companion to Andromeda. Triangulum forms new stars far more rapidly per unit volume than Andromeda does.',
    metrics: {
      distance: '2.73 Mly',
      size: '~61,000 ly diameter',
      age: '~13 billion years',
      speed: '179 km/s',
    },
    facts: [
      'Contains roughly 40 billion stars.',
      'Lacks a central bar and shows no evidence of a supermassive black hole.',
      'Hosts NGC 604, a nebula 40 times larger than the Orion Nebula.',
    ],
  },
  {
    id: 'centaurus-a',
    name: 'Centaurus A (NGC 5128)',
    type: 'Active Radio Galaxy',
    x: 10500000,
    y: -6800000,
    minLog: 6.7,
    maxLog: 8.6,
    color: '#f59e0b',
    radius: 6.2,
    kind: 'cluster',
    tagline: 'A nearby colliding galaxy blasting colossal plasma jets into space.',
    description:
      'At roughly 12 million light-years away, Centaurus A is the closest active radio galaxy to Earth. A colossal dust lane wraps across its core, sculpted by a past merger between a giant elliptical and a spiral galaxy.',
    metrics: {
      distance: '~12 Mly',
      size: '~60,000 ly diameter',
      age: '~10+ billion years',
      speed: '55M × Solar mass BH',
    },
    facts: [
      'Its central supermassive black hole launches relativistic jets hundreds of thousands of light-years long.',
      'One of the brightest radio sources in the entire sky.',
      'An unmistakable landmark in the southern constellation Centaurus.',
    ],
  },
  {
    id: 'whirlpool',
    name: 'Whirlpool Galaxy (M51)',
    type: 'Grand-Design Spiral Galaxy',
    x: -21000000,
    y: 16500000,
    minLog: 7.0,
    maxLog: 8.9,
    color: '#60a5fa',
    radius: 6.4,
    kind: 'cluster',
    tagline: 'A textbook spiral galaxy sculpted by a close gravitational dance.',
    description:
      'One of the most photogenic galaxies in the universe, M51 owes its sweeping, razor-sharp spiral arms to ongoing tidal interactions with its smaller yellow companion galaxy, NGC 5195.',
    metrics: {
      distance: '~23 – 31 Mly',
      size: '~76,900 ly diameter',
      age: '~10+ billion years',
      speed: '463 km/s receding',
    },
    facts: [
      'The very first galaxy in which astronomers recognized spiral structure (in 1845).',
      'Sites of intense star formation glow bright rose-pink all along its sweeping arms.',
      'Contains roughly 100 billion stars.',
    ],
  },
  {
    id: 'virgo-cluster',
    name: 'Virgo Cluster (M87)',
    type: 'Galaxy Cluster',
    x: -38000000,
    y: -36000000,
    minLog: 7.3,
    maxLog: 9.5,
    color: '#fca5a5',
    radius: 7.5,
    kind: 'cluster',
    tagline: 'The massive heart of the Virgo Supercluster, home to over 1,300 galaxies.',
    description:
      'Dominating our cosmic neighborhood at 54 million light-years away, the Virgo Cluster is anchored by giant elliptical galaxy M87 — whose 6.5-billion-solar-mass black hole was the first ever photographed.',
    metrics: {
      distance: '53.8 Mly',
      size: '~15 Mly diameter',
      age: '~10+ billion years',
      speed: '1,300+ galaxies',
    },
    facts: [
      'Its immense gravity pulls the entire Local Group slowly toward it.',
      'M87 launches a relativistic jet of plasma stretching 5,000 light-years.',
      'Part of the much grander Laniakea Supercluster.',
    ],
  },
  {
    id: 'great-attractor',
    name: 'Laniakea / Great Attractor',
    type: 'Supercluster Basin',
    x: 135000000,
    y: 115000000,
    minLog: 7.8,
    maxLog: 9.8,
    color: '#f59e0b',
    radius: 8,
    kind: 'cluster',
    tagline: 'The hidden gravitational valley toward which 100,000 galaxies flow.',
    description:
      'Laniakea (Hawaiian for “immense heaven”) is our home supercluster spanning 520 million light-years. All galaxies within it — including ours — stream inward along filaments toward the Great Attractor.',
    metrics: {
      distance: '150 – 250 Mly',
      size: '~520 Mly across',
      age: 'Cosmic structure',
      speed: '~100,000 galaxies',
    },
    facts: [
      'Partially hidden behind the dense dust of our own Milky Way’s galactic plane.',
      'Masses roughly 10¹⁷ (100 quadrillion) Suns.',
      'On larger scales, dark energy is gradually pulling Laniakea apart.',
    ],
  },
  {
    id: 'coma-cluster',
    name: 'Coma Cluster',
    type: 'Rich Galaxy Cluster',
    x: -245000000,
    y: 185000000,
    minLog: 8.1,
    maxLog: 9.9,
    color: '#e9d5ff',
    radius: 7,
    kind: 'cluster',
    tagline: 'Where dark matter was first inferred by Fritz Zwicky in 1933.',
    description:
      'A dense metropolis of more than 1,000 galaxies bound together inside a halo of unseen dark matter and superheated X-ray-emitting gas.',
    metrics: {
      distance: '321 Mly',
      size: '~20 Mly core',
      age: '~10+ billion years',
      speed: '1,000+ galaxies',
    },
    facts: [
      'Galaxies inside it move so fast they would fly apart without dark matter.',
      'Dominated by two colossal elliptical galaxies at its center.',
      'Forms a major node in the towering CfA2 Great Wall filament.',
    ],
  },
  {
    id: 'bootes-void',
    name: 'Boötes Void',
    type: 'Supervoid',
    x: 420000000,
    y: -360000000,
    minLog: 8.4,
    maxLog: 10.3,
    color: '#475569',
    radius: 9,
    kind: 'void',
    tagline: 'The “Great Nothing” — a hauntingly empty sphere 330 million light-years wide.',
    description:
      'One of the largest known voids in the cosmos. If the Milky Way sat at the center of the Boötes Void, we wouldn’t have discovered another galaxy until the 1960s.',
    metrics: {
      distance: '700 Mly',
      size: '~330 Mly diameter',
      age: 'Cosmic expansion',
      speed: '~60 known galaxies',
    },
    facts: [
      'A typical region of this volume would contain roughly 2,000 galaxies.',
      'Voids make up nearly 80% of the total volume of the observable universe.',
      'Surrounded on all sides by glowing walls of galaxy superclusters.',
    ],
  },
  {
    id: 'cmb',
    name: 'Observable Universe Horizon',
    type: 'Cosmic Microwave Background',
    x: 0,
    y: -46500000000,
    minLog: 10.1,
    maxLog: 11.4,
    color: '#fb923c',
    radius: 9,
    kind: 'horizon',
    tagline: 'The edge of everything light has had time to reveal since the Big Bang.',
    description:
      'Centered on every observer, the observable universe stretches 46.5 billion light-years in every direction (93 billion across) due to the ongoing expansion of space. Beyond lies the glowing echo of the Big Bang: the Cosmic Microwave Background.',
    metrics: {
      distance: '46.5 Gly radius',
      size: '93 Gly diameter',
      age: '13.8 billion years',
      speed: '~2 trillion galaxies',
    },
    facts: [
      'Because space expands, galaxies whose light left 13.8B years ago are now 46.5B ly away.',
      'The CMB is a near-uniform microwave glow cooled to just 2.725 Kelvin above absolute zero.',
      'The entire universe beyond our horizon is almost certainly far larger — possibly infinite.',
    ],
  },
];

export const COSMIC_BY_ID = Object.fromEntries(COSMIC_LANDMARKS.map((l) => [l.id, l]));

export function formatDistanceLy(ly) {
  if (ly < 0.01) {
    const au = ly * 63241.1;
    return `${au >= 100 ? Math.round(au) : au.toFixed(1)} AU`;
  }
  if (ly < 1000) {
    return `${ly < 10 ? ly.toFixed(2) : Math.round(ly)} ly`;
  }
  if (ly < 1e6) {
    const kly = ly / 1e3;
    return `${kly < 10 ? kly.toFixed(1) : Math.round(kly)} kly`;
  }
  if (ly < 1e9) {
    const mly = ly / 1e6;
    return `${mly < 10 ? mly.toFixed(1) : Math.round(mly)} Mly`;
  }
  const gly = ly / 1e9;
  return `${gly < 10 ? gly.toFixed(2) : Math.round(gly)} Gly`;
}

export function getActiveCosmicTier(logScale) {
  if (logScale < -1.2) return COSMIC_TIERS[0];
  if (logScale < 0.65) return COSMIC_TIERS[1];
  if (logScale < 2.8) return COSMIC_TIERS[2];
  if (logScale < 5.75) return COSMIC_TIERS[3];
  if (logScale < 7.55) return COSMIC_TIERS[4];
  if (logScale < 9.7) return COSMIC_TIERS[5];
  return COSMIC_TIERS[6];
}
