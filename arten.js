// Pflegeliste. Zeile: Namen (mit ; getrennt, „Gattung *“ = ganze Gattung) | Deutsch | Gruppe | Tiere | Kinder | Hinweis
// Giftigkeit: u ungiftig, l leicht, g giftig, s stark, ? unbekannt. Nicht mit einer Giftdatenbank abgeglichen.
export const TABELLE = `
Monstera deliciosa; Monstera *|Fensterblatt|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Epipremnum aureum; Epipremnum pinnatum; Epipremnum *|Efeutute|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Scindapsus pictus; Scindapsus *|Gefleckte Efeutute|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Philodendron hederaceum; Philodendron *; Thaumatophyllum *|Philodendron|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Dieffenbachia seguine; Dieffenbachia *|Dieffenbachie|tropisch|g|g|Kann Mund und Rachen stark anschwellen lassen. Beim Schneiden Handschuhe tragen.
Aglaonema commutatum; Aglaonema *|Kolbenfaden|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Syngonium podophyllum; Syngonium *|Purpurtute|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Alocasia *|Alokasie|feucht|g|g|Der Saft reizt Haut, Mund und Rachen.
Caladium *|Buntwurz|feucht|g|g|Der Saft reizt Haut, Mund und Rachen.
Spathiphyllum wallisii; Spathiphyllum *|Einblatt|feucht|g|g|Der Saft reizt Haut, Mund und Rachen.
Anthurium andraeanum; Anthurium *|Flamingoblume|tropisch|g|g|Der Saft reizt Haut, Mund und Rachen.
Zantedeschia aethiopica; Zantedeschia *|Calla|feucht|g|g|Der Saft reizt Haut, Mund und Rachen.
Zamioculcas zamiifolia; Zamioculcas *|Glücksfeder|trocken|g|l|Der Saft kann Haut und Schleimhäute reizen.
Dracaena trifasciata; Sansevieria trifasciata; Sansevieria *|Bogenhanf|trocken|g|l|Kann Übelkeit und Erbrechen auslösen.
Dracaena marginata; Dracaena reflexa; Dracaena fragrans; Dracaena *|Drachenbaum|tropisch|g|l|Vor allem für Katzen und Hunde unverträglich.
Yucca gigantea; Yucca elephantipes; Yucca *|Yucca-Palme|trocken|g|l|Kann bei Tieren Erbrechen auslösen. Spitze Blätter.
Beaucarnea recurvata|Elefantenfuß|trocken|u|u|
Cordyline fruticosa; Cordyline *|Keulenlilie|tropisch|g|l|Kann bei Tieren Erbrechen auslösen.
Ficus elastica|Gummibaum|tropisch|g|l|Der Milchsaft reizt Haut und Magen.
Ficus benjamina|Birkenfeige|tropisch|g|l|Der Milchsaft reizt Haut und Magen und kann Allergien auslösen.
Ficus lyrata|Geigenfeige|tropisch|g|l|Der Milchsaft reizt Haut und Magen.
Ficus microcarpa; Ficus *|Ficus|tropisch|g|l|Der Milchsaft reizt Haut und Magen.
Ficus carica|Echte Feige|kuebel|l|l|Milchsaft und Sonne zusammen können Hautreizungen auslösen. Reife Früchte sind essbar.
Chlorophytum comosum|Grünlilie|tropisch|u|u|
Pilea peperomioides; Pilea *|Ufopflanze|tropisch|u|u|
Peperomia obtusifolia; Peperomia *|Zwergpfeffer|tropisch|u|u|
Goeppertia *; Calathea *|Korbmarante|feucht|u|u|
Maranta leuconeura; Maranta *|Pfeilwurz|feucht|u|u|
Ctenanthe *; Stromanthe *|Kammmarante|feucht|u|u|
Fittonia albivenis; Fittonia *|Mosaikpflanze|feucht|u|u|
Hypoestes phyllostachya|Punktblume|feucht|u|u|
Soleirolia soleirolii|Bubikopf|feucht|u|u|
Cyperus alternifolius|Zyperngras|feucht|u|u|
Aspidistra elatior|Schusterpalme|tropisch|u|u|
Fatsia japonica|Zimmeraralie|tropisch|u|u|
Schefflera arboricola; Heptapleurum arboricola; Schefflera *|Strahlenaralie|tropisch|g|l|Der Saft reizt Haut und Schleimhäute.
Hedera helix; Hedera *|Efeu|tropisch|g|g|Blätter und Beeren sind giftig, der Saft reizt die Haut.
Codiaeum variegatum|Wunderstrauch|tropisch|g|g|Der Milchsaft reizt Haut und Magen.
Tradescantia zebrina; Tradescantia *|Dreimasterblume|tropisch|l|l|Der Saft kann die Haut reizen.
Hoya carnosa; Hoya *|Wachsblume|tropisch|u|u|
Pachira aquatica|Glückskastanie|tropisch|u|u|
Radermachera sinica|Zimmeresche|tropisch|u|u|
Musa acuminata; Musa *|Banane|kuebel|u|u|
Strelitzia reginae; Strelitzia nicolai; Strelitzia *|Strelitzie|kuebel|l|l|Vor allem Samen und Blüten können Übelkeit auslösen.
Oxalis triangularis|Dreieckiger Glücksklee|bluehend|g|l|Enthält Oxalsäure.
Coleus scutellarioides; Plectranthus scutellarioides; Solenostemon scutellarioides|Buntnessel|feucht|l|l|Kann bei Tieren Erbrechen auslösen.
Asparagus setaceus; Asparagus densiflorus|Zierspargel|tropisch|l|l|Die Beeren sind unverträglich.
Phalaenopsis amabilis; Phalaenopsis *|Schmetterlingsorchidee|orchidee|u|u|
Cymbidium *|Kahnorchidee|orchidee|u|u|
Dendrobium *|Dendrobie|orchidee|u|u|
Cattleya *|Cattleya|orchidee|u|u|
Nephrolepis exaltata; Nephrolepis *|Schwertfarn|farn|u|u|
Asplenium nidus; Asplenium antiquum|Nestfarn|farn|u|u|
Adiantum raddianum; Adiantum capillus-veneris|Frauenhaarfarn|farn|u|u|
Platycerium bifurcatum|Geweihfarn|farn|u|u|
Chamaedorea elegans|Bergpalme|palme|u|u|
Chrysalidocarpus lutescens; Dypsis lutescens|Goldfruchtpalme|palme|u|u|
Howea forsteriana|Kentiapalme|palme|u|u|
Phoenix canariensis; Phoenix roebelenii; Phoenix dactylifera|Dattelpalme|palme|u|u|Spitze Dornen am Blattansatz.
Cycas revoluta; Cycas *|Palmfarn|trocken|s|s|Alle Teile sind lebensgefährlich giftig, besonders die Samen.
Crassula ovata|Geldbaum|sukkulente|g|l|Kann bei Hunden und Katzen Erbrechen auslösen.
Echeveria *|Echeverie|sukkulente|u|u|
Haworthia *; Haworthiopsis *|Haworthie|sukkulente|u|u|
Sempervivum tectorum; Sempervivum *|Hauswurz|sukkulente|u|u|
Sedum morganianum|Affenschwanz|sukkulente|u|u|
Aloe vera; Aloe *|Aloe|sukkulente|g|l|Der gelbe Saft unter der Blattrinde wirkt stark abführend.
Kalanchoe blossfeldiana; Kalanchoe *|Kalanchoe|sukkulente|g|g|Enthält Stoffe, die auf das Herz wirken.
Curio rowleyanus; Senecio rowleyanus|Erbsenpflanze|sukkulente|g|g|Kann die Leber schädigen. Die runden Blätter sind für Kinder verlockend.
Euphorbia milii|Christusdorn|sukkulente|g|g|Der Milchsaft reizt Haut und Augen stark. Spitze Dornen.
Euphorbia pulcherrima|Weihnachtsstern|bluehend|l|l|Der Milchsaft kann Haut und Magen reizen.
Euphorbia *|Wolfsmilch|sukkulente|g|g|Der Milchsaft reizt Haut und Augen stark.
Schlumbergera truncata; Schlumbergera *|Weihnachtskaktus|bluehend|u|u|
Opuntia ficus-indica; Opuntia *|Feigenkaktus|kaktus|u|u|Verletzungsgefahr durch feine Stacheln.
Mammillaria *|Warzenkaktus|kaktus|u|u|Verletzungsgefahr durch Stacheln.
Kroenleinia grusonii; Echinocactus grusonii|Schwiegermutterstuhl|kaktus|u|u|Verletzungsgefahr durch Stacheln.
Streptocarpus ionanthus; Saintpaulia ionantha; Saintpaulia *|Usambaraveilchen|bluehend|u|u|
Begonia rex; Begonia maculata; Begonia *|Begonie|bluehend|g|l|Enthält Oxalsäure, vor allem in der Knolle.
Cyclamen persicum; Cyclamen *|Alpenveilchen|bluehend|g|g|Besonders die Knolle ist giftig.
Hippeastrum *|Ritterstern (Amaryllis)|zwiebel|g|g|Besonders die Zwiebel ist giftig.
Clivia miniata|Klivie|bluehend|g|g|Alle Teile sind giftig, besonders der Wurzelstock.
Hibiscus rosa-sinensis|Zimmerhibiskus|bluehend|u|u|
Gardenia jasminoides|Gardenie|moorbeet|l|l|Kann bei Tieren Erbrechen auslösen.
Impatiens walleriana|Fleißiges Lieschen|balkon|u|u|
Guzmania *; Vriesea *|Bromelie|bromelie|u|u|
Tillandsia *|Tillandsie|bromelie|u|u|
Dionaea muscipula|Venusfliegenfalle|karnivore|u|u|
Nepenthes *|Kannenpflanze|karnivore|u|u|
Ocimum basilicum|Basilikum|kraeuterFrisch|u|u|
Petroselinum crispum|Petersilie|kraeuterFrisch|l|u|In großen Mengen für Tiere unverträglich.
Allium schoenoprasum|Schnittlauch|kraeuterFrisch|g|u|Für Hunde und Katzen giftig wie alle Zwiebelgewächse.
Mentha spicata; Mentha piperita; Mentha *|Minze|kraeuterFrisch|l|u|In großen Mengen für Tiere unverträglich.
Coriandrum sativum|Koriander|kraeuterFrisch|u|u|
Anethum graveolens|Dill|kraeuterFrisch|u|u|
Melissa officinalis|Zitronenmelisse|kraeuterFrisch|u|u|
Salvia rosmarinus; Rosmarinus officinalis|Rosmarin|kraeuterMediterran|u|u|
Thymus vulgaris; Thymus citriodorus|Thymian|kraeuterMediterran|u|u|
Salvia officinalis|Salbei|kraeuterMediterran|u|u|
Origanum vulgare; Origanum majorana|Oregano|kraeuterMediterran|l|u|Kann bei Tieren Magenreizungen auslösen.
Lavandula angustifolia; Lavandula stoechas; Lavandula *|Lavendel|kraeuterMediterran|l|u|In großen Mengen für Tiere unverträglich.
Laurus nobilis|Lorbeer|kuebel|l|u|Kann bei Tieren Erbrechen auslösen.
Citrus limon; Citrus *|Zitruspflanze|kuebel|l|u|Schale und Blätter enthalten ätherische Öle, die Tiere schlecht vertragen.
Olea europaea|Olivenbaum|kuebel|u|u|
Nerium oleander|Oleander|kuebel|s|s|Alle Teile sind lebensgefährlich giftig und wirken auf das Herz.
Brugmansia *; Datura *|Engelstrompete|kuebel|s|s|Alle Teile sind lebensgefährlich giftig.
Lantana camara|Wandelröschen|kuebel|g|g|Besonders unreife Beeren sind giftig.
Bougainvillea glabra; Bougainvillea spectabilis; Bougainvillea *|Bougainvillea|kuebel|l|l|Dornen und Saft können die Haut reizen.
Agapanthus africanus; Agapanthus praecox; Agapanthus *|Schmucklilie|kuebel|g|l|Der Saft reizt die Schleimhäute.
Camellia japonica|Kamelie|moorbeet|u|u|
Rhododendron simsii; Rhododendron *|Rhododendron und Azalee|moorbeet|s|s|Alle Teile sind giftig und wirken auf Herz und Kreislauf.
Hydrangea macrophylla; Hydrangea *|Hortensie|moorbeet|g|l|Kann Magenbeschwerden auslösen.
Vaccinium corymbosum|Heidelbeere|moorbeet|u|u|
Pelargonium zonale; Pelargonium hortorum; Pelargonium peltatum; Pelargonium *|Geranie|balkon|l|l|Kann bei Tieren Erbrechen auslösen.
Petunia hybrida; Petunia *|Petunie|balkon|u|u|
Fuchsia magellanica; Fuchsia *|Fuchsie|balkon|u|u|
Lobelia erinus; Lobelia *|Männertreu|balkon|g|g|Alle Teile sind giftig.
Tagetes patula; Tagetes erecta; Tagetes *|Studentenblume|balkon|l|l|Der Saft kann die Haut reizen.
Calendula officinalis|Ringelblume|balkon|u|u|
Viola tricolor; Viola wittrockiana; Viola cornuta|Stiefmütterchen und Hornveilchen|balkon|u|u|
Solanum lycopersicum; Lycopersicon esculentum|Tomate|gemuese|g|g|Blätter, Stiele und grüne Früchte sind giftig, reife Tomaten nicht.
Capsicum annuum; Capsicum chinense|Paprika und Chili|gemuese|l|l|Schärfe reizt Augen und Schleimhäute, grüne Teile sind unverträglich.
Cucumis sativus|Gurke|gemuese|u|u|
Cucurbita pepo|Zucchini und Kürbis|gemuese|u|u|Bitter schmeckende Früchte nicht essen.
Lactuca sativa|Salat|gemuese|u|u|
Fragaria ananassa; Fragaria vesca; Fragaria *|Erdbeere|gemuese|u|u|
Helianthus annuus|Sonnenblume|balkon|u|u|
Dahlia pinnata; Dahlia *|Dahlie|balkon|l|l|Kann Haut und Magen reizen.
Chrysanthemum indicum; Chrysanthemum morifolium; Chrysanthemum *|Chrysantheme|balkon|g|l|Kann Haut und Magen reizen.
Primula vulgaris; Primula *|Primel|bluehend|l|l|Kann die Haut reizen.
Hosta *|Funkie|staude|g|u|Für Hunde und Katzen unverträglich.
Paeonia lactiflora; Paeonia officinalis; Paeonia *|Pfingstrose|staude|l|l|Kann Magenbeschwerden auslösen.
Hemerocallis fulva; Hemerocallis *|Taglilie|staude|s|u|Für Katzen lebensgefährlich, schon in kleinen Mengen.
Helleborus niger; Helleborus *|Christrose|staude|s|s|Alle Teile sind stark giftig.
Digitalis purpurea; Digitalis *|Fingerhut|staude|s|s|Alle Teile sind lebensgefährlich giftig und wirken auf das Herz.
Aconitum napellus; Aconitum *|Eisenhut|staude|s|s|Schon Berühren kann gefährlich sein. Lebensgefährlich giftig.
Clematis vitalba; Clematis *|Waldrebe|staude|g|g|Der Saft reizt Haut und Schleimhäute.
Lilium candidum; Lilium *|Lilie|zwiebel|s|l|Für Katzen lebensgefährlich, schon Blütenstaub oder Blumenwasser.
Tulipa gesneriana; Tulipa *|Tulpe|zwiebel|g|l|Besonders die Zwiebel ist giftig.
Narcissus pseudonarcissus; Narcissus *|Narzisse|zwiebel|g|g|Besonders die Zwiebel ist giftig.
Hyacinthus orientalis|Hyazinthe|zwiebel|g|g|Besonders die Zwiebel ist giftig und reizt die Haut.
Convallaria majalis|Maiglöckchen|staude|s|s|Alle Teile sind lebensgefährlich giftig und wirken auf das Herz.
Colchicum autumnale; Colchicum *|Herbstzeitlose|zwiebel|s|s|Alle Teile sind lebensgefährlich giftig.
Rosa chinensis; Rosa *|Rose|gehoelz|u|u|Verletzungsgefahr durch Stacheln.
Acer palmatum|Fächerahorn|gehoelz|u|u|
Buxus sempervirens; Buxus *|Buchsbaum|gehoelz|g|g|Alle Teile sind giftig.
Prunus laurocerasus|Kirschlorbeer|gehoelz|g|g|Blätter und Samen setzen Blausäure frei.
Taxus baccata; Taxus *|Eibe|gehoelz|s|s|Fast alle Teile sind lebensgefährlich giftig, besonders Nadeln und Samen.
Thuja occidentalis; Thuja *|Lebensbaum|gehoelz|g|g|Enthält das giftige Thujon.
Ilex aquifolium|Stechpalme|gehoelz|g|g|Besonders die Beeren sind giftig.
Wisteria sinensis; Wisteria *|Blauregen|gehoelz|g|g|Besonders Samen und Schoten sind giftig.
Vitis vinifera|Weinrebe|gehoelz|g|u|Trauben und Rosinen sind für Hunde gefährlich.
Syringa vulgaris|Flieder|gehoelz|u|u|
Rubus idaeus|Himbeere|gehoelz|u|u|
`;

