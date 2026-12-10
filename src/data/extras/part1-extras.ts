import { ExerciseItem, Flashcard, GlossaryEntry } from '../../types/course';

export const part1Exercises: ExerciseItem[] = [
  {
    id: 'ex-u3-1-sizeof',
    sheetTitle: 'Übungsblatt 3: Datentypen, Arrays & Strings',
    taskNumber: 'Aufgabe 1',
    title: 'Größen elementarer Datentypen & Zeiger mit sizeof ausgeben',
    chapterId: 'ch3-datenorganisation',
    difficulty: 'basis',
    prompt:
      'Schreibe ein C-Programm, das die Speichergröße (in Bytes) aller wichtigen skalaren C-Datentypen (`char`, `short`, `int`, `long`, `long long`, `float`, `double`, `long double`) sowie eines Zeigertyps (`char*`) mithilfe des `sizeof`-Operators ermittelt und übersichtlich mit `printf` ausgibt.',
    starterCode: `#include <stdio.h>

int main(void) {
    /* TODO: Speichergröße der Datentypen und eines Zeigers mit sizeof ausgeben */
    return 0;
}`,
    hints: [
      'Der Operator `sizeof(Typ)` liefert den vorzeichenlosen Ganzzahltyp `size_t`.',
      'Verwende ab C99 in `printf` den korrekten Formatbezeichner `%zu` für Werte vom Typ `size_t`.',
      'Vergleiche anschließend die Größe von `char*` mit `int*` oder `double*` — hängt die Zeigergröße vom Zieltyp ab?',
    ],
    solutionCode: `#include <stdio.h>

int main(void) {
    printf("char:        %zu Byte\\n", sizeof(char));
    printf("short:       %zu Bytes\\n", sizeof(short));
    printf("int:         %zu Bytes\\n", sizeof(int));
    printf("long:        %zu Bytes\\n", sizeof(long));
    printf("long long:   %zu Bytes\\n", sizeof(long long));
    printf("float:       %zu Bytes\\n", sizeof(float));
    printf("double:      %zu Bytes\\n", sizeof(double));
    printf("long double: %zu Bytes\\n", sizeof(long double));
    printf("char*:       %zu Bytes\\n", sizeof(char*));
    return 0;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'Der `sizeof`-Operator wird bereits zur Compile-Zeit ausgewertet und liefert den vorzeichenlosen Ganzzahltyp `size_t` (Ausgabe mit Platzhalter `%zu`).',
      'Die Größe eines Zeigers (`char*`, `int*`, `double*`) hängt **nicht** vom Zieltyp ab, sondern ausschließlich von der Adressbreite der Architektur (auf 64-Bit-Systemen stets 8 Bytes).',
      'Garantiert nach C-Standard sind lediglich `sizeof(char) == 1` sowie `short <= int <= long <= long long`; exakte Werte sind plattformabhängig.',
    ],
  },
  {
    id: 'ex-u3-2-matrix-sum',
    sheetTitle: 'Übungsblatt 3: Datentypen, Arrays & Strings',
    taskNumber: 'Aufgabe 2',
    title: 'Summe aller Elemente einer n-dimensionalen double-Matrix',
    chapterId: 'ch3-datenorganisation',
    difficulty: 'klausur',
    prompt:
      'Implementiere die Funktion `double matrix_elem_sum(double matrix[], int n, int lengths[])`, die alle Elemente einer beliebig `n`-dimensionalen `double`-Matrix aufsummiert. Das Array `lengths` der Länge `n` enthält die Größe jeder einzelnen Dimension. Erkläre zudem, warum dieser Ansatz in C funktioniert, in Java jedoch scheitern würde.',
    starterCode: `double matrix_elem_sum(double matrix[], int n, int lengths[]) {
    /* TODO: Gesamtanzahl der Elemente berechnen und linear aufsummieren */
}`,
    hints: [
      'Multipliziere zunächst alle `n` Einträge aus `lengths[]`, um die Gesamtanzahl `count` aller Matrixelemente zu erhalten.',
      'Mehrdimensionale Arrays liegen in C in **Row-Major Order** lückenlos hintereinander im Speicher — deshalb kannst du sie über einen einzelnen Index `0 .. count - 1` durchlaufen.',
      'Überlege dir für den Java-Vergleich, wie `double[][]` auf dem Java-Heap aufgebaut ist.',
    ],
    solutionCode: `double matrix_elem_sum(double matrix[], int n, int lengths[]) {
    int count = 1;
    double sum = 0.0;

    /* 1. Gesamtanzahl aller Elemente durch Aufmultiplizieren der Dimensionslängen */
    for (int i = 0; i < n; i++) {
        count *= lengths[i];
    }

    /* 2. Matrix wie ein eindimensionales Array durchlaufen und aufsummieren */
    for (int i = 0; i < count; i++) {
        sum += matrix[i];
    }

    return sum;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      '**Speicherlayout in C (Row-Major Order):** Mehrdimensionale Arrays liegen in C vollständig zusammenhängend und lückenlos hintereinander im Speicher. Deshalb lässt sich eine `n`-dimensionale Matrix mit einer einzigen Schleife wie ein 1D-Array durchlaufen.',
      '**Warum `lengths[]` nötig ist:** Durch Array-to-Pointer Decay verliert `matrix` bei der Übergabe an die Funktion seine Größeninformation — `sizeof(matrix)` würde nur die Zeigergröße liefern.',
      '**Vergleich zu Java:** In Java würde dieser 1D-Trick nicht funktionieren. Ein mehrdimensionales Array ist dort kein einzelner Speicherblock, sondern ein Array von Objektreferenzen auf separate `double[]`-Objekte im Heap — man bräuchte zwingend verschachtelte Schleifen.',
    ],
  },
  {
    id: 'ex-u3-3-array-vergleich',
    sheetTitle: 'Übungsblatt 3: Datentypen, Arrays & Strings',
    taskNumber: 'Aufgabe 3',
    title: 'Gemischte Arrays & Jagged Arrays: C vs. Java',
    chapterId: 'ch3-datenorganisation',
    difficulty: 'klausur',
    prompt:
      'Beurteile für beide Sprachwelten (C und Java), ob und warum folgende Array-Konzepte möglich sind:\n\n' +
      '**a)** Gemischte Arrays (ein Array mit Elementen unterschiedlichen Typs und verschiedener Größe).\n' +
      '**b)** Zweidimensionale `int`-Arrays mit unterschiedlich langen Unter-Arrays (Jagged Arrays).',
    hints: [
      'Überlege bei **a)**, wie C die Speicheradresse von `arr[i]` aus der Basisadresse berechnet — braucht die Formel eine konstante Elementgröße?',
      'Warum funktioniert in Java dagegen `Object[]` mit gemischten Objekten?',
      'Prüfe bei **b)** die Adressformel für ein echtes C-2D-Array `int arr[zeilen][spalten]` gegenüber `int[][]` in Java.',
    ],
    explanationPoints: [
      '**a) Gemischte Arrays — C: Nicht möglich.** C berechnet die Elementadresse direkt über `Basisadresse + i · sizeof(Elementtyp)`. Bei verschieden großen Elementen (`char` = 1 Byte, `double` = 8 Bytes) gäbe es keine konstante Schrittweite.',
      '**a) Gemischte Arrays — Java: Möglich (z. B. `Object[]`).** Im Array-Block liegen nicht die unterschiedlich großen Objekte selbst, sondern ausschließlich gleich große **Objektreferenzen** (z. B. 8 Bytes), sodass die Schrittweite konstant bleibt.',
      '**b) Jagged Arrays — C: Nicht möglich** (bei echten 2D-Arrays `int arr[zeilen][spalten]`). Die Adressformel `Basis + (i · Spaltenanzahl + j) · sizeof(int)` setzt voraus, dass jede Zeile exakt gleich lang ist. (Ein Zeiger-Array `int* arr[zeilen]` wäre ein 1D-Array aus Zeigern, kein echtes 2D-Array.)',
      '**b) Jagged Arrays — Java: Möglich.** `int[][]` ist in Java ein 1D-Array aus Referenzen auf jeweils eigene `int[]`-Heap-Objekte mit eigenem `.length` — jede Zeile darf beliebig lang sein.',
    ],
  },
  {
    id: 'ex-u3-4-speicherbedarf',
    sheetTitle: 'Übungsblatt 3: Datentypen, Arrays & Strings',
    taskNumber: 'Aufgabe 4',
    title: 'Speicherbedarf von 2D-Arrays in C und Java berechnen',
    chapterId: 'ch3-datenorganisation',
    difficulty: 'klausur',
    prompt:
      'Gegeben ist ein zweidimensionales `int`-Array der Dimension `10 × 5`. Ein `int` benötigt **4 Bytes**, eine Objektreferenz **8 Bytes**.\n\n' +
      'Berechne den minimalen Speicherbedarf (ohne JVM-Objekt-Header) für:\n' +
      '1. **C:** `int arr[10][5];`\n' +
      '2. **Java:** `int[][] arr = new int[10][5];`',
    hints: [
      'In C liegen alle `10 × 5` `int`-Werte direkt ohne Verwaltungs-Zeiger in einem zusammenhängenden Block.',
      'In Java besteht `new int[10][5]` aus **einem** äußeren Array mit 10 Referenzen plus **10** separaten inneren `int[]`-Arrays à 5 Elementen.',
    ],
    explanationPoints: [
      '**1. Speicherbedarf in C (`int arr[10][5];`):** `10 × 5 × 4 Bytes = 200 Bytes`. C legt mehrdimensionale Arrays als einen einzigen zusammenhängenden Block reiner Nutzdaten ohne Referenz-Overhead ab.',
      '**2. Speicherbedarf in Java (`int[][] arr = new int[10][5];`, ohne JVM-Objekt-Header):** Äußeres Array (`10 × 8 Bytes = 80 Bytes` für Referenzen) + 10 innere Arrays (`10 × 5 × 4 Bytes = 200 Bytes`) = **280 Bytes**.',
      '**Zusatzhinweis zu Java:** Je nach Detailtiefe kommen in der JVM noch 8 Bytes für die Referenzvariable `arr` selbst sowie die internen Objekt-Header und `.length`-Felder für insgesamt 11 Array-Objekte hinzu.',
    ],
  },
  {
    id: 'ex-u3-5-mystrcat',
    sheetTitle: 'Übungsblatt 3: Datentypen, Arrays & Strings',
    taskNumber: 'Aufgabe 5',
    title: 'Eigene String-Verkettung mystrcat (.h und .c)',
    chapterId: 'ch3-datenorganisation',
    difficulty: 'klausur',
    prompt:
      'Implementiere die Funktion `char* mystrcat(char s1[], char s2[])` modular aufgeteilt in `mystrcat.h` (mit Include Guard) und `mystrcat.c`. Die Funktion soll die Zeichenkette `s2` an das Ende von `s1` anhängen, das abschließende Null-Zeichen `\'\\0\'` korrekt setzen und `s1` zurückgeben — ohne Bibliotheksfunktionen aus `<string.h>` zu verwenden.',
    starterCode: `/* mystrcat.h */
#ifndef MYSTRCAT_H
#define MYSTRCAT_H

char* mystrcat(char s1[], char s2[]);

#endif`,
    hints: [
      'Laufe zuerst mit einem Index `i = 0` durch `s1`, bis `s1[i] == \'\\0\'` erreicht ist.',
      'Kopiere ab dieser Position `i` alle Zeichen `s2[j]` (solange `s2[j] != \'\\0\'`) nach `s1[i]` und erhöhe jeweils `i` und `j`.',
      'Vergiss am Ende auf keinen Fall `s1[i] = \'\\0\';`, bevor du `return s1;` ausführst!',
    ],
    solutionCode: `/* Datei: mystrcat.h */
#ifndef MYSTRCAT_H
#define MYSTRCAT_H

char* mystrcat(char s1[], char s2[]);

#endif

/* Datei: mystrcat.c */
#include "mystrcat.h"

char* mystrcat(char s1[], char s2[]) {
    int i = 0;
    /* 1. Ende von s1 ('\\0') suchen */
    while (s1[i] != '\\0') {
        i++;
    }

    /* 2. Zeichen von s2 ab dem Ende von s1 anhängen */
    int j = 0;
    while (s2[j] != '\\0') {
        s1[i] = s2[j];
        i++;
        j++;
    }

    /* 3. Neues String-Ende setzen und s1 zurückgeben */
    s1[i] = '\\0';
    return s1;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'C-Strings sind nullterminierte `char`-Arrays: `mystrcat` überschreibt genau das ursprüngliche `\'\\0\'` von `s1` mit dem ersten Zeichen von `s2`.',
      'Das abschließende `s1[i] = \'\\0\';` am Ende ist zwingend, weil die zweite `while`-Schleife beim `\'\\0\'` von `s2` abbricht und es sonst nicht mitkopiert.',
      'Wie das Original `strcat` prüft `mystrcat` nicht, ob `s1` groß genug reserviert wurde — der Aufrufer trägt die Verantwortung für ausreichende Puffergröße.',
    ],
  },
];

