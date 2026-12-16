import { Chapter } from '../../types/course';

export const ch8VonCZuCpp: Chapter = {
  id: 'ch8-von-c-zu-cpp',
  number: 8,
  title: 'Von C zu C++',
  shortTitle: 'Von C zu C++',
  subtitle: 'Typisierung, Initialisierung, new/delete, Überladen, Namespaces, I/O & Referenzen',
  accentColor: '#be123c',
  iconName: 'Sparkles',
  lectureRef: 'Vorlesung 9: Von C zu C++',
  learningGoals: [
    'Das Verhältnis zwischen C und C++ einordnen und C++14-Quellcode korrekt mit g++ (-std=c++14 -Wall -pedantic-errors) übersetzen.',
    'Typensichere C++-Neuerungen wie nullptr, bool, std::string, enum struct, static_cast und einheitliche {}-Initialisierung (inkl. auto-Ausnahme) anwenden.',
    'Dynamischen Speicher mit new/delete/delete[] verwalten sowie Defaultparameter und Funktionsüberladung konfliktfrei nutzen.',
    'Namensräume (namespace, using, std), C++-Header (<iostream>, <cstdio>) und verkettete Konsolen-I/O (cout <<, cin >>) einsetzen.',
    'Echte Referenzen (T&) und konstante Referenzen (const T&) für Call-by-Reference und effiziente range-based loops verwenden, ohne Dangling References zu erzeugen.',
  ],
  labId: 'cpp-transition',
  labTitle: 'C → C++ Transitions-Studio',
  labDescription:
    'Side-by-Side C/C++ Vergleichsstudio, interaktiver Referenz- & const-T&-Bindungstester und Funktionsüberladungs-Resolver.',
  lessons: [
    {
      id: 'ch8-cpp-einfuehrung',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.1',
      title: 'C++: Einführung & Grundlagen',
      subtitle: 'C vs. C++, Vorgeschichte (Simula & C), C++14-Standard und der Compiler g++',
      readingTimeMin: 7,
      tags: ['C++', 'g++', 'C++14', 'Compiler', 'Geschichte'],
      summary:
        'C++ baut auf C auf, behält manuelle Speicherverwaltung und Laufzeiteffizienz bei und erweitert die Sprache um Objektorientierung, Überladen, Exceptions, Templates und eine deutlich größere Standardbibliothek.',
      sections: [
        {
          id: 'cpp-im-vergleich-zu-c',
          heading: '1. C++ im Vergleich zu C',
          blocks: [
            {
              type: 'paragraph',
              text: 'C++ ist nicht einfach „C mit Klassen“, sondern übernimmt den Kern von C und verändert bzw. ergänzt gezielt viele Konzepte — mit demselben obersten Entwurfsziel: **maximale Laufzeit-Effizienz**.',
            },
            {
              type: 'table',
              title: 'Was C++ von C übernimmt, ändert und hinzufügt',
              headers: ['Kategorie', 'Inhalte'],
              rows: [
                ['**Von C übernommen**', 'Variablen und Speicherklassen, elementare Datentypen, Kontrollstrukturen, Funktionen; weiterhin keine automatischen Laufzeitprüfungen'],
                ['**Gegenüber C geändert**', 'Echtes Call-by-Reference über Referenztypen (`T&`) statt Zeigerparameter; komplett neue, typsichere Ein-/Ausgabe (`cout`/`cin`)'],
                ['**Zu C hinzugefügt**', 'Objektorientierung (Klassen, Vererbung, Polymorphismus), Überladen von Funktionen/Operatoren, Exceptions, Templates, umfangreiche Standardbibliothek'],
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Abgrenzung in Programmieren III',
              body: 'Klassen, Vererbung, Operatorüberladung, Exceptions und Templates werden in Vorlesung 9 nur als Vorgriff eingeordnet. Der Fokus liegt auf den direkten Sprachverbesserungen gegenüber C sowie Namensräumen und Referenzen.',
            },
          ],
        },
        {
          id: 'vorgeschichte-und-versionen',
          heading: '2. Vorgeschichte und Standardversionen',
          blocks: [
            {
              type: 'diagram',
              title: 'Historische Entwicklung zu C++',
              ascii: `Simula (1960er, Dahl/Nygaard) ──┐
                                 ├──► C with Classes (1979, B. Stroustrup) ──► C++ (1984/85)
C (1970er, Ritchie/Thompson)  ───┘`,
            },
            {
              type: 'table',
              title: 'Meilensteine der C++-Standards',
              headers: ['Jahr', 'Standard', 'Einordnung'],
              rows: [
                ['1998', 'C++98', 'Erster ISO-Standard'],
                ['2003', 'C++03', 'Hauptsächlich Fehlerkorrekturen'],
                ['2011', 'C++11', 'Großer Umbruch (`auto`, `nullptr`, `{}`-Initialisierung, range-for, Nebenläufigkeit)'],
                ['2014', '**C++14**', 'Kleine Erweiterungen (z. B. `auto` als Rückgabetyp) — **Standard dieser Vorlesung**'],
                ['2017 / 2020', 'C++17 / C++20', 'Weitere Bibliotheksfeatures bzw. größere Neuerungen wie Module'],
              ],
            },
          ],
        },
        {
          id: 'compiler-gpp',
          heading: '3. Übersetzen mit g++',
          blocks: [
            {
              type: 'paragraph',
              text: '`gcc` und `g++` rufen denselben Compiler auf — `g++` wählt automatisch C++-Sprachregeln und linkt die C++-Standardbibliothek hinzu. Typische Dateiendungen sind `.cpp`, `.cc`, `.cxx`, `.c++` oder `.C`.',
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Empfohlener g++-Aufruf in der Vorlesung',
              code: `g++ -std=c++14 -Wall -pedantic-errors source.cc`,
              caption: 'Optional als Shell-Alias: alias g++="g++ -std=c++14 -Wall -pedantic-errors"',
            },
            {
              type: 'bullets',
              title: 'Bedeutung der Flags',
              items: [
                '`-std=c++14`: Aktiviert den C++14-Sprachstandard.',
                '`-Wall`: Schaltet alle wichtigen Compilerwarnungen ein.',
                '`-pedantic-errors`: Erzwingt strikte ISO-Standardkonformität (Standardverstöße werden harte Fehler).',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Wie C verzichtet auch C++ auf Laufzeitprüfungen (z. B. Array-Grenzen) zugunsten maximaler Effizienz.',
        'C++ verbindet C-Grundlagen mit OOP, Überladen, Templates und einer großen Standardbibliothek; in PR3 wird C++14 genutzt.',
        'Kompiliert wird mit `g++ -std=c++14 -Wall -pedantic-errors datei.cc`.',
      ],
      relatedLessonIds: [
        'ch1-uebersetzungsphasen-gcc',
        'ch8-sprachanderungen-typisierung',
      ],
      quiz: [
        {
          id: 'q8-1-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-cpp-einfuehrung',
          type: 'single-choice',
          question: 'Welchen Effekt hat das Compiler-Flag `-pedantic-errors` bei `g++`?',
          options: [
            'Es aktiviert automatische Array-Grenzen-Prüfungen zur Laufzeit.',
            'Es behandelt Verstöße gegen den strikten C++-ISO-Standard als Compilerfehler statt nur als Warnung.',
            'Es optimiert den Maschinencode maximal für Geschwindigkeit.',
            'Es erzwingt C-Kompatibilität für alle Dateien.',
          ],
          correctIndex: 1,
          explanation:
            '`-pedantic-errors` lehnt GNU-spezifische Spracherweiterungen ab und macht jeden Standardverstoß zu einem harten Kompilierfehler.',
          difficulty: 'basis',
        },
        {
          id: 'q8-1-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-cpp-einfuehrung',
          type: 'true-false',
          question: 'Im Gegensatz zu C führt C++ bei Array-Zugriffen und Zeigern grundsätzlich automatische Laufzeitprüfungen durch.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Auch C++ verfolgt Effizienz als Entwurfsziel, verzichtet bei rohen Arrays und Zeigern auf Laufzeitprüfungen und belässt manuelle Speicherverwaltung in Entwicklerhand.',
          difficulty: 'basis',
        },
        {
          id: 'q8-1-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-cpp-einfuehrung',
          type: 'single-choice',
          question: 'Aus welcher Sprache der 1960er-Jahre übernahm Bjarne Stroustrup wesentliche objektorientierte Ideen für „C with Classes“?',
          options: ['Python', 'Simula', 'Pascal', 'Fortran'],
          correctIndex: 1,
          explanation:
            'Simula (Dahl/Nygaard) lieferte das Klassen- und Objektkonzept, das Stroustrup 1979 mit der Geschwindigkeit von C kombinierte.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch8-sprachanderungen-typisierung',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.2',
      title: 'Sprachänderungen & strengere Typisierung',
      subtitle: 'nullptr, bool, std::string, range-for, enum struct, static_cast, struct ohne typedef & ::',
      readingTimeMin: 12,
      tags: ['nullptr', 'bool', 'string', 'static_cast', 'enum struct', 'Scope-Operator'],
      summary:
        'C++ beseitigt viele typische C-Fehlerquellen: nullptr statt NULL, eingebaute Typen bool und string, typsichere Casts (static_cast), strengere Zeiger- und Enum-Typisierung sowie kompaktere struct-Nutzung.',
      sections: [
        {
          id: 'nullptr-bool-string',
          heading: '1. nullptr, bool und std::string',
          blocks: [
            {
              type: 'paragraph',
              text: 'In C ist `NULL` meist nur ein Makro für `0`, was bei Überladungen (`f(int)` vs. `f(char*)`) zu Mehrdeutigkeiten führt. C++ führt **`nullptr`** als eigenes typsicheres Zeiger-Literal ein, das sich ausschließlich Zeigern zuweisen und mit Zeigern vergleichen lässt (nicht mit `int`).',
            },
            {
              type: 'paragraph',
              text: 'Für Wahrheitswerte gibt es den echten Typ **`bool`** mit den Literalen `true` und `false` (aus Kompatibilitätsgründen zu C bleibt eine Zuweisung wie `bool b = 5;` zwar erlaubt, sollte aber gemieden werden).',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'nullptr, bool und std::string im Einsatz',
              code: `#include <string>
using namespace std;

int* p {nullptr};
bool istGross = (c >= 'A' && c <= 'Z');

string s;                   // leerer String
string t = "abc";           // oder string t {"abc"};
t[1] = 'x';                 // direkter Zeichenzugriff -> "axc"
s = t + "def";              // Verkettung mit +
s += "xyz";                 // Anhängen mit +=
const char* cs = s.c_str(); // nullterminierter C-String (nur lesend!)`,
              caption: 'Header der C++-Standardbibliothek tragen keine .h-Endung.',
            },
            {
              type: 'bullets',
              title: 'Vorteile von std::string gegenüber char[]',
              items: [
                'Automatische Speicherverwaltung (kein fester Puffer, keine vergessene `\\0`, keine Pufferüberläufe).',
                'Über 30 Methoden wie `length()`, `find()`, `insert()`, `replace()`, `substr()` sowie optionale Indexprüfung per `at()`.',
                '`s.c_str()` liefert `const char*` (nur lesend!) für die Übergabe an ältere C-Schnittstellen.',
              ],
            },
          ],
        },
        {
          id: 'range-for-und-strengere-typisierung',
          heading: '2. Range-based Loop & strengere Typisierung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die **range-based for-Schleife** entspricht dem Java-`foreach` und funktioniert über lokale C-Arrays, `std::string` (zeichenweise) und alle Standard-Container (`vector`, `array`, `list`, `set`, `map`):',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Klassische Schleife vs. range-based loop',
              code: `for (Elem e : collection) {
    process(e);
}`,
            },
            {
              type: 'bullets',
              title: 'Drei Stellen, an denen C++ strenger prüft als C',
              items: [
                '**Zeigerzuweisungen:** Ein `void*` lässt sich in C++ **nicht mehr implizit** einem `char*` oder `int*` zuweisen — es ist ein expliziter Cast nötig.',
                '**`enum struct`:** Scoped Enums (`enum struct Color { Red, Green };`) bilden einen eigenen Typ, der von `int` getrennt ist (`paintColor(-1)` ist ein Fehler).',
                '**Neue C++-Casts:** Statt des unspezifischen C-Casts `(float)i` unterscheidet C++ zwischen `static_cast<T>(x)` (Compile-Zeit), `dynamic_cast<T>(x)` (Laufzeit-Prüfung bei Polymorphie), `const_cast<T>(x)` und `reinterpret_cast<T>(x)`.',
              ],
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'struct ohne typedef und Scope-Operator ::',
              code: `// struct-Tag wird in C++ direkt als Typname nutzbar:
struct TelefonAdresse { const char* name; const char* vorwahl; };
TelefonAdresse meier {"Meier", "0511"};

// Scope-Operator :: greift auf globales Symbol trotz Verdeckung zu:
int x {42};
int main(void) {
    int x {7};
    ::x = 17;  // ändert das globale x!
    --x;       // ändert das lokale x auf 6
}`,
            },
          ],
        },
      ],
      keyTakeaways: [
        '`nullptr` ist ein reines Zeiger-Literal und vermeidet die Überladungsmehrdeutigkeit von `NULL` (`0`).',
        '`std::string` verwaltet Speicher automatisch und verhindert typische `char[]`-Pufferüberläufe; `c_str()` liefert `const char*`.',
        'C++ verbietet implizite Konversionen von `void*` nach `T*` sowie `int` nach `enum struct`; für explizite Umwandlungen nutzt man `static_cast<T>(x)`.',
        '`::x` spricht bei Namensverdeckung (Shadowing) eine globale Variable bzw. einen Namensraum explizit an.',
      ],
      relatedLessonIds: [
        'ch8-cpp-einfuehrung',
        'ch8-datentypen-initialisierung',
        'ch3-zeichenketten',
        'ch2-bloecke-variablen',
      ],
      quiz: [
        {
          id: 'q8-2-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-sprachanderungen-typisierung',
          type: 'single-choice',
          question: 'Welche Aussage zu `void* vp = nullptr; char* s = vp;` trifft in C++14 zu?',
          options: [
            'Es kompiliert problemlos genau wie in C.',
            'Es führt zu einem Kompilierfehler, weil C++ keine implizite Konversion von `void*` zu `char*` erlaubt.',
            'Es kompiliert nur, wenn `vp` nicht `nullptr` ist.',
            'Es löst zur Laufzeit eine Exception aus.',
          ],
          correctIndex: 1,
          explanation:
            'C++ besitzt eine strengere Zeigertypisierung als C: Von `void*` auf einen typisierten Zeiger wie `char*` muss explizit (z. B. mit `static_cast<char*>(vp)`) gecastet werden.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-2-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-sprachanderungen-typisierung',
          type: 'code-output',
          language: 'cpp',
          question: 'Welche Werte haben globales `x` und lokales `x` unmittelbar vor dem Ende von `main()`?',
          code: `int x {10};

int main(void) {
    int x {3};
    ::x = x + 5;
    x *= 2;
    return 0;
}`,
          options: [
            'globales `x == 10`, lokales `x == 6`',
            'globales `x == 8`, lokales `x == 6`',
            'globales `x == 16`, lokales `x == 3`',
            'Kompilierfehler wegen doppeltem Namen `x`',
          ],
          correctIndex: 1,
          explanation:
            '`::x` bezeichnet das globale `x`, während `x` ohne Präfix die lokale Variable meint. Also `::x = 3 + 5 = 8` und lokales `x = 3 * 2 = 6`.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-2-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-sprachanderungen-typisierung',
          type: 'single-choice',
          question: 'Welcher Cast prüft Typumwandlungen bereits zur Compile-Zeit und wird z. B. für `(float)i` eingesetzt?',
          options: [
            '`dynamic_cast<float>(i)`',
            '`static_cast<float>(i)`',
            '`const_cast<float>(i)`',
            '`typeof_cast<float>(i)`',
          ],
          correctIndex: 1,
          explanation:
            '`static_cast<T>(x)` führt wohlgeformte statische Typumwandlungen zur Compile-Zeit durch; `dynamic_cast` prüft polymorphe Klassenbeziehungen erst zur Laufzeit.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch8-datentypen-initialisierung',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.3',
      title: 'Typinferenz (auto) & Einheitliche Initialisierung',
      subtitle: 'auto-Herleitung, Brace-Initialisierung T a {v}; gegen Narrowing und die auto-Ausnahme',
      readingTimeMin: 8,
      tags: ['auto', 'Initialisierung', 'Narrowing', 'C++11', 'C++14'],
      summary:
        'Mit auto leitet der Compiler den Variablentyp direkt vom Initialisierungsausdruck ab. Die einheitliche Brace-Initialisierung T a {v}; vereinheitlicht alle Deklarationsformen und verhindert verlustbehaftete Narrowing-Conversions — nur bei auto bleibt = die richtige Wahl.',
      labId: 'cpp-transition',
      sections: [
        {
          id: 'typinferenz-mit-auto',
          heading: '1. Typinferenz mit auto',
          blocks: [
            {
              type: 'paragraph',
              text: 'Gerade bei langen verschachtelten Typnamen oder Bibliotheksfunktionen spart `auto` Tipparbeit und vermeidet Abweichungen zwischen Deklaration und Initialisierer. Der Compiler ermittelt den konkreten statischen Typ exakt aus dem Ausdruck auf der rechten Seite:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Typinferenz bei Variablen, Rückgabetypen (C++14) und Schleifen',
              code: `auto initialState = big_library::some_class.init();
auto zahl = 42;        // int
auto pi = 3.14;        // double

// Seit C++14 auch als Rückgabetyp von Funktionen erlaubt:
auto addiere(int a, int b) {
    return a + b;      // Rückgabetyp int wird abgeleitet
}`,
            },
          ],
        },
        {
          id: 'einheitliche-initialisierung',
          heading: '2. Einheitliche Initialisierung mit geschweiften Klammern {}',
          blocks: [
            {
              type: 'paragraph',
              text: 'Vor C++11 gab es je nach Typ verschiedene Schreibweisen (`T a = v;`, `T a = {v};` für Arrays/Structs, `T a(v);` für Konstruktoren). Seit C++11 lautet die allgemeine Empfehlung **`T a {v};`** (bzw. `T a {};` für den Default-Wert wie `0` oder `nullptr`).',
            },
            {
              type: 'bullets',
              title: 'Vorteile von T a {v};',
              items: [
                'Einheitliche Syntax für primitive Typen, Arrays, `struct`s, Klassen und `new`.',
                'Auf den ersten Blick von Zuweisungen oder Funktionsdeklarationen unterscheidbar.',
                '**Schutz vor Narrowing:** Verhindert unbeabsichtigte implizite Typkürzungen mit Informationsverlust!',
              ],
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Schutz vor verlustbehaftetem Abschneiden (Narrowing)',
              code: `char c1 = 1234;   // kompiliert (mit Warnung): Wert wird abgeschnitten!
char c2 {1234};   // Kompilierfehler: Narrowing Conversion verboten!
int a {};         // Default-Initialisierung -> 0`,
            },
          ],
        },
        {
          id: 'ausnahme-auto-mit-istgleich',
          heading: '3. Wichtige Ausnahme: auto mit = initialisieren',
          blocks: [
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Merkregel: Echter Typ → {v}, auto → = v',
              body: 'Bei `auto` schreibt man **`auto x = 99;`** statt `auto x {99};`. Erstens gibt es bei `auto` ohnehin keinen Zieltyp, gegen den ein falscher impliziter Cast geschützt werden müsste. Zweitens würde `auto x {99};` in C++11/14 als `std::initializer_list<int>` statt als `int` hergeleitet!',
            },
            {
              type: 'lab',
              labId: 'cpp-transition',
              initialTab: 'diff',
              title: 'C → C++ Side-by-Side Vergleichsstudio',
              intro:
                'Vergleiche C-Konstrukte und ihre modernen C++-Alternativen direkt nebeneinander — inklusive Initialisierung & Narrowing, Header/Namespaces, new/delete und range-for.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`auto` leitet den statischen Variablentyp (und ab C++14 auch den Funktionsrückgabetyp) aus dem Wert ab — nicht mit dynamischer Typisierung verwechseln.',
        '`T x {v};` ist die einheitliche Initialisierung seit C++11 und verbietet verlustbehaftete implizite Casts (Narrowing).',
        'Ausnahme für die Klausur: Bei `auto` immer `auto x = v;` statt `auto x {v};` schreiben.',
      ],
      relatedLessonIds: [
        'ch8-sprachanderungen-typisierung',
        'ch8-speicher-ueberladen',
        'ch8-const-ref-range-for',
      ],
      quiz: [
        {
          id: 'q8-3-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-datentypen-initialisierung',
          type: 'single-choice',
          question: 'Warum lehnt der C++-Compiler `int n {3.14};` ab, während `int n = 3.14;` kompiliert?',
          options: [
            '`{}` darf in C++ nicht für `int` verwendet werden.',
            'Die Brace-Initialisierung `{}` verbietet verlustbehaftete Typkonversionen (Narrowing Conversions) wie `double` → `int`.',
            '`3.14` ist ein String-Literal.',
            '`=` erzeugt immer einen `double`.',
          ],
          correctIndex: 1,
          explanation:
            'Das Umwandeln von `3.14` nach `int` würde Nachkommastellen abschneiden (Narrowing). Einheitliche `{}`-Initialisierung fängt dies als Fehler ab.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-3-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-datentypen-initialisierung',
          type: 'single-choice',
          question: 'Welcher Initialisierer wird in der Vorlesung empfohlen, wenn man den Typ mit `auto` herleiten lässt?',
          options: [
            '`auto x {99};`',
            '`auto x = 99;`',
            '`auto x {};`',
            '`auto x(99, 0);`',
          ],
          correctIndex: 1,
          explanation:
            'Bei `auto` ist `auto x = 99;` die richtige Form, weil `auto x {99};` in C++11/14 eine `std::initializer_list<int>` statt `int` ergibt.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-3-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-datentypen-initialisierung',
          type: 'true-false',
          question: 'Seit C++14 darf `auto` auch als Rückgabetyp einer Funktion verwendet werden, wenn er sich aus den `return`-Anweisungen eindeutig ableiten lässt.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 0,
          explanation:
            'Wahr. Ab C++14 ist `auto f(...)` mit automatischer Rückgabetyp-Herleitung ohne nachgestellten Rückgabetyp zulässig.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch8-speicher-ueberladen',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.4',
      title: 'Dynamischer Speicher (new/delete) & Überladen',
      subtitle: 'new, delete und delete[] vs. malloc/free, Defaultparameter und Überladungsauflösung',
      readingTimeMin: 10,
      tags: ['new', 'delete', 'delete[]', 'Überladen', 'Defaultparameter'],
      summary:
        'new und delete ersetzen malloc und free typsicher und inklusive Konstruktor-/Destruktoraufruf. Zusätzlich erlaubt C++ Defaultparameter am Ende der Parameterliste und das Überladen von Funktionen mit unterschiedlichen Parameterlisten.',
      labId: 'cpp-transition',
      sections: [
        {
          id: 'new-und-delete',
          heading: '1. Dynamische Speicherreservierung mit new und delete',
          blocks: [
            {
              type: 'paragraph',
              text: '`new` ist in C++ ein **typsicheres `malloc()` inklusive Konstruktor-Aufruf** — man muss weder `sizeof(T)` berechnen noch einen `void*`-Rückgabewert casten. Zur Freigabe eines einzelnen Objekts nutzt man `delete`, für dynamische Arrays zwingend `delete[]`.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Einzelobjekte und Arrays mit new / delete / delete[]',
              code: `double* d1 {new double};          // uninitialisiert
double* d2 {new double {3.14}};   // direkt initialisiert
delete d1;
delete d2;

int* numbers {new int[42]};       // dynamisches Array
delete[] numbers;                 // Array-Freigabe mit []!`,
            },
            {
              type: 'table',
              title: 'Speicherverwaltung im Vergleich: C vs. C++',
              headers: ['Aktion', 'C', 'C++'],
              rows: [
                ['Einzelobjekt anfordern', '`malloc(sizeof(T))` (`void*`)', '`new T` oder `new T {wert}` (typsicher)'],
                ['Array anfordern', '`malloc(n * sizeof(T))`', '`new T[n]`'],
                ['Freigeben', '`free(p)`', '`delete p` bzw. `delete[] p`'],
                ['Konstruktor-Aufruf', 'Nein', 'Ja'],
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Paare strikt einhalten & Speicherfehler bleiben möglich',
              body: '`new` gehört immer zu `delete`, und `new[]` gehört immer zu `delete[]` (niemals `malloc` mit `delete` oder `new[]` mit `delete` mischen!). Memory Leaks und Dangling Pointers bleiben auch in C++ möglich.',
            },
          ],
        },
        {
          id: 'defaultparameter',
          heading: '2. Parameter mit Defaultwerten',
          blocks: [
            {
              type: 'paragraph',
              text: 'Funktionen können am **Ende** ihrer Parameterliste Standardwerte erhalten. Beim Aufruf dürfen die hinteren Parameter dann weggelassen werden:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Defaultparameter von rechts nach links weglassen',
              code: `void saveToFile(string path,
                bool overwriteIfExists = false,
                string header = "File: ");

saveToFile("some.dat", false, "Data: "); // alle 3 angegeben
saveToFile("some.dat", true);            // header = "File: "
saveToFile("some.dat");                  // overwrite = false, header = "File: "`,
            },
          ],
        },
        {
          id: 'ueberladen-von-funktionen',
          heading: '3. Überladen von Funktionen (Function Overloading)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Im Gegensatz zu C dürfen in C++ mehrere Funktionen denselben Namen tragen, solange sich ihre **Parameterlisten** (Anzahl oder Typen der Parameter) unterscheiden. Wichtig: **Der Rückgabetyp gehört nicht zur Signatur** und reicht allein nicht zum Überladen aus.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Überladene Funktion print_square',
              code: `void print_square(int x) {
    cout << "square(int) = " << x * x << endl;
}

void print_square(double x) {
    cout << "square(double) = " << scientific << x * x << endl;
}

print_square(8);    // ruft print_square(int) auf -> 64
print_square(8.0);  // ruft print_square(double) auf -> 6.400000e+01`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Mehrdeutigkeiten (Ambiguity) vermeiden',
              body: 'Defaultparameter und Typumwandlungen können zu Mehrdeutigkeiten führen: Gibt es z. B. `f(int)` und `f(char*)`, ist `f(NULL)` mehrdeutig (da `NULL` die Ganzzahl `0` ist) — erst `f(nullptr)` wählt eindeutig `f(char*)`. Ebenso kollidiert `print(float)` bei einem `int`-Argument mit `print(double)`, falls kein exakter Match vorliegt.',
            },
            {
              type: 'lab',
              labId: 'cpp-transition',
              initialTab: 'overload',
              title: 'Overload-Resolver: Exakter Match, Promotion oder Ambiguity?',
              intro:
                'Teste Aufrufe wie `print(42)`, `print(3.14f)`, `print(\'A\')`, `print(NULL)` vs. `print(nullptr)` und sieh, welche Überladung der C++-Compiler auswählt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`new T` / `delete` und `new T[n]` / `delete[]` sind typsicher und rufen Konstruktoren/Destruktoren auf — Allokation und Deallokation müssen exakt zusammenpassen.',
        'Defaultparameter müssen rechtsbündig am Ende der Parameterliste stehen.',
        'Überladen erfordert unterschiedliche Parameterlisten (der Rückgabetyp zählt nicht); `nullptr` verhindert Überladungsmehrdeutigkeiten von `NULL`.',
      ],
      relatedLessonIds: [
        'ch4-dynamischer-speicher',
        'ch5-grundlagen-prototypen',
        'ch8-sprachanderungen-typisierung',
      ],
      quiz: [
        {
          id: 'q8-4-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-speicher-ueberladen',
          type: 'single-choice',
          question: 'Wie wird ein mit `int* arr = new int[50];` reservierter Speicherbereich korrekt freigegeben?',
          options: [
            '`free(arr);`',
            '`delete arr;`',
            '`delete[] arr;`',
            '`delete arr[50];`',
          ],
          correctIndex: 2,
          explanation:
            'Für dynamische Arrays mit `new[]` muss zwingend `delete[]` verwendet werden; einfaches `delete` führt zu undefiniertem Verhalten.',
          difficulty: 'basis',
        },
        {
          id: 'q8-4-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-speicher-ueberladen',
          type: 'single-choice',
          question: 'Welche beiden Funktionsdeklarationen im selben Namensraum bilden KEINE gültige Überladung in C++?',
          options: [
            '`void f(int a);` und `void f(double a);`',
            '`void f(int a);` und `void f(int a, int b);`',
            '`int f(int a);` und `double f(int a);`',
            '`void f(const char* s);` und `void f(int a);`',
          ],
          correctIndex: 2,
          explanation:
            'Der Rückgabetyp gehört in C++ nicht zur Überladungssignatur. Zwei Funktionen mit identischer Parameterliste `(int a)` und verschiedenem Rückgabetyp kompilieren nicht.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-4-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-speicher-ueberladen',
          type: 'single-choice',
          question: 'Warum ist `void g(int a = 1, int b);` ein Kompilierfehler?',
          options: [
            'Defaultparameter dürfen nicht den Typ `int` haben.',
            'Parameter mit Defaultwert müssen am Ende der Parameterliste stehen; nach einem Defaultparameter darf kein normaler Parameter ohne Default mehr folgen.',
            'In C++ darf höchstens ein Parameter einen Defaultwert besitzen.',
            'Defaultwerte funktionieren nur bei `void`-Rückgabe nicht.',
          ],
          correctIndex: 1,
          explanation:
            'Da beim Aufruf Argumente nur von rechts nach links weggelassen werden können, müssen alle Defaultparameter zusammenhängend am Ende stehen.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch8-namensraeume-io',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.5',
      title: 'Namensräume, C++-Includes & Konsolen-I/O',
      subtitle: 'namespace, using, Namensraum std, <iostream> (cout << / cin >>) und <cstdio>',
      readingTimeMin: 9,
      tags: ['namespace', 'std', 'using', 'cout', 'cin', 'iostream'],
      summary:
        'Namensräume trennen globale Bezeichner sauber voneinander und ersetzen das C-Namenskollisionsproblem. Die gesamte C++-Standardbibliothek liegt im Namensraum std, darunter die typsicheren Streams cout << und cin >> aus <iostream>.',
      sections: [
        {
          id: 'namensraeume-und-using',
          heading: '1. Das C-Namensproblem & Namensräume mit namespace',
          blocks: [
            {
              type: 'paragraph',
              text: 'In C teilen sich alle nicht-`static` Funktionen und globalen Variablen **einen einzigen Namensraum**. Binden zwei Bibliotheken jeweils eine Funktion `print` ein, entsteht ein Konflikt. C++ löst dies über schachtelbare **`namespace`**-Blöcke (ähnlich Java-Packages):',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Eigene Namensräume definieren und gezielt nutzen',
              code: `namespace abc {
    int print(const char s[]);
}

namespace xyz {
    int print(const char s[]);
}

int main(void) {
    using abc::print;        // importiert nur print aus abc
    print("hello world");    // eindeutig abc::print
    xyz::print("Hi");        // explizite Qualifizierung mit ::
}`,
            },
            {
              type: 'bullets',
              title: 'Regeln für den Standard-Namensraum std',
              items: [
                'Alle Klassen und Objekte der C++-Standardbibliothek (`cout`, `cin`, `endl`, `string`) liegen in `std`.',
                'Ohne `using` schreibt man qualifiziert `std::cout`, `std::string`, `std::endl`.',
                'In `.cpp`-Implementierungsdateien nutzt man bei fehlenden Konflikten oft `using namespace std;` oder gezielt `using std::cout;`.',
                '**Niemals `using namespace std;` in eine `.h`-Header-Datei schreiben!** Sonst würde der komplette Namensraum unkontrolliert jedem Client-Code aufgezwungen.',
              ],
            },
          ],
        },
        {
          id: 'cout-cin-und-c-header',
          heading: '2. Konsolen-I/O mit cout / cin und C-Standardheader',
          blocks: [
            {
              type: 'paragraph',
              text: '`#include <iostream>` stellt `std::cout` (`ostream`) und `std::cin` (`istream`) bereit. Da die Operatoren `<<` und `>>` jeweils ihren linken Stream-Operanden zurückliefern, lassen sich beliebig viele Ausgaben bzw. Eingaben elegant verketten:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Typsichere Ein- und Ausgabe ohne Formatstring und &',
              code: `#include <iostream>
#include <string>
using namespace std;

int main(void) {
    string name;
    cout << "Ihr Name? ";
    cin >> name;
    cout << "Hallo " << name << endl; // endl erzeugt Zeilenumbruch + Flush
    return 0;
}`,
            },
            {
              type: 'table',
              title: 'Ein-/Ausgabe und Header im Vergleich: C vs. C++',
              headers: ['Aufgabe', 'C', 'C++'],
              rows: [
                ['Ausgabe', '`printf("%d\\n", x);`', '`cout << x << endl;`'],
                ['Eingabe', '`scanf("%d", &x);`', '`cin >> x;` (kein `&`, kein Formatstring)'],
                ['C-Standardheader', '`<stdio.h>`, `<stdlib.h>`', '`<cstdio>`, `<cstdlib>` (`c` voran, `.h` weg)'],
                ['Strings & Speicher', '`char[]`, `malloc`/`free`', '`std::string`, `new`/`delete`'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Typische Fehlermeldung',
              body: 'Erscheint `' + "'" + 'cout' + "'" + ' was not declared in this scope`, wurde entweder `#include <iostream>` vergessen oder `std::cout` bzw. `using namespace std;` fehlt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`namespace` kapselt Symbole gegen Namenskollisionen; der Zugriff erfolgt mit `ns::name`, `using ns::name;` oder `using namespace ns;`.',
        '`using namespace std;` gehört höchstens in `.cpp`-Dateien, **niemals** in `.h`-Header.',
        '`cout <<` und `cin >>` aus `<iostream>` erkennen Typen automatisch — ohne Formatstrings (`%d`) und ohne Adressoperator `&`.',
        'C-Header werden in C++ über `<cstdio>`, `<cstdlib>` usw. eingebunden.',
      ],
      relatedLessonIds: [
        'ch6-printf',
        'ch6-scanf',
        'ch5-speicherklassen-sichtbarkeit',
      ],
      quiz: [
        {
          id: 'q8-5-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-namensraeume-io',
          type: 'single-choice',
          question: 'Warum soll `using namespace std;` in `.h`-Header-Dateien strikt vermieden werden?',
          options: [
            'Weil `using` in C++ innerhalb von `.h`-Dateien ein Syntaxfehler ist.',
            'Weil dadurch alle Bezeichner aus `std` in jede Datei importiert werden, die den Header einbindet — was dort zu unerwarteten Namenskonflikten führt.',
            'Weil `std::cout` dann nicht mehr funktioniert.',
            'Weil der Linker die `.o`-Dateien sonst nicht zusammenfügen kann.',
          ],
          correctIndex: 1,
          explanation:
            'Ein Header wird per `#include` textuell in andere Dateien kopiert. Ein `using namespace std;` im Header zwingt allen einbindenden Modulen den gesamten `std`-Namensraum auf.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-5-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-namensraeume-io',
          type: 'single-choice',
          question: 'Wie bindet man in modernem C++ die Standardfunktionen aus `<stdio.h>` und `<stdlib.h>` stilgerecht ein?',
          options: [
            '`#include <stdio>` und `#include <stdlib>`',
            '`#include <cstdio>` und `#include <cstdlib>`',
            '`#include <c_stdio.h>` und `#include <c_stdlib.h>`',
            '`using namespace stdio;`',
          ],
          correctIndex: 1,
          explanation:
            'In C++ erhalten die C-Standardheader ein vorangestelltes `c` und verlieren das `.h` (`<cstdio>`, `<cstdlib>`).',
          difficulty: 'basis',
        },
        {
          id: 'q8-5-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-namensraeume-io',
          type: 'single-choice',
          question: 'Warum darf man bei `cin >> name;` mit `std::string name;` mehrere Wörter mit Leerzeichen meist nicht in einem Stück erwarten, aber profitiert dennoch gegenüber `scanf("%s", buf)`?',
          options: [
            '`cin >>` bricht wie `%s` bei Whitespace ab, passt aber den Speicher von `std::string` dynamisch an und verhindert Pufferüberläufe.',
            '`cin >>` liest immer die gesamte Festplatte ein.',
            '`cin >>` akzeptiert nur Zahlen.',
            '`cin >>` benötigt zusätzlich `&name`.',
          ],
          correctIndex: 0,
          explanation:
            '`cin >>` trennt an Whitespace, benötigt aber weder Formatstrings noch `&` und schützt `std::string` durch automatische Größenanpassung vor Pufferüberläufen.',
          difficulty: 'vertiefung',
        },
      ],
    },
    {
      id: 'ch8-referenzen',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.6',
      title: 'Referenzen & echtes Call-by-Reference',
      subtitle: 'Das swap-Problem in Java vs. C vs. C++, Alias-Semantik von T& und Referenz-Rückgabe',
      readingTimeMin: 12,
      tags: ['Referenzen', 'Call-by-Reference', 'swap', 'Alias', 'Quiz 9.1', 'Quiz 9.2'],
      summary:
        'Eine C++-Referenz (T&) ist keine eigene Variable, sondern ein fest gebundener Alias auf ein bestehendes Objekt. Dadurch gelingt echtes Call-by-Reference für swap(a, b), ohne dass der Aufrufer Zeiger oder & übergeben muss.',
      labId: 'cpp-transition',
      sections: [
        {
          id: 'das-swap-problem',
          heading: '1. Das swap-Problem: Warum Java & C umständlich sind',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ziel ist eine Funktion `swap(p1, p2)`, die zwei Variablen des Aufrufers vertauscht. In **Java** werden Objektreferenzen per Wert kopiert: `Point tmp = a; a = b; b = tmp;` vertauscht nur die lokalen Kopien und hat keinerlei Außenwirkung (selbst ein 1-Element-Array `Point[]` bleibt ein Workaround). In **C** wiederum muss der Aufrufer bei Zeiger-Swaps mithelfen (`swap(&p1, &p2)` mit `struct point**`).',
            },
            {
              type: 'comparison',
              leftTitle: 'C-Lösung mit Doppelzeigern (**)',
              leftCode: `void swap(struct point** a, struct point** b) {
    struct point* tmp = *a;
    *a = *b;
    *b = tmp;
}
/* Aufrufer muss & schreiben: */
swap(&p1, &p2);`,
              leftPoints: [
                'Aufrufer muss explizit `&` übergeben.',
                'Ständige Dereferenzierung `*a` im Funktionsrumpf.',
              ],
              rightTitle: 'C++-Lösung mit Referenzen (T&)',
              rightCode: `void swap(Point*& a, Point*& b) {
    Point* tmp {a};
    a = b;
    b = tmp;
}
// Aufrufer schreibt einfach:
swap(p1, p2);`,
              rightPoints: [
                'Allein die Parameterdeklaration bestimmt Call-by-Reference.',
                'Aufruf ohne `&`, Zugriff ohne `*`.',
              ],
            },
          ],
        },
        {
          id: 'referenztypen-und-regeln',
          heading: '2. Referenztypen T& als Alias',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine **Referenz** `T&` ist keine eigenständige Variable mit neuem Wertspeicher, sondern ein **Alias (zweiter Name)** für ein bereits existierendes Objekt:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Alias-Semantik von Referenzen',
              code: `int x {5};
int& a {x};  // a ist Alias für x
int& b {a};  // b ist Alias für a, also ebenfalls für x
b = 99;      // ändert x auf 99!`,
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Zwei Bedeutungen von & unterscheiden',
              body: 'In einer **Deklaration** (`int& a`) markiert `&` einen Referenztyp. In einem **Ausdruck** (`&x`) bleibt `&` wie in C der Adress-Operator!',
            },
            {
              type: 'table',
              title: 'Zeiger (T*) vs. Referenz (T&) im Überblick',
              headers: ['Eigenschaft', 'Zeiger (`T*`)', 'Referenz (`T&`)'],
              rows: [
                ['Eigene Speichervariable?', 'Ja (speichert Adresse)', 'Nein (nur Alias auf bestehendes Objekt)'],
                ['Initialisierung nötig?', 'Optional (kann `nullptr` sein)', '**Sofort** bei Deklaration Pflicht'],
                ['Später umbiegbar?', 'Ja (`p = &y;`)', '**Nein** — jede Zuweisung ändert das Zielobjekt'],
                ['Dereferenzieren nötig?', 'Ja (`*p`)', 'Nein (direkte Nutzung wie das Original)'],
                ['Aufrufer schreibt `&`?', 'Ja (`f(&x)`)', 'Nein (`f(x)`)'],
              ],
            },
            {
              type: 'lab',
              labId: 'cpp-transition',
              initialTab: 'references',
              title: 'Interaktiver Referenz- & const-T&-Bindungstester',
              intro:
                'Teste, welche Argumente (`int x`, `const int cx`, Literal `42`, Ausdruck `x + 1`) an `int&`, `const int&` oder `int*` gebunden werden dürfen — und warum.',
            },
          ],
        },
        {
          id: 'rueckgabe-und-vorlesungsquizzes',
          heading: '3. Rückgabe einer Referenz & die Vorlesungs-Quizzes 9.1 / 9.2',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine Funktion kann auch eine Referenz `T&` zurückgeben — etwa um ein bestimmtes Array-Element per Funktionsaufruf auf der **linken Seite einer Zuweisung** veränderbar zu machen:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Referenz-Rückgabe als L-Value und Quiz 9.1 / 9.2',
              code: `double& element(DoubleArray& array, int i) {
    return array.x[i];
}
element(myArray, 10) = 5.6; // setzt myArray.x[10] = 5.6

// Quiz 9.1 (Ausgabe: 001):
void funktion1(int* aa) { aa = aa + 1; } // ändert nur lokale Zeigerkopie!
void funktion2(int bb)  { bb = bb + 1; } // Call-by-Value!
void funktion3(int& cc) { cc = cc + 1; } // Alias -> ändert Original!

// Quiz 9.2 (Ausgabe: 22 — nur eine einzige Variable wird erhöht!):
int& f(int& x) { x++; return x; }
int a {0};
int& b = f(a); // b wird Alias auf a (nach a++ ist a == 1)
b++;           // erhöht dasselbe Objekt a auf 2
cout << a << b;`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'Eine Referenz `T&` ist ein untrennbarer Alias für ein existierendes Objekt — sie muss sofort initialisiert werden und ist nicht umbiegbar.',
        'Beim Aufruf `swap(i, j)` mit `void swap(int& x, int& y)` benötigt der Aufrufer kein `&`.',
        'Funktionen mit Referenz-Rückgabe (`T&`) dürfen links von `=` stehen, weil sie auf das Originalobjekt verweisen.',
      ],
      relatedLessonIds: [
        'ch4-zeiger-auf-zeiger-const',
        'ch5-parameter-stack-main',
        'ch8-const-ref-range-for',
      ],
      quiz: [
        {
          id: 'q8-6-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-referenzen',
          type: 'code-output',
          language: 'cpp',
          question: 'Welche Ausgabe liefert Quiz 9.1 aus der Vorlesung?',
          code: `void f1(int* p) { p = p + 1; }
void f2(int v)  { v = v + 1; }
void f3(int& r) { r = r + 1; }

int main(void) {
    int a {0}, b {0}, c {0};
    f1(&a);
    f2(b);
    f3(c);
    cout << a << b << c;
    return 0;
}`,
          options: ['`111`', '`001`', '`101`', '`011`'],
          correctIndex: 1,
          explanation:
            '`f1` verschiebt nur die lokale Zeigerkopie `p` (nicht `*p`), `f2` arbeitet auf einer Wertkopie, und nur `f3` ändert über die Referenz `r` die Variable `c` auf `1`. Ausgabe: `001`.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-6-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-referenzen',
          type: 'code-output',
          language: 'cpp',
          question: 'Was gibt Quiz 9.2 aus?',
          code: `int& f(int& x) {
    x++;
    return x;
}

int main(void) {
    int a {0};
    int& b = f(a);
    b++;
    cout << a << b;
    return 0;
}`,
          options: ['`12`', '`21`', '`22`', '`11`'],
          correctIndex: 2,
          explanation:
            '`f(a)` inkrementiert `a` auf `1` und gibt eine Referenz auf `a` zurück. Dadurch wird `b` ebenfalls ein Alias auf `a`. `b++` erhöht `a` auf `2`, sodass `a` und `b` beide `2` sind → `22`.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-6-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-referenzen',
          type: 'single-choice',
          question: 'Welche Aussage über C++-Referenzen (`int& r`) ist FALSCH?',
          options: [
            'Eine Referenz muss bei ihrer Deklaration sofort initialisiert werden.',
            'Mit `r = y;` wird die Referenz `r` auf die Variable `y` umgebogen.',
            'Eine `int&` kann nicht an ein Literal wie `42` gebunden werden.',
            'Eine Referenz beansprucht syntaktisch keine Dereferenzierung mit `*`.',
          ],
          correctIndex: 1,
          explanation:
            'Eine Referenz kann niemals umgebogen werden! `r = y;` kopiert lediglich den Wert von `y` in die Variable, auf die `r` weiterhin verweist.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch8-const-ref-range-for',
      chapterId: 'ch8-von-c-zu-cpp',
      number: '8.7',
      title: 'Konstante Referenzen & range-Schleifenvariablen',
      subtitle: 'Effizientes Lesen mit const T&, auto vs. auto& vs. const auto& und Dangling References',
      readingTimeMin: 8,
      tags: ['const T&', 'Range-for', 'Effizienz', 'Dangling Reference'],
      summary:
        'const T& kombiniert die Effizienz von Referenzen (keine teure Kopie großer Objekte) mit der Sicherheit von const (keine Änderung am Original). Dieselbe Unterscheidung gilt bei der Schleifenvariablen einer range-based loop. Referenzen auf lokale Variablen sind stets verboten.',
      sections: [
        {
          id: 'const-referenzen-als-effizienzmittel',
          heading: '1. Referenzen auf konstante Objekte (const T&)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Auf den ersten Blick wirkt `void foo(const BigObject& arg)` widersprüchlich: Warum eine Referenz übergeben, wenn man sie wegen `const` gar nicht verändern darf? Die Antwort ist **Effizienz und Klarheit**:',
            },
            {
              type: 'bullets',
              items: [
                'Es wird **keine Kopie** eines potenziell großen Objekts angelegt (wie es bei Call-by-Value passieren würde).',
                'Gleichzeitig garantiert `const`, dass `foo()` das Argument **nicht modifiziert** (und erlaubt nebenbei auch das Binden von Temporaries/Literalen).',
              ],
            },
            {
              type: 'table',
              title: 'Wann welchen Parametertyp wählen?',
              headers: ['Parameterart', 'Wird kopiert?', 'Original änderbar?', 'Typischer Einsatz'],
              rows: [
                ['`T x`', 'Ja', 'Nein (nur Kopie)', 'Kleine elementare Typen (`int`, `double`)'],
                ['`T& x`', 'Nein', 'Ja', 'Ausgabeparameter, `swap`'],
                ['`const T& x`', 'Nein', 'Nein', 'Große Objekte / `std::string` nur lesend übergeben'],
              ],
            },
          ],
        },
        {
          id: 'range-for-schleifenvariablen',
          heading: '2. Schleifenvariablen in der range-based loop',
          blocks: [
            {
              type: 'paragraph',
              text: 'Genau dieselbe Wahl stellt sich im Kopf einer `for (... : collection)`-Schleife: Schreibt man nur `auto elem`, wird in jedem Schleifendurchlauf eine vollständige **Kopie** jedes Elements erzeugt!',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Drei Varianten der range-for-Schleife',
              code: `for (auto elem : collection)         // 1. Kopie in jedem Durchlauf
    process(elem);

for (auto& elem : collection)        // 2. Keine Kopie, Elemente direkt änderbar
    process(elem);

for (const auto& elem : collection)  // 3. Keine Kopie, nur lesend (Standardwahl!)
    process(elem);`,
            },
            {
              type: 'table',
              title: 'Vergleich der Schleifenköpfe',
              headers: ['Schleifenkopf', 'Kopie je Element?', 'Elemente im Container änderbar?'],
              rows: [
                ['`auto elem`', 'Ja', 'Nein (nur die lokale Kopie)'],
                ['`auto& elem`', 'Nein', 'Ja'],
                ['`const auto& elem`', 'Nein', 'Nein'],
              ],
            },
          ],
        },
        {
          id: 'keine-referenzen-auf-lokale-variablen',
          heading: '3. Niemals Referenzen auf lokale Variablen zurückgeben!',
          blocks: [
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Dangling Reference (Analogie zum Dangling Pointer)',
              body: 'Sobald eine Funktion endet, wird ihr Stack-Frame abgebaut und jede lokale Variable darin wird ungültig. Eine Referenz auf eine lokale Variable zurückzugeben, erzeugt eine **Dangling Reference** mit undefiniertem Verhalten!',
              code: `int& falsch(void) {
    int lokal {42};
    return lokal;   // FEHLER: lokal lebt nur bis zum Ende von falsch()!
}`,
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Wann Referenz-Rückgaben erlaubt sind',
              body: 'Erlaubt sind Rückgaben von Referenzen auf Objekte, die den Funktionsaufruf sicher überleben: durchgereichte Referenzparameter (`int& f(int& x)`), Elemente übergebener Container (`element(array, i)`) oder globale Objekte.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`const T&` vermeidet teure Kopien großer Objekte bei garantierter Unveränderlichkeit des Arguments.',
        'Bei range-based loops ist `for (const auto& elem : col)` der Standard zum effizienten Lesen und `for (auto& elem : col)` zum Verändern der Elemente.',
        'Gib **niemals** eine Referenz auf eine lokale Variable zurück — das Objekt stirbt mit dem Stack-Frame.',
      ],
      relatedLessonIds: [
        'ch8-referenzen',
        'ch5-parameter-stack-main',
        'ch4-zeiger-auf-zeiger-const',
        'ch9-klassen-programmstruktur',
      ],
      quiz: [
        {
          id: 'q8-7-1',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-const-ref-range-for',
          type: 'single-choice',
          question: 'Warum übergibt man ein großes Objekt an eine rein lesende Funktion in C++ bevorzugt als `const BigObject&` statt `BigObject`?',
          options: [
            'Damit das Objekt auf dem Heap statt auf dem Stack liegt.',
            'Um das Kopieren des gesamten Objekts zu vermeiden und gleichzeitig Änderungen am Original durch `const` auszuschließen.',
            'Weil `BigObject` per Value in C++ verboten ist.',
            'Damit die Funktion einen `nullptr` übergeben kann.',
          ],
          correctIndex: 1,
          explanation:
            'Eine konstante Referenz erspart die teure Kopie (wie Call-by-Value sie auslösen würde) und schützt das Original vor unbeabsichtigten Änderungen.',
          difficulty: 'basis',
        },
        {
          id: 'q8-7-2',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-const-ref-range-for',
          type: 'code-output',
          language: 'cpp',
          question: 'Welchen Wert hat `v[0]` nach der Schleife, wenn `v` die Zahlen `{1, 2, 3}` enthält?',
          code: `for (auto elem : v) {
    elem *= 10;
}`,
          options: ['`10`', '`1`', '`0`', 'Kompilierfehler'],
          correctIndex: 1,
          explanation:
            '`auto elem` legt in jedem Durchlauf eine Kopie an. `elem *= 10` ändert nur diese lokale Kopie — `v[0]` bleibt `1`. Für eine Änderung wäre `auto& elem` nötig.',
          difficulty: 'klausur',
        },
        {
          id: 'q8-7-3',
          chapterId: 'ch8-von-c-zu-cpp',
          lessonId: 'ch8-const-ref-range-for',
          type: 'single-choice',
          question: 'Welche dieser Funktionen enthält eine gefährliche Dangling Reference?',
          options: [
            '`int& pick(int& a, int& b) { return a > b ? a : b; }`',
            '`double& at(DoubleArray& arr, int i) { return arr.x[i]; }`',
            '`int& makeZero(void) { int z {0}; return z; }`',
            '`const int& keep(const int& x) { return x; }`',
          ],
          correctIndex: 2,
          explanation:
            '`z` ist eine lokale Variable im Stack-Frame von `makeZero` und wird bei `return` zerstört. Die zurückgegebene Referenz verweist auf ungültigen Speicher.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