// Pflanzen mit gleichen Ansprüchen. Tage zwischen dem Gießen: [Hochsommer, tiefer Winter].
export const GRUPPEN = {
  tropisch: {"drinnen": [7, 12], "draussen": [4, 12], "duengenTage": 14, "monate": [3, 9], "licht": "Hell bis halbschattig, keine pralle Mittagssonne.", "wasser": "Gießen, wenn die oberen 2 bis 3 cm Erde trocken sind. Überschüssiges Wasser abgießen.", "duenger": "März bis September alle zwei Wochen Grünpflanzendünger, im Winter pausieren.", "temperatur": "18 bis 27 °C, nicht unter 15 °C. Kalte Zugluft vermeiden.", "substrat": "Lockere, torffreie Grünpflanzenerde, mit etwa einem Viertel Perlite oder Blähton gemischt, damit Wasser gut abläuft."},
  feucht: {"drinnen": [4, 7], "draussen": [2, 7], "duengenTage": 21, "monate": [3, 9], "licht": "Hell, aber ohne direkte Sonne.", "wasser": "Erde gleichmäßig leicht feucht halten, am besten mit kalkarmem Wasser. Mag hohe Luftfeuchtigkeit.", "duenger": "März bis September alle drei Wochen schwach dosiert düngen.", "temperatur": "18 bis 25 °C, nicht unter 16 °C.", "substrat": "Lockere Grünpflanzenerde mit Kokosfaser und etwas Perlite. Sie soll Feuchtigkeit halten, aber nicht matschig werden."},
  trocken: {"drinnen": [14, 28], "draussen": [10, 28], "duengenTage": 42, "monate": [4, 9], "licht": "Verträgt fast alles, wächst hell am besten.", "wasser": "Erde zwischen dem Gießen ganz austrocknen lassen. Zu viel Wasser schadet mehr als zu wenig.", "duenger": "April bis September etwa alle sechs Wochen.", "temperatur": "18 bis 28 °C, nicht unter 12 °C.", "substrat": "Kakteenerde oder Grünpflanzenerde, zur Hälfte mit Perlite, Bims oder grobem Sand gemischt. Der Topf braucht ein Abflussloch."},
  sukkulente: {"drinnen": [14, 28], "draussen": [8, 28], "duengenTage": 30, "monate": [4, 9], "licht": "Sehr hell, gern mit direkter Sonne.", "wasser": "Durchdringend gießen, dann vollständig austrocknen lassen. Kein Wasser in die Blattrosette.", "duenger": "April bis September einmal im Monat Kakteendünger.", "temperatur": "18 bis 28 °C, im Winter gern kühler, die meisten Arten frostfrei halten.", "substrat": "Kakteen- und Sukkulentenerde, gern mit zusätzlichem Bims oder grobem Sand. Normale Blumenerde bleibt zu lange nass."},
  kaktus: {"drinnen": [16, 45], "draussen": [10, 45], "duengenTage": 30, "monate": [4, 8], "licht": "Vollsonnig, möglichst Südfenster.", "wasser": "Selten, aber gründlich gießen. Im Winter fast trocken halten.", "duenger": "April bis August einmal im Monat Kakteendünger.", "temperatur": "Im Sommer 20 bis 30 °C, im Winter kühl bei 8 bis 15 °C.", "substrat": "Kakteenerde mit hohem Anteil an Bims, Lava oder grobem Sand. Wenig Humus, sehr durchlässig."},
  orchidee: {"drinnen": [7, 12], "draussen": [5, 12], "duengenTage": 21, "monate": [3, 10], "licht": "Hell ohne pralle Sonne, ideal ist ein Ost- oder Westfenster.", "wasser": "Wurzelballen kurz tauchen und gut abtropfen lassen. Nie im Wasser stehen lassen.", "duenger": "März bis Oktober etwa alle drei Wochen Orchideendünger.", "temperatur": "18 bis 25 °C, nachts gern etwas kühler.", "substrat": "Grobes Orchideensubstrat aus Pinienrinde. Normale Blumenerde lässt die Wurzeln ersticken."},
  farn: {"drinnen": [4, 6], "draussen": [2, 7], "duengenTage": 28, "monate": [3, 9], "licht": "Halbschattig, keine direkte Sonne.", "wasser": "Ballen nie austrocknen lassen, hohe Luftfeuchtigkeit bieten.", "duenger": "März bis September einmal im Monat schwach dosiert.", "temperatur": "16 bis 24 °C.", "substrat": "Humusreiche, lockere Grünpflanzenerde mit Kokosfaser. Sie soll gleichmäßig feucht bleiben."},
  palme: {"drinnen": [7, 12], "draussen": [3, 12], "duengenTage": 21, "monate": [4, 9], "licht": "Hell, viele Arten vertragen auch Halbschatten.", "wasser": "Gießen, wenn die Oberfläche trocken ist. Staunässe vermeiden.", "duenger": "April bis September alle drei Wochen Palmendünger.", "temperatur": "18 bis 27 °C, im Winter nicht unter 12 °C.", "substrat": "Palmenerde oder stabile Grünpflanzenerde mit Sand oder Blähton, dazu ein tiefer Topf mit Abflussloch."},
  bluehend: {"drinnen": [5, 8], "draussen": [2, 8], "duengenTage": 14, "monate": [3, 9], "licht": "Hell, Morgen- oder Abendsonne ist gut.", "wasser": "Erde mäßig feucht halten, Blüten und Blätter nicht benetzen.", "duenger": "Während Wachstum und Blüte alle zwei Wochen Blühpflanzendünger.", "temperatur": "16 bis 22 °C.", "substrat": "Lockere, humusreiche Blumenerde, mit etwas Perlite gemischt."},
  bromelie: {"drinnen": [6, 10], "draussen": [4, 10], "duengenTage": 30, "monate": [4, 9], "licht": "Hell ohne pralle Sonne.", "wasser": "Mit kalkarmem Wasser gießen oder besprühen. Tillandsien nur besprühen oder kurz tauchen.", "duenger": "April bis September einmal im Monat stark verdünnt.", "temperatur": "18 bis 25 °C, nicht unter 15 °C.", "substrat": "Sehr lockere Mischung aus Orchideensubstrat und Grünpflanzenerde. Ein kleiner Topf reicht."},
  kraeuterFrisch: {"drinnen": [2, 4], "draussen": [1, 7], "duengenTage": 21, "monate": [4, 9], "licht": "Hell bis sonnig.", "wasser": "Regelmäßig von unten gießen, Erde feucht, aber nicht nass halten.", "duenger": "April bis September alle drei Wochen organischer Kräuterdünger.", "temperatur": "15 bis 25 °C. Basilikum mag es nie unter 12 °C.", "substrat": "Nährstoffreiche, lockere Kräuter- oder Gemüseerde. Magere Anzuchterde reicht nur für die ersten Wochen."},
  kraeuterMediterran: {"drinnen": [6, 12], "draussen": [4, 18], "duengenTage": 42, "monate": [4, 8], "licht": "Vollsonnig.", "wasser": "Sparsam gießen, zwischendurch antrocknen lassen.", "duenger": "April bis August alle sechs Wochen sparsam düngen.", "temperatur": "Warm und sonnig. Im Topf bei starkem Frost schützen.", "substrat": "Magere, durchlässige Kräutererde, mit etwa einem Drittel Sand oder Kies gemischt."},
  kuebel: {"drinnen": [6, 12], "draussen": [2, 14], "duengenTage": 14, "monate": [4, 9], "licht": "Sonnig und warm.", "wasser": "Im Sommer reichlich, im Winter nur so viel, dass der Ballen nicht austrocknet.", "duenger": "April bis September alle zwei Wochen Kübelpflanzendünger.", "temperatur": "Im Winter hell und frostfrei bei 5 bis 12 °C.", "substrat": "Stabile Kübelpflanzenerde mit Blähton oder Lavagranulat, unten eine Schicht Blähton als Abfluss."},
  balkon: {"drinnen": [4, 8], "draussen": [1, 14], "duengenTage": 10, "monate": [4, 9], "licht": "Sonnig bis halbschattig.", "wasser": "Im Sommer täglich prüfen, morgens oder abends gießen.", "duenger": "April bis September alle zehn Tage Balkonblumendünger.", "temperatur": "Die meisten Arten erst nach den Eisheiligen Mitte Mai nach draußen stellen.", "substrat": "Nährstoffreiche, torffreie Balkonpflanzenerde. Jedes Jahr frisch einfüllen."},
  gemuese: {"drinnen": [2, 5], "draussen": [1, 10], "duengenTage": 14, "monate": [5, 9], "licht": "Vollsonnig.", "wasser": "Gleichmäßig feucht halten und an der Wurzel gießen, nicht über die Blätter.", "duenger": "Mai bis September alle zwei Wochen Gemüsedünger.", "temperatur": "18 bis 28 °C, frostempfindlich.", "substrat": "Nährstoffreiche, torffreie Gemüse- oder Tomatenerde, im Beet mit reifem Kompost."},
  staude: {"drinnen": [5, 10], "draussen": [4, 30], "duengenTage": 60, "monate": [3, 8], "licht": "Je nach Art sonnig bis halbschattig.", "wasser": "Bei Trockenheit durchdringend gießen, nach Regen auslassen.", "duenger": "März bis August etwa alle zwei Monate organisch düngen.", "temperatur": "Im Garten meist winterhart, im Topf bei starkem Frost schützen.", "substrat": "Im Beet humusreicher, durchlässiger Boden mit Kompost. Im Topf stabile Kübelpflanzenerde."},
  gehoelz: {"drinnen": [6, 12], "draussen": [6, 30], "duengenTage": 75, "monate": [3, 7], "licht": "Sonnig bis halbschattig.", "wasser": "Bei Trockenheit selten, aber gründlich gießen. Im Winter nur an frostfreien Tagen.", "duenger": "Zwischen März und Juli höchstens alle zehn bis elf Wochen.", "temperatur": "Im Garten meist winterhart, im Kübel Wurzeln vor Frost schützen.", "substrat": "Im Garten tiefgründiger, durchlässiger Boden mit etwas Kompost. Im Topf stabile Kübelpflanzenerde."},
  moorbeet: {"drinnen": [4, 7], "draussen": [3, 20], "duengenTage": 45, "monate": [3, 7], "licht": "Hell bis halbschattig, kühl.", "wasser": "Mit kalkarmem Wasser gießen, Ballen nie austrocknen lassen.", "duenger": "März bis Juli etwa alle sechs Wochen Rhododendrondünger.", "temperatur": "Kühl, ideal sind 5 bis 18 °C.", "substrat": "Saure, kalkarme Rhododendronerde. Normale Blumenerde enthält meist zu viel Kalk."},
  zwiebel: {"drinnen": [6, 14], "draussen": [7, 30], "duengenTage": 30, "monate": [3, 6], "licht": "Hell bis sonnig.", "wasser": "Während des Wachstums mäßig gießen. Nach dem Einziehen der Blätter fast trocken halten.", "duenger": "März bis Juni einmal im Monat.", "temperatur": "Viele Arten sind winterhart. Tropische wie der Ritterstern bleiben über 12 °C.", "substrat": "Durchlässige Erde mit Sand oder feinem Kies, damit die Zwiebel nicht fault."},
  karnivore: {"drinnen": [3, 7], "draussen": [2, 7], "duengenTage": null, "monate": [1, 12], "licht": "Sehr hell.", "wasser": "Nur mit Regenwasser oder destilliertem Wasser gießen und feucht halten.", "duenger": "Niemals düngen, das schadet der Pflanze.", "temperatur": "Im Sommer warm. Heimische Arten und Venusfliegenfallen im Winter kühl bei 5 bis 10 °C.", "substrat": "Nur ungedüngte Karnivorenerde. Normale Blumenerde ist zu nährstoffreich und schadet."},
};