export const part1Flashcards: Flashcard[] = [
  {
    id: 'fc-1-decl-def',
    chapterId: 'ch1-uebersetzung',
    front: 'Was ist der Unterschied zwischen Deklaration und Definition in C?',
    back: 'Eine Deklaration (in `.h`) macht Symbole und Typen bekannt, verbraucht 0 Bytes und darf beliebig oft vorkommen. Eine Definition (in `.c`) erzeugt Maschinencode oder reserviert Speicher und darf programmweit exakt 1x existieren.',
    tag: 'Modularisierung',
  },
  {
    id: 'fc-1-include-paths',
    chapterId: 'ch1-uebersetzung',
    front: 'Wie unterscheiden sich `#include <stdio.h>` und `#include "modul.h"`?',
    back: '`<...>` sucht in den System-Include-Verzeichnissen (Standardbibliothek). `"..."` sucht zuerst im aktuellen Projektverzeichnis und erst danach in den Systempfaden.',
    tag: 'Präprozessor',
  },
  {
    id: 'fc-1-gcc-phases',
    chapterId: 'ch1-uebersetzung',
    front: 'Nenne die 3 Phasen der C-Übersetzungskette und die zugehörigen GCC-Flags.',
    back: '1. Präprozessor (`gcc -E`) → aufbereiteter C-Text. 2. Compiler (`gcc -c`) → Objektdateien (`.o`). 3. Linker (`gcc -o`) → verknüpft `.o`-Dateien und Bibliotheken zur ausführbaren Datei.',
    tag: 'GCC',
  },
  {
    id: 'fc-1-nm',
    chapterId: 'ch1-uebersetzung',
    front: 'Was bedeuten `T` und `U` in der Ausgabe von `nm main.o`?',
    back: '`T` (Text Segment): Das Symbol ist in dieser `.o`-Datei definiert. `U` (Undefined): Das Symbol wird hier aufgerufen, muss aber vom Linker aus einer anderen `.o`-Datei oder Bibliothek aufgelöst werden.',
    tag: 'Linker & nm',
  },
  {
    id: 'fc-1-macro-trap',
    chapterId: 'ch1-uebersetzung',
    front: 'Warum ist `#define QUAD(x) x * x` fehlerhaft und wie lautet die sichere Form?',
    code: 'QUAD(2 + 3)',
    back: 'Ohne Klammern wird `QUAD(2 + 3)` zu `2 + 3 * 2 + 3 = 11`. Korrekt geklammert: `#define QUAD(x) ((x) * (x))` → `25`. Außerdem keine Ausdrücke mit Seiteneffekten (`a++`) übergeben!',
    tag: 'Makros',
  },
  {
    id: 'fc-1-makefile-vars',
    chapterId: 'ch1-uebersetzung',
    front: 'Wofür stehen `$@`, `$<` und `$^` in einer Makefile-Regel und welche Einrückung ist Pflicht?',
    back: '`$@` = Name des Targets, `$<` = erste Voraussetzung, `$^` = alle Voraussetzungen. Jede Kommandozeile im Makefile muss zwingend mit einem **Tabulator (`\\t`)** beginnen (sonst `missing separator`).',
    tag: 'Makefile',
  },
  {
    id: 'fc-2-c90-c99',
    chapterId: 'ch2-kontrollstrukturen',
    front: 'Wie unterscheiden sich C90 und C99+ bei Variablendefinitionen in Blöcken und `for`-Schleifen?',
    back: 'In C90 müssen alle Variablendefinitionen am Blockanfang (und vor `for`-Schleifen) stehen. Seit C99 dürfen Deklarationen und Anweisungen gemischt werden und `for (int i = 0; ...)` ist erlaubt.',
    tag: 'C90 vs. C99',
  },
  {
    id: 'fc-2-shadowing',
    chapterId: 'ch2-kontrollstrukturen',
    front: 'Was ist Variable Shadowing und wie unterscheidet sich C hier von Java?',
    back: 'Ein innerer Block `{ int a = 1; }` darf in C eine gleichnamige äußere Variable verdecken. In Java ist diese Re-Deklaration im inneren Block ein Compilerfehler.',
    tag: 'Scope',
  },
  {
    id: 'fc-2-truthiness',
    chapterId: 'ch2-kontrollstrukturen',
    front: 'Wie werden Wahrheitswerte in C dargestellt und was bringt `<stdbool.h>`?',
    back: '`0` bedeutet `false`, **jeder** Wert ungleich `0` (auch `-5`) bedeutet `true`. `<stdbool.h>` definiert seit C99 `bool`, `true` (1) und `false` (0) über `_Bool`, bleibt intern aber ein numerischer Typ.',
    tag: 'Wahrheitswerte',
  },
  {
    id: 'fc-2-short-circuit',
    chapterId: 'ch2-kontrollstrukturen',
    front: 'Wie funktioniert Short-Circuit Evaluation bei `&&` und `||`?',
    back: 'Operanden werden von links nach rechts ausgewertet; steht das Ergebnis links fest (`0 && ...` oder `1 || ...`), wird der rechte Teilausdruck **nicht** mehr ausgeführt (schützt z. B. `p != NULL && *p > 0`).',
    tag: 'Kontrollfluss',
  },
  {
    id: 'fc-2-exceptions',
    chapterId: 'ch2-kontrollstrukturen',
    front: 'Wie behandelt man Laufzeitfehler in C ohne Exceptions (`try`/`catch`)?',
    back: 'Über explizite Prüfung von Funktionsrückgabewerten (z. B. `0` = Erfolg, `-1` = Fehler), `NULL`-Prüfung bei Zeiger-Funktionen (`malloc`, `fopen`) und Auswertung von `errno` (`<errno.h>`).',
    tag: 'Fehlerbehandlung',
  },
  {
    id: 'fc-3-scalar-sizes',
    chapterId: 'ch3-datenorganisation',
    front: 'Welche Größen garantiert der C-Standard für `char`, `short`, `int` und `long`?',
    back: 'Nur `sizeof(char) == 1` sowie `short >= 2`, `int >= 2`, `long >= 4` und `short <= int <= long`. Konkrete Werte stehen in `<limits.h>` oder liefert `sizeof(...)` (`size_t`, Format `%zu`).',
    tag: 'Datentypen',
  },
  {
    id: 'fc-3-lvalue',
    chapterId: 'ch3-datenorganisation',
    front: 'Was ist ein Lvalue und warum schlägt `(a + b) = 3;` fehl?',
    back: 'Ein Lvalue bezeichnet eine konkrete, beschreibbare Speicheradresse (z. B. Variable `a` oder `*p`). `(a + b)` liefert nur einen temporären Ergebniswert (Rvalue) ohne Speicherort.',
    tag: 'Ausdrücke',
  },
  {
    id: 'fc-3-array-decay',
    chapterId: 'ch3-datenorganisation',
    front: 'Warum liefert `sizeof(a)` innerhalb von `void f(int a[])` nicht die Array-Größe?',
    back: 'Wegen **Array Decay**: Bei der Übergabe an eine Funktion zerfällt `a` in einen Zeiger `int*`. `sizeof(a)` ergibt daher nur die Zeigergröße (8 Bytes auf 64-Bit). Die Array-Länge muss immer separat übergeben werden.',
    tag: 'Arrays',
  },
  {
    id: 'fc-3-2d-arrays',
    chapterId: 'ch3-datenorganisation',
    front: 'Wie liegen 2D-Arrays in C im Speicher und warum ist die Spaltengröße im Parametertyp Pflicht?',
    back: 'Sie liegen linearisiert in **Row-Major Order** in einem einzigen Block. Damit der Compiler `basis + (i * spalten + j) * sizeof(T)` berechnen kann, müssen alle Dimensionen ab der 2. (`int m[][3]`) bekannt sein.',
    tag: '2D-Arrays',
  },
  {
    id: 'fc-3-strings',
    chapterId: 'ch3-datenorganisation',
    front: 'Wie beendet C Strings und was liefert `strcmp("a", "a")`?',
    back: 'C-Strings sind `char`-Arrays mit abschließendem Null-Zeichen `\'\\0\'` (Byte 0; immer Länge + 1 einplanen). `strcmp` liefert bei Gleichheit **`0`** (nicht `1`!).',
    tag: 'Strings',
  },
  {
    id: 'fc-3-scanf-nl',
    chapterId: 'ch3-datenorganisation',
    front: 'Warum scheitert `scanf("%40[^\\n]", name)` direkt nach `scanf("%d", &alter)`?',
    back: '`scanf("%d", ...)` lässt das abschließende Enter-Zeichen `\'\\n\'` im Eingabepuffer `stdin` zurück. Das folgende `scanf` liest dieses `\'\\n\'` sofort und bricht ab — vorher Puffer mit `while (getchar() != \'\\n\');` leeren.',
    tag: 'Eingabe',
  },
  {
    id: 'fc-3-struct-padding',
    chapterId: 'ch3-datenorganisation',
    front: 'Warum ist `sizeof(struct { char c; int i; double d; })` auf 64-Bit-Systemen 16 Bytes statt 13?',
    back: 'Wegen **Alignment**: `int` muss an einer durch 4 teilbaren Adresse liegen (3 Padding-Bytes nach `char`), `double` an einer durch 8 teilbaren Adresse (Offset 8..15). Gesamt: 16 Bytes.',
    tag: 'Structs & Padding',
  },
  {
    id: 'fc-3-typedef-enum',
    chapterId: 'ch3-datenorganisation',
    front: 'Erzeugt `typedef` einen neuen Typ und wie typsicher ist `enum` in C?',
    back: '`typedef` ist nur ein Typ-Alias ohne zusätzliche Typprüfung. Auch `enum` ist in C intern einfach ein `int` — Zuweisungen zwischen `enum` und `int` sind ohne Cast erlaubt.',
    tag: 'Typedef & Enum',
  },
  {
    id: 'fc-4-ptr-basics',
    chapterId: 'ch4-zeiger',
    front: 'Worauf zeigt `c` und was ist `d` bei `int* c, d;` — und wie dereferenziert man `void*`?',
    back: '`c` ist `int*`, aber `d` ist ein normaler `int` (`*` bindet an den Namen). Ein `void*` kennt keinen Zieltyp und muss vor dem Dereferenzieren gecastet werden, z. B. `*(int*)vp`.',
    tag: 'Zeiger-Basis',
  },
  {
    id: 'fc-4-arithmetic',
    chapterId: 'ch4-zeiger',
    front: 'Wie berechnet sich `dp + 1` für `double* dp` und was unterscheidet `*pt++` von `(*pt)++`?',
    back: '`dp + 1` erhöht die Adresse um `1 * sizeof(double) = 8` Bytes. `*pt++` liest den Wert und schiebt den **Zeiger** weiter; `(*pt)++` erhöht den **Wert** hinter dem Zeiger.',
    tag: 'Adressarithmetik',
  },
  {
    id: 'fc-4-char-arr-ptr',
    chapterId: 'ch4-zeiger',
    front: 'Worin unterscheiden sich `char s[] = "Hi";` und `char* p = "Hi";` im Speicher?',
    back: '`char s[]` kopiert den Text in veränderbaren Speicher (`s[0] = \'X\'` OK, `s = ...` verboten). `char* p` zeigt auf ein schreibgeschütztes String-Literal (`p = ...` OK, `p[0] = \'X\'` → Undefined Behavior / Segfault).',
    tag: 'Strings & Zeiger',
  },
  {
    id: 'fc-4-heap-errors',
    chapterId: 'ch4-zeiger',
    front: 'Erkläre Memory Leak, Dangling Pointer und Double Free bei `malloc`/`free`.',
    back: '**Memory Leak:** `free()` vergessen oder Adresse überschrieben. **Dangling Pointer:** Zugriff auf Speicher nach `free()`. **Double Free:** zweimal `free()` auf dieselbe Adresse. Gegenmaßnahme: nach `free(p)` immer `p = NULL;` setzen.',
    tag: 'Heap & malloc',
  },
  {
    id: 'fc-4-const-rules',
    chapterId: 'ch4-zeiger',
    front: 'Wie unterscheidet man `const int* p` von `int* const p`?',
    back: 'Rechts-nach-links lesen! `const int* p` = Zeiger auf konstantes `int` (Wert geschützt, Zeiger umbiegbar). `int* const p` = konstanter Zeiger auf `int` (Adresse fix, Wert über `*p` änderbar).',
    tag: 'const-Zeiger',
  },
];

