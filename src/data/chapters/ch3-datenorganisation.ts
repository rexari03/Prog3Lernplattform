import { Chapter } from '../../types/course';

export const ch3Datenorganisation: Chapter = {
  id: 'ch3-datenorganisation',
  number: 3,
  title: 'Datenorganisation in C',
  shortTitle: 'Datenorganisation',
  subtitle: 'Skalare Datentypen, Arrays & Row-Major-Layout, Strings, Structs mit Padding, Typedef & Enums',
  accentColor: '#d97706',
  iconName: 'Database',
  lectureRef: 'Vorlesung Kapitel 4a–4e · Prof. Dr. Holger Peine',
  learningGoals: [
    'Plattformabhängige skalare Datentypen in C (inkl. sizeof, <limits.h>, unsigned und Lvalues) mit Java vergleichen.',
    'Arrays als rohe, ungeprüfte Speicherblöcke verstehen, Array Decay (sizeof-Falle) beherrschen und mehrdimensionale C-Arrays (Row-Major) von Java-Referenzarrays abgrenzen.',
    'C-Strings als nullterminierte char-Arrays inkl. <string.h>-Funktionen und scanf-Pufferproblemen sicher handhaben.',
    'Strukturtypen (struct) definieren, Alignment und Padding-Bytes im Speicher berechnen und sie mit typedef sowie enum kombinieren.',
  ],
  labId: 'memory-layout',
  labTitle: 'Speicherlayout & Struct-Padding-Labor',
  labDescription:
    'Erforsche live, wie der Compiler Struct-Felder ausrichtet und Padding-Bytes einfügt, wie 2D-Arrays in C vs. Java im RAM liegen und wie ein fehlendes \\0 zu Buffer-Overreads führt.',
  lessons: [
    {
      id: 'ch3-skalare-datentypen',
      chapterId: 'ch3-datenorganisation',
      number: '3.1',
      title: 'Skalare Datentypen, Operatoren & Lvalues',
      subtitle: 'Plattformabhängige Größen, char vs. wchar_t, unsigned-Fallen, Operatorpriorität und Lvalues',
      readingTimeMin: 8,
      tags: ['Skalare Typen', 'sizeof', 'unsigned', 'Operatoren', 'Lvalue', 'limits.h'],
      summary:
        'Skalare Variablen speichern genau einen Wert (Zahlen, Zeichen, Zeiger). Im Gegensatz zu Java sind die Bitbreiten in C nicht starr festgelegt, sondern plattformabhängig (geprüft über sizeof und <limits.h>). Weitere Schwerpunkte sind unsigned-Unterläufe, Zuweisungen in Bedingungen und Lvalues.',
      sections: [
        {
          id: 'ch3-1-skalare-vergleich',
          heading: '1. Skalare Datentypen im Vergleich: C vs. Java',
          blocks: [
            {
              type: 'paragraph',
              text: '**Skalare Typen** speichern jeweils genau einen unteilbaren Wert (Ganzzahlen, Gleitkommazahlen, Zeichen, Zeiger). Zusammengesetzt (nicht skalar) sind hingegen **Arrays** und **Structs**. Der größte Unterschied zu Java: In C garantiert der Sprachstandard **keine** festen Bytegrößen für `int` oder `long`, sondern nur Mindestgrößen.',
            },
            {
              type: 'table',
              title: 'Datentypen in C vs. Java',
              headers: ['Typ in C', 'Speicher (C, typisch)', 'Wertebereich (C, typisch)', 'Typ in Java', 'Speicher in Java (immer)'],
              rows: [
                ['nicht vorhanden', '—', '—', '`byte`', '1 Byte (-128 … 127)'],
                ['`short`', '2 Bytes', '-32.768 … 32.767', '`short`', '2 Bytes'],
                ['`int`', '2 oder 4 Bytes', 'meist -2³¹ … 2³¹-1', '`int`', '4 Bytes (fest)'],
                ['`long`', '4 oder 8 Bytes', 'plattformabhängig', '`long`', '8 Bytes (fest)'],
                ['`float`', '4 Bytes', 'ca. ±3,4 · 10³⁸', '`float`', '4 Bytes'],
                ['`double`', '8 Bytes', 'ca. ±1,8 · 10³⁰⁸', '`double`', '8 Bytes'],
                ['`long double`', '10 oder 16 Bytes', 'ca. ±1,1 · 10⁴⁹³²', 'nicht vorhanden', '—'],
                ['`char`', '1 Byte (exakt)', 'ASCII / signed o. unsigned', '`char`', '2 Bytes (UTF-16)'],
              ],
            },
            {
              type: 'bullets',
              title: 'Minimalregeln nach C-Standard & Größenprüfung',
              items: [
                '**Garantien:** `sizeof(char) == 1` Byte, `short >= 2` Bytes, `int >= 2` Bytes, `long >= 4` Bytes und `sizeof(short) <= sizeof(int) <= sizeof(long)`.',
                '**Grenzen nachschlagen:** `<limits.h>` liefert exakte Plattformkonstanten wie `INT_MAX`, `INT_MIN` oder `CHAR_BIT`.',
                '**Größe ermitteln:** `size_t s = sizeof(int);` wird bereits zur Compile-Zeit ausgewertet und mit Platzhalter `%zu` ausgegeben.',
              ],
            },
          ],
        },
        {
          id: 'ch3-1-char-unsigned',
          heading: '2. Zeichen (char, wchar_t) und unsigned-Modifikatoren',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein `char` belegt stets **1 Byte (8 Bit)**. Ob ein einfaches `char` als vorzeichenbehaftet (`-128 … 127`) oder vorzeichenlos (`0 … 255`) gilt, ist compilerabhängig; Werte von `0 … 127` entsprechen aber immer 7-Bit-ASCII. Für größere Zeichensätze wie Unicode führte C99 `wchar_t` ein (Größe und Kodierung bleiben plattformabhängig).',
            },
            {
              type: 'table',
              title: 'Vorzeichenlose Ganzzahlen (unsigned)',
              headers: ['Typname', 'Typischer Wertebereich'],
              rows: [
                ['`unsigned char`', '0 … 255 (2⁸ - 1)'],
                ['`unsigned short`', '0 … 65.535 (2¹⁶ - 1)'],
                ['`unsigned int`', '0 … 4.294.967.295 (2³² - 1)'],
                ['`unsigned long`', '0 … 2³² - 1 oder 0 … 2⁶⁴ - 1'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Unterlauf-Falle bei unsigned',
              body: 'Bei `unsigned`-Typen gibt es keine negativen Zahlen: `0u - 1u` erzeugt einen **Wrap-Around** auf den Maximalwert (z. B. `4.294.967.295`)! Eine Rückwärts-Schleife `for (unsigned int i = 5; i >= 0; i--)` terminiert deshalb niemals. Verwende `unsigned` sparsam und nur gezielt.',
            },
          ],
        },
        {
          id: 'ch3-1-operatoren-lvalue',
          heading: '3. Operatoren, Konstanten & Lvalues',
          blocks: [
            {
              type: 'bullets',
              title: 'Wichtige Operator-Unterschiede zwischen C und Java',
              items: [
                '**Zuweisung als Ausdruck:** `if (a = 1)` weist `1` zu und wertet das Ergebnis `1` als wahr — in Java ein Compilerfehler, in C gültig!',
                '**Bitweise vs. logisch:** `&`, `|`, `^`, `~` arbeiten bitweise; `&&`, `||`, `!` logisch mit Kurzschlussauswertung.',
                '**Shift-Operatoren:** C besitzt **keinen** `>>>`-Operator (Unsigned Right Shift). Das Rechts-Shiften `>>` negativer Vorzeichenzahlen ist in C implementierungsabhängig.',
                '**Operator-Priorität (stark → schwach):** `() [] . ->` vor einstelligen `! ~ ++ -- (Typ) sizeof` vor `* / %` vor `+ -` vor `<< >>` vor `< <= > >=` vor `== !=` vor `& ^ |` vor `&& ||` vor `?:` vor `= +=` vor `,`.',
              ],
            },
            {
              type: 'paragraph',
              text: 'Bei **Konstanten-Literalen** gilt: Ganzzahlen sind standardmäßig `int` (`123L` für `long`, `0x4F` hexadezimal, `0117` oktal mit führender Null!); Gleitkommazahlen sind standardmäßig `double` (`3.14f` für `float`, `3.14L` für `long double`); Zeichen stehen in einfachen Hochkommas (`\'A\'` = 65, `\'\\0\'` = 0). Benannte Konstanten werden typisiert mit `const float PI = 3.14159f;` angelegt.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Lvalues vs. Rvalues und formatierte Ausgabe',
              code: `#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    a = 3;         /* Gültig: 'a' ist ein Lvalue (beschreibbare Speicheradresse) */
    /* (a + b) = 3;   FEHLER: (a + b) ist ein Rvalue (kein Speicherort) */

    char c = 'x';
    double d = 3.1415;
    printf("Integer: %d, Char: %c, Double: %f\\n", a, c, d);
    printf("sizeof(int) = %zu Bytes\\n", sizeof(int));
    return 0;
}`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'Skalare Datentypen speichern genau einen Wert; ihre Bytegröße in C ist plattformabhängig (minimal: char=1, short>=2, int>=2, long>=4).',
        'sizeof liefert zur Compile-Zeit den vorzeichenlosen Typ size_t (Ausgabe mit %zu); Grenzen stehen in <limits.h>.',
        'unsigned-Unterläufe (0 - 1) kippen auf den Maximalwert; C kennt keinen >>>-Operator.',
        'Ein Lvalue identifiziert einen beschreibbaren Speicherort (links vom = erlaubt), ein Rvalue nur einen temporären Wert.',
      ],
      relatedLessonIds: ['ch2-boolesche-ausdruecke', 'ch3-arrays', 'ch3-structs', 'ch8-datentypen-initialisierung'],
      quiz: [
        {
          id: 'q-ch3-1-sizeof',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-skalare-datentypen',
          type: 'single-choice',
          question: 'Welche Größenrelation garantiert der C-Standard für ganzzahlige Datentypen auf allen Plattformen?',
          options: [
            'int ist immer genau 4 Bytes und long immer 8 Bytes groß.',
            'sizeof(char) == 1 und sizeof(short) <= sizeof(int) <= sizeof(long).',
            'char ist immer 2 Bytes für UTF-16 wie in Java.',
            'long double ist immer 8 Bytes groß.',
          ],
          correctIndex: 1,
          explanation:
            'In C sind die konkreten Größen plattformabhängig; garantiert sind nur char == 1 Byte sowie short >= 2, int >= 2, long >= 4 und die Reihenfolge short <= int <= long.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-1-octal',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-skalare-datentypen',
          type: 'code-output',
          language: 'c',
          question: 'Welchen Dezimalwert hat die Variable `x` durch das Literal mit führender Null?',
          code: `int x = 012;
printf("%d\\n", x);`,
          options: ['12', '10', '18', 'Compilerfehler'],
          correctIndex: 1,
          explanation:
            'Eine führende 0 bei Ganzzahl-Literalen leitet in C eine Oktalzahl (Basis 8) ein: 012 oktal = 1*8 + 2 = 10 dezimal.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-1-lvalue',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-skalare-datentypen',
          type: 'single-choice',
          question: 'Warum lehnt der C-Compiler die Anweisung `(a + b) = 10;` ab?',
          options: [
            'Weil in C keine runden Klammern links vom = stehen dürfen.',
            'Weil (a + b) ein Rvalue (temporärer Ergebniswert) ist und keinen beschreibbaren Speicherbereich (Lvalue) besitzt.',
            'Weil + niedrigere Priorität als = hat.',
            'Weil 10 kein float ist.',
          ],
          correctIndex: 1,
          explanation:
            'Links von einer Zuweisung muss ein Lvalue stehen, also ein Ausdruck, der auf eine beschreibbare Speicherstelle verweist.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-arrays',
      chapterId: 'ch3-datenorganisation',
      number: '3.2',
      title: 'Arrays in C & mehrdimensionale Speicherabbildung',
      subtitle: 'Fehlende Längenprüfung, Array Decay (sizeof-Falle), memcpy und Row-Major-2D-Arrays vs. Java',
      readingTimeMin: 8,
      tags: ['Arrays', 'Array Decay', 'Out-of-bounds', 'memcpy', 'Row-Major', '2D-Arrays'],
      summary:
        'Ein Array in C ist eine reine, lückenlose Folge gleichartiger Elemente im Speicher — ohne .length-Feld und ohne Bereichsprüfung. Bei Funktionsaufrufen verfällt es zum Zeiger auf das erste Element (Array Decay), weshalb die Länge immer separat übergeben werden muss.',
      sections: [
        {
          id: 'ch3-2-c-vs-java',
          heading: '1. Array-Konzept: C vs. Java',
          blocks: [
            {
              type: 'table',
              title: 'C-Arrays und Java-Arrays im Vergleich',
              headers: ['Eigenschaft', 'Java', 'C'],
              rows: [
                ['**Natur des Arrays**', 'Eigenständiges Objekt auf dem Heap', 'Reine Folge von Elementen direkt im Speicher'],
                ['**Metadaten**', 'Speichert Länge (`array.length`)', '**Keine** Metadaten (Länge nicht gespeichert)'],
                ['**Speicherort**', 'Dynamisch auf dem Heap via `new`', 'Zusammenhängender Block auf Stack, Data oder Heap'],
                ['**Grenzenprüfung**', 'Automatisch (`ArrayIndexOutOfBoundsException`)', '**Keine Prüfung!** Out-of-bounds-Zugriffe möglich'],
                ['**Array-Name**', 'Objekt-Referenz (umweisbar)', 'Konstante Adresse auf das 1. Element (`&arr[0]`)'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Definition, Initialisierung und fehlende Grenzprüfung',
              code: `#define LAENGE 10
int feld[LAENGE];                  /* C90: Konstante Größe nötig */

int a[5] = {0, 2, 4, 6, 8};        /* Vollständig initialisiert */
int b[5] = {0, 2};                 /* Rest wird automatisch mit 0 aufgefüllt */
int c[]  = {1, 3, 5, 7};           /* Länge 4 vom Compiler abgeleitet */

/* GEFAHR: Keine Bereichsprüfung in C! */
int kurz[3] = {10, 20, 30};
printf("%d\\n", kurz[5]);           /* Undefiniertes Verhalten / Buffer Overread! */`,
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'C90 vs. C99 bei Array-Größen',
              body: 'In **C90** muss die Array-Länge zur Compile-Zeit bekannt sein (`#define`). **C99** erlaubt zwar Variable Length Arrays (VLAs) mit Laufzeit-Größe, diese sind aber fehleranfällig (Stack-Overflow bei großen Werten) und in C++ nicht standardkonform.',
            },
          ],
        },
        {
          id: 'ch3-2-decay-kopieren',
          heading: '2. Array Decay, sizeof-Falle und Arrays kopieren',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wird ein Array an eine Funktion übergeben, wird **nicht** der gesamte Speicherblock kopiert. Stattdessen verfällt der Array-Name automatisch zu einem **Zeiger auf das erste Element** (**Array-to-Pointer Decay**). Das führt zu einer der häufigsten C-Fallen überhaupt:',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Die sizeof-Falle bei Funktionsparametern',
              body: 'Innerhalb derselben Funktion, in der `int feld[10]` angelegt wurde, liefert `sizeof(feld) / sizeof(feld[0])` korrekt `10`. Innerhalb einer aufgerufenen Funktion `void f(int a[])` ist `a` jedoch nur ein `int*`-Zeiger — `sizeof(a)` liefert daher **nur die Zeigergröße (4 oder 8 Bytes)** und niemals die Array-Größe! Übergebe die Länge deshalb **immer** als separaten Parameter.',
              code: `void verarbeite(int a[], int laenge) { /* a[] ist intern int* a */
    for (int i = 0; i < laenge; i++) {
        a[i] *= 2;
    }
}`,
            },
            {
              type: 'paragraph',
              text: 'Da ein Array-Name eine konstante Adresse ist, ist eine direkte Zuweisung `b = a;` in C **verboten**. Kopieren erfolgt elementweise mit einer `for`-Schleife oder per `memcpy(ziel, quelle, sizeof(quelle))` aus `<string.h>`.',
            },
          ],
        },
        {
          id: 'ch3-2-mehrdimensional',
          heading: '3. Mehrdimensionale Arrays: Row-Major Order in C vs. Jagged Arrays in Java',
          blocks: [
            {
              type: 'paragraph',
              text: 'In C liegen mehrdimensionale Arrays als ein **einziger zusammenhängender Speicherblock** in **Row-Major Order** (zeilenweise hintereinander): Bei `int m[2][3]` folgen auf Zeile 0 (`m[0][0]`, `m[0][1]`, `m[0][2]`) direkt die Elemente von Zeile 1 (`m[1][0]`, `m[1][1]`, `m[1][2]`). In Java dagegen ist `int[][]` ein Array aus Objektreferenzen auf separate `int[]`-Objekte im Heap (daher sind in Java sowohl gemischte `Object[]`-Arrays als auch ungleich lange Zeilen bzw. Jagged Arrays möglich, in echten C-2D-Arrays nicht).',
            },
            {
              type: 'code',
              language: 'c',
              title: '2D-Array als Funktionsparameter (ab 2. Dimension Größe Pflicht)',
              code: `void printMatrix(int m[][3], int rows) {
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < 3; j++) {
            printf("%d ", m[i][j]);
        }
        printf("\\n");
    }
}`,
              caption: 'Damit der Compiler die Adresse von m[i][j] über basis + (i * spalten + j) * sizeof(int) berechnen kann, müssen ab der 2. Dimension alle Spaltengrößen im Parametertyp angegeben werden.',
            },
            {
              type: 'lab',
              labId: 'memory-layout',
              initialTab: '2d-array',
              title: '2D-Arrays in C (Row-Major) vs. Java (Referenzen) vergleichen',
              intro:
                'Vergleiche im Labor das flache, lückenlose Byte-Layout eines C-`int[zeilen][spalten]`-Arrays mit dem zweistufigen Referenz-Layout in Java.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'C-Arrays speichern keine Länge und prüfen keine Indexgrenzen — Out-of-bounds-Zugriffe führen zu undefiniertem Verhalten.',
        'Bei Funktionsaufrufen tritt Array Decay auf: sizeof(param) liefert nur noch die Zeigergröße (8 Bytes auf 64-Bit). Länge immer separat übergeben.',
        'Arrays können nicht mit b = a zugewiesen werden — kopiere per Schleife oder memcpy.',
        'Mehrdimensionale C-Arrays liegen zeilenweise (Row-Major) als ein Block im Speicher; bei Übergabe an Funktionen sind alle Dimensionen ab der 2. Pflicht.',
      ],
      relatedLessonIds: ['ch3-skalare-datentypen', 'ch3-zeichenketten', 'ch4-adressarithmetik'],
      quiz: [
        {
          id: 'q-ch3-2-decay',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-arrays',
          type: 'single-choice',
          question:
            'Auf einem 64-Bit-System wird `int arr[10];` an `void f(int a[])` übergeben. Was liefert `sizeof(a)` innerhalb von `f`?',
          options: [
            '40 Bytes (10 * 4)',
            '8 Bytes (Größe eines int*-Zeigers auf 64-Bit)',
            '10 Bytes',
            'Compilerfehler, weil a keine Größe hat',
          ],
          correctIndex: 1,
          explanation:
            'Durch Array-to-Pointer Decay ist der Parameter int a[] innerhalb der Funktion identisch mit int* a. sizeof(a) misst daher nur den Zeiger (8 Bytes).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-2-row-major',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-arrays',
          type: 'single-choice',
          question: 'Wie viele Bytes belegt `int matrix[10][5];` (bei 4 Bytes pro `int`) in C insgesamt im Speicher?',
          options: [
            '200 Bytes als ein zusammenhängender Block',
            '280 Bytes (10 Zeiger + 50 ints)',
            '240 Bytes (mit 10 Längenfeldern)',
            '40 Bytes',
          ],
          correctIndex: 0,
          explanation:
            'Ein C-2D-Array speichert reine Nutzdaten ohne Referenz-Overhead in einem einzigen Block: 10 * 5 * 4 = 200 Bytes (anders als Java int[][], das zusätzlich 10 Referenzen belegt).',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-2-init',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-arrays',
          type: 'code-output',
          language: 'c',
          question: 'Welchen Wert hat `b[3]` nach dieser Teil-Initialisierung?',
          code: `int b[5] = {10, 20};
printf("%d\\n", b[3]);`,
          options: ['Zufälliger Speichermüll (Garbage Value)', '0', '20', 'Compilerfehler wegen zu wenig Werten'],
          correctIndex: 1,
          explanation:
            'Wenn ein Array bei der Definition mit mindestens einem Wert in { ... } initialisiert wird, setzt C alle übrigen nicht angegebenen Elemente automatisch auf 0.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-zeichenketten',
      chapterId: 'ch3-datenorganisation',
      number: '3.3',
      title: 'Zeichenketten (Strings) & <string.h>',
      subtitle: 'Nullterminierung (\\0), strcpy/strcat/strlen/strcmp und das scanf-Eingabepuffer-Problem',
      readingTimeMin: 8,
      tags: ['Strings', 'Nullterminator', 'string.h', 'strcpy', 'strcmp', 'scanf'],
      summary:
        'C kennt keinen eigenen String-Datentyp: Ein String ist ein char-Array, das zwingend mit dem Null-Zeichen \\0 endet. Bearbeitet und verglichen werden Strings nicht über = oder ==, sondern über <string.h>-Funktionen — und bei scanf drohen liegengebliebene Zeilenumbrüche.',
      sections: [
        {
          id: 'ch3-3-repraesentation',
          heading: '1. Repräsentation als nullterminiertes char-Array',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als in Java gibt es in C keinen primitiven oder objektbasierten `String`-Typ. Eine Zeichenkette ist schlicht ein `char`-Array, dessen Ende durch das **Null-Zeichen `\'\\0\'`** (Bytewert `0`, nicht zu verwechseln mit der Ziffer `\'0\'`, die ASCII `48` hat!) markiert wird.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Speicherbedarf inkl. Nullterminator',
              code: `char name[12] = "Stan Laurel"; /* 11 sichtbare Zeichen + 1 Byte für '\\0' = 12 Bytes */`,
            },
            {
              type: 'diagram',
              title: 'Speicheransicht von "Stan Laurel"',
              ascii: `Index:  [ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ][ 8 ][ 9 ][10 ][11 ]
Wert:   ['S']['t']['a']['n'][' ']['L']['a']['u']['r']['e']['l']['\\0']`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Immer +1 Byte für \\0 einplanen!',
              body: 'Ein `char`-Array für maximal `N` Textzeichen muss mindestens `N + 1` Bytes groß sein. Fehlt das `\'\\0\'`, lesen Funktionen wie `printf("%s", s)` oder `strlen(s)` ungebremst über das Array-Ende hinaus in fremden Speicher (**Buffer Overread**)!',
            },
          ],
        },
        {
          id: 'ch3-3-string-h',
          heading: '2. String-Funktionen aus <string.h> & zeichenweiser Zugriff',
          blocks: [
            {
              type: 'paragraph',
              text: 'Weil Strings in C Arrays sind, funktionieren weder `s1 = s2;` (Zuweisung) noch `s1 == s2` (Inhaltsvergleich — würde nur die Speicheradressen vergleichen!). Stattdessen stellt `<string.h>` Hilfsfunktionen bereit:',
            },
            {
              type: 'table',
              title: 'Wichtige Funktionen aus <string.h>',
              headers: ['Funktion', 'Beschreibung', 'Wichtige Klausurhinweise'],
              rows: [
                ['`strcpy(dest, src)`', 'Kopiert `src` inkl. `\'\\0\'` nach `dest`', 'Prüft **nicht**, ob `dest` groß genug ist!'],
                ['`strcat(dest, src)`', 'Hängt `src` an das Ende von `dest` an', 'Prüft ebenfalls keine Array-Grenzen!'],
                ['`strlen(s)`', 'Zählt Zeichen **ohne** `\'\\0\'`', 'Rückgabetyp ist `size_t` (Format `%zu`)'],
                ['`strcmp(s1, s2)`', 'Vergleicht zwei Strings lexikografisch', 'Liefert **`0`** bei Gleichheit, `< 0` wenn `s1 < s2`, `> 0` wenn `s1 > s2`'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Arbeiten mit <string.h> und direktes Abschneiden über \\0',
              code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char s1[20] = "Hallo ";
    char s2[] = "Welt";

    strcat(s1, s2); /* s1 enthält nun "Hallo Welt" */
    printf("Text: %s, Laenge: %zu\\n", s1, strlen(s1));

    if (strcmp(s1, "Hallo Welt") == 0) { /* Achtung: == 0 bedeutet gleich! */
        printf("Strings sind identisch!\\n");
    }

    s1[5] = '\\0'; /* Schneidet den String nach "Hallo" ab */
    printf("Verkuerzt: %s\\n", s1);
    return 0;
}`,
            },
          ],
        },
        {
          id: 'ch3-3-scanf-puffer',
          heading: '3. Eingabeprobleme mit scanf() & Puffer leeren',
          blocks: [
            {
              type: 'paragraph',
              text: 'Beim gemischten Einlesen von Zahlen und Strings über `stdin` lauert eine klassische Falle: `scanf("%d", &alter)` liest die Ziffern der Zahl, lässt aber das abschließende Enter (`\'\\n\'`) im Eingabepuffer zurück. Ein direkt folgendes `scanf("%40[^\\n]", name)` sieht sofort dieses `\'\\n\'` und bricht ab — `name` bleibt leer!',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Lösung: Eingabepuffer bis zum \\n verwerfen',
              code: `int alter;
char name[41];

printf("Ihr Alter: ");
scanf("%d", &alter);

/* Verbliebene Zeichen inkl. '\\n' aus stdin entfernen: */
int ch;
while ((ch = getchar()) != '\\n' && ch != EOF) {
    ;
}

printf("Ihr Name: ");
scanf("%40[^\\n]", name); /* Liest jetzt sauber bis zu 40 Zeichen vor '\\n' */`,
            },
            {
              type: 'lab',
              labId: 'memory-layout',
              initialTab: 'c-string',
              title: 'Nullterminator-Inspektor im Speicherlayout-Labor',
              intro:
                'Beobachte Byte für Byte, was im Speicher passiert, wenn du in einem `char`-Array das `\\0` an eine frühere Position verschiebst oder ganz vergisst.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Ein C-String ist ein char-Array mit abschließendem Null-Zeichen \\0 (Bytewert 0). Puffergröße immer mindestens Textlänge + 1.',
        'Strings werden niemals mit == verglichen (das prüft nur Adressen), sondern mit strcmp(s1, s2) == 0.',
        'strlen(s) zählt nur die Zeichen vor \\0 und gibt size_t zurück.',
        'Nach scanf("%d", ...) bleibt \\n im Eingabepuffer — vor zeilenweisem Einlesen den Puffer mit getchar() leeren.',
      ],
      relatedLessonIds: ['ch3-arrays', 'ch4-zeichenketten-zeiger', 'ch6-scanf'],
      quiz: [
        {
          id: 'q-ch3-3-strcmp',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-zeichenketten',
          type: 'single-choice',
          question: 'Welchen Rückgabewert liefert `strcmp("Apfel", "Apfel")`?',
          options: ['1 (true)', '0', '-1', '5 (Länge des Strings)'],
          correctIndex: 1,
          explanation:
            'strcmp liefert die Differenz am ersten ungleichen Zeichen. Bei identischen Strings ist der Rückgabewert exakt 0 — deshalb prüft man immer strcmp(a, b) == 0!',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-3-truncate',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-zeichenketten',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt dieses Programm aus?',
          code: `char s[] = "Programmieren";
s[4] = '\\0';
printf("%s %zu\\n", s, strlen(s));`,
          options: ['Prog 4', 'Progr 5', 'Programmieren 13', 'Prog 13'],
          correctIndex: 0,
          explanation:
            'Index 4 ist das fünfte Zeichen (r). Wird dort \\0 eingesetzt, endet der String nach den Indizes 0..3 ("Prog"), und strlen zählt 4 Zeichen.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-3-buffer-size',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-zeichenketten',
          type: 'single-choice',
          question: 'Wie groß muss ein `char`-Array mindestens sein, um den String `"Prog3"` sicher aufzunehmen?',
          options: ['5 Bytes', '6 Bytes (5 Zeichen + \\0)', '7 Bytes', '4 Bytes'],
          correctIndex: 1,
          explanation:
            '"Prog3" besteht aus 5 Zeichen plus dem obligatorischen Nullterminator \\0, benötigt also mindestens 6 Bytes.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch3-structs',
      chapterId: 'ch3-datenorganisation',
      number: '3.4',
      title: 'Strukturtypen (structs), Alignment & Padding',
      subtitle: 'Member-Zugriff, Initialisierung, Kopieren vs. Vergleich und Speicher-Ausrichtung im RAM',
      readingTimeMin: 8,
      tags: ['struct', 'Padding', 'Alignment', 'sizeof', 'Designated Initializer'],
      summary:
        'Ein struct fasst mehrere Variablen unterschiedlichen Typs zu einem neuen Verbundtyp zusammen. Structs werden per Value kopiert (auch enthaltene Arrays), dürfen nicht mit == verglichen werden und enthalten durch Prozessor-Alignment oft unsichtbare Padding-Bytes.',
      sections: [
        {
          id: 'ch3-4-basics',
          heading: '1. Definition, Initialisierung & Operationen auf structs',
          blocks: [
            {
              type: 'paragraph',
              text: 'Während ein Array gleichartige Elemente bündelt, vereint ein **`struct`** benannte Komponenten (**Member**) beliebigen Typs unter einem gemeinsamen Namen. Auf Member einer Strukturvariablen greift man mit dem Punkt-Operator `.` zu (bei Zeigern mit `->`).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Deklaration, Initialisierung (klassisch & C99) und Zuweisung',
              code: `#include <string.h>

struct angestellter {
    char name[41];
    int personalnummer;
    float gehalt;
};

int main(void) {
    /* Reihenfolge-Initialisierung */
    struct angestellter meier = {"Meier", 5678, 3500.50f};

    /* Designated Initializers (seit C99): fehlende Member werden 0 */
    struct angestellter weber = {
        .personalnummer = 9912,
        .name = "Weber"
    };

    /* Komplette Struktur kopieren (inkl. char-Array name[41]!): */
    meier = weber;

    /* Struktur-Literal (Compound Literal, C99): */
    weber = (struct angestellter){"Mueller", 1235, 4000.0f};
    return 0;
}`,
            },
            {
              type: 'bullets',
              title: 'Wichtige Regeln für Struct-Operationen',
              items: [
                '**Zuweisung (`=`):** Kopiert sämtliche Member byteweise — inklusive fest eingebetteter Arrays (anders als bei nackten Arrays!).',
                '**Parameter & Rückgabewert:** Structs werden in C **per Value** übergeben und zurückgegeben (bei großen Structs überlegt man daher, stattdessen einen Zeiger zu übergeben).',
                '**Kein `==` oder `!=`:** Zwei Structs lassen sich in C **nicht** direkt mit `==` vergleichen (auch wegen möglicher undefinierter Padding-Bytes) — Member einzeln vergleichen!',
              ],
            },
          ],
        },
        {
          id: 'ch3-4-alignment-padding',
          heading: '2. Speicher-Layout: Alignment & Padding',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Member eines `struct` liegen in exakt der Reihenfolge im Speicher, in der sie deklariert wurden. Prozessoren lesen Mehrbyte-Typen wie `int` (4 Bytes) oder `double` (8 Bytes) jedoch am effizientesten von Adressen, die ein **Vielfaches ihrer eigenen Größe** sind (**Alignment**). Daher fügt der Compiler bei Bedarf ungenutzte Füllbytes (**Padding Bytes**) ein — sowohl zwischen Membern als auch am Ende des Structs (für Arrays von Structs).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Klassisches Padding-Beispiel',
              code: `struct s {
    short a; /* Offset 0..1 (2 Bytes) */
             /* Offset 2..3: 2 Bytes Padding, damit int an Vielfachem von 4 liegt */
    int b;   /* Offset 4..7 (4 Bytes) */
};           /* sizeof(struct s) == 8 Bytes statt 2 + 4 = 6 Bytes! */`,
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Padding minimieren durch Sortierung',
              body: 'Ordnet man die Member eines Structs absteigend nach ihrer Größe bzw. Alignment-Anforderung (`double`, `int`, `short`, `char`), sinkt der Verlust durch Padding-Bytes oft deutlich.',
            },
            {
              type: 'lab',
              labId: 'memory-layout',
              initialTab: 'struct-padding',
              title: 'Struct-Padding & Alignment-Rechner im Labor',
              intro:
                'Füge `char`, `short`, `int` und `double` in beliebiger Reihenfolge hinzu und sieh dir jede einzelne Byte-Zelle inkl. Padding und Gesamt-`sizeof` an.',
            },
          ],
        },
        {
          id: 'ch3-4-schachtelung-header',
          heading: '3. Geschachtelte Strukturen & Header-Dateien',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein `struct` darf andere bereits definierte Strukturen als Member enthalten (`struct datum eintrittsdatum;`), darf sich jedoch **nicht selbst direkt einbetten** (das wäre unendlich groß). Erlaubt und extrem wichtig für Listen und Bäume ist dagegen ein **Zeiger** auf den eigenen Strukturtyp (`struct node* next;`).',
            },
            {
              type: 'paragraph',
              text: 'Wenn mehrere `.c`-Dateien denselben Strukturtyp nutzen, gehört die `struct`-Deklaration in eine gemeinsame `.h`-Datei — abgesichert durch einen **Include Guard** (`#ifndef ... #define ... #endif`), um Fehler wie `redefinition of struct ...` bei mehrfachem Einbinden zu verhindern.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'structs bündeln verschiedene Datentypen; Zugriff erfolgt per Punkt (.) oder über Zeiger per Pfeil (->).',
        'Zuweisung (a = b) und Funktionsübergabe erfolgen bei structs per Value; direkter Vergleich (a == b) ist in C verboten.',
        'Wegen Alignment fügt der Compiler Padding-Bytes ein — sizeof(struct s) ist oft größer als die Summe der Member-Größen.',
        'Structs dürfen andere structs einbetten, aber sich selbst nur über einen Zeiger referenzieren.',
      ],
      relatedLessonIds: ['ch3-skalare-datentypen', 'ch3-typedef-enums', 'ch4-zeiger-auf-strukturen', 'ch1-praeprozessor'],
      quiz: [
        {
          id: 'q-ch3-4-padding',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-structs',
          type: 'single-choice',
          question:
            'Gegeben ist `struct p { char c; int i; double d; };` auf einem üblichen 64-Bit-System (`char`=1, `int`=4, `double`=8). Welchen Wert liefert `sizeof(struct p)`?',
          options: ['13 Bytes', '16 Bytes', '24 Bytes', '12 Bytes'],
          correctIndex: 1,
          explanation:
            'c liegt bei Offset 0 (1 Byte), dann folgen 3 Padding-Bytes (1..3), damit i bei Offset 4 (4..7) liegt. d benötigt 8-Byte-Alignment und passt exakt auf Offset 8..15. Gesamtgröße: 16 Bytes.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch3-4-compare',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-structs',
          type: 'true-false',
          question: 'Zwei Variablen `s1` und `s2` vom selben `struct`-Typ lassen sich in C sowohl mit `s1 = s2;` kopieren als auch mit `if (s1 == s2)` direkt vergleichen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            's1 = s2 ist erlaubt (kopiert alle Member), aber s1 == s2 führt in C zu einem Compilerfehler! Structs müssen memberweise verglichen werden.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-4-self-embed',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-structs',
          type: 'single-choice',
          question: 'Warum lehnt der Compiler `struct node { int val; struct node next; };` ab, akzeptiert aber `struct node* next;`?',
          options: [
            'Weil struct-Namen nicht innerhalb der eigenen Klammern stehen dürfen.',
            'Weil ein direkt eingebettetes struct node eine unendliche Rekursion (unbekannte/unendliche Größe) ergäbe, während ein Zeiger immer feste 8 Bytes (bzw. 4 Bytes) groß ist.',
            'Weil next ein reserviertes Schlüsselwort ist.',
            'Weil Structs nur einen einzigen Member haben dürfen.',
          ],
          correctIndex: 1,
          explanation:
            'Ein direktes struct-Element bräuchte unendlich viel Speicher. Ein Zeiger struct node* belegt unabhängig vom Zieltyp eine feste Zeigergröße.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch3-typedef-enums',
      chapterId: 'ch3-datenorganisation',
      number: '3.5',
      title: 'Typedef & Aufzählungstypen (enums)',
      subtitle: 'Eigene Typnamen definieren, typedef struct kombinieren und schwache Typprüfung bei enums',
      readingTimeMin: 5,
      tags: ['typedef', 'enum', 'Aufzählungstypen', 'Typalias'],
      summary:
        'typedef vergibt lesbare Aliasnamen für bestehende Typen (und spart bei structs das wiederholte Schlüsselwort struct), erzeugt aber keinen eigenständigen neuen Typ. enum definiert benannte Ganzzahl-Konstanten, die intern wie int behandelt werden.',
      sections: [
        {
          id: 'ch3-5-typedef',
          heading: '1. Typaliase mit typedef definieren',
          blocks: [
            {
              type: 'paragraph',
              text: 'Mit `typedef` erhält ein bestehender Datentyp einen neuen Namen. Die Syntax entspricht exakt einer normalen Variablendeklaration mit vorangestelltem Schlüsselwort `typedef` — der Variablenname wird dadurch zum **Typnamen**.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Beispiele für typedef mit Basistypen und Arrays',
              code: `typedef int kundennummer;
kundennummer knr = 4711;  /* knr hat intern den Typ int */

typedef char benutzername[41];
benutzername aktiverUser; /* Erstellt char[41] */
strcpy(aktiverUser, "mustermann");`,
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'typedef erzeugt keinen neuen Typ!',
              body: '`typedef` ist nur ein **Alias** auf Typebene. Zwischen `int` und `kundennummer` findet keine strengere Typprüfung statt — beide sind für den Compiler identisch.',
            },
          ],
        },
        {
          id: 'ch3-5-typedef-struct',
          heading: '2. Kombination von typedef und struct',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ohne `typedef` muss man bei jeder Variablendeklaration erneut `struct angestellter x;` schreiben. Mit `typedef` fällt das wiederholte `struct` weg:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Variante 1 (getrennt) vs. Variante 2 (kombiniert)',
              code: `/* Variante 1: Separates typedef */
struct angestellte {
    char name[41];
    int pnr;
};
typedef struct angestellte Angestellter;

/* Variante 2: Direkt kombiniert (Standard in modernem C) */
typedef struct {
    char name[41];
    int pnr;
    float gehalt;
} Mitarbeiter;

Mitarbeiter m1;
Mitarbeiter belegschaft[10];`,
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Selbstreferenzierende Strukturen mit typedef',
              body: 'Wenn innerhalb eines `struct` ein Zeiger auf den eigenen Typ vorkommt (z. B. `next` bei einer verketteten Liste), braucht das `struct` zusätzlich einen Tag-Namen vor `{`: `typedef struct knoten { int wert; struct knoten* next; } Knoten;`.',
            },
          ],
        },
        {
          id: 'ch3-5-enum',
          heading: '3. Aufzählungstypen (enum)',
          blocks: [
            {
              type: 'paragraph',
              text: '`enum` (Enumeration) ordnet sprechenden Bezeichnern Ganzzahl-Konstanten zu. Ohne explizite Angabe startet die Nummerierung bei `0` und zählt jeweils um `1` hoch.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'enum und typedef enum in C',
              code: `enum farbe { ROT, GRUEN, BLAU };          /* ROT=0, GRUEN=1, BLAU=2 */
enum farbe f = ROT;

enum status { OK = 0, FEHLER = 404, UNKNOWN = 500 };

typedef enum {
    NEIN = 0,
    JA = 1
} BoolscherWert;

BoolscherWert flag = JA;
int code = FEHLER; /* In C ohne Cast erlaubt: enum ist intern int! */`,
            },
            {
              type: 'callout',
              variant: 'comparison',
              title: 'Schwache Typprüfung gegenüber Java',
              body: 'Anders als Java-Enums (die vollwertige Klassen mit strenger Typprüfung sind) ist ein `enum` in C intern im Grunde nur ein `int`. Du kannst einem `enum` ohne Cast eine beliebige Ganzzahl zuweisen — und umgekehrt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'typedef vergibt einen Aliasnamen für einen bestehenden Typ (Syntax = Variablendeklaration mit typedef davor), erzeugt aber keinen neuen Typ.',
        'typedef struct { ... } Name; spart im restlichen Code das Schlüsselwort struct.',
        'Bei selbstreferenzierenden structs muss der struct-Tag angegeben werden: typedef struct node { struct node* next; } Node;',
        'enum-Konstanten starten standardmäßig bei 0 und sind intern einfache int-Werte mit schwacher Typprüfung.',
      ],
      relatedLessonIds: ['ch3-structs', 'ch4-zeiger-auf-strukturen', 'ch7-grundlagen-graphmodell'],
      quiz: [
        {
          id: 'q-ch3-5-enum-vals',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-typedef-enums',
          type: 'code-output',
          language: 'c',
          question: 'Welche Werte haben die Konstanten `A`, `B`, `C` und `D`?',
          code: `enum werte { A, B = 5, C, D };
printf("%d %d %d %d\\n", A, B, C, D);`,
          options: ['0 5 6 7', '1 5 6 7', '0 5 1 2', 'Compilerfehler wegen Mischung'],
          correctIndex: 0,
          explanation:
            'Ohne Angabe beginnt ein enum bei 0 (A = 0). Nach einer expliziten Zuweisung (B = 5) zählt der Compiler jeweils um 1 weiter (C = 6, D = 7).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-5-typedef-type',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-typedef-enums',
          type: 'true-false',
          question:
            'Mit `typedef int euro;` entsteht in C ein streng geprüfter neuer Datentyp, sodass der Compiler Zuweisungen zwischen `int` und `euro` verbietet.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'typedef legt lediglich ein Synonym (Alias) an. Für den Compiler sind euro und int vollkommen austauschbar.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch3-5-selfref-typedef',
          chapterId: 'ch3-datenorganisation',
          lessonId: 'ch3-typedef-enums',
          type: 'single-choice',
          question: 'Wie definiert man eine selbstreferenzierende Struktur sauber mit `typedef`?',
          options: [
            'typedef struct { int x; Node* next; } Node;',
            'typedef struct node { int x; struct node* next; } Node;',
            'struct typedef Node { int x; Node* next; };',
            'Mit typedef sind selbstreferenzierende Strukturen in C gar nicht möglich.',
          ],
          correctIndex: 1,
          explanation:
            'Der Alias Node wird erst am Ende der typedef-Zeile bekannt. Innerhalb der geschweiften Klammern muss daher der vorab genannte struct-Tag (struct node*) verwendet werden.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