export const FAMILIEN = {"cactaceae": "kaktus", "crassulaceae": "sukkulente", "aizoaceae": "sukkulente", "orchidaceae": "orchidee", "araceae": "tropisch", "moraceae": "tropisch", "marantaceae": "feucht", "arecaceae": "palme", "bromeliaceae": "bromelie", "polypodiaceae": "farn", "pteridaceae": "farn", "aspleniaceae": "farn", "dryopteridaceae": "farn", "gesneriaceae": "bluehend", "droseraceae": "karnivore", "nepenthaceae": "karnivore", "sarraceniaceae": "karnivore", "lamiaceae": "kraeuterMediterran", "apiaceae": "kraeuterFrisch", "solanaceae": "gemuese", "cucurbitaceae": "gemuese", "geraniaceae": "balkon", "asteraceae": "staude", "ranunculaceae": "staude", "rosaceae": "gehoelz", "ericaceae": "moorbeet", "amaryllidaceae": "zwiebel", "liliaceae": "zwiebel", "iridaceae": "zwiebel", "oleaceae": "gehoelz", "pinaceae": "gehoelz", "cupressaceae": "gehoelz", "fagaceae": "gehoelz", "sapindaceae": "gehoelz", "rutaceae": "kuebel", "poaceae": "staude"};