export const part1Glossary: GlossaryEntry[] = [
  {
    id: 'gl-header',
    term: 'Header-Datei (.h)',
    category: 'Funktionen & Module',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Schnittstellendatei eines C-Moduls; enthält Funktionsprototypen, Typdeklarationen (`struct`, `typedef`, `enum`) und Makros, aber keine Funktionsdefinitionen.',
    example: '#ifndef A_H\n#define A_H\nextern int a2(int x);\n#endif',
    relatedLessonId: 'ch1-schnittstelle-implementierung',
  },
  {
    id: 'gl-deklaration-vs-definition',
    term: 'Deklaration vs. Definition',
    category: 'C-Grundlagen',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Eine Deklaration macht Name und Typ ohne Speicherreservierung bekannt (beliebig oft); eine Definition erzeugt Code/Speicher (programmweit exakt 1x).',
    example: 'extern int f(int x); /* Deklaration */\nint f(int x) { return x; } /* Definition */',
    relatedLessonId: 'ch1-schnittstelle-implementierung',
  },
  {
    id: 'gl-praeprozessor',
    term: 'Präprozessor',
    category: 'Werkzeuge',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Erste Übersetzungsphase (`gcc -E`): reiner Textmanipulator vor dem Compiler, der `#include`, `#define`, `#ifdef` ausführt und Kommentare entfernt.',
    example: 'gcc -E main.c > main.i',
    relatedLessonId: 'ch1-praeprozessor',
  },
  {
    id: 'gl-linker',
    term: 'Linker',
    category: 'Werkzeuge',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Dritte Übersetzungsphase (`gcc -o`): verknüpft `.o`-Objektdateien und Bibliotheken, indem offene Symbole (`U`) mit Definitionen (`T`) aufgelöst werden.',
    example: 'gcc -o prog main.o doppelt.o',
    relatedLessonId: 'ch1-uebersetzungsphasen-gcc',
  },
  {
    id: 'gl-nm',
    term: 'nm (Symbolinspektion)',
    category: 'Werkzeuge',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Kommandozeilentool zur Anzeige der Symboltabelle von `.o`-Objektdateien (`T` = definiert im Textsegment, `U` = unaufgelöst/extern benötigt).',
    example: 'nm main.o',
    relatedLessonId: 'ch1-uebersetzungsphasen-gcc',
  },
  {
    id: 'gl-include-guard',
    term: 'Include Guard',
    category: 'Werkzeuge',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Präprozessor-Muster (`#ifndef NAME_H / #define NAME_H / #endif`), das doppeltes Einlesen derselben Header-Datei innerhalb einer Übersetzungseinheit verhindert.',
    example: '#ifndef DOPPELT_H\n#define DOPPELT_H\n/* ... */\n#endif',
    relatedLessonId: 'ch1-praeprozessor',
  },
  {
    id: 'gl-makefile',
    term: 'Makefile & Pattern Rule',
    category: 'Werkzeuge',
    chapterId: 'ch1-uebersetzung',
    shortDef: 'Steuerungsdatei für `make`, die anhand von Zeitstempeln nur veraltete Targets neu baut. Kommandos müssen mit Tabulator (`\\t`) eingerückt sein.',
    example: '%.o: %.c\n\tgcc -Wall -c $<',
    relatedLessonId: 'ch1-makefiles',
  },
  {
    id: 'gl-shadowing',
    term: 'Variable Shadowing',
    category: 'C-Grundlagen',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Verdecken einer äußeren Variablen durch eine gleichnamige Deklaration in einem inneren Block `{ ... }`. In C erlaubt, in Java ein Compilerfehler.',
    example: 'int a = 0; { int a = 1; /* verdeckt äußeres a */ }',
    relatedLessonId: 'ch2-bloecke-variablen',
  },
  {
    id: 'gl-garbage-value',
    term: 'Garbage Value (Uninitialisierte Variable)',
    category: 'Speicher & Zeiger',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Zufälliger Speicherinhalt in nicht initialisierten lokalen Stack-Variablen. Führt beim Lesen zu undefiniertem Verhalten.',
    example: 'int x; /* uninitialisiert! Immer int x = 0; schreiben */',
    relatedLessonId: 'ch2-bloecke-variablen',
  },
  {
    id: 'gl-stdbool',
    term: '_Bool / <stdbool.h>',
    category: 'C-Grundlagen',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Ab C99 eingeführter Wahrheitswert-Typ (`0` oder `1`); `<stdbool.h>` stellt die Makros `bool`, `true` und `false` bereit.',
    example: '#include <stdbool.h>\nbool ok = true;',
    relatedLessonId: 'ch2-boolesche-ausdruecke',
  },
  {
    id: 'gl-short-circuit',
    term: 'Short-Circuit Evaluation',
    category: 'C-Grundlagen',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Kurzschlussauswertung bei `&&` und `||`: Bricht von links nach rechts ab, sobald das Gesamtergebnis feststeht.',
    example: 'if (p != NULL && *p > 0)',
    relatedLessonId: 'ch2-boolesche-ausdruecke',
  },
  {
    id: 'gl-fallthrough',
    term: 'switch-Fallthrough',
    category: 'C-Grundlagen',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Weiterlaufen in den nächsten `case`-Zweig eines `switch`-Statements, wenn am Ende des vorigen Zweigs das `break;` fehlt.',
    example: 'case 1: /* kein break -> fällt durch in case 2 */\ncase 2: ... break;',
    relatedLessonId: 'ch2-schleifen-bedingungen',
  },
  {
    id: 'gl-errno',
    term: 'errno',
    category: 'C-Grundlagen',
    chapterId: 'ch2-kontrollstrukturen',
    shortDef: 'Globale Fehlervariable aus `<errno.h>`, die von System- und Bibliotheksfunktionen im Fehlerfall gesetzt wird, um den Fehlergrund anzugeben.',
    example: 'if (fopen("x", "r") == NULL) perror("Fehler");',
    relatedLessonId: 'ch2-exceptions-fehlerbehandlung',
  },
  {
    id: 'gl-sizeof',
    term: 'sizeof-Operator',
    category: 'C-Grundlagen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Compile-Zeit-Operator, der die Größe eines Typs oder Ausdrucks in Bytes als vorzeichenlosen Wert vom Typ `size_t` liefert.',
    example: 'printf("%zu\\n", sizeof(struct s));',
    relatedLessonId: 'ch3-skalare-datentypen',
  },
  {
    id: 'gl-lvalue',
    term: 'Lvalue / Rvalue',
    category: 'C-Grundlagen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Ein Lvalue identifiziert einen beschreibbaren Speicherort (darf links von `=` stehen); ein Rvalue ist ein temporärer Wert ohne festen Speicherort.',
    example: 'a = 3; /* OK */  /* (a + b) = 3; Fehler */',
    relatedLessonId: 'ch3-skalare-datentypen',
  },
  {
    id: 'gl-array-decay',
    term: 'Array Decay',
    category: 'Speicher & Zeiger',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Automatische Umwandlung eines Array-Namens in einen Zeiger auf das erste Element (`&arr[0]`), z. B. bei der Übergabe an Funktionen (`sizeof(param)` liefert dann nur die Zeigergröße).',
    example: 'void f(int a[], int len) { /* sizeof(a) == sizeof(int*) */ }',
    relatedLessonId: 'ch3-arrays',
  },
  {
    id: 'gl-row-major',
    term: 'Row-Major Order',
    category: 'Datenstrukturen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Speicherabbildung mehrdimensionaler C-Arrays: Alle Elemente liegen zeilenweise direkt hintereinander in einem einzigen Speicherblock.',
    example: 'int m[2][3] = {{1,2,3},{4,5,6}}; /* im RAM: 1,2,3,4,5,6 */',
    relatedLessonId: 'ch3-arrays',
  },
  {
    id: 'gl-nullterminator',
    term: 'Nullterminator (\\0)',
    category: 'Datenstrukturen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Das Byte `0` (`\'\\0\'`), das das Ende jedes C-Strings im `char`-Array markiert. Puffer müssen daher stets mindestens `Textlänge + 1` Bytes fassen.',
    example: 'char s[6] = "Hallo"; /* 5 Zeichen + \\0 */',
    relatedLessonId: 'ch3-zeichenketten',
  },
  {
    id: 'gl-struct-padding',
    term: 'Alignment & Padding',
    category: 'Speicher & Zeiger',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Ausrichtung von `struct`-Membern an durch ihre Größe teilbaren Adressen durch Einfügen ungenutzter Füllbytes (Padding Bytes).',
    example: 'struct s { short a; /* +2 Pad */ int b; }; /* sizeof == 8 */',
    relatedLessonId: 'ch3-structs',
  },
  {
    id: 'gl-typedef',
    term: 'typedef',
    category: 'Datenstrukturen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Vergibt einen sprechenden Aliasnamen für einen bestehenden Typ (häufig kombiniert mit `struct` oder `enum`), ohne einen neuen Typ zu erzeugen.',
    example: 'typedef struct { int x; int y; } Punkt;',
    relatedLessonId: 'ch3-typedef-enums',
  },
  {
    id: 'gl-enum',
    term: 'enum (Aufzählungstyp)',
    category: 'Datenstrukturen',
    chapterId: 'ch3-datenorganisation',
    shortDef: 'Definiert benannte Ganzzahl-Konstanten (ab `0` hochgezählt oder explizit gesetzt); in C intern vom Typ `int` mit schwacher Typprüfung.',
    example: 'enum status { OK = 0, FEHLER = 404 };',
    relatedLessonId: 'ch3-typedef-enums',
  },
  {
    id: 'gl-dereferenzierung',
    term: 'Adress- (&) und Dereferenzierungsoperator (*)',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: '`&x` liefert die Speicheradresse einer Variablen; `*pt` greift lesend oder schreibend auf den Wert an der in `pt` gespeicherten Adresse zu.',
    example: 'int x = 10; int* p = &x; *p = 20;',
    relatedLessonId: 'ch4-grundbegriffe',
  },
  {
    id: 'gl-void-pointer',
    term: 'void*-Zeiger',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: 'Ungetypter Zeiger, der jede beliebige Adresse aufnehmen kann (z. B. Rückgabe von `malloc`), aber vor der Dereferenzierung gecastet werden muss.',
    example: 'void* vp = &i; printf("%d", *(int*)vp);',
    relatedLessonId: 'ch4-grundbegriffe',
  },
  {
    id: 'gl-adressarithmetik',
    term: 'Adressarithmetik',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: 'Rechnen mit Zeigern in Einheiten des Zieltyps: `p + n` verschiebt um `n * sizeof(T)` Bytes; `p2 - p1` liefert die Elementanzahl dazwischen.',
    example: 'arr[i] /* identisch zu */ *(arr + i)',
    relatedLessonId: 'ch4-adressarithmetik',
  },
  {
    id: 'gl-malloc-free',
    term: 'malloc() & free()',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: 'Funktionen aus `<stdlib.h>` zum manuellen Anfordern (uninitialisiert oder `NULL`) und Freigeben von dynamischem Heap-Speicher.',
    example: 'int* a = malloc(n * sizeof(int));\nfree(a); a = NULL;',
    relatedLessonId: 'ch4-dynamischer-speicher',
  },
  {
    id: 'gl-memory-leak-dangling',
    term: 'Memory Leak & Dangling Pointer',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: 'Memory Leak: allokierter Heap-Speicher ohne `free()` verloren. Dangling Pointer: Zeiger auf bereits freigegebenen (oder verlassenen) Speicher.',
    example: 'free(p); p = NULL; /* verhindert Dangling Pointer */',
    relatedLessonId: 'ch4-dynamischer-speicher',
  },
  {
    id: 'gl-pfeiloperator',
    term: 'Pfeiloperator (->) & Vorwärtsdeklaration',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: '`pt->member` greift über einen Struct-Zeiger auf ein Feld zu (`(*pt).member`). Vorwärtsdeklaration (`struct kante;`) löst zirkuläre Struct-Zeiger.',
    example: 'asterix.chef->name',
    relatedLessonId: 'ch4-zeiger-auf-strukturen',
  },
  {
    id: 'gl-const-pointer',
    term: 'const-Zeiger (const T* vs. T* const)',
    category: 'Speicher & Zeiger',
    chapterId: 'ch4-zeiger',
    shortDef: 'Von rechts nach links lesen: `const T*` schützt den Wert hinter dem Zeiger; `T* const` fixiert die Adresse im Zeiger selbst.',
    example: 'const int* p1 = &x; /* *p1 fix */\nint* const p2 = &x; /* p2 fix */',
    relatedLessonId: 'ch4-zeiger-auf-zeiger-const',
  },
];
