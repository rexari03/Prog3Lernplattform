import { Chapter } from '../../types/course';

export const ch5Funktionen: Chapter = {
  id: 'ch5-funktionen',
  number: 5,
  title: 'Funktionen, Module & Callbacks',
  shortTitle: 'Funktionen',
  subtitle: 'Prototypen, Call-Stack, Opake Typen, Speicherklassen & Funktionszeiger',
  accentColor: '#7c3aed',
  iconName: 'FunctionSquare',
  lectureRef: 'Vorlesung 6: Funktionen in C',
  learningGoals: [
    'Funktionsdeklarationen (Prototypen) und Definitionen sauber in Header und Implementierung trennen.',
    'Call-by-Value vs. Zeiger-basiertes Call-by-Reference anhand von Stack-Frames und Dangling Pointern sicher beherrschen.',
    'Information Hiding in C über opake Typen (Vorwärtsdeklaration + Zeigertyp) umsetzen.',
    'Die Speicherklassen auto, static (lokal und global), extern und register nach Scope, Lebensdauer und Speicherort unterscheiden.',
    'Funktionszeiger mit typedef deklarieren und als Callbacks (z. B. for_each und qsort) einsetzen.',
  ],
  labId: 'call-stack',
  labTitle: 'Call-Stack, Callbacks & Speicherklassen',
  labDescription:
    'Interaktiver Stack-Frame-Stepper für Call-by-Value vs. Zeiger-Swap, qsort-Callback-Visualizer und Speicherklassen-Explorer.',
  lessons: [
    {
      id: 'ch5-grundlagen-prototypen',
      chapterId: 'ch5-funktionen',
      number: '5.1',
      title: 'Grundlagen von Funktionen & Prototypen',
      subtitle: 'Deklaration vs. Definition, Parameterliste mit void und fehlendes Überladen in C',
      readingTimeMin: 8,
      tags: ['Funktionen', 'Prototypen', 'Signatur', 'Header'],
      summary:
        'Funktionen strukturieren C-Programme in wiederverwendbare Bausteine. Damit der Compiler Aufrufe typgenau prüfen kann, benötigt er vor dem ersten Aufruf eine Deklaration (Prototyp) mit Rückgabetyp und Parameterliste.',
      sections: [
        {
          id: 'deklaration-vs-definition',
          heading: '1. Funktionsdeklaration (Prototyp) vs. Definition',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der C-Compiler arbeitet eine Übersetzungseinheit strikt von oben nach unten ab. Ruft eine Funktion eine andere Funktion auf, die erst weiter unten oder in einer anderen `.c`-Datei definiert ist, muss dem Compiler zuvor die **Signatur** über einen **Funktionsprototyp** (Funktionsdeklaration) bekannt gemacht werden.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Prototyp und Definition im Vergleich',
              code: `#include <stdio.h>

/* Funktionsdeklaration (Prototyp): nur Signatur + Semikolon */
int max_wert(int a, int b);
void begruessung(void);

int main(void) {
    begruessung();
    int m = max_wert(12, 27);
    printf("Maximum: %d\\n", m);
    return 0;
}

/* Funktionsdefinition: vollständiger Rumpf */
int max_wert(int a, int b) {
    return (a > b) ? a : b;
}

void begruessung(void) {
    printf("Programm gestartet.\\n");
}`,
              caption: 'Prototypen stehen in größeren Projekten in der zugehörigen `.h`-Header-Datei.',
            },
            {
              type: 'table',
              title: 'Bestandteile einer Funktion in C',
              headers: ['Begriff', 'Bedeutung', 'Beispiel'],
              rows: [
                ['**Rückgabetyp**', 'Typ des Ergebnisses oder `void` (kein Rückgabewert)', '`double`, `int*`, `void`'],
                ['**Funktionsname**', 'Eindeutiger Bezeichner im globalen Namensraum', '`max_wert`'],
                ['**Parameterliste**', 'Typen (und optional Namen) der erwarteten Argumente', '`(int a, int b)` oder `(int, int)`'],
                ['**Prototyp**', 'Kopfzeile mit Semikolon ohne Funktionsrumpf', '`int max_wert(int, int);`'],
                ['**Definition**', 'Kopfzeile mit Anweisungsblock `{ ... }`', '`int max_wert(int a, int b) { ... }`'],
              ],
            },
          ],
        },
        {
          id: 'void-parameter-und-return',
          heading: '2. Die Rolle von void und der return-Anweisung',
          blocks: [
            {
              type: 'paragraph',
              text: 'In C hat eine leere Parameterliste `int f()` eine andere Bedeutung als `int f(void)`: `f(void)` legt explizit fest, dass die Funktion **keine Argumente** entgegennimmt. `f()` bedeutet im klassischen C lediglich, dass die Anzahl und Typen der Parameter nicht spezifiziert sind, sodass der Compiler fehlerhafte Argumente beim Aufruf oft nicht abfängt.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: int f(void) vs. int f()',
              body: 'Schreibe in C bei parameterlosen Funktionen immer `void` in die Klammern (auch bei `int main(void)`). Während in C++ `f()` bereits „keine Parameter“ bedeutet, deaktiviert `f()` in C die Prüfung der Argumentliste durch den Compiler.',
            },
            {
              type: 'bullets',
              title: 'Wichtige Regeln für Rückgabewerte',
              items: [
                'Eine Funktion mit Rückgabetyp ungleich `void` muss auf jedem Ausführungspfad einen passenden Wert mit `return ausdruck;` zurückgeben.',
                'Bei `void`-Funktionen beendet ein schlichtes `return;` die Funktion vorzeitig; ein Wert darf nicht angegeben werden.',
                'In C kann immer nur **ein einzelner Wert** direkt zurückgegeben werden (keine Arrays, wohl aber Skalare, Zeiger oder `struct`-Werte).',
              ],
            },
          ],
        },
        {
          id: 'kein-ueberladen-in-c',
          heading: '3. Keine Funktionsüberladung in C',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als in Java oder C++ kennt C **kein Überladen von Funktionen**. Zwei Funktionen dürfen im selben Sichtbarkeitsbereich niemals denselben Namen tragen — selbst dann nicht, wenn sich ihre Parameterlisten unterscheiden.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Nicht erlaubt in C: doppelter Funktionsname',
              code: `/* Kompilierfehler in C: conflicting types for 'drucke' */
void drucke(int x);
void drucke(double x);

/* Stattdessen eindeutige Namen verwenden: */
void drucke_int(int x);
void drucke_double(double x);`,
            },
            {
              type: 'callout',
              variant: 'comparison',
              title: 'Java / C++ vs. C',
              body: 'In Java und C++ unterscheiden Methoden- und Funktionssignaturen auch die Parametertypen (Name Mangling). In C entspricht der Symbolname für den Linker direkt dem Funktionsnamen, weshalb jeder öffentliche Funktionsname programmweit eindeutig sein muss.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Ein Funktionsprototyp deklariert Rückgabetyp, Name und Parametertypen vor dem ersten Aufruf und gehört bei Modulen in die `.h`-Datei.',
        'Parameterlose C-Funktionen werden mit `(void)` deklariert, damit der Compiler überzählige Argumente beim Aufruf als Fehler meldet.',
        'C unterstützt kein Funktionsüberladen: Jeder globale Funktionsname darf im Programm nur einmal definiert werden.',
      ],
      relatedLessonIds: [
        'ch1-schnittstelle-implementierung',
        'ch5-parameter-stack-main',
        'ch8-speicher-ueberladen',
      ],
      quiz: [
        {
          id: 'q5-1-1',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-grundlagen-prototypen',
          type: 'single-choice',
          question: 'Welchen Unterschied gibt es in C zwischen `int init(void);` und `int init();`?',
          options: [
            'Keinen Unterschied, beide verbieten jegliche Argumente.',
            '`int init(void)` verbietet Argumente beim Aufruf; `int init()` lässt die Parameterliste unspezifiziert.',
            '`int init()` gibt `void` zurück, wenn kein `return` folgt.',
            '`int init(void)` ist nur in C++ gültig.',
          ],
          correctIndex: 1,
          explanation:
            'In C bedeutet `(void)` explizit „null Parameter“. Eine leere Klammer `()` lässt die Parameteranzahl offen, sodass der Compiler fehlerhafte Aufrufe wie `init(42)` unter Umständen nicht ablehnt.',
          difficulty: 'klausur',
        },
        {
          id: 'q5-1-2',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-grundlagen-prototypen',
          type: 'true-false',
          question: 'In einem C-Programm dürfen zwei globale Funktionen `int berechne(int x)` und `double berechne(double x)` nebeneinander existieren.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. C unterstützt kein Funktionsüberladen. Zwei Funktionen mit demselben Namen im selben Namensraum führen zu einem Compilerfehler.',
          difficulty: 'basis',
        },
        {
          id: 'q5-1-3',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-grundlagen-prototypen',
          type: 'single-choice',
          question: 'Welcher Rückgabetyp ist in C syntaktisch NICHT direkt zulässig?',
          options: [
            'Ein Strukturtyp (`struct punkt`)',
            'Ein Zeigertyp (`int *`)',
            'Ein Array-Typ (`int[10]`)',
            'Kein Rückgabewert (`void`)',
          ],
          correctIndex: 2,
          explanation:
            'Funktionen können in C keine Arrays direkt zurückgeben. Stattdessen gibt man einen Zeiger auf dynamisch allokierten Speicher oder eine Struktur zurück.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-parameter-stack-main',
      chapterId: 'ch5-funktionen',
      number: '5.2',
      title: 'Parameterübergabe, Stack-Frames & main()',
      subtitle: 'Call-by-Value vs. Zeiger-Kopie, Stack-Aufbau, Dangling Pointer und argc/argv',
      readingTimeMin: 11,
      tags: ['Call-by-Value', 'Stack-Frame', 'Dangling Pointer', 'main', 'argc', 'argv'],
      summary:
        'In C werden alle Funktionsargumente als Wertkopie (Call-by-Value) auf dem Stack übergeben. Veränderungen an Variablen des Aufrufers erfordern die Übergabe eines Zeigers. Lokale Variablen leben nur so lange wie ihr Stack-Frame.',
      labId: 'call-stack',
      sections: [
        {
          id: 'call-by-value-vs-reference',
          heading: '1. Call-by-Value vs. Zeiger-Übergabe',
          blocks: [
            {
              type: 'paragraph',
              text: 'In C werden Parameter **immer als Wertkopie** (*Call-by-Value*) übergeben. Die aufgerufene Funktion erhält niemals die Originalvariable des Aufrufers, sondern eine Kopie ihres aktuellen Werts in ihrem eigenen Stack-Frame.',
            },
            {
              type: 'paragraph',
              text: 'Soll eine Funktion den Inhalt einer Variablen der aufrufenden Funktion verändern, muss eine **Kopie des Zeigers** (der Speicheradresse) übergeben werden. Im Sprachgebrauch der Vorlesung realisiert man damit *Call-by-Reference* über Zeiger.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Tauschfunktion mit Zeigern',
              code: `#include <stdio.h>

void tausche(int* a, int* b) {
    int hilf = *a;
    *a = *b;
    *b = hilf;
}

int main(void) {
    int x = 1, y = 2;
    tausche(&x, &y); /* Adressen von x und y werden kopiert */
    printf("x = %d, y = %d\\n", x, y); /* Ausgabe: x = 2, y = 1 */
    return 0;
}`,
            },
          ],
        },
        {
          id: 'stack-frame-aufbau',
          heading: '2. Der Stack-Frame beim Funktionsaufruf',
          blocks: [
            {
              type: 'paragraph',
              text: 'Bei jedem Funktionsaufruf wird auf dem Aufrufstapel (**Stack**) ein neuer **Stack-Frame** angelegt. Auf den meisten Architekturen wächst der Stack von **hohen zu niedrigeren Speicheradressen**.',
            },
            {
              type: 'bullets',
              title: 'Lebenszyklus eines Stack-Frames',
              items: [
                '**Aufrufer (`main`):** Bereitet die Argumente vor und sichert die Rücksprungadresse.',
                '**Aufgerufene Funktion (`tausche`):** Reserviert Speicherplatz für ihre lokalen Variablen (`hilf`) und Parameterkopien (`a`, `b`).',
                '**Rückkehr (`return`):** Der Stack-Frame der aufgerufenen Funktion wird vollständig abgebaut; alle darin liegenden lokalen Variablen verlieren ihre Gültigkeit.',
              ],
            },
            {
              type: 'diagram',
              title: 'Stack-Wuchsrichtung während tausche(&x, &y)',
              ascii: `+-----------------------------------+  (Hohe Adressen)
| Stack-Frame: main()               |
|  - x = 1 (z. B. 0x7ffe...18)      |
|  - y = 2 (z. B. 0x7ffe...14)      |
+-----------------------------------+
| Rücksprungadresse -> main()       |
| Stack-Frame: tausche(&x, &y)      |
|  - Zeiger a = &x                  |
|  - Zeiger b = &y                  |
|  - Lokale Variable hilf = 1       |
+-----------------------------------+  (Stack wächst nach unten ↓)`,
            },
            {
              type: 'lab',
              labId: 'call-stack',
              initialTab: 'swap-stack',
              title: 'Call-Stack-Labor: swap_by_value vs. swap_by_pointer',
              intro:
                'Schalte zwischen fehlgeschlagenem Call-by-Value und korrektem Zeiger-Swap um und beobachte jeden Stack-Frame Schritt für Schritt.',
            },
          ],
        },
        {
          id: 'dangling-pointer-und-arrays',
          heading: '3. Dangling Pointer und Array-Parameter',
          blocks: [
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Gefährlicher Fehler: Zeiger auf lokale Variable zurückgeben',
              body: 'Lokale Variablen existieren nur innerhalb ihres Stack-Frames. Gibt eine Funktion die Adresse einer lokalen Variablen zurück, zeigt dieser Zeiger nach dem Funktionsende in bereits freigegebenen Stack-Speicher (**Dangling Pointer**). Der Zugriff führt zu undefiniertem Verhalten.',
              code: `/* FALSCH: Speicherbereich verliert beim return seine Gültigkeit! */
int* fehlerhaft(int a, int b) {
    int max = (a > b) ? a : b;
    return &max; /* GEFAHR: Dangling Pointer! */
}

/* RICHTIG: Zeiger auf übergebene Objekte oder Heap-Speicher (malloc) */
struct angestellter* verdientMehr(struct angestellter* a, struct angestellter* b) {
    return (a->gehalt > b->gehalt) ? a : b;
}`,
            },
            {
              type: 'bullets',
              title: 'Arrays als Parameter und Rückgabewerte',
              items: [
                '**Array-Parameter:** Werden in C immer implizit als Zeiger auf das erste Element verarbeitet (`int a[]` entspricht `int* a`). Eine Größenangabe in der ersten Dimension wie `int a[10]` wird vom Compiler ignoriert — deshalb muss die Länge als eigener `int`- oder `size_t`-Parameter übergeben werden.',
                '**Array-Rückgabe:** Ein direktes Array als Rückgabewert ist syntaktisch **nicht erlaubt**. Stattdessen gibt man einen Zeiger auf ein dynamisch allokiertes Array (`malloc`) zurück.',
              ],
            },
          ],
        },
        {
          id: 'main-funktion-argc-argv',
          heading: '4. Schnittstelle der main()-Funktion: argc und argv',
          blocks: [
            {
              type: 'paragraph',
              text: 'Um Kommandozeilenargumente beim Programmstart auszuwerten, nutzt man die zweite Standard-Signatur der Hauptfunktion:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Kommandozeilenparameter verarbeiten',
              code: `#include <stdio.h>

int main(int argc, char* argv[]) {
    printf("Programmname: %s\\n", argv[0]);
    for (int i = 1; i < argc; ++i) {
        printf("Argument %d: %s\\n", i, argv[i]);
    }
    return 0;
}`,
            },
            {
              type: 'table',
              title: 'Parameter und Rückgabewert von main()',
              headers: ['Element', 'Bedeutung'],
              rows: [
                ['`argc` (*Argument Count*)', 'Anzahl der übergebenen Argumente inklusive Programmname (mindestens `1`).'],
                ['`argv` (*Argument Vector*)', 'Array von C-Strings: `argv[0]` ist Programmname/-pfad, `argv[1]` bis `argv[argc - 1]` sind die Argumente.'],
                ['`argv[argc]`', 'Garantiert der Nullzeiger `NULL` als Endmarkierung.'],
                ['Rückgabe `0` vs. `!= 0`', '`0` signalisiert dem Betriebssystem Erfolg, ein Wert ungleich `0` einen Fehler. Seit C99 wird am Ende von `main()` implizit `return 0;` ergänzt.'],
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'C übergibt Parameter stets als Wertkopie (Call-by-Value); um Originalvariablen zu ändern, werden Zeiger (`&x`) kopiert.',
        'Jeder Funktionsaufruf legt einen Stack-Frame an; nach `return` sind Adressen lokaler Variablen ungültig (Dangling Pointer).',
        '`int a[]` als Parameter zerfällt zu `int* a`; die Array-Länge muss separat übergeben werden.',
        'Bei `int main(int argc, char* argv[])` enthält `argv[0]` den Programmnamen und `argv[argc]` ist immer `NULL`.',
      ],
      relatedLessonIds: [
        'ch5-grundlagen-prototypen',
        'ch4-dynamischer-speicher',
        'ch4-grundbegriffe',
        'ch8-referenzen',
      ],
      quiz: [
        {
          id: 'q5-2-1',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-parameter-stack-main',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt das folgende C-Programm?',
          code: `#include <stdio.h>

void inc(int x) {
    x = x + 10;
}

int main(void) {
    int a = 5;
    inc(a);
    printf("%d\\n", a);
    return 0;
}`,
          options: ['`15`', '`5`', '`10`', 'Kompilierfehler'],
          correctIndex: 1,
          explanation:
            'C verwendet Call-by-Value: `inc` erhält nur eine Kopie von `a` auf seinem eigenen Stack-Frame. Die Variable `a` in `main` bleibt unverändert `5`.',
          difficulty: 'basis',
        },
        {
          id: 'q5-2-2',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-parameter-stack-main',
          type: 'single-choice',
          question: 'Warum ist `int* erstelle(void) { int z = 42; return &z; }` fehlerhaft?',
          options: [
            'Der `&`-Operator darf auf `int` nicht angewendet werden.',
            '`z` liegt im Stack-Frame von `erstelle`, der bei `return` abgebaut wird — der Rückgabewert ist ein Dangling Pointer.',
            'Funktionen dürfen niemals Zeiger zurückgeben.',
            'Lokale Variablen werden automatisch mit `free()` gelöscht.',
          ],
          correctIndex: 1,
          explanation:
            'Der Speicher einer automatischen lokalen Variable wird beim Verlassen der Funktion ungültig. Die zurückgegebene Adresse zeigt in ungültigen Stack-Speicher.',
          difficulty: 'klausur',
        },
        {
          id: 'q5-2-3',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-parameter-stack-main',
          type: 'single-choice',
          question: 'Was gilt für `argv` bei Aufruf `./prog datei.txt -v`?',
          options: [
            '`argc == 2`, `argv[0] == "datei.txt"`, `argv[1] == "-v"`',
            '`argc == 3`, `argv[0] == "./prog"`, `argv[3] == NULL`',
            '`argc == 3`, `argv[0] == "./prog"`, `argv[3]` ist undefiniert',
            '`argc == 4`, `argv[3] == NULL`',
          ],
          correctIndex: 1,
          explanation:
            '`argv[0]` enthält den Programmnamen `"./prog"`, `argv[1]` ist `"datei.txt"`, `argv[2]` ist `"-v"`, also `argc == 3`. Nach dem C-Standard ist `argv[argc]` (`argv[3]`) garantiert `NULL`.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch5-datenkapselung-opake-typen',
      chapterId: 'ch5-funktionen',
      number: '5.3',
      title: 'Datenkapselung & Opake Typen',
      subtitle: 'Information Hiding in C über unvollständige Strukturen und Handle-Zeiger',
      readingTimeMin: 9,
      tags: ['Information Hiding', 'Opake Typen', 'ADT', 'Kapselung', 'Module'],
      summary:
        'Ein opaker Typ trennt öffentliche Schnittstelle und interne Datenstruktur vollständig: Der Header deklariert nur ein unvollständiges struct und einen Zeigertyp darauf, während die genauen Felder allein in der .c-Datei stehen.',
      sections: [
        {
          id: 'problem-offene-structs',
          heading: '1. Das Kapselungsproblem bei normalen structs',
          blocks: [
            {
              type: 'paragraph',
              text: 'Das Software-Entwurfsprinzip **Information Hiding** fordert, interne Implementierungsdetails vor dem aufrufenden Code (**Client**) zu verbergen. Steht jedoch eine normale `struct`-Definition in der `.h`-Datei, kann jeder Client direkt auf alle Felder zugreifen:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Offenes struct in der Header-Datei (keine echte Kapselung)',
              code: `/* angestellter.h */
typedef struct {
    char name[50];
    int abteilungsNr;
    float gehalt;
} angestellter;`,
            },
            {
              type: 'paragraph',
              text: 'Ändert sich später ein Feldtyp (etwa `float gehalt` zu `double gehalt`) oder ein Feldname, bricht Client-Code oder muss zumindest komplett neu kompiliert werden.',
            },
          ],
        },
        {
          id: 'umsetzung-opaker-typ',
          heading: '2. Umsetzung als opaker Typ (ADT in C)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **opaker („undurchsichtiger“) Typ** ist die klassische C-Realisierung eines **Abstrakten Datentyps (ADT)**:',
            },
            {
              type: 'ordered',
              title: 'Aufbau in Schnittstelle (.h) und Implementierung (.c)',
              items: [
                'Die `.h`-Datei enthält lediglich eine **Vorwärtsdeklaration** `struct angestellter_s;` und ein `typedef` auf einen **Zeiger** darauf (`typedef struct angestellter_s* angestellter;`).',
                'Die vollständige Definition `struct angestellter_s { ... };` steht ausschließlich in der `.c`-Datei.',
                'Erzeugung, Zugriff und Freigabe erfolgen nur über öffentliche Modul-Funktionen (`create`, Getter/Operationen, `delete`).',
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'angestellter.h (öffentliche Schnittstelle)',
              code: `#ifndef ANGESTELLTER_H
#define ANGESTELLTER_H

/* Vorwärtsdeklaration der unvollständigen Struktur */
struct angestellter_s;

/* Öffentlicher Typ ist ein Zeiger auf die Struktur */
typedef struct angestellter_s* angestellter;

/* Konstruktor, Operationen und Destruktor */
angestellter ang_create(void);
void ang_erhoehe_gehalt(angestellter a, float faktor);
int ang_get_abteilung(angestellter a);
void ang_delete(angestellter a);

#endif`,
            },
            {
              type: 'code',
              language: 'c',
              title: 'angestellter.c (gekapselte Implementierung)',
              code: `#include <stdlib.h>
#include "angestellter.h"

/* Vollständige Definition ist nur innerhalb dieses Moduls bekannt */
struct angestellter_s {
    char name[50];
    int abteilungsNr;
    float gehalt;
};

angestellter ang_create(void) {
    return malloc(sizeof(struct angestellter_s));
}

void ang_erhoehe_gehalt(angestellter a, float faktor) {
    if (a != NULL) {
        a->gehalt *= faktor; /* Zugriff analog zu einem this-Zeiger */
    }
}

int ang_get_abteilung(angestellter a) {
    return a != NULL ? a->abteilungsNr : -1;
}

void ang_delete(angestellter a) {
    free(a);
}`,
            },
          ],
        },
        {
          id: 'konsequenzen-opake-typen',
          heading: '3. Konsequenzen für den Client-Code',
          blocks: [
            {
              type: 'bullets',
              title: 'Vorteile und Einschränkungen im Überblick',
              items: [
                '**Echte Kapselung:** Ein direkter Feldzugriff wie `a->gehalt` im Client führt sofort zu einem Compilerfehler (*dereferencing pointer to incomplete type*).',
                '**Entkopplung:** Interne Änderungen am `struct` betreffen nur `angestellter.c` — der Client muss nicht einmal umgeschrieben werden.',
                '**Keine Stack-Allokation im Client:** Da der Client die Größe `sizeof(struct angestellter_s)` nicht kennt, kann er keine direkte Variable `struct angestellter_s x;` anlegen, sondern arbeitet stets über Zeiger und Konstruktor-/Destruktor-Funktionen.',
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Bekanntes Beispiel aus der Standardbibliothek',
              body: 'Auch `FILE` aus `<stdio.h>` wird in der Praxis wie ein opaker Typ verwendet: Programme erhalten über `fopen()` einen `FILE*`-Zeiger und übergeben ihn an `fgets()`, `fprintf()` und `fclose()`, ohne jemals direkt auf interne Pufferfelder zuzugreifen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Opake Typen realisieren Information Hiding in C durch Vorwärtsdeklaration + Zeiger-`typedef` im Header und vollständige `struct`-Definition in der `.c`-Datei.',
        'Der Client kann weder direkt auf Felder zugreifen noch das unvollständige `struct` auf dem Stack anlegen.',
        'Erzeugung (`malloc`) und Freigabe (`free`) werden über modul-eigene Konstruktor- und Destruktorfunktionen gekapselt.',
      ],
      relatedLessonIds: [
        'ch1-schnittstelle-implementierung',
        'ch3-structs',
        'ch4-dynamischer-speicher',
        'ch5-speicherklassen-sichtbarkeit',
      ],
      quiz: [
        {
          id: 'q5-3-1',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-datenkapselung-opake-typen',
          type: 'single-choice',
          question: 'Warum darf ein Client bei einem opaken Typ `struct angestellter_s` keine lokale Variable `struct angestellter_s a;` auf dem Stack anlegen?',
          options: [
            'Weil `struct`-Variablen in C grundsätzlich nur auf dem Heap liegen dürfen.',
            'Weil dem Client durch die bloße Vorwärtsdeklaration im Header die Strukturgröße (`sizeof`) unbekannt ist.',
            'Weil `typedef` das Anlegen auf dem Stack verbietet.',
            'Weil lokale Variablen nur `int` und `char` sein dürfen.',
          ],
          correctIndex: 1,
          explanation:
            'Ohne die vollständige Definition in der `.h`-Datei ist `struct angestellter_s` für den Client ein unvollständiger Typ. Der Compiler weiß nicht, wie viele Bytes auf dem Stack reserviert werden müssten.',
          difficulty: 'klausur',
        },
        {
          id: 'q5-3-2',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-datenkapselung-opake-typen',
          type: 'single-choice',
          question: 'Was passiert, wenn der Client-Code trotz opaker Typdeklaration `a->gehalt = 5000.0f;` schreibt?',
          options: [
            'Es funktioniert normal.',
            'Es gibt eine Laufzeit-Exception.',
            'Der Compiler bricht mit einem Fehler wegen unvollständigem Strukturtyp ab.',
            'Der Wert wird stillschweigend verworfen.',
          ],
          correctIndex: 2,
          explanation:
            'Da dem Client nur die Vorwärtsdeklaration bekannt ist, kennt der Compiler kein Feld `gehalt` und weist den Zugriff bereits zur Compile-Zeit zurück.',
          difficulty: 'basis',
        },
        {
          id: 'q5-3-3',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-datenkapselung-opake-typen',
          type: 'true-false',
          question: 'Bei einem opaken Typ steht die vollständige Definition des `struct` im Header (`.h`), damit alle Module dieselbe Struktur kennen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Gerade weil alle Clients vom internen Aufbau entkoppelt werden sollen, steht im Header nur die Vorwärtsdeklaration und die vollständige Definition ausschließlich in der `.c`-Datei.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch5-speicherklassen-sichtbarkeit',
      chapterId: 'ch5-funktionen',
      number: '5.4',
      title: 'Speicherklassen & Sichtbarkeit',
      subtitle: 'auto, static (lokal & global), extern und register nach Scope, Lebensdauer & Segment',
      readingTimeMin: 10,
      tags: ['Speicherklassen', 'static', 'extern', 'auto', 'Scope', 'Datensegment'],
      summary:
        'Speicherklassen bestimmen in C Gültigkeitsbereich (Scope/Linkage), Lebensdauer, automatische Initialisierung und Speicherort einer Variable oder Funktion. Mit static auf Dateiebene lassen sich modul-lokale Symbole vor Namenskonflikten schützen.',
      labId: 'call-stack',
      sections: [
        {
          id: 'vier-dimensionen',
          heading: '1. Die vier Dimensionen von Speicherklassen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Variablen und Funktionen in C werden anhand ihrer Speicherklasse in vier Aspekten charakterisiert:',
            },
            {
              type: 'ordered',
              items: [
                '**Gültigkeitsbereich (Scope / Linkage):** Wo im Code oder über welche Übersetzungseinheiten hinweg darf der Name angesprochen werden?',
                '**Lebensdauer:** Wann wird der Speicher reserviert und wann wieder freigegeben?',
                '**Initialisierung:** Erfolgt ohne expliziten Wert automatisch eine Vorbelegung mit `0` / `NULL`?',
                '**Speicherort:** Liegt das Objekt auf dem Stack, im Datensegment (Data/BSS) oder ggf. in einem CPU-Register?',
              ],
            },
            {
              type: 'table',
              title: 'Übersicht der C-Speicherklassen',
              headers: ['Speicherklasse', 'Scope (Sichtbarkeit)', 'Lebensdauer', 'Initialisierung', 'Speicherort'],
              rows: [
                ['`auto`', 'Lokaler Block', 'Blockbetreten bis Blockaustritt', 'Undefiniert (Speichermüll)', 'Stack'],
                ['`static` (lokal)', 'Lokaler Block', 'Programmstart bis Programmende', '`0` / `NULL`', 'Datensegment'],
                ['`static` (global)', 'Modul (`.c`-Datei)', 'Programmstart bis Programmende', '`0` / `NULL`', 'Datensegment'],
                ['`extern`', 'Globales Programm', 'Programmstart bis Programmende', '`0` / `NULL`', 'Datensegment'],
                ['`register`', 'Lokaler Block', 'Blockbetreten bis Blockaustritt', 'Undefiniert (Speichermüll)', 'CPU-Register (Hinweis)'],
              ],
            },
          ],
        },
        {
          id: 'details-speicherklassen',
          heading: '2. Die Speicherklassen im Detail',
          blocks: [
            {
              type: 'paragraph',
              text: '**`auto` (Standard für lokale Variablen):** Jede gewöhnliche Variable innerhalb einer Funktion oder eines `{ ... }`-Blocks ist automatisch `auto`. Sie liegt im Stack-Frame, ist nicht vorinitialisiert und verschwindet beim Verlassen des Blocks.',
            },
            {
              type: 'paragraph',
              text: '**`static` innerhalb einer Funktion:** Eine lokale `static`-Variable behält ihren Wert über mehrere Funktionsaufrufe hinweg. Sie wird **genau einmal** bei Programmstart (im Datensegment) initialisiert und existiert bis zum Programmende — ist aber trotzdem nur innerhalb der Funktion sichtbar.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Aufrufzähler mit lokaler static-Variable',
              code: `#include <stdio.h>

void prompt(void) {
    static int lineCount = 0; /* wird nur einmalig mit 0 initialisiert */
    ++lineCount;
    printf("%d. Zeile bitte: ", lineCount);
}`,
            },
            {
              type: 'paragraph',
              text: '**`static` auf Dateiebene (modul-lokal):** Globale Variablen oder Hilfsfunktionen außerhalb aller Blöcke, die mit `static` markiert werden, besitzen *internal linkage*. Sie sind **nur innerhalb derselben `.c`-Datei** sichtbar — vergleichbar mit `private static`-Elementen einer Java-Klasse. So werden Namenskonflikte zwischen verschiedenen Modulen verhindert.',
            },
            {
              type: 'paragraph',
              text: '**`extern` (modulübergreifende Deklaration):** Variablen und Funktionen auf Dateiebene sind ohne `static` automatisch im gesamten Programm sichtbar (*external linkage*). Möchte ein anderes Modul auf eine dort definierte globale Variable zugreifen, deklariert es diese mit `extern`, ohne neuen Speicher anzulegen:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Definition in modul_a.c und Deklaration mit extern in modul_b.c',
              code: `/* modul_a.c (Definition: reserviert Speicher) */
int anz_angestellte = 0;

/* modul_b.c (Deklaration: verweist auf vorhandene Variable) */
extern int anz_angestellte;`,
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Was gilt für register?',
              body: '`register` war ursprünglich ein Hinweis an den Compiler, eine lokale Variable möglichst in einem Prozessorregister statt auf dem Stack zu halten (ihre Adresse `&x` darf dann nicht genommen werden). Moderne optimierende Compiler treffen diese Entscheidung deutlich besser selbst — `register` sollte in neuem Code nicht mehr verwendet werden.',
            },
            {
              type: 'lab',
              labId: 'call-stack',
              initialTab: 'storage',
              title: 'Speicherklassen-Explorer & static-Zähler',
              intro:
                'Vergleiche auto, static lokal, static global und extern interaktiv und teste das Verhalten einer lokalen static-Variable über mehrere Aufrufe.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`auto`-Variablen liegen auf dem Stack, starten mit unbestimmtem Wert und enden mit ihrem Block.',
        '`static` verändert bei lokalen Variablen die Lebensdauer (gesamte Programmlaufzeit, Null-Initialisierung), bei globalen Variablen/Funktionen die Sichtbarkeit (nur eigene `.c`-Datei).',
        '`extern` deklariert eine anderweitig definierte globale Variable ohne erneute Speicherreservierung.',
      ],
      relatedLessonIds: [
        'ch2-bloecke-variablen',
        'ch4-dynamischer-speicher',
        'ch5-datenkapselung-opake-typen',
        'ch1-schnittstelle-implementierung',
      ],
      quiz: [
        {
          id: 'q5-4-1',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-speicherklassen-sichtbarkeit',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt dieses Programm aus?',
          code: `#include <stdio.h>

int zaehler(void) {
    static int c = 1;
    return c++;
}

int main(void) {
    printf("%d %d %d\\n", zaehler(), zaehler(), zaehler());
    return 0;
}`,
          options: ['`1 1 1`', '`1 2 3`', '`2 3 4`', '`0 1 2`'],
          correctIndex: 1,
          explanation:
            'Die lokale `static`-Variable `c` wird nur ein einziges Mal mit `1` initialisiert. Durch Post-Inkrement `c++` liefert der erste Aufruf `1`, der zweite `2` und der dritte `3`.',
          difficulty: 'klausur',
        },
        {
          id: 'q5-4-2',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-speicherklassen-sichtbarkeit',
          type: 'single-choice',
          question: 'Welchen Zweck erfüllt `static` vor einer Funktionsdefinition wie `static void helper(void) { ... }`?',
          options: [
            'Die Funktion wird schneller im CPU-Cache abgelegt.',
            'Alle lokalen Variablen in `helper` werden automatisch `static`.',
            'Die Funktion ist nur innerhalb derselben `.c`-Datei sichtbar und erzeugt keine Namenskollision beim Linken mit anderen Modulen.',
            'Die Funktion darf nur einmal während der Programmlaufzeit aufgerufen werden.',
          ],
          correctIndex: 2,
          explanation:
            'Auf Dateiebene verleiht `static` dem Symbol *internal linkage*: Der Linker sieht es außerhalb der `.c`-Datei nicht.',
          difficulty: 'basis',
        },
        {
          id: 'q5-4-3',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-speicherklassen-sichtbarkeit',
          type: 'single-choice',
          question: 'Welche Speicherklasse wird ohne explizite Initialisierung garantiert mit `0` bzw. `NULL` vorbelegt?',
          options: [
            'Lokale `auto`-Variablen',
            '`register`-Variablen',
            '`static`-Variablen (lokal und global)',
            'Dynamisch per `malloc()` allokierter Speicher',
          ],
          correctIndex: 2,
          explanation:
            'Statische und globale Objekte im Datensegment/BSS werden beim Programmstart automatisch genullt; `auto`, `register` und `malloc` enthalten uninitialisierte Werte.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch5-funktionszeiger-callbacks',
      chapterId: 'ch5-funktionen',
      number: '5.5',
      title: 'Funktionszeiger & Callbacks',
      subtitle: 'Verhalten als Parameter übergeben: Syntax, typedef, for_each und qsort',
      readingTimeMin: 10,
      tags: ['Funktionszeiger', 'Callbacks', 'typedef', 'for_each', 'qsort'],
      summary:
        'Funktionszeiger speichern die Startadresse einer Funktion im Codesegment. Damit lässt sich Verhalten als Argument an allgemeine Algorithmen wie for_each oder qsort übergeben.',
      labId: 'call-stack',
      sections: [
        {
          id: 'konzept-und-syntax',
          heading: '1. Konzept und Syntax von Funktionszeigern',
          blocks: [
            {
              type: 'paragraph',
              text: 'Oft soll eine Funktion nicht nur Daten, sondern auch **Verhalten** als Parameter erhalten. Ein Beispiel ist eine Iterationsfunktion über ein Array: Die Schleife bleibt immer gleich, nur die Operation auf jedem Element (Verdoppeln, Quadrieren, Ausgeben) wechselt.',
            },
            {
              type: 'paragraph',
              text: 'Die allgemeine Deklarationssyntax lautet `Rückgabetyp (*Zeigername)(Parameterliste);`. Die Klammern um `*Zeigername` sind zwingend nötig — ohne sie (`int *fp(int)`) entstünde eine Funktion, die `int*` zurückgibt.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Deklaration und typedef für bessere Lesbarkeit',
              code: `/* Direkte Deklaration eines Funktionszeigers fp */
int (*fp)(int x);

/* Deutlich lesbarer mit typedef: */
typedef int (*VerarbeitungsFunc)(int);

int verdoppeln(int x) { return 2 * x; }

VerarbeitungsFunc f = &verdoppeln; /* oder kurz: verdoppeln */`,
            },
          ],
        },
        {
          id: 'beispiel-for-each',
          heading: '2. Praktisches Beispiel: Universelle for_each-Funktion',
          blocks: [
            {
              type: 'code',
              language: 'c',
              title: 'Callbacks an for_each übergeben',
              code: `#include <stdio.h>

/* verarbFunc ist ein Zeiger auf eine Funktion int f(int) */
void for_each(int a[], int nElems, int (*verarbFunc)(int)) {
    for (int i = 0; i < nElems; ++i) {
        a[i] = verarbFunc(a[i]); /* Callback-Aufruf */
    }
}

int verdoppeln(int i) { return 2 * i; }
int quadrieren(int i) { return i * i; }

int main(void) {
    int numbers[3] = {1, 2, 3};

    /* Funktionsname ohne Klammern entspricht seiner Adresse */
    for_each(numbers, 3, verdoppeln);   /* numbers: {2, 4, 6} */
    for_each(numbers, 3, &quadrieren);  /* '&' ist optional -> {4, 16, 36} */

    return 0;
}`,
            },
            {
              type: 'bullets',
              title: 'Kurzschreibweisen in C',
              items: [
                '**Adresse ermitteln:** `&funktionsname` und `funktionsname` (ohne Klammern) sind gleichwertig.',
                '**Aufrufen:** `(*fp)(arg)` (explizite Dereferenzierung) und `fp(arg)` sind in C gleichermaßen erlaubt.',
              ],
            },
          ],
        },
        {
          id: 'standardbibliothek-qsort-und-java',
          heading: '3. Standardbibliothek qsort und Vergleich zu Java',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein bekannter Anwendungsfall in der C-Standardbibliothek (`<stdlib.h>`) ist `qsort`, das für beliebige Elementtypen eine Vergleichsfunktion der Signatur `int (*cmp)(const void*, const void*)` als Callback erwartet.',
            },
            {
              type: 'table',
              title: 'Callbacks im Vergleich: C vs. Java',
              headers: ['Konzept', 'C', 'Java (bis Java 7)', 'Java 8+'],
              rows: [
                [
                  '**Typ-Deklaration**',
                  '`typedef int (*Comp)(T o1, T o2);`',
                  '`interface Comparator<T> { int compare(T o1, T o2); }`',
                  'Functional Interfaces',
                ],
                [
                  '**Übergabe**',
                  '`for_each(arr, n, &funktion);`',
                  'Anonyme Klasse `new Comparator<T>() { ... }`',
                  'Methodenreferenz / Lambda',
                ],
              ],
            },
            {
              type: 'lab',
              labId: 'call-stack',
              initialTab: 'callbacks',
              title: 'Callback-Visualizer: qsort mit Funktionszeigern',
              intro:
                'Wähle verschiedene Comparator-Callbacks (`cmp_asc`, `cmp_desc`, `cmp_abs`) und verfolge, wie `qsort` über `int (*cmp)(const void*, const void*)` vergleicht.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Die Klammern in `Rückgabetyp (*name)(Parameter)` sind Pflicht, damit der `*` zum Zeiger und nicht zum Rückgabetyp gehört.',
        '`typedef` macht Funktionszeigertypen übersichtlich und verhindert Syntaxfehler in Parametersignaturen.',
        'Der Funktionsname ohne Klammern zerfällt automatisch zur Funktionsadresse (`&` und `(*fp)` beim Aufruf sind optional).',
      ],
      relatedLessonIds: [
        'ch5-grundlagen-prototypen',
        'ch4-grundbegriffe',
        'ch4-adressarithmetik',
      ],
      quiz: [
        {
          id: 'q5-5-1',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-funktionszeiger-callbacks',
          type: 'single-choice',
          question: 'Welche Deklaration beschreibt einen Zeiger `op` auf eine Funktion, die zwei `double` erhält und `int` zurückgibt?',
          options: [
            '`int *op(double, double);`',
            '`int (*op)(double, double);`',
            '`double (*op)(int, int);`',
            '`int *(op)(double, double);`',
          ],
          correctIndex: 1,
          explanation:
            '`int (*op)(double, double);` klammert `*op` korrekt ein. `int *op(double, double);` wäre dagegen der Prototyp einer Funktion, die `int*` zurückgibt.',
          difficulty: 'klausur',
        },
        {
          id: 'q5-5-2',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-funktionszeiger-callbacks',
          type: 'code-output',
          language: 'c',
          question: 'Welchen Wert hat `arr[1]` nach Ausführung dieses Codes?',
          code: `int add2(int x) { return x + 2; }
int mul3(int x) { return x * 3; }

void apply(int a[], int n, int (*fn)(int)) {
    for (int i = 0; i < n; ++i) a[i] = fn(a[i]);
}

int main(void) {
    int arr[3] = {1, 4, 5};
    apply(arr, 3, add2);
    apply(arr, 3, mul3);
    return 0;
}`,
          options: ['`6`', '`14`', '`18`', '`12`'],
          correctIndex: 2,
          explanation:
            'Zuerst wird auf `arr[1] = 4` `add2` angewendet (`4 + 2 = 6`), anschließend `mul3` (`6 * 3 = 18`).',
          difficulty: 'basis',
        },
        {
          id: 'q5-5-3',
          chapterId: 'ch5-funktionen',
          lessonId: 'ch5-funktionszeiger-callbacks',
          type: 'true-false',
          question: 'Beim Zuweisen und Aufrufen eines Funktionszeigers in C muss zwingend `&` vor den Funktionsnamen und `(*fp)` beim Aufruf geschrieben werden.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Sowohl `&` bei der Adressbildung als auch `(*fp)` beim Aufruf sind optional: `fp = f;` und `fp(x);` sind vollständig gültig.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
