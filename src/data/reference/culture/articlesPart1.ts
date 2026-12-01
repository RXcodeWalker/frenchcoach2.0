import type { CultureArticle } from './types';

export const CULTURE_ARTICLES_PART_1: readonly CultureArticle[] = [
  // ── Pillar 1: Food & Gastronomy ──────────────────────────────────────────────
  {
    slug: 'french-cafe-and-boulangerie-culture',
    pillar: 'food',
    title: 'French Café & Boulangerie Etiquette',
    frTitle: 'Au café et à la boulangerie',
    summary:
      'How to order smoothly at a French bakery or pavement café—from greeting the baker to asking for the bill without rushing.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Always open with « Bonjour »',
        paragraphs: [
          'In France, stepping up to a bakery counter or café table begins with a polite « Bonjour, monsieur » or « Bonjour, madame » before making any request. Skipping the greeting can feel abrupt, even if you are only buying a single baguette.',
          'At the boulangerie, customers also distinguish between « une baguette » (standard) and « une baguette tradition » (made strictly with flour, water, yeast, and salt, with a crispier crust and chewier crumb).',
        ],
        highlightFr: 'Bonjour madame, je voudrais une baguette tradition et deux croissants, s’il vous plaît.',
        highlightEn: 'Hello madam, I would like a tradition baguette and two croissants, please.',
      },
      {
        heading: 'Standing at the counter vs. sitting on the terrace',
        paragraphs: [
          'Many traditional French cafés charge two slightly different prices: « au comptoir » (standing at the bar, cheaper and quick) and « en salle » or « en terrasse » (table service, where you pay a bit more for the seat and the view).',
          'Because waiters never hurry guests off a table, the bill (« l’addition ») will not arrive until you catch their eye and ask for it.',
        ],
      },
      {
        heading: 'The great « pain au chocolat » vs. « chocolatine » debate',
        paragraphs: [
          'Ask for a flaky chocolate-filled pastry in Paris, Lyon, or Lille and you say « un pain au chocolat ». Travel to Bordeaux or Toulouse in the southwest, however, and locals proudly call the exact same pastry « une chocolatine »—one of France’s favourite lighthearted regional debates.',
        ],
      },
    ],
    vocab: [
      { fr: 'une baguette tradition', en: 'artisan-style traditional baguette', note: 'Baked with no additives' },
      { fr: 'la boulangerie-pâtisserie', en: 'bakery and pastry shop', note: 'Often separate craftspeople inside' },
      { fr: 'un café allongé', en: 'a long black coffee (espresso + hot water)', note: 'Standard espresso is « un café »' },
      { fr: 'en terrasse', en: 'at an outdoor pavement table' },
      { fr: 'l’addition, s’il vous plaît', en: 'the bill, please' },
      { fr: 'à emporter / sur place', en: 'to take away / to eat in' },
    ],
    didYouKnow: [
      {
        title: '« Boulangerie » is legally protected in France',
        detail:
          'Since 1998, a shop can only display the sign « Boulangerie » if the dough is mixed, fermented, and baked on the premises—never frozen industrial loaves reheated on site.',
        comparison: 'In the UK or US, any retail outlet selling baked goods can call itself a bakery.',
      },
      {
        title: 'Tipping is optional, not expected at 15–20%',
        detail:
          'French café menus include « service compris » (service included by law). Leaving a few coins or rounding up is appreciated for great service, never mandatory.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Qu’est-ce que vous aimez commander dans un café ou une boulangerie en France ?',
        en: 'What do you like to order in a café or bakery in France?',
        hint: 'Use « J’aime prendre… », mention a drink or pastry, and explain why or when you go.',
      },
      {
        fr: 'Préférez-vous manger sur place en terrasse ou prendre à emporter ? Pourquoi ?',
        en: 'Do you prefer eating in on a terrace or taking away? Why?',
        hint: 'Compare atmosphere (« l’ambiance ») and price (« moins cher » / « plus rapide »).',
      },
    ],
    related: ['regional-french-cuisine-and-meals', 'markets-and-seasonal-eating', 'paris-and-ile-de-france'],
  },
  {
    slug: 'regional-french-cuisine-and-meals',
    pillar: 'food',
    title: 'The Rhythm of French Meals & Gastronomy',
    frTitle: 'Le rythme des repas à la française',
    summary:
      'Why meals in France follow distinct courses, what « le goûter » is after school, and why UNESCO recognised the French gastronomic meal.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Breakfast is sweet, lunch is structured',
        paragraphs: [
          'A typical weekday « petit déjeuner » is quick and sweet: « des tartines » (bread with butter and jam), pastries on weekends, coffee, hot chocolate, or orange juice.',
          'By contrast, « le déjeuner » (around 12:00–13:30) and « le dîner » (around 19:30–20:30) are treated as proper sit-down social moments rather than snacks eaten at a desk.',
        ],
        highlightFr: 'Chez nous, on prend le temps de dîner ensemble tous les soirs autour de la table.',
        highlightEn: 'At our place, we take time to have dinner together around the table every evening.',
      },
      {
        heading: 'The classic course order',
        paragraphs: [
          'At a formal dinner or restaurant « menu du jour », courses arrive one after another: first « l’entrée » (starter—never the main course!), then « le plat principal » (main dish), followed by cheese (« le fromage ») and finally « le dessert ».',
          'Note that « un menu » means a fixed-price set meal (starter + main, or main + dessert), whereas the full list of individual dishes is « la carte ».',
        ],
      },
      {
        heading: '« Le goûter » at four o’clock',
        paragraphs: [
          'Because French dinners happen late, schoolchildren—and plenty of adults—enjoy « le goûter » (or « le quatre-heures ») around 16:30: a piece of bread with dark chocolate, fruit, or madeleines to bridge the afternoon gap.',
        ],
      },
    ],
    vocab: [
      { fr: 'l’entrée (f.)', en: 'the starter / appetiser', note: 'False friend: not the main course!' },
      { fr: 'le plat principal', en: 'the main course' },
      { fr: 'la formule / le menu', en: 'set-price multi-course meal' },
      { fr: 'le goûter', en: 'late-afternoon snack (around 4–5 p.m.)' },
      { fr: 'fait maison', en: 'homemade', note: 'Labelled on restaurant menus by law' },
      { fr: 'bon appétit !', en: 'enjoy your meal!' },
    ],
    didYouKnow: [
      {
        title: 'UNESCO Intangible Cultural Heritage',
        detail:
          'In 2010, UNESCO added « le repas gastronomique des Français » to its Intangible Cultural Heritage list—celebrating not one recipe, but the shared ritual of gathering, pairing dishes, and conversation.',
      },
      {
        title: 'Watch out for « entrée »',
        detail:
          'In North American English, an “entrée” means the main dish. In France, « l’entrée » always comes first as the starter.',
        comparison: 'French « plat principal » = US “entrée” / UK “main course”.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Décrivez un repas typique chez vous. À quelle heure mangez-vous le soir ?',
        en: 'Describe a typical meal at home. What time do you eat in the evening?',
        hint: 'Contrast your home routine with French meal times using « Alors qu’en France… ».',
      },
      {
        fr: 'Quel est votre plat préféré et savez-vous le cuisiner ?',
        en: 'What is your favourite dish and do you know how to cook it?',
        hint: 'Use « Mon plat préféré est… » and add ingredients with « avec » or « à base de ».',
      },
    ],
    related: ['french-cafe-and-boulangerie-culture', 'markets-and-seasonal-eating', 'provence-alps-and-lyon-gastronomy'],
  },
  {
    slug: 'markets-and-seasonal-eating',
    pillar: 'food',
    title: 'French Street Markets & Seasonal Eating',
    frTitle: 'Les marchés et les produits du terroir',
    summary:
      'Step into a French « marché en plein air »: seasonal produce, local cheese stalls, and why « terroir » matters.',
    readingTime: '3 min read',
    sections: [
      {
        heading: 'Weekly open-air markets in every town',
        paragraphs: [
          'Even in modern cities with large hypermarkets, almost every French neighbourhood and village hosts a weekly or twice-weekly open-air market (« le marché »). Morning shoppers bring wicker baskets or wheeled trolleys (« un chariot ») to buy fruit, vegetables, roast chicken, olives, and flowers.',
          'Unlike supermarkets, market stalls encourage short conversations: vendors ask what you are cooking tonight and hand over a ripe melon chosen specifically for that evening.',
        ],
        highlightFr: 'Je voudrais un kilo de tomates bien mûres pour ce soir, s’il vous plaît.',
        highlightEn: 'I’d like a kilo of nice ripe tomatoes for tonight, please.',
      },
      {
        heading: 'What « le terroir » means',
        paragraphs: [
          '« Le terroir » describes the unique combination of soil, climate, and local know-how that shapes a food product—like Normandy Camembert, Espelette pepper, or Provence olive oil. Protected labels like AOP (« Appellation d’Origine Protégée ») certify where and how traditional foods are made.',
        ],
      },
    ],
    vocab: [
      { fr: 'les produits de saison', en: 'seasonal produce' },
      { fr: 'le terroir', en: 'local land, climate, and culinary heritage' },
      { fr: 'mûr / mûre', en: 'ripe (for fruit and vegetables)' },
      { fr: 'une barquette de fraises', en: 'a punnet of strawberries' },
      { fr: 'bio (biologique)', en: 'organic' },
      { fr: 'le maraîcher / la maraîchère', en: 'local fruit-and-veg grower' },
    ],
    didYouKnow: [
      {
        title: 'Do not squeeze the fruit yourself!',
        detail:
          'At many traditional French market stalls, touching or squeezing fruit yourself is frowned upon. Tell the vendor when you plan to eat it (« pour aujourd’hui » or « pour dans trois jours ») and they will pick it for you.',
        comparison: 'Very different from self-service supermarket aisles in the UK or US.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Est-ce que vous allez souvent au marché avec votre famille ? Qu’est-ce que vous achetez ?',
        en: 'Do you often go to the market with your family? What do you buy?',
        hint: 'Use expressions of quantity like « un kilo de », « une barquette de », « des produits frais ».',
      },
    ],
    related: ['french-cafe-and-boulangerie-culture', 'regional-french-cuisine-and-meals', 'provence-alps-and-lyon-gastronomy'],
  },

  // ── Pillar 2: Festivals & Traditions ─────────────────────────────────────────
  {
    slug: 'bastille-day-and-republic-celebrations',
    pillar: 'festivals',
    title: 'Le 14 Juillet (Bastille Day) & National Symbols',
    frTitle: 'Le 14 Juillet et les symboles de la République',
    summary:
      'What happens on France’s national day—from the Champs-Élysées parade and fire-station dances to fireworks across every town.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Why July 14th is celebrated',
        paragraphs: [
          'Known in English as Bastille Day, « le Quatorze Juillet » (or « la Fête nationale ») commemorates both the storming of the Bastille prison on 14 July 1789—a turning point of the French Revolution—and the Fête de la Fédération of 1790, celebrating national unity.',
        ],
      },
      {
        heading: 'Parades, fireworks, and « les bals des pompiers »',
        paragraphs: [
          'In the morning, Paris hosts Europe’s oldest regular military parade along the Champs-Élysées, opened by the Patrouille de France jets trailing blue, white, and red smoke. At dusk, towns and villages across France launch fireworks (« les feux d’artifice »), often over rivers or castles.',
          'One uniquely French tradition is « le bal des pompiers »: on the evenings of 13 and 14 July, local fire stations open their courtyards for lively community dances and music.',
        ],
        highlightFr: 'Chaque été, on regarde le feu d’artifice au bord de la rivière avant d’aller au bal des pompiers.',
        highlightEn: 'Every summer, we watch the fireworks by the river before going to the firefighters’ ball.',
      },
      {
        heading: 'Key emblems of the French Republic',
        paragraphs: [
          'Alongside the tricolour flag (« le drapeau tricolore »), you will hear the national anthem « La Marseillaise » and see the motto « Liberté, Égalité, Fraternité » carved above town halls (« les mairies ») and state schools.',
        ],
      },
    ],
    vocab: [
      { fr: 'la Fête nationale', en: 'National Day (14 July)' },
      { fr: 'le défilé', en: 'the parade' },
      { fr: 'le feu d’artifice', en: 'the firework display' },
      { fr: 'le bal des pompiers', en: 'traditional fire-station street dance' },
      { fr: 'la devise', en: 'the motto (Liberté, Égalité, Fraternité)' },
      { fr: 'un jour férié', en: 'a public / bank holiday' },
    ],
    didYouKnow: [
      {
        title: 'In France, nobody calls it « Bastille Day »',
        detail:
          'French speakers almost always say « le quatorze juillet » or « la Fête nationale »—using the date itself rather than the fortress name.',
        comparison: 'Similar to Americans saying “the Fourth of July” alongside “Independence Day”.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quelle fête nationale célébrez-vous dans votre pays et comment la fêtez-vous ?',
        en: 'Which national holiday do you celebrate in your country and how do you celebrate it?',
        hint: 'Describe traditions with « On a l’habitude de… » and compare with « le 14 juillet ».',
      },
    ],
    related: ['fete-de-la-musique-and-summer-festivals', 'galette-des-rois-chandeleur-and-seasonal-traditions', 'paris-and-ile-de-france'],
  },
  {
    slug: 'fete-de-la-musique-and-summer-festivals',
    pillar: 'festivals',
    title: 'La Fête de la Musique & Cultural Nights',
    frTitle: 'La Fête de la Musique et les nuits culturelles',
    summary:
      'How France’s June 21st free street-music festival conquered over 120 countries—plus Nuit Blanche and Heritage Days.',
    readingTime: '3 min read',
    sections: [
      {
        heading: 'June 21st: music on every street corner',
        paragraphs: [
          'Launched in 1982 by French Culture Minister Jack Lang, « la Fête de la Musique » takes place every year on 21 June, the summer solstice. The rule is simple: concerts are free, open-air, and anyone—amateur garage bands, classical choirs, DJs, or conservatory students—can perform in squares, cafés, and courtyards.',
          'What began as a French initiative is now celebrated as World Music Day in more than 120 countries worldwide.',
        ],
        highlightFr: 'Le 21 juin, toute la ville devient une scène gratuite en plein air.',
        highlightEn: 'On 21 June, the whole city becomes a free open-air stage.',
      },
      {
        heading: 'Autumn and night-time cultural events',
        paragraphs: [
          'In September, « les Journées européennes du patrimoine » unlock presidential palaces, historic workshops, and hidden monuments normally closed to the public. In October, Paris’s « Nuit Blanche » keeps museums and contemporary art installations open all night.',
        ],
      },
    ],
    vocab: [
      { fr: 'le solstice d’été', en: 'summer solstice (21 June)' },
      { fr: 'en plein air', en: 'open-air / outdoors' },
      { fr: 'un concert gratuit', en: 'a free concert' },
      { fr: 'les musiciens amateurs', en: 'amateur musicians' },
      { fr: 'le patrimoine', en: 'cultural heritage' },
    ],
    didYouKnow: [
      {
        title: '« Faites de la musique ! »',
        detail:
          'The name « Fête de la Musique » is a deliberate pun: spoken aloud, « fête de la musique » sounds identical to the command « faites de la musique ! » (“make music!”).',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Aimeriez-vous participer à la Fête de la Musique ? Quel genre de musique écoutez-vous ?',
        en: 'Would you like to take part in the Fête de la Musique? What kind of music do you listen to?',
        hint: 'Use the conditional « J’aimerais bien… » and give reasons with « parce que c’est gratuit et convivial ».',
      },
    ],
    related: ['bastille-day-and-republic-celebrations', 'french-chanson-to-modern-pop-and-rap', 'galette-des-rois-chandeleur-and-seasonal-traditions'],
  },
  {
    slug: 'galette-des-rois-chandeleur-and-seasonal-traditions',
    pillar: 'festivals',
    title: 'La Galette des Rois, la Chandeleur & Seasonal Customs',
    frTitle: 'La galette, la Chandeleur et les traditions',
    summary:
      'From hiding a tiny porcelain charm inside January almond cake to flipping crêpes with a coin and pinning paper fish on backs.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'January: « tirer les rois » with la galette',
        paragraphs: [
          'Throughout January, families, classmates, and coworkers share « la galette des rois »—puff pastry filled with almond frangipane (or a brioche crown in southern France). Hidden inside is a small porcelain figurine called « la fève ».',
          'Tradition says the youngest person hides under the table and calls out who gets each slice so nobody peeks. Whoever finds « la fève » wears the golden paper crown for the day!',
        ],
        highlightFr: 'J’ai eu la fève dans ma part de galette, alors je suis le roi aujourd’hui !',
        highlightEn: 'I got the charm in my slice of galette, so I’m the king today!',
      },
      {
        heading: 'February 2nd: La Chandeleur (Crêpe Day)',
        paragraphs: [
          'Forty days after Christmas, France celebrates « la Chandeleur » by making stacks of thin crêpes. Old superstition says flipping a crêpe cleanly with your right hand while holding a gold coin in your left brings good luck and prosperity for the year.',
        ],
      },
      {
        heading: 'April 1st & May 1st',
        paragraphs: [
          'On 1 April (« Poisson d’avril »), children secretly tape paper fish onto people’s backs and shout « Poisson d’avril ! » when spotted. A month later on 1 May (« la Fête du Travail »), people gift sprigs of lily of the valley (« le muguet ») for good luck.',
        ],
      },
    ],
    vocab: [
      { fr: 'la galette des rois', en: 'Epiphany almond-cream pastry cake' },
      { fr: 'la fève', en: 'tiny charm hidden inside the galette' },
      { fr: 'faire sauter les crêpes', en: 'to flip crêpes in the pan' },
      { fr: 'Poisson d’avril !', en: 'April Fool! (lit. April fish)' },
      { fr: 'le muguet', en: 'lily of the valley (1 May lucky flower)' },
    ],
    didYouKnow: [
      {
        title: 'Why a charm is called « une fève » (a bean)',
        detail:
          'In Roman and medieval times, an actual dried broad bean (« une fève ») was baked inside the cake. Porcelain figurines replaced real beans in the late 19th century, and collectors (« fabophiles ») still hunt for rare sets.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quelle tradition culinaire ou saisonnière préférez-vous ? Y a-t-il une fête semblable chez vous ?',
        en: 'Which food or seasonal tradition do you prefer? Is there a similar celebration at home?',
        hint: 'Compare La Chandeleur with Pancake Day (Shrove Tuesday) or New Year cakes.',
      },
    ],
    related: ['regional-french-cuisine-and-meals', 'bastille-day-and-republic-celebrations', 'brittany-normandy-and-the-atlantic-coast'],
  },

  // ── Pillar 3: Music & Cinema ─────────────────────────────────────────────────
  {
    slug: 'french-chanson-to-modern-pop-and-rap',
    pillar: 'music-cinema',
    title: 'From Chanson Française to Modern Pop & Rap',
    frTitle: 'De la chanson française au rap actuel',
    summary:
      'Trace the arc from Édith Piaf and Jacques Brel to Stromae, Angèle, and Aya Nakamura—and learn why French radio has language quotas.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'The storytelling tradition of « la chanson »',
        paragraphs: [
          'Mid-20th-century « chanson française » put lyrics and poetic storytelling front and centre through voices like Édith Piaf (« La Vie en rose »), Charles Aznavour, and Belgian singer-songwriter Jacques Brel.',
        ],
      },
      {
        heading: 'Pop, electro, and Francophone hip-hop today',
        paragraphs: [
          'Modern French-language charts are remarkably diverse. Belgian stars Stromae and Angèle blend electro-pop with sharp social lyrics, France’s Daft Punk and Justice shaped global electronic music, and French-language rap—led by artists like Orelsan, Soprano, and Aya Nakamura (urban pop/Afrobeats)—is among the most streamed music in Europe.',
        ],
        highlightFr: 'J’écoute souvent de la musique francophone pour améliorer mon oreille et apprendre du vocabulaire.',
        highlightEn: 'I often listen to French-language music to train my ear and learn vocabulary.',
      },
    ],
    vocab: [
      { fr: 'les paroles (f. pl.)', en: 'song lyrics' },
      { fr: 'un chanteur / une chanteuse', en: 'a singer' },
      { fr: 'un tube', en: 'a hit song' },
      { fr: 'accrocheur / entraînante', en: 'catchy / upbeat (melody)' },
      { fr: 'en boucle', en: 'on repeat' },
    ],
    didYouKnow: [
      {
        title: 'French radio has a 40% French-language law',
        detail:
          'Under the Toubon / Pelchat rules enforced by France’s media regulator (Arcom), mainstream music radio stations must reserve roughly 35–40% of their music airtime for French-language songs—helping local pop and rap artists thrive.',
        comparison: 'Few English-speaking countries have language-based broadcast quotas.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quel type de musique aimez-vous écouter et connaissez-vous un artiste francophone ?',
        en: 'What kind of music do you like listening to and do you know any French-speaking artist?',
        hint: 'Describe lyrics (« les paroles »), rhythm (« le rythme »), and when you listen (« dans le bus », « en révisant »).',
      },
    ],
    related: ['fete-de-la-musique-and-summer-festivals', 'french-cinema-and-the-new-wave', 'francophone-comics-bande-dessinee'],
  },
  {
    slug: 'french-cinema-and-the-new-wave',
    pillar: 'music-cinema',
    title: 'French Cinema, La Nouvelle Vague & Cannes',
    frTitle: 'Le cinéma français et le septième art',
    summary:
      'From the Lumière brothers and the 1960s New Wave to modern favourites like Intouchables and Le Fabuleux Destin d’Amélie Poulain.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Where cinema began—and « le septième art »',
        paragraphs: [
          'In 1895 in Lyon and Paris, Auguste and Louis Lumière held the first public commercial cinema screenings. That heritage is why French speakers proudly refer to cinema as « le septième art » (the seventh art) and treat directors (« les réalisateurs ») as authors.',
        ],
      },
      {
        heading: 'La Nouvelle Vague and modern classics',
        paragraphs: [
          'In the late 1950s and 1960s, young critics-turned-directors such as François Truffaut (« Les Quatre Cents Coups ») and Jean-Luc Godard (« À bout de souffle ») broke studio conventions with handheld cameras on real Paris streets—a movement called « la Nouvelle Vague ».',
          'Contemporary hits popular with learners include « Intouchables » (2011), « Les Choristes » (2004), « Le Fabuleux Destin d’Amélie Poulain » (2001), and the Netflix series « Lupin ».',
        ],
        highlightFr: 'J’ai vu « Intouchables » en version originale sous-titrée et j’ai trouvé le film très émouvant.',
        highlightEn: 'I watched “Intouchables” in the original French with subtitles and found the film very moving.',
      },
    ],
    vocab: [
      { fr: 'la version originale (VO)', en: 'original-language audio (not dubbed)' },
      { fr: 'les sous-titres (m. pl.)', en: 'subtitles' },
      { fr: 'le réalisateur / la réalisatrice', en: 'film director' },
      { fr: 'un chef-d’œuvre', en: 'a masterpiece' },
      { fr: 'la bande-annonce', en: 'the film trailer' },
      { fr: 'émouvant / drôle / captivant', en: 'moving / funny / gripping' },
    ],
    didYouKnow: [
      {
        title: 'VO vs. VF in French cinemas',
        detail:
          'Foreign films in France are shown in two formats: « VF » (Version Française, dubbed into French) and « VOSTFR » (Version Originale Sous-Titrée en Français, original audio with French subtitles).',
        comparison: 'In the UK or US, subtitled theatrical releases are far rarer outside arthouse cinemas.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quel est le dernier film que vous avez vu et qu’en avez-vous pensé ?',
        en: 'What is the last film you saw and what did you think of it?',
        hint: 'Use passé composé for watching (« J’ai regardé… ») and imperfect for setting/opinion (« C’était… », « L’histoire parlait de… »).',
      },
    ],
    related: ['french-chanson-to-modern-pop-and-rap', 'francophone-comics-bande-dessinee', 'paris-and-ile-de-france'],
  },
  {
    slug: 'francophone-comics-bande-dessinee',
    pillar: 'music-cinema',
    title: 'La Bande Dessinée: The Ninth Art',
    frTitle: 'La bande dessinée (le neuvième art)',
    summary:
      'Why comic albums from Astérix and Tintin to Persepolis hold literary prestige across France and Belgium.',
    readingTime: '3 min read',
    sections: [
      {
        heading: 'Hardcover albums for every age',
        paragraphs: [
          'In France and Belgium, comics—known simply as « la BD » (« bande dessinée »)—are never dismissed as children’s throwaway magazines. Bookshops dedicate entire floors to hardcover albums covering history, humour, journalism, and memoir.',
          'Belgian series like « Les Aventures de Tintin » (Hergé) and « Les Schtroumpfs » (The Smurfs) sit alongside French classics « Astérix » (Goscinny & Uderzo) and Marjane Satrapi’s acclaimed graphic novel « Persepolis ».',
        ],
        highlightFr: 'Quand j’étais petit, je lisais les albums d’Astérix à la bibliothèque municipale.',
        highlightEn: 'When I was little, I used to read Astérix albums at the local library.',
      },
      {
        heading: 'Angoulême: the Cannes of comics',
        paragraphs: [
          'Every January since 1974, the western French town of Angoulême hosts the Festival International de la Bande Dessinée, drawing hundreds of thousands of readers, illustrators, and publishers.',
        ],
      },
    ],
    vocab: [
      { fr: 'une BD (bande dessinée)', en: 'a comic book / graphic novel' },
      { fr: 'une bulle', en: 'a speech bubble' },
      { fr: 'une case', en: 'a comic panel' },
      { fr: 'le dessinateur / la dessinatrice', en: 'illustrator / cartoonist' },
      { fr: 'le scénariste', en: 'story writer / scriptwriter' },
    ],
    didYouKnow: [
      {
        title: 'Why « le neuvième art »?',
        detail:
          'French cultural critics number the arts from architecture and painting through cinema (7th), television/radio (8th), and bande dessinée (9th)—giving graphic novels museum exhibitions and national awards.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Aimez-vous lire des bandes dessinées, des mangas ou des romans ? Pourquoi ?',
        en: 'Do you like reading comics, manga, or novels? Why?',
        hint: 'Give a past habit (« Quand j’étais plus jeune… ») and a present preference (« Maintenant je préfère… »).',
      },
    ],
    related: ['french-cinema-and-the-new-wave', 'belgium-switzerland-and-caribbean-dom-tom', 'extracurriculars-and-teen-life-in-france'],
  },
];
