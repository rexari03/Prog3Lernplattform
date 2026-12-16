import { Chapter } from '../../types/course';

export const ch1Uebersetzung: Chapter = {
  id: 'ch1-uebersetzung',
  number: 1,
  title: 'C-Programmierung & Übersetzung',
  shortTitle: 'Übersetzung & Build',
  subtitle: 'Modularisierung (.h/.c), GCC-Phasen, Präprozessor-Makros und Makefiles',
  accentColor: '#0f766e',
  iconName: 'Wrench',
  lectureRef: 'Vorlesung Kapitel 1–2 · Prof. Dr. Holger Peine',
  learningGoals: [
    'C-Programme sauber in Schnittstelle (.h) und Implementierung (.c) trennen und Deklaration von Definition unterscheiden.',
    'Die drei Phasen der Übersetzungskette (Präprozessor, Compiler, Linker) samt GCC-Flags (-E, -c, -o, -Wall, -std=c99) und Symbolinspektion (nm) beherrschen.',
    'Präprozessor-Direktiven (#include, #define, #undef, #ifdef, Include Guards) korrekt einsetzen und klassische Makro-Fallen vermeiden.',
    'Abhängigkeitsgraphen von C-Projekten verstehen und inkrementelle Builds mit Makefiles, Variablen und Pattern Rules automatisieren.',
  ],
  labId: 'compilation-pipeline',
  labTitle: 'GCC-Pipeline & Makefile-Studio',
  labDescription:
    'Erlebe die Übersetzungsschritte vom Quelltext bis zur ausführbaren Datei und simuliere inkrementelle Makefile-Builds anhand von Zeitstempeln.',
  lessons: [
    {
      id: 'ch1-schnittstelle-implementierung',
      chapterId: 'ch1-uebersetzung',
      number: '1.1',
      title: 'Schnittstelle und Implementierung (.h / .c)',
      subtitle: 'Modularisierung, Deklaration vs. Definition und der #include-Mechanismus',
      readingTimeMin: 7,
      tags: ['Modularisierung', 'Header-Dateien', 'Deklaration', 'Definition', 'Include Guards'],
      summary:
        'Größere C-Programme werden in Header-Dateien (.h) als Schnittstellen und Quelldateien (.c) als Implementierungen aufgeteilt. Entscheidend ist die strikte Trennung zwischen Deklaration (beliebig oft, kein Speicher) und Definition (exakt einmal im gesamten Programm).',
      sections: [
        {
          id: 'ch1-1-modularisierung',
          heading: '1. Konzept der Modularisierung in C',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als in Java gibt es in C keine Klassen, Pakete oder Import-Mechanismen auf Sprachebene. Größere Programme werden stattdessen in **Module** aufgeteilt, die typischerweise aus einem Dateipaar bestehen: einer **Header-Datei** (`.h`) für die öffentliche Schnittstelle und einer **Quelldatei** (`.c`) für die zugehörige Implementierung.',
            },
            {
              type: 'bullets',
              title: 'Vorteile der Modularisierung',
              items: [
                '**Übersichtlichkeit:** Zusammengehörige Funktionen und Datentypen sind thematisch gebündelt.',
                '**Klare Modulgrenzen:** Aufrufer sehen über die `.h`-Datei nur, **was** ein Modul anbietet, nicht **wie** es intern umgesetzt ist.',
                '**Kürzere Übersetzungszeiten:** Bei Änderungen in einer `.c`-Datei muss nur dieses eine Modul neu kompiliert und anschließend neu gelinkt werden.',
              ],
            },
          ],
        },
        {
          id: 'ch1-1-deklaration-definition',
          heading: '2. Gegenüberstellung: Deklaration vs. Definition',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Unterscheidung zwischen **Deklaration** und **Definition** ist fundamental für das Verständnis des C-Compilers und Linkers. Eine Deklaration macht einen Namen und dessen Typ bekannt; eine Definition erzeugt dagegen tatsächlichen Maschinencode oder reserviert Speicher im Arbeitsspeicher.',
            },
            {
              type: 'table',
              title: 'Deklaration vs. Definition im direkten Vergleich',
              headers: ['Kriterium', 'Deklaration (Schnittstelle)', 'Definition (Implementierung)'],
              rows: [
                ['**Dateityp**', 'Header-Datei (`.h`)', 'Quellcode-Datei (`.c`)'],
                [
                  '**Aufgabe**',
                  'Macht Typen, Funktions-Prototypen und Variablen bekannt',
                  'Stellt den eigentlichen Funktionscode bereit bzw. reserviert Speicher',
                ],
                [
                  '**Code-Generierung**',
                  '**Nein** (nur für Typprüfung durch den Compiler)',
                  '**Ja** (Compiler erzeugt Maschinencode bzw. Speicherplatz)',
                ],
                ['**Speicherverbrauch**', '0 Bytes zur Laufzeit', 'Reserviert Speicher im Text- oder Datensegment'],
                [
                  '**Erlaubte Häufigkeit**',
                  'Beliebig oft (in mehreren Modulen inkludierbar)',
                  '**Exakt 1x im gesamten Programm**',
                ],
                ['**Beispiel (Funktion)**', '`extern int doppelt(int x);`', '`int doppelt(int x) { return 2 * x; }`'],
                ['**Beispiel (Variable)**', '`extern int zaehler;`', '`int zaehler = 0;`'],
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'extern bei Funktionsprototypen',
              body: 'Bei Funktionsprototypen in Header-Dateien ist das Schlüsselwort `extern` optional, da Funktionen in C standardmäßig externe Bindung besitzen. Bei globalen Variablen in `.h`-Dateien ist `extern` dagegen **zwingend** nötig — ohne `extern` entsteht eine Variablendefinition, die beim Linken zu Mehrfachdefinitionen führt.',
            },
          ],
        },
        {
          id: 'ch1-1-include-suchpfade',
          heading: '3. Der #include-Mechanismus und Suchpfade',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anweisungen mit `#include` werden noch vor dem eigentlichen Compilerlauf vom **Präprozessor** verarbeitet. Dabei wird der vollständige Text der angegebenen Header-Datei **rein textuell** an genau dieser Stelle einkopiert.',
            },
            {
              type: 'comparison',
              leftTitle: 'System-Header: #include <...>',
              leftCode: '#include <stdio.h>\n#include <stdlib.h>',
              leftPoints: [
                'Sucht ausschließlich in vordefinierten **Systemverzeichnissen** (unter Linux z. B. `/usr/include`).',
                'Verwendet für Header der **C-Standardbibliothek** und installierte Systembibliotheken.',
              ],
              rightTitle: 'Projekt-Header: #include "..."',
              rightCode: '#include "doppelt.h"\n#include "a.h"',
              rightPoints: [
                'Sucht zuerst im **aktuellen Arbeitsverzeichnis** (bzw. relativ zur Quelldatei).',
                'Erst wenn dort nichts gefunden wird, durchsucht der Präprozessor die Systemverzeichnisse.',
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Code-Definitionen in .h-Dateien',
              body: 'Schreibe **niemals** Funktionsdefinitionen mit Rumpf `{ ... }` oder globale Variablendefinitionen (ohne `extern`) in eine `.h`-Datei! Wird ein solcher Header von zwei `.c`-Dateien inkludiert, landet derselbe Maschinencode bzw. dieselbe Variable in beiden Objektdateien (`.o`). Beim Zusammenfügen bricht der Linker mit `multiple definition of ...` ab.',
              code: '/* FALSCH in doppelt.h */\nint doppelt(int x) {\n    return 2 * x;\n}',
            },
          ],
        },
        {
          id: 'ch1-1-praxisbeispiel',
          heading: '4. Praxisbeispiel: Drei Module (Vorlesungsaufgabe 2.1)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Das folgende Beispiel zeigt ein vollständiges Programm aus den Modulen `b`, `a` und dem Hauptprogramm `m`. Jede Header-Datei schützt sich zudem mit einem **Include Guard** (`#ifndef ... #define ... #endif`) vor mehrfacher Einbindung innerhalb derselben Übersetzungseinheit.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Schnittstellen: b.h und a.h',
              code: `/* Datei: b.h */
#ifndef B_H
#define B_H
extern int b(void);
#endif

/* Datei: a.h */
#ifndef A_H
#define A_H
extern void a1(void);
extern int a2(int x);
#endif`,
            },
            {
              type: 'code',
              language: 'c',
              title: 'Implementierungen: b.c, a.c und m.c',
              code: `/* Datei: b.c */
int b(void) {
    return 42;
}

/* Datei: a.c */
#include <stdio.h>
#include "b.h"

void a1(void) {
    printf("%s\\n", "a1");
}

int a2(int x) {
    printf("%s %d\\n", "a2", b());
    return -x;
}

/* Datei: m.c */
#include <stdio.h>
#include "a.h"

int main(void) {
    a1();
    printf("%d\\n", a2(5));
    return 0;
}`,
              caption: 'Beachte: m.c muss nur a.h inkludieren, nicht b.h — die Abhängigkeit von a.c zu b wird sauber gekapselt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Header-Dateien (.h) enthalten Deklarationen/Schnittstellen, Quelldateien (.c) die Definitionen/Implementierungen.',
        'Deklarationen reservieren keinen Speicher und dürfen beliebig oft vorkommen; Definitionen müssen im gesamten Programm exakt einmal existieren.',
        '#include <...> sucht in Systempfaden, #include "..." beginnt im Projektverzeichnis.',
        'Funktionsrümpfe in .h-Dateien führen bei Mehrfach-Inklusion zum Linker-Fehler "multiple definition".',
      ],
      relatedLessonIds: ['ch1-uebersetzungsphasen-gcc', 'ch1-praeprozessor', 'ch5-grundlagen-prototypen'],
      quiz: [
        {
          id: 'q-ch1-1-decl-def',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-schnittstelle-implementierung',
          type: 'single-choice',
          question: 'Welche Aussage beschreibt den Unterschied zwischen Deklaration und Definition in C korrekt?',
          options: [
            'Eine Deklaration reserviert Speicher, eine Definition legt nur den Namen fest.',
            'Eine Deklaration macht Symbole bekannt und darf beliebig oft vorkommen; eine Definition erzeugt Code/Speicher und darf insgesamt nur genau einmal existieren.',
            'Deklarationen stehen in .c-Dateien, Definitionen immer in .h-Dateien.',
            'Es gibt in C keinen Unterschied zwischen Deklaration und Definition.',
          ],
          correctIndex: 1,
          explanation:
            'Deklarationen (z. B. Funktionsprototypen in .h-Dateien) dienen der Typprüfung und belegen keinen Speicher. Definitionen (z. B. Funktionsrümpfe in .c-Dateien) erzeugen Maschinencode oder reservieren Speicher und müssen programmweit eindeutig sein.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-1-multiple-def',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-schnittstelle-implementierung',
          type: 'single-choice',
          question:
            'Die Funktion int quad(int x) { return x * x; } steht in util.h. Sowohl main.c als auch math.c inkludieren util.h. Was passiert beim Übersetzen zu einem Programm?',
          options: [
            'Der Präprozessor erkennt das Duplikat automatisch und entfernt eine Kopie.',
            'Der Compiler bricht schon bei main.c mit einem Syntaxfehler ab.',
            'Der Linker bricht mit "multiple definition of quad" ab, weil beide .o-Dateien die Definition enthalten.',
            'Das Programm kompiliert problemlos und wählt zufällig eine Version.',
          ],
          correctIndex: 2,
          explanation:
            'Jede .c-Datei wird einzeln kompiliert. Beide erhalten über #include den Funktionskörper und erzeugen Maschinencode in ihren .o-Dateien. Erst der Linker bemerkt die doppelte Definition.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-1-include-syntax',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-schnittstelle-implementierung',
          type: 'true-false',
          question:
            'Bei #include "modul.h" durchsucht der Präprozessor zuerst das aktuelle Arbeitsverzeichnis, bevor er in den Systemverzeichnissen sucht.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 0,
          explanation:
            'Genau das unterscheidet doppelte Anführungszeichen ("...") von spitzen Klammern (<...>), die direkt in den System-Include-Pfaden suchen.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch1-uebersetzungsphasen-gcc',
      chapterId: 'ch1-uebersetzung',
      number: '1.2',
      title: 'Übersetzungsphasen und GCC',
      subtitle: 'Vom Quelltext über Objektdateien (.o) zum ausführbaren Programm inkl. nm & Compiler-Flags',
      readingTimeMin: 8,
      tags: ['GCC', 'Präprozessor', 'Compiler', 'Linker', 'nm', 'Objektdatei'],
      summary:
        'Die Umwandlung von C-Quelltext in ein ausführbares Programm erfolgt in drei Schritten: Präprozessor (gcc -E), Compiler (gcc -c) und Linker (gcc -o). Mit dem Werkzeug nm lassen sich definierte (T) und unaufgelöste (U) Symbole in Objektdateien inspizieren.',
      sections: [
        {
          id: 'ch1-2-drei-phasen',
          heading: '1. Die drei Phasen der Übersetzung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein Aufruf wie `gcc -o programm main.c doppelt.c` sieht nach einem einzigen Schritt aus, stößt intern jedoch eine klar gegliederte **dreistufige Pipeline** an. Jede Phase hat eine eigene Eingabe, Ausgabe und typische Fehlerklasse.',
            },
            {
              type: 'diagram',
              title: 'Übersetzungskette von C-Quelltext zur Binärdatei',
              ascii: `[ Quellcode: .c / .h ]
         │
         ▼  Phase 1: Präprozessor (gcc -E)
[ Aufbereiteter C-Quelltext (.i) ]
         │
         ▼  Phase 2: Compiler (gcc -c)
[ Objektcode-Dateien: .o ]
         │
         ▼  Phase 3: Linker (gcc -o)
[ Ausführbares Programm: z. B. a.out ]`,
              caption: 'Optional lässt sich zwischen Compiler und Objektdatei auch der Assembler-Schritt (gcc -S → .s) beobachten.',
            },
            {
              type: 'ordered',
              title: 'Aufgaben der drei Phasen im Detail',
              items: [
                '**Phase 1 — Der Präprozessor (`gcc -E main.c`):** Liest `.c`-Dateien ein, ersetzt `#include` durch den Header-Inhalt, expandiert `#define`-Makros, wertet `#ifdef`-Bedingungen aus und entfernt alle Kommentare.',
                '**Phase 2 — Der Compiler (`gcc -c main.c doppelt.c`):** Prüft Syntax, Datentypen und Funktionsaufrufe auf Korrektheit und übersetzt jede `.c`-Datei separat in Maschinencode bzw. Objektcode (`main.o`, `doppelt.o`).',
                '**Phase 3 — Der Linker (`gcc -o verdoppeln main.o doppelt.o`):** Bindet alle `.o`-Dateien sowie benötigte Bibliotheken (z. B. die C-Standardbibliothek `libc`) zusammen und löst offene symbolische Adressen auf.',
              ],
            },
          ],
        },
        {
          id: 'ch1-2-nm-inspektion',
          heading: '2. Inspektion von Objektdateien mit nm',
          blocks: [
            {
              type: 'paragraph',
              text: 'Solange eine `.o`-Datei noch nicht gelinkt wurde, enthält sie Verweise auf Funktionen anderer Module (wie `doppelt` oder `printf`) nur als offene Platzhalter. Mit dem Kommandozeilenwerkzeug `nm` lässt sich die Symboltabelle einer Objektdatei direkt anzeigen:',
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Symboltabelle von main.o prüfen',
              code: `$ nm main.o
00000000 T main
         U doppelt
         U printf
         U scanf`,
            },
            {
              type: 'bullets',
              title: 'Wichtige Symboltypen bei nm',
              items: [
                '**`T` (Text Segment):** Der Maschinencode für dieses Symbol ist in dieser Datei enthalten und definiert (z. B. `main`).',
                '**`U` (Undefined):** Das Symbol wird in dieser Datei aufgerufen, ist aber hier **nicht** definiert. Der Linker muss es aus einer anderen `.o`-Datei (`doppelt.o`) oder einer Bibliothek (`libc`) auflösen.',
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Typische Linker-Fehlermeldung',
              body: 'Fehlt beim Linken eine Objektdatei (z. B. `doppelt.o` vergessen) oder wurde eine deklarierte Funktion nirgends definiert, meldet der Linker `undefined reference to \'doppelt\'`. Der Compilerlauf (`gcc -c`) war zuvor noch erfolgreich, weil die Deklaration im Header vorhanden war!',
            },
          ],
        },
        {
          id: 'ch1-2-gcc-optionen',
          heading: '3. Wichtige GCC-Compiler-Optionen',
          blocks: [
            {
              type: 'callout',
              variant: 'tip',
              title: 'Empfohlener Standard-Aufruf für Vorlesung & Übungen',
              body: 'Kompiliere immer streng nach Standard mit allen Warnungen, um uninitialisierte Variablen, fehlende Prototypen oder Typfehler frühzeitig abzufangen:',
              code: 'gcc -std=c99 -pedantic-errors -Wall -o programm main.c doppelt.c',
            },
            {
              type: 'table',
              title: 'Zentrale GCC-Flags im Überblick',
              headers: ['Flag', 'Wirkung / Beschreibung'],
              rows: [
                ['`-E`', 'Stoppt nach dem Präprozessor-Schritt und gibt den aufbereiteten C-Quelltext aus.'],
                ['`-S`', 'Stoppt nach der Compiler-Phase und erzeugt Assembler-Code (`.s`).'],
                ['`-c`', 'Kompiliert Quellcode zu Objektcode (`.o`), bricht vor dem Linken ab.'],
                ['`-o <datei>`', 'Legt den Namen der erzeugten Ausgabedatei fest (Standard ohne `-o` ist `a.out`).'],
                ['`-Wall`', 'Aktiviert alle wichtigen Compiler-Warnungen (z. B. ungenutzte oder fehlende Rückgaben).'],
                ['`-std=c99`', 'Erzwingt den C99-Sprachstandard (alternativ `-std=c90` für striktes altes C).'],
                [
                  '`-pedantic-errors`',
                  'Macht aus Standardabweichungen (die sonst nur Warnungen wären) harte Compiler-Fehler.',
                ],
                ['`-Wstrict-prototypes`', 'Warnt bei Funktionsdeklarationen ohne explizite Parameterliste wie `int f();`.'],
              ],
            },
            {
              type: 'code',
              language: 'bash',
              title: 'Praktischer Shell-Alias in ~/.bashrc',
              code: 'alias gcc="gcc -std=c99 -Wall -pedantic-errors"',
              caption: 'So werden die strengen Prüfungen automatisch bei jedem gcc-Aufruf aktiv.',
            },
          ],
        },
        {
          id: 'ch1-2-lab',
          heading: '4. Interaktives Labor: Die GCC-Pipeline testen',
          blocks: [
            {
              type: 'lab',
              labId: 'compilation-pipeline',
              initialTab: 'pipeline',
              title: 'GCC-Pipeline & Makro-Expansion live verfolgen',
              intro:
                'Schalte die Flags `-E`, `-S`, `-c`, `-Wall` und `-std=c99` um und beobachte, wie aus C-Quelltext über den Präprozessor und Compiler schließlich Symboltabellen und das gelinkte Binary entstehen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Die Übersetzungskette läuft immer in der Reihenfolge Präprozessor (-E) → Compiler (-c) → Linker (-o).',
        'Compilerfehler betreffen Syntax, Typen und fehlende Deklarationen innerhalb einer .c-Datei; Linkerfehler entstehen bei fehlenden (undefined reference) oder doppelten (multiple definition) Definitionen über Modulgrenzen hinweg.',
        'nm zeigt T für im Objekt definierte Symbole und U für offene externe Referenzen.',
        'gcc -std=c99 -pedantic-errors -Wall deckt Standardverstöße und typische C-Fallen zuverlässig auf.',
      ],
      relatedLessonIds: ['ch1-schnittstelle-implementierung', 'ch1-praeprozessor', 'ch1-makefiles'],
      quiz: [
        {
          id: 'q-ch1-2-phases',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-uebersetzungsphasen-gcc',
          type: 'single-choice',
          question: 'Welche Ausgabe erzeugt der Befehl `gcc -c main.c doppelt.c`?',
          options: [
            'Eine einzige ausführbare Datei namens a.out',
            'Den präprozessierten Quelltext auf der Standardausgabe',
            'Die beiden Objektdateien main.o und doppelt.o ohne Linker-Lauf',
            'Eine Fehlermeldung, weil -c nur eine Datei akzeptiert',
          ],
          correctIndex: 2,
          explanation:
            'Das Flag -c compiliert jede angegebene .c-Datei einzeln in eine gleichnamige Objektdatei (.o) und stoppt vor dem Linken.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-2-nm-u',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-uebersetzungsphasen-gcc',
          type: 'single-choice',
          question:
            'In `nm main.o` erscheint die Zeile `         U rechne`. Was bedeutet das für die anschließende Linker-Phase?',
          options: [
            'rechne ist in main.o definiert und benötigt keine weitere Datei.',
            'main.o ruft rechne auf; der Linker muss die Definition aus einer anderen .o-Datei oder Bibliothek auflösen.',
            'rechne ist eine uninitialisierte globale Variable.',
            'rechne wurde vom Präprozessor auskommentiert.',
          ],
          correctIndex: 1,
          explanation:
            'U steht für Undefined: Das Symbol wird von main.o referenziert, ist dort aber nicht definiert. Fehlt es beim Linken, bricht der Linker mit "undefined reference" ab.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-2-flags',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-uebersetzungsphasen-gcc',
          type: 'single-choice',
          question: 'Was bewirkt das Flag `-pedantic-errors` beim Aufruf von `gcc`?',
          options: [
            'Es optimiert den Maschinencode maximal auf Geschwindigkeit.',
            'Es wandelt Warnungen über Abweichungen vom gewählten C-Standard in harte Compiler-Fehler um.',
            'Es verlinkt automatisch die Mathematik-Bibliothek.',
            'Es bricht nach der Präprozessor-Phase ab.',
          ],
          correctIndex: 1,
          explanation:
            'Zusammen mit -std=c99 sorgt -pedantic-errors dafür, dass der Compiler nicht-standardkonforme GNU-Erweiterungen strikt ablehnt.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch1-praeprozessor',
      chapterId: 'ch1-uebersetzung',
      number: '1.3',
      title: 'Präprozessoranweisungen (#define, #ifdef)',
      subtitle: 'Textuelle Makro-Ersetzung, Operatorpräzedenz, Seiteneffekte und Include Guards',
      readingTimeMin: 9,
      tags: ['Präprozessor', 'Makros', '#define', '#ifdef', 'Include Guards'],
      summary:
        'Der Präprozessor arbeitet als reiner Textmanipulator vor dem Compiler. Weil er keine C-Grammatik und keine Datentypen kennt, entstehen bei fehlenden Klammern, Leerzeichen vor Parameterlisten oder Seiteneffekten gefährliche Fehler — gleichzeitig ermöglicht er Include Guards und bedingte Kompilierung.',
      sections: [
        {
          id: 'ch1-3-grundprinzip',
          heading: '1. Der Präprozessor als reiner Textmanipulator',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der **Präprozessor** ist das erste Werkzeug der Übersetzungskette. Er liest den Quelltext zeilenweise von oben nach unten, sucht nach Zeilen mit führendem `#` und führt reine **Suchen-und-Ersetzen-Operationen** aus, noch bevor der Compiler überhaupt gestartet wird.',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Keine C-Grammatik, keine Typen, keine Scopes',
              body: 'Der Präprozessor kennt weder Datentypen noch Gültigkeitsbereiche (`{ ... }`) oder Operatoren. Alles, was er tut, ist Text einfügen (`#include`), Text ersetzen (`#define`) oder Textzeilen vor dem Compiler ausblenden (`#ifdef`).',
            },
          ],
        },
        {
          id: 'ch1-3-define-regeln',
          heading: '2. Textersetzung mit #define und #undef',
          blocks: [
            {
              type: 'paragraph',
              text: 'Mit `#define NAME ERSETZUNGSTEXT` werden symbolische Konstanten oder Makros deklariert. Obwohl die Direktive `#define` heißt, handelt es sich um eine **Deklaration** ohne Speicherverbrauch: Es wird weder Maschinencode noch RAM reserviert — daher dürfen `#define`-Zeilen problemlos in `.h`-Dateien stehen.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Konstanten-Makro und Aufhebung mit #undef',
              code: `#define PI 3.141592653589793
#define BUFFER_SIZE 1024

/* ... Code nutzt BUFFER_SIZE (1024) ... */

#undef BUFFER_SIZE
#define BUFFER_SIZE 2048  /* Neudefinition ohne Warnung möglich */`,
            },
            {
              type: 'bullets',
              title: 'Ausnahmen: Wo der Präprozessor NICHT ersetzt',
              items: [
                'Innerhalb von **String-Literalen**: `printf("PI ist super");` lässt `"PI"` unverändert.',
                'Wenn der Name nur Teil eines längeren Bezeichners ist: `int PI_HALBE;` wird **nicht** verändert.',
                'In Kommentaren (diese werden entfernt) oder in bestimmten anderen Präprozessor-Zeilen.',
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Fallstrick 1: Fehlende Klammern bei Ausdrücken',
              body: 'Besteht der Ersetzungstext aus einem zusammengesetzten Ausdruck, muss er **immer komplett geklammert** werden! Bei `#define A_PLUS_ONE a + 1` wird `A_PLUS_ONE * 3` textuell zu `a + 1 * 3` — wegen Punkt-vor-Strich entsteht `2 + 3 = 5` statt `(2 + 1) * 3 = 9`!',
              code: '/* FALSCH: */\n#define A_PLUS_ONE a + 1\n\n/* RICHTIG: */\n#define A_PLUS_ONE (a + 1)',
            },
          ],
        },
        {
          id: 'ch1-3-parametrisierte-makros',
          heading: '3. Parametrisierte Makros und ihre Fallen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Makros können wie Funktionen Parameter entgegennehmen, bleiben aber **reine Textschablonen**. Deshalb gelten gleich drei strikte Vorsichtsmaßnahmen: jedes Argument einzeln klammern, den Gesamtausdruck klammern, kein Leerzeichen zwischen Name und `(` setzen und niemals Ausdrücke mit Seiteneffekten übergeben.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Korrekt geklammerte Makros',
              code: `#define PRINT_NUM(n) printf("%d\\n", (n))
#define MAX(x, y)    (((x) > (y)) ? (x) : (y))

int m = MAX(5, 7);
/* Wird ersetzt zu: int m = (((5) > (7)) ? (5) : (7)); */`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Fallstrick 2: Das verbotene Leerzeichen',
              body: 'Zwischen dem Makronamen und der öffnenden Klammer `(` darf **kein Leerzeichen** stehen! Bei `#define PRINT_NUM (n) ...` interpretiert der Präprozessor `PRINT_NUM` als parameterloses Makro mit dem Ersatztext `(n) ...`.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Fallstrick 3: Seiteneffekte durch Mehrfachauswertung',
              body: 'Weil ein Makro-Parameter im Ersatztext mehrfach auftauchen kann, wird ein übergebener Ausdruck auch **mehrfach ausgewertet**. Beim Aufruf `MAX(a++, b)` mit `a = 5, b = 3` erzeugt der Präprozessor `(((a++) > (b)) ? (a++) : (b))` — `a++` läuft zweimal und `a` wird `7` statt `6`!',
              code: `int a = 5, b = 3;\nint m = MAX(a++, b); /* a++ wird 2x ausgewertet -> m = 6, a = 7! */`,
            },
          ],
        },
        {
          id: 'ch1-3-bedingte-kompilierung',
          heading: '4. Bedingte Kompilierung & Include Guards',
          blocks: [
            {
              type: 'paragraph',
              text: 'Mit `#ifdef`, `#ifndef`, `#if`, `#elif`, `#else` und `#endif` blendet der Präprozessor Code-Abschnitte schon **vor der Kompilierung** ein oder aus — zum Beispiel für Plattform-Weichen, Debug-Ausgaben oder zum Schutz von Header-Dateien.',
            },
            {
              type: 'table',
              title: 'Bedingte Kompilierung (#ifdef) vs. Laufzeit-if',
              headers: ['Kriterium', 'Bedingte Kompilierung (`#ifdef`)', 'Normales Laufzeit-`if`'],
              rows: [
                ['**Zeitpunkt der Auswertung**', 'Zur **Compile-Zeit** durch den Präprozessor', 'Zur **Laufzeit** durch die CPU'],
                [
                  '**Inhalt der Binärdatei**',
                  'Ist `DEBUG` nicht definiert, existiert der Code gar nicht in `.o`/Programm',
                  'Code und Format-Strings landen immer im Speicher',
                ],
                ['**Dateigröße & Tempo**', 'Kleiner und ohne Laufzeit-Abfrage', 'Minimal größer mit Branch zur Laufzeit'],
              ],
            },
            {
              type: 'table',
              title: 'Direktiven zur bedingten Kompilierung',
              headers: ['Anweisung', 'Bedeutung', 'Beispiel'],
              rows: [
                ['`#ifdef NAME`', 'Wahr, wenn `NAME` definiert ist', '`#ifdef DEBUG`'],
                ['`#ifndef NAME`', 'Wahr, wenn `NAME` **nicht** definiert ist', '`#ifndef DOPPELT_H`'],
                ['`#if BEDINGUNG`', 'Wertet konstante Ganzzahl-Ausdrücke aus', '`#if VERSION >= 2`'],
                ['`#elif` / `#else`', 'Weitere Zweige innerhalb eines `#if`/`#ifdef`', '`#elif VERSION == 1`'],
                ['`#endif`', 'Beendet den bedingten Block (Pflicht)', '`#endif`'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Standard-Muster: Include Guard in einer Header-Datei',
              code: `/* Datei: doppelt.h */
#ifndef DOPPELT_H
#define DOPPELT_H

extern int doppelt(int x);

#endif /* DOPPELT_H */`,
              caption:
                'Beim ersten #include ist DOPPELT_H noch undefiniert und wird gesetzt; bei jedem weiteren #include derselben Datei wird der Inhalt bis #endif komplett übersprungen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Der Präprozessor ersetzt rein textuell (#define) ohne Kenntnis von C-Typen oder Operatoren.',
        'Makros mit Ausdrücken und Parametern immer vollständig klammern — und niemals Ausdrücke mit Nebeneffekten (a++) übergeben.',
        'Zwischen Makronamen und parameteröffnender Klammer ( darf kein Leerzeichen stehen.',
        'Include Guards (#ifndef NAME_H / #define NAME_H / #endif) verhindern Mehrfach-Deklarationen beim wiederholten Einbinden eines Headers.',
      ],
      relatedLessonIds: ['ch1-schnittstelle-implementierung', 'ch1-uebersetzungsphasen-gcc', 'ch3-structs'],
      quiz: [
        {
          id: 'q-ch1-3-precedence',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-praeprozessor',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt dieses Programm wegen des ungeklammerten Makros?',
          code: `#include <stdio.h>
#define QUAD(x) x * x

int main(void) {
    printf("%d\\n", QUAD(2 + 3));
    return 0;
}`,
          options: ['25', '11', '13', 'Compilerfehler'],
          correctIndex: 1,
          explanation:
            'QUAD(2 + 3) wird textuell zu 2 + 3 * 2 + 3 ersetzt! Durch Punkt-vor-Strich ergibt das 2 + 6 + 3 = 11. Korrekt wäre #define QUAD(x) ((x) * (x)).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-3-sideeffect',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-praeprozessor',
          type: 'code-output',
          language: 'c',
          question: 'Welchen Wert hat `a` nach dem Makro-Aufruf?',
          code: `#define MAX(x, y) (((x) > (y)) ? (x) : (y))
int a = 5;
int b = 3;
int m = MAX(a++, b);`,
          options: ['a = 5', 'a = 6', 'a = 7', 'a = 8'],
          correctIndex: 2,
          explanation:
            'a++ wird einmal im Vergleich ((a++) > (b)) ausgewertet (5 > 3 ist wahr, a wird 6) und ein zweites Mal im True-Zweig des ternären Operators (m erhält 6, a wird 7).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-3-guard',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-praeprozessor',
          type: 'single-choice',
          question: 'Welches Problem lösen Include Guards (#ifndef / #define / #endif) in Header-Dateien?',
          options: [
            'Sie verschlüsseln den Header vor fremdem Zugriff.',
            'Sie verhindern, dass derselbe Header innerhalb einer Übersetzungseinheit mehrfach eingelesen wird (z. B. über indirekte #includes).',
            'Sie sorgen dafür, dass Funktionsdefinitionen doch in .h-Dateien stehen dürfen.',
            'Sie ersetzen das Tool make.',
          ],
          correctIndex: 1,
          explanation:
            'Include Guards wirken nur pro Übersetzungseinheit (.c-Datei) und verhindern z. B. doppelte struct-Deklarationen bei indirekten #includes. Funktionsdefinitionen gehören trotzdem niemals in Header!',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-3-string-replace',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-praeprozessor',
          type: 'true-false',
          question: 'Bei `#define PI 3.14` ersetzt der Präprozessor auch das Wort PI in `printf("PI = %f", PI);` an beiden Stellen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Innerhalb von String-Literalen ("PI = %f") führt der Präprozessor keine Makro-Ersetzung durch. Nur das zweite PI (das Argument) wird zu 3.14 ersetzt.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch1-makefiles',
      chapterId: 'ch1-uebersetzung',
      number: '1.4',
      title: 'Build-Automatisierung mit Makefiles',
      subtitle: 'Zeitstempel-Abhängigkeiten, Tabulator-Regel, Variablen und Pattern Rules (%, $@, $<, $^)',
      readingTimeMin: 8,
      tags: ['Makefile', 'make', 'Pattern Rules', 'Abhängigkeiten', 'Build-Automatisierung'],
      summary:
        'Das Werkzeug make automatisiert das gezielte Neu-Übersetzen großer C-Projekte anhand von Datei-Zeitstempeln und Abhängigkeitsregeln. Entscheidend sind die strikte Tabulator-Pflicht vor Kommandos, eine vollständige Pflege von Header-Abhängigkeiten und kompakte Pattern Rules.',
      sections: [
        {
          id: 'ch1-4-motivation',
          heading: '1. Warum make? Zeitstempel statt Blind-Kompilieren',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei Projekten mit vielen `.c`- und `.h`-Dateien wird manuelles Kompilieren unübersichtlich und langsam. Wird nur `doppelt.c` geändert, muss `main.c` nicht neu kompiliert werden; ändert sich dagegen eine Schnittstelle in `doppelt.h`, müssen alle Quelldateien neu übersetzt werden, die diesen Header inkludieren.',
            },
            {
              type: 'diagram',
              title: 'Arbeitsprinzip von make über Änderungszeitpunkte (mtime)',
              ascii: `[ Makefile ] ──> Liest Abhängigkeiten & Regeln
                       │
                       ▼
           [ Prüfe Zeitstempel (mtime) ]
                       │
      ┌────────────────┴────────────────┐
      ▼                                 ▼
Target ist ÄLTER als           Target ist NEUER als
Voraussetzungen (veraltet)     Voraussetzungen (aktuell)
      │                                 │
      ▼                                 ▼
Führe Kommando aus,            Keine Aktion notwendig
um Target neu zu bauen           ("is up to date")
      │
      ▼
Rekursive Prüfung abhängiger Targets`,
            },
          ],
        },
        {
          id: 'ch1-4-syntax-tab',
          heading: '2. Regelaufbau & die Tabulator-Falle',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein Makefile besteht aus **Regeln (Rules)** nach dem Schema `target: prerequisites`, gefolgt von eingerückten Shell-Kommandos. Ein Aufruf von `make` ohne Argumente baut immer das **erste Target** im Makefile; gezielte Targets wie `make clean` lassen sich direkt benennen.',
            },
            {
              type: 'code',
              language: 'makefile',
              title: 'Grundaufbau einer Makefile-Regel',
              code: `target: prerequisite1 prerequisite2
\tcommand`,
              caption: 'Ohne Target-Angabe startet make beim ersten Ziel; mit make -f datei.mk kann ein anderer Dateiname gewählt werden.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Strikte Einrückungsregel: Tabulator-Pflicht!',
              body: 'Vor jedem Kommando in einem Makefile **muss zwingend ein echtes Tabulatorzeichen (`\\t`)** stehen — niemals Leerzeichen! Werden Leerzeichen verwendet, bricht `make` sofort mit der bekannten Fehlermeldung `*** missing separator. Stop.` ab.',
            },
          ],
        },
        {
          id: 'ch1-4-variablen-pattern',
          heading: '3. Variablen, Pattern Rules & automatische Variablen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Um Redundanz zu vermeiden, definiert man Compiler-Flags (`GCC_ARGS`) und Objektdateien (`OBJ`) in Variablen und greift per `$(NAME)` darauf zu. Noch kompakter werden Makefiles durch **Pattern Rules** (`%.o: %.c`), bei denen `%` als Platzhalter für den Dateistamm dient.',
            },
            {
              type: 'table',
              title: 'Automatische Variablen in Makefile-Regeln',
              headers: ['Variable', 'Bedeutung', 'Beispiel bei `%.o: %.c` für `doppelt.o`'],
              rows: [
                ['`$@`', 'Name des aktuellen **Targets**', '`doppelt.o`'],
                ['`$<`', 'Die **erste** Voraussetzung aus der Liste', '`doppelt.c`'],
                ['`$^`', '**Alle** Voraussetzungen (ohne Duplikate)', '`doppelt.c` (bzw. alle gelisteten Dateien)'],
              ],
            },
            {
              type: 'code',
              language: 'makefile',
              title: 'Kompaktes Makefile mit Pattern Rule und Header-Abhängigkeit',
              code: `GCC_ARGS = -std=c99 -pedantic-errors -Wall -Wstrict-prototypes
OBJ = main.o doppelt.o

verdoppeln: $(OBJ)
\tgcc $(GCC_ARGS) -o $@ $(OBJ)

# Musterregel: Jede .o hängt automatisch von der gleichnamigen .c ab
%.o: %.c
\tgcc $(GCC_ARGS) -c $<

# Zusätzliche Header-Abhängigkeit ohne eigenes Kommando
main.o: doppelt.h

clean:
\trm -f verdoppeln $(OBJ)`,
              caption: 'Für main.o: doppelt.h fehlt ein eigenes Kommando — make kombiniert die Header-Abhängigkeit automatisch mit der Pattern Rule %.o: %.c.',
            },
          ],
        },
        {
          id: 'ch1-4-ablaufanalyse',
          heading: '4. Schritt-für-Schritt-Ablaufanalyse & Labor',
          blocks: [
            {
              type: 'paragraph',
              text: 'Angenommen, `prog` hängt von `a.o`, `b.o`, `c.o` ab; `a.o` von `a.c b.h c.h`, `b.o` von `b.c c.h` und `c.o` von `c.c`. Nach einem vollständigen Erst-Build ändert `touch b.h a.c` die Zeitstempel von `b.h` und `a.c`. Beim nächsten `make` wird nur `a.o` neu kompiliert (`gcc -c a.c`), `b.o` und `c.o` bleiben unangetastet, und anschließend wird `prog` neu gelinkt (`gcc -o prog a.o b.o c.o`).',
            },
            {
              type: 'lab',
              labId: 'compilation-pipeline',
              initialTab: 'makefile',
              title: 'Inkrementelle Makefile-Builds interaktiv simulieren',
              intro:
                'Ändere im Labor einzelne `.c`- oder `.h`-Dateien (`touch`) und prüfe Schritt für Schritt, welche Targets `make` aufgrund des Abhängigkeitsgraphen neu übersetzt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'make vergleicht Zeitstempel (mtime) und baut rekursiv nur Targets neu, die älter als ihre Voraussetzungen sind.',
        'Kommandozeilen in einem Makefile müssen zwingend mit einem Tabulator (\\t) eingerückt werden.',
        'Pattern Rules (%.o: %.c) nutzen $@ (Target), $< (erste Voraussetzung) und $^ (alle Voraussetzungen).',
        'Header-Abhängigkeiten wie main.o: doppelt.h müssen explizit angegeben werden, damit Header-Änderungen ein Neukompilieren auslösen.',
      ],
      relatedLessonIds: ['ch1-uebersetzungsphasen-gcc', 'ch1-schnittstelle-implementierung'],
      quiz: [
        {
          id: 'q-ch1-4-tab',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-makefiles',
          type: 'single-choice',
          question: 'Woran scheitert ein Makefile typischerweise mit `*** missing separator. Stop.`?',
          options: [
            'Eine Objektdatei existiert noch nicht.',
            'Vor einem Shell-Kommando stehen Leerzeichen statt eines Tabulatorzeichens.',
            'Die Variable $(OBJ) ist leer.',
            'Es fehlt ein Semikolon am Zeilenende.',
          ],
          correctIndex: 1,
          explanation:
            'Make verlangt zwingend ein echtes Tabulatorzeichen (\\t) vor jeder Kommandozeile einer Regel; Leerzeichen führen zum Fehler "missing separator".',
          difficulty: 'basis',
        },
        {
          id: 'q-ch1-4-auto-vars',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-makefiles',
          type: 'single-choice',
          question:
            'Gegeben ist die Regel `%.o: %.c` mit dem Kommando `gcc -c $< -o $@`. Wofür stehen `$<` und `$@` beim Bauen von `a.o`?',
          options: [
            '$< ist a.o und $@ ist a.c',
            '$< ist die erste Voraussetzung (a.c) und $@ ist das Target (a.o)',
            '$< steht für alle Voraussetzungen und $@ für den Compiler-Namen',
            'Beide Variablen sind in Pattern Rules ungültig.',
          ],
          correctIndex: 1,
          explanation:
            '$@ bezeichnet immer das aktuelle Target (a.o) und $< immer die erste Voraussetzung (a.c). $^ würde alle Voraussetzungen liefern.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch1-4-incremental',
          chapterId: 'ch1-uebersetzung',
          lessonId: 'ch1-makefiles',
          type: 'single-choice',
          question:
            'In einem fertig gebauten Projekt (`prog` aus `a.o`, `b.o`, `c.o`) hängen `a.o: a.c b.h`, `b.o: b.c` und `c.o: c.c`. Nun wird `b.h` geändert. Welche Befehle führt `make` aus?',
          options: [
            'Gar keine, weil keine .c-Datei geändert wurde.',
            'Es kompiliert a.c, b.c und c.c komplett neu und linkt prog.',
            'Es kompiliert nur a.c neu zu a.o und linkt anschließend prog neu.',
            'Es linkt nur prog neu, ohne irgendeine .c-Datei zu kompilieren.',
          ],
          correctIndex: 2,
          explanation:
            'Nur a.o hängt von b.h ab. Deshalb wird a.c neu kompiliert. Weil a.o dadurch neuer als prog ist, wird danach auch prog neu gelinkt.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