/** Genauere Angaben für Gattungen, denen die Mischung ihrer Gruppe nicht gerecht wird. Schlüssel: Gattung klein geschrieben. */
export const SUBSTRAT = {
  monstera: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  philodendron: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  thaumatophyllum: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  epipremnum: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  scindapsus: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  syngonium: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  anthurium: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  alocasia: 'Sehr luftige Mischung: etwa zwei Teile Grünpflanzenerde und ein Teil Orchideenrinde, dazu etwas Perlite. Fertig als „Aroid-Mix“ erhältlich.',
  hoya: 'Luftige Mischung aus Grünpflanzenerde, Orchideenrinde und Perlite. Ein enger Topf ist völlig in Ordnung.',
  zantedeschia: 'Humusreiche Blumenerde, die gut Feuchtigkeit hält.',
  cyperus: 'Humusreiche Blumenerde mit etwas Lehm oder Sand. Darf als Sumpfpflanze ständig nass sein.',
  tillandsia: 'Gar keine Erde. Auf Holz, Kork oder Stein befestigen oder einfach frei hinlegen.',
  platycerium: 'Aufgebunden auf Holz oder Kork mit etwas Sphagnum-Moos, oder im Korb mit grobem Orchideensubstrat.',
  cymbidium: 'Feineres Orchideensubstrat, das etwas mehr Wasser hält als die grobe Rinde für Schmetterlingsorchideen.',
  cycas: 'Sehr durchlässige Mischung aus Kübelpflanzenerde und etwa einem Drittel Bims, Lava oder grobem Sand.',
  schlumbergera: 'Kakteenerde, etwa zur Hälfte mit humoser Blumenerde gemischt. Er ist ein Waldkaktus und mag es nicht ganz so karg.',
  sempervivum: 'Sehr mager und steinig: Kakteenerde mit viel Kies, Splitt oder grobem Sand.',
  saintpaulia: 'Lockere, leicht saure Usambaraveilchen- oder Blumenerde mit Perlite. Ein kleiner Topf fördert die Blüte.',
  cyclamen: 'Lockere, humusreiche Blumenerde mit etwas Sand. Die Knolle oben ein Stück herausschauen lassen.',
  hippeastrum: 'Durchlässige Blumenerde mit Sand oder Blähton. Die Zwiebel nur etwa zur Hälfte einsetzen.',
  nepenthes: 'Luftig und nährstoffarm: Sphagnum-Moos mit Kokosfaser und grobem Perlite. Niemals normale Blumenerde.',
  dionaea: 'Nur ungedüngte Karnivorenerde, gern mit Perlite oder Quarzsand. Normale Blumenerde ist zu nährstoffreich.',
  citrus: 'Zitrus- oder Kübelpflanzenerde, durchlässig und mit mineralischem Anteil, unten eine Schicht Blähton.',
  olea: 'Durchlässige Erde für mediterrane Pflanzen mit Sand, Kies oder Lava. Kalk verträgt sie gut.',
  nerium: 'Nährstoffreiche, kalkhaltige Kübelpflanzenerde mit Lehm oder Ton. Torfige Blumenerde passt nicht.',
  brugmansia: 'Sehr nährstoffreiche Kübelpflanzenerde mit Ton oder Lehm, die viel Wasser speichert. Ein großer Topf hilft.',
  musa: 'Nährstoffreiche, humose Kübelpflanzenerde mit etwas Perlite oder Sand.',
  hydrangea: 'Saure Hortensien- oder Rhododendronerde. Blaue Blüten bleiben nur in saurer Erde blau.',
  lavandula: 'Mager, trocken und kalkhaltig: Kräutererde mit reichlich Sand oder Kies.',
  helleborus: 'Humusreicher, lehmiger und kalkhaltiger Boden. Im Topf tiefe Kübelpflanzenerde.',
  clematis: 'Tiefgründiger, humusreicher und durchlässiger Boden, neutral bis leicht kalkhaltig. Den Fuß der Pflanze schattig halten.',
  buxus: 'Durchlässiger, kalkhaltiger Boden. Im Topf stabile Kübelpflanzenerde.',
  rosa: 'Tiefgründiger, nährstoffreicher Boden mit etwas Lehm. Im Topf Rosenerde in einem hohen Gefäß.',
  acer: 'Durchlässiger, humoser und leicht saurer Boden. Im Topf Kübelpflanzenerde mit etwas Rhododendronerde.',
};
