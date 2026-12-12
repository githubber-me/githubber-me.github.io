// Curated modern Kannada vocabulary. Each authored tile is an intact orthographic syllable.
(() => {
  const hampiSource = { title: "UNESCO · Group of Monuments at Hampi", url: "https://whc.unesco.org/en/list/241/" };
  const badamiSource = { title: "Bagalkote District · Badami Caves", url: "https://bagalkot.nic.in/en/tourist-place/badami-caves/" };
  const belurSource = { title: "UNESCO · Sacred Ensembles of the Hoysalas", url: "https://whc.unesco.org/en/list/1670/" };
  const pattadakalSource = { title: "Bagalkote District · Pattadakal", url: "https://bagalkot.nic.in/en/tourist-place/pattadakal/" };

  window.TrailWords = [
    {
      id: "gopura", chapter: "hampi", word: "ಗೋಪುರ", tiles: ["ಗೋ", "ಪು", "ರ"], roman: "gōpura",
      meaning: { en: "Temple gateway tower", kn: "ದೇವಾಲಯದ ಪ್ರವೇಶದ್ವಾರದ ಮೇಲಿನ ಕಟ್ಟಡ" },
      clue: {
        en: "I rise high above the entrance. Worshippers pass beneath me to enter the temple grounds.",
        kn: "ನಾನು ದೇವಾಲಯದ ಹೆಬ್ಬಾಗಿಲ ಮೇಲೆ ಎತ್ತರವಾಗಿ ನಿಂತಿದ್ದೇನೆ. ಭಕ್ತರು ನನ್ನ ಕೆಳಗಿನಿಂದ ಅಂಗಳಕ್ಕೆ ಹೋಗುತ್ತಾರೆ."
      },
      context: {
        en: "The Vitthala temple enclosure at Hampi has three gateways with towers. In Kannada, a tower over a temple gateway is a gōpura.",
        kn: "ಹಂಪಿಯ ವಿಠ್ಠಲ ದೇವಾಲಯದ ಪ್ರಾಕಾರಕ್ಕೆ ಮೂರು ಪ್ರವೇಶದ್ವಾರಗಳಿವೆ. ಅವುಗಳ ಮೇಲೆ ನಿಂತಿರುವ ಎತ್ತರದ ಕಟ್ಟಡಗಳೇ ಗೋಪುರಗಳು."
      },
      source: hampiSource, specimen: 1
    },
    {
      id: "rathabidi", chapter: "hampi", word: "ರಥಬೀದಿ", tiles: ["ರ", "ಥ", "ಬೀ", "ದಿ"], roman: "rathabīdi",
      meaning: { en: "Chariot-procession street", kn: "ಉತ್ಸವದ ತೇರು ಸಾಗುವ ಅಗಲವಾದ ದಾರಿ" },
      clue: {
        en: "Pillared halls line my sides. At a festival, a temple chariot rolls along my length.",
        kn: "ನನ್ನ ಇಕ್ಕೆಲಗಳಲ್ಲೂ ಕಂಬದ ಮಂಟಪಗಳಿವೆ. ಜಾತ್ರೆಯ ದಿನ ದೇವರ ತೇರು ನನ್ನ ಮೇಲೆ ಸಾಗುತ್ತದೆ."
      },
      context: {
        en: "Hampi has broad streets lined with pillared halls. Temple chariot processions were part of the city’s festivals.",
        kn: "ಹಂಪಿಯ ರಥಬೀದಿಗಳ ಇಕ್ಕೆಲಗಳಲ್ಲೂ ಕಂಬದ ಮಂಟಪಗಳಿವೆ. ದೇವರ ರಥವನ್ನು ಎಳೆಯುವುದು ಇಲ್ಲಿನ ಉತ್ಸವಗಳ ಒಂದು ಭಾಗವಾಗಿತ್ತು."
      },
      source: hampiSource, specimen: 1
    },
    {
      id: "nrityamudre", chapter: "badami", word: "ನೃತ್ಯಮುದ್ರೆ", tiles: ["ನೃ", "ತ್ಯ", "ಮು", "ದ್ರೆ"], roman: "nṛtyamudre",
      meaning: { en: "Dance gesture", kn: "ಕುಣಿತದಲ್ಲಿ ಕೈಬೆರಳುಗಳಿಂದ ತೋರುವ ಸಂಕೇತ" },
      clue: {
        en: "A dancer shapes the hand and fingers to express an idea. What is that gesture called?",
        kn: "ಕುಣಿಯುವಾಗ ಕೈಬೆರಳುಗಳನ್ನು ಬಾಗಿಸಿ ಒಂದು ಅರ್ಥವನ್ನು ತೋರಿಸುತ್ತಾರೆ. ಈ ಸಂಕೇತಕ್ಕೆ ಏನೆನ್ನುತ್ತಾರೆ?"
      },
      context: {
        en: "In Badami’s first cave, Shiva dances with eighteen arms. Look for the different ways the sculptor arranged the hands.",
        kn: "ಬಾದಾಮಿಯ ಮೊದಲ ಗುಹೆಯಲ್ಲಿ ಹದಿನೆಂಟು ಕೈಗಳ ಶಿವನು ಕುಣಿಯುತ್ತಿದ್ದಾನೆ. ಶಿಲ್ಪಿಯು ಕೈಗಳನ್ನು ಬೇರೆ ಬೇರೆ ಮುದ್ರೆಗಳಲ್ಲಿ ಕೆತ್ತಿರುವುದನ್ನು ಗಮನಿಸಿ."
      },
      source: badamiSource, specimen: 1
    },
    {
      id: "basadi", chapter: "badami", word: "ಬಸದಿ", tiles: ["ಬ", "ಸ", "ದಿ"], roman: "basadi",
      meaning: { en: "Jain temple", kn: "ಜೈನರ ಆರಾಧನಾ ಸ್ಥಳ" },
      clue: {
        en: "Badami’s fourth cave houses Mahavira. What Kannada word names this kind of Jain place of worship?",
        kn: "ಬಾದಾಮಿಯ ನಾಲ್ಕನೇ ಗುಹೆಯಲ್ಲಿ ಮಹಾವೀರನ ಮೂರ್ತಿಯಿದೆ. ಇಂತಹ ಜೈನರ ಪೂಜಾಸ್ಥಳಕ್ಕೆ ಕನ್ನಡದಲ್ಲಿ ಏನೆನ್ನುತ್ತಾರೆ?"
      },
      context: {
        en: "Badami’s fourth cave is a Jain shrine. A figure of Mahavira occupies its inner sanctuary.",
        kn: "ಬಾದಾಮಿಯ ನಾಲ್ಕನೇ ಗುಹೆ ಒಂದು ಜೈನ ಬಸದಿ. ಅದರ ಗರ್ಭಗೃಹದಲ್ಲಿ ಮಹಾವೀರನ ಮೂರ್ತಿಯಿದೆ."
      },
      source: badamiSource, specimen: 2
    },
    {
      id: "jagati", chapter: "belur", word: "ಜಗತಿ", tiles: ["ಜ", "ಗ", "ತಿ"], roman: "jagati",
      meaning: { en: "Raised temple platform", kn: "ದೇವಾಲಯವನ್ನು ಹೊತ್ತಿರುವ ಎತ್ತರದ ಕಟ್ಟೆ" },
      clue: {
        en: "Walk on me to circle the shrine. In Belur, the edges of this raised platform trace a star.",
        kn: "ನನ್ನ ಮೇಲೆ ನಡೆದು ದೇವಾಲಯದ ಸುತ್ತ ಪ್ರದಕ್ಷಿಣೆ ಹಾಕಬಹುದು. ಬೇಲೂರಿನಲ್ಲಿ ನನ್ನ ಅಂಚು ನಕ್ಷತ್ರದ ಆಕಾರದಲ್ಲಿದೆ."
      },
      context: {
        en: "At Belur, the jagati follows the outline of the temple. Its turns give walkers different views of the carvings.",
        kn: "ಬೇಲೂರಿನಲ್ಲಿ ಜಗತಿಯ ಅಂಚು ದೇವಾಲಯದ ಆಕಾರವನ್ನು ಅನುಸರಿಸುತ್ತದೆ. ಅದರ ಸುತ್ತ ನಡೆದರೆ ಪ್ರತಿ ತಿರುವಿನಲ್ಲೂ ಬೇರೆ ಶಿಲ್ಪಗಳು ಕಾಣುತ್ತವೆ."
      },
      source: belurSource, specimen: 1
    },
    {
      id: "shilpakale", chapter: "belur", word: "ಶಿಲ್ಪಕಲೆ", tiles: ["ಶಿ", "ಲ್ಪ", "ಕ", "ಲೆ"], roman: "śilpakale",
      meaning: { en: "Art of sculpture", kn: "ಕಲ್ಲು ಮೊದಲಾದ ವಸ್ತುಗಳಲ್ಲಿ ಆಕೃತಿಗಳನ್ನು ರೂಪಿಸುವ ವಿದ್ಯೆ" },
      clue: {
        en: "With a chisel, an artist brings a figure out of stone. What is this craft called?",
        kn: "ಉಳಿಯಿಂದ ಕಲ್ಲನ್ನು ಕೆತ್ತಿ ಆನೆ ಅಥವಾ ನರ್ತಕಿಯ ಆಕೃತಿಯನ್ನು ಮೂಡಿಸುತ್ತಾರೆ. ಈ ಕೈಚಳಕಕ್ಕೆ ಏನೆನ್ನುತ್ತಾರೆ?"
      },
      context: {
        en: "Sculpted figures cover the walls at Belur. Some Hoysala sculptors even left their own names beside their work.",
        kn: "ಬೇಲೂರಿನ ದೇವಾಲಯದ ಗೋಡೆಗಳ ತುಂಬ ಶಿಲ್ಪಗಳಿವೆ. ಹೊಯ್ಸಳರ ಕಾಲದ ಕೆಲವು ಶಿಲ್ಪಿಗಳು ತಮ್ಮ ಕೃತಿಯ ಪಕ್ಕದಲ್ಲೇ ಹೆಸರನ್ನೂ ಕೆತ್ತಿದರು."
      },
      source: belurSource, specimen: 2
    },
    {
      id: "shikhara", chapter: "pattadakal", word: "ಶಿಖರ", tiles: ["ಶಿ", "ಖ", "ರ"], roman: "śikhara",
      meaning: { en: "Tower above a temple sanctum", kn: "ಗರ್ಭಗೃಹದ ಮೇಲೆ ಏರುವ ಎತ್ತರದ ರಚನೆ" },
      clue: {
        en: "Look above the room that houses the deity. At Galaganatha, my sides curve inward as they rise.",
        kn: "ದೇವರ ಮೂರ್ತಿ ಇರುವ ಗರ್ಭಗೃಹದ ಮೇಲೆ ನನ್ನನ್ನು ಕಾಣಬಹುದು. ಗಳಗನಾಥ ದೇವಾಲಯದಲ್ಲಿ ನನ್ನ ಬದಿಗಳು ಮೇಲೇರಿದಂತೆ ಒಳಕ್ಕೆ ಬಾಗುತ್ತವೆ."
      },
      context: {
        en: "The Galaganatha temple at Pattadakal has a curving northern-style tower above its sanctum. Nearby temples use other tower forms.",
        kn: "ಪಟ್ಟದಕಲ್ಲಿನ ಗಳಗನಾಥ ದೇವಾಲಯದ ಗರ್ಭಗೃಹದ ಮೇಲೆ ಉತ್ತರ ಶೈಲಿಯ ಶಿಖರವಿದೆ. ಹತ್ತಿರದ ದೇವಾಲಯಗಳಲ್ಲಿ ಬೇರೆ ಆಕಾರದ ಶಿಖರಗಳನ್ನೂ ಕಾಣಬಹುದು."
      },
      source: pattadakalSource, specimen: 0
    },
    {
      id: "nadidande", chapter: "pattadakal", word: "ನದಿದಂಡೆ", tiles: ["ನ", "ದಿ", "ದಂ", "ಡೆ"], roman: "nadidaṇḍe",
      meaning: { en: "Riverbank", kn: "ಹೊಳೆ ಹರಿಯುವ ಪಕ್ಕದ ನೆಲ" },
      clue: {
        en: "Walk beside the flowing Malaprabha. What do we call the strip of land where its water meets the ground?",
        kn: "ಹರಿಯುವ ಮಲಪ್ರಭೆಯ ಪಕ್ಕದಲ್ಲಿ ನಡೆಯುತ್ತಿದ್ದೀರಿ. ನೀರಿನ ಅಂಚಿಗೆ ತಾಗಿರುವ ನೆಲದ ಪಟ್ಟಿಗೆ ಏನೆನ್ನುತ್ತಾರೆ?"
      },
      context: {
        en: "Pattadakal’s temples stand beside the Malaprabha, whose valley also includes the Chalukya temple centre of Aihole.",
        kn: "ಪಟ್ಟದಕಲ್ಲಿನ ದೇವಾಲಯಗಳು ಮಲಪ್ರಭೆಯ ದಡದಲ್ಲಿವೆ. ಚಾಲುಕ್ಯರ ದೇವಾಲಯಗಳಿರುವ ಐಹೊಳೆಯೂ ಇದೇ ಕಣಿವೆಯಲ್ಲಿದೆ."
      },
      source: pattadakalSource, specimen: 2
    },
    {
      "id": "kote",
      "chapter": "bidar",
      "word": "ಕೋಟೆ",
      "tiles": [
        "ಕೋ",
        "ಟೆ"
      ],
      "roman": "kōṭe",
      "meaning": {
        "en": "Fort",
        "kn": "ರಕ್ಷಣೆಗಾಗಿ ಬಲವಾದ ಗೋಡೆಗಳನ್ನು ಕಟ್ಟಿದ ತಾಣ"
      },
      "clue": {
        "en": "Walk through my gateway and you are inside a strong enclosure. My walls and bastions once helped guard the people within.",
        "kn": "ನನ್ನ ಹೆಬ್ಬಾಗಿಲು ದಾಟಿದರೆ ಎತ್ತರದ ಗೋಡೆಗಳ ಒಳಗೆ ಬರುತ್ತೀರಿ. ನನ್ನ ಬುರುಜುಗಳಿಂದ ಹಿಂದೆ ಕಾವಲು ಕಾಯುತ್ತಿದ್ದರು. ನಾನು ಯಾರು?"
      },
      "context": {
        "en": "The walls of Bidar Fort are built with blocks of reddish laterite. The old city lies immediately to its south.",
        "kn": "ಬೀದರ್ ಕೋಟೆಯ ಗೋಡೆಗಳನ್ನು ಕೆಂಪು ಜಂಬಿಟ್ಟಿಗೆಯ ಕಲ್ಲಿನಿಂದ ಕಟ್ಟಿದ್ದಾರೆ. ಕೋಟೆಯ ದಕ್ಷಿಣಕ್ಕೆ ಹಳೆಯ ನಗರವಿದೆ."
      },
      "source": {
        "title": "UNESCO Tentative Lists · Monuments and Forts of the Deccan Sultanate",
        "url": "https://whc.unesco.org/en/tentativelists/5887/"
      },
      "specimen": 0
    },
    {
      "id": "suranga",
      "chapter": "bidar",
      "word": "ಸುರಂಗ",
      "tiles": [
        "ಸು",
        "ರಂ",
        "ಗ"
      ],
      "roman": "suraṅga",
      "meaning": {
        "en": "Tunnel",
        "kn": "ನೆಲದಡಿಯಲ್ಲಿ ಕೊರೆದ ಹಾದಿ"
      },
      "clue": {
        "en": "I am a passage cut below your feet. At Naubad, water flowed along me toward the daylight.",
        "kn": "ನಿಮ್ಮ ಕಾಲ ಕೆಳಗೆ ನೆಲವನ್ನು ಕೊರೆದು ನನ್ನನ್ನು ಮಾಡಿದ್ದಾರೆ. ನೌಬಾದ್‌ನಲ್ಲಿ ನೀರು ನನ್ನೊಳಗೆ ಹರಿದು ಹೊರಬರುತ್ತಿತ್ತು. ನಾನು ಯಾರು?"
      },
      "context": {
        "en": "At Naubad near Bidar, the karez used a gently sloping tunnel to carry groundwater. Its shafts reached the surface.",
        "kn": "ಬೀದರ್ ಬಳಿಯ ನೌಬಾದ್‌ನ ಕರೇಜ್ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ ಅಂತರ್ಜಲವು ಇಳಿಜಾರಿನ ಸುರಂಗದಲ್ಲಿ ಹರಿಯುತ್ತಿತ್ತು. ಮೇಲಿನ ನೆಲದಿಂದ ಸುರಂಗದವರೆಗೆ ಲಂಬ ಬಾವಿಗಳನ್ನು ಕೊರೆದಿದ್ದರು."
      },
      "source": {
        "title": "K. Raghubans · Qanat System at Bidar District in Karnataka, India",
        "url": "https://doi.org/10.3126/hn.v17i0.13269"
      },
      "specimen": 2
    }
  ];
})();
