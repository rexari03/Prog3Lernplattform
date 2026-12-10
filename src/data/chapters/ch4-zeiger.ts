import { Chapter } from '../../types/course';

export const ch4Zeiger: Chapter = {
  id: 'ch4-zeiger',
  number: 4,
  title: 'Zeiger & Speicherverwaltung',
  shortTitle: 'Zeiger & Heap',
  subtitle: 'Adressen (&/*), Adressarithmetik, char[] vs. char*, malloc/free, -> und const-Zeiger',
  accentColor: '#7c3aed',
  iconName: 'Crosshair',
  lectureRef: 'Vorlesung Kapitel 5 · Prof. Dr. Holger Peine',
  learningGoals: [
    'Zeiger als Speicheradressen verstehen, Deklarationsfallen (int* a, b;) vermeiden und void* korrekt casten.',
    'Adressarithmetik (Schrittweite n · sizeof(T)), Array-Zeiger-Äquivalenz und Operatorbindung (*pt++ vs. (*pt)++) sicher beherrschen.',
    'Die Unterschiede zwischen veränderbaren char[]-Arrays und schreibgeschützten char*-String-Literalen im Speicher kennen.',
    'Heap-Speicher mit malloc() und free() verwalten sowie typische Fehler (Memory Leak, Dangling Pointer, Double Free) erkennen.',
    'Strukturen über -> verknüpfen, zirkuläre Typen vorwärtsdeklarieren sowie Mehrfachindirektion (**) und const-Regeln von rechts nach links lesen.',
  ],
  labId: 'pointer-memory',
  labTitle: 'Zeiger- & Heap-Speicher-Labor',
  labDescription:
    'Erlebe die Schrittweite von p++ je nach Basistyp, entschlüssle const-Zeiger-Kombinationen von rechts nach links und jage Memory Leaks sowie Dangling Pointer im Heap-Simulator.',
  lessons: [
    {
      id: 'ch4-grundbegriffe',
      chapterId: 'ch4-zeiger',
      number: '4.1',
      title: 'Zeiger-Grundbegriffe, &/* & void*',
      subtitle: 'Speicheradressen, Zeigergröße, Deklarationsfalle, Adress- & Dereferenzierungsoperator',
      readingTimeMin: 7,
      tags: ['Zeiger', 'Pointer', 'Adressoperator', 'Dereferenzierung', 'void*'],
      summary:
        'Ein Zeiger ist eine Variable, die die Speicheradresse einer anderen Variablen hält. Seine Größe ist unabhängig vom Zieltyp (auf 64-Bit stets 8 Bytes). Mit & liest man eine Adresse, mit * greift man auf den dahinterliegenden Wert zu — und void* braucht vor dem Dereferenzieren einen Cast.',
      sections: [
        {
          id: 'ch4-1-was-ist-zeiger',
          heading: '1. Was ist ein Zeiger und wie groß ist er?',
          blocks: [
            {
              type: 'paragraph',
              text: 'Jede Variable im Hauptspeicher liegt ab einer bestimmten Byte-Nummer — ihrer **Speicheradresse**. Ein **Zeiger (Pointer)** ist schlicht eine Variable, deren Inhalt keine Nutzzahl oder Buchstabe, sondern genau eine solche Speicheradresse ist. Auf modernen 64-Bit-Systemen belegt **jeder** Zeiger exakt **8 Bytes**, völlig unabhängig davon, ob er auf ein `char` (1 Byte) oder auf ein großes `struct` zeigt.',
            },
            {
              type: 'diagram',
              title: 'Zeiger-Beziehung im Hauptspeicher',
              ascii: `Speicheradresse     Variable    Inhalt
--------------------------------------------
0x7fff5fbff7ac      i           [    42    ]  <--+
                                                |
0x7fff5fbff7a0      pt          [0x…f7ac]  -----+`,
              caption: 'pt liegt selbst an einer eigenen Adresse (0x…f7a0) und speichert als Wert die Adresse von i.',
            },
          ],
        },
        {
          id: 'ch4-1-operatoren',
          heading: '2. Deklaration, Adressoperator (&) und Dereferenzierung (*)',
          blocks: [
            {
              type: 'code',
              language: 'c',
              title: 'Deklaration, & und * im Zusammenspiel',
              code: `int i = 42;
int* pt = &i;   /* & liefert die Speicheradresse von i */

*pt = 100;      /* * (Dereferenzierung) schreibt an diese Adresse -> i wird 100 */
printf("%d\\n", *pt); /* Liest den Wert an Adresse pt -> gibt 100 aus */`,
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Deklarations-Falle bei mehreren Variablen in einer Zeile!',
              body: 'Der Stern `*` gehört syntaktisch zum **Variablennamen**, nicht zum Basistyp! In `int* c, d;` ist daher nur `c` ein Zeiger auf `int`, während `d` ein ganz normaler `int` ist. Für zwei Zeiger muss vor jeden Namen ein `*`: `int *a, *b;` — oder besser jede Variable einzeln deklarieren.',
              code: `int *a, *b; /* Beide sind Zeiger auf int */
int* c, d;  /* c ist int*, d ist nur int! */`,
            },
          ],
        },
        {
          id: 'ch4-1-void-pointer-struct-offsets',
          heading: '3. Ungetypte Zeiger (void*) und Adressen in Strukturen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **`void*`-Zeiger** (generischer bzw. ungetypter Zeiger, wie er z. B. von `malloc()` zurückgegeben wird) kann jede beliebige Speicheradresse aufnehmen. Weil ihm jedoch die Typinformation fehlt, weiß der Compiler nicht, wie viele Bytes gelesen werden müssen — ein `void*` kann daher **nicht direkt dereferenziert** werden und muss vorher gecastet werden:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'void*-Zeiger vor der Dereferenzierung casten',
              code: `int i = 1234;
void* vpt = &i;

/* FEHLER: *vpt ist ungültig! */
printf("%d\\n", *(int*)vpt); /* Erst nach (int*) casten, dann dereferenzieren */`,
            },
            {
              type: 'paragraph',
              text: 'Auch die Adressen einzelner `struct`-Member lassen sich mit `&` abfragen und machen **Padding-Bytes** direkt sichtbar: Bei `struct mystruct { char c; int i; double d; };` an Adresse `0x22cd30` liegt `&s.c` bei `0x22cd30`, `&s.i` durch 3 Padding-Bytes bei `0x22cd34` (+4 Bytes) und `&s.d` bei `0x22cd38` (+4 Bytes) — insgesamt 16 Bytes.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Zeiger speichern Speicheradressen; auf 64-Bit-Architekturen ist jeder Zeiger 8 Bytes groß — unabhängig vom Zieltyp.',
        '& liefert die Adresse einer Variablen; * dereferenziert den Zeiger (liest/schreibt den Wert an der Adresse).',
        'Bei Mehrfachdeklarationen bindet * am Namen: int* a, b; macht nur a zum Zeiger.',
        'void* hält jede Adresse, muss vor dem Dereferenzieren aber explizit gecastet werden (z. B. *(int*)vpt).',
      ],
      relatedLessonIds: ['ch4-adressarithmetik', 'ch4-dynamischer-speicher', 'ch3-structs'],
      quiz: [
        {
          id: 'q-ch4-1-decl-trap',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-grundbegriffe',
          type: 'single-choice',
          question: 'Welche Typen haben `p` und `q` in der Deklaration `int* p, q;`?',
          options: [
            'Beide sind int*',
            'p ist int* (Zeiger auf int), q ist int (normale Ganzzahl)',
            'p ist int, q ist int*',
            'Syntaxfehler in C99',
          ],
          correctIndex: 1,
          explanation:
            'Das * bindet in C-Deklarationen an den einzelnen Deklarator (p), nicht an den Typ int für alle Variablen der Zeile.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-1-sizeof-ptr',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-grundbegriffe',
          type: 'single-choice',
          question:
            'Auf einem 64-Bit-Rechner gilt `sizeof(char) == 1` und `sizeof(double) == 8`. Wie verhalten sich `sizeof(char*)` und `sizeof(double*)`?',
          options: [
            'sizeof(char*) == 1 und sizeof(double*) == 8',
            'Beide sind gleich groß (8 Bytes), weil beide nur eine 64-Bit-Speicheradresse speichern.',
            'sizeof(double*) ist doppelt so groß wie sizeof(char*).',
            'sizeof auf Zeigertypen ist in C nicht definiert.',
          ],
          correctIndex: 1,
          explanation:
            'Die Größe eines Zeigers hängt ausschließlich von der Adressbreite der Architektur ab (8 Bytes bei 64-Bit), niemals von der Größe des Zieltyps.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-1-void-ptr',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-grundbegriffe',
          type: 'true-false',
          question: 'Ein `void*`-Zeiger `vp` kann mit `*vp` direkt dereferenziert werden, um 1 Byte zu lesen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch! void hat keine Größe. Ein void* muss vor der Dereferenzierung immer in einen konkreten Zeigertyp gecastet werden, z. B. *(char*)vp oder *(int*)vp.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-adressarithmetik',
      chapterId: 'ch4-zeiger',
      number: '4.2',
      title: 'Adressarithmetik & Array-Zeiger-Äquivalenz',
      subtitle: 'Schrittweite n · sizeof(T), Zeigerdifferenz, arr[i] ≡ *(arr + i) und *pt++ vs. (*pt)++',
      readingTimeMin: 8,
      tags: ['Adressarithmetik', 'Zeigerarithmetik', 'Array-Äquivalenz', 'Bindungsstärke'],
      summary:
        'Addition auf einem Zeiger bewegt die Adresse nicht um n Bytes, sondern um n · sizeof(Typ) Bytes. Dadurch ist arr[i] in C vollständig äquivalent zu *(arr + i). Bei *pt++ und (*pt)++ entscheidet die höhere Priorität des Postfix-Operators ++.',
      sections: [
        {
          id: 'ch4-2-schrittweite',
          heading: '1. Schrittweite bei Zeiger-Addition und gültige Operationen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Addiert man zu einem Zeiger `pt` vom Typ `T*` eine Ganzzahl `n`, rechnet C automatisch in **Elementen des Typs `T`**, nicht in einzelnen Bytes: `Neue Adresse = Alte Adresse + n · sizeof(T)`. Zeigt ein `double* dp` etwa auf Adresse `1000`, so liefert `dp + 1` die Adresse `1008` (da `sizeof(double) == 8`).',
            },
            {
              type: 'bullets',
              title: 'Zulässige Operationen auf Zeigern',
              items: [
                '**Inkrement / Dekrement:** `pt++`, `--pt` (wandert jeweils um 1 Element weiter/zurück).',
                '**Addition / Subtraktion von Ganzzahlen:** `pt + 3`, `pt - 2` (nur innerhalb desselben Arrays bzw. maximal 1 Position hinter das letzte Element definiert).',
                '**Subtraktion zweier Zeiger:** `pt2 - pt1` erfordert denselben Basistyp und liefert die **Anzahl der Elemente** zwischen ihnen (Typ `ptrdiff_t`), **nicht** die Byte-Differenz!',
                '**Vergleiche:** `pt1 < pt2`, `pt1 == pt2`, `pt1 != NULL`. (Addition zweier Zeiger `pt1 + pt2` ist dagegen sinnlos und verboten!)',
              ],
            },
          ],
        },
        {
          id: 'ch4-2-array-aequivalenz',
          heading: '2. Äquivalenz von Arrays und Zeigern',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der Name eines Arrays zerfällt in Ausdrücken zu einer Zeigerkonstante auf `&arr[0]`. Deshalb definiert C den Indexoperator `[]` direkt über Adressarithmetik:',
            },
            {
              type: 'table',
              title: 'Äquivalente Schreibweisen',
              headers: ['Indizierungs-Schreibweise', 'Zeiger-Schreibweise'],
              rows: [
                ['`arr[i]`', '`*(arr + i)`'],
                ['`&arr[i]`', '`arr + i`'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Array durchlaufen: Index vs. Adressarithmetik',
              code: `int lotto[] = { 5, 33, 12, 34, 2, 27 };

/* Variante 1: Indizierung */
for (int i = 0; i < 6; i++) {
    lotto[i] = 0;
}

/* Variante 2: Adressarithmetik */
for (int* pt = lotto; pt < lotto + 6; pt++) {
    *pt = 0;
}`,
            },
          ],
        },
        {
          id: 'ch4-2-bindungsstaerke',
          heading: '3. Bindungsstärke: *pt++ vs. (*pt)++',
          blocks: [
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Postfix-++ bindet stärker als *!',
              body: 'Weil Postfix-`++` höhere Operatorpriorität hat als `*`, bedeutet `*pt++` immer `*(pt++)`: Erst wird der Wert an der aktuellen Adresse gelesen, und danach wird der **Zeiger** um ein Element weitergeschoben. Willst du stattdessen den **Wert** erhöhen, auf den `pt` zeigt, musst du zwingend klammern: `(*pt)++`.',
              code: `char text[] = "ABCDE";
char* cp = text;

++*cp; /* Präfix ++ und * haben gleiche Priorität (rechts-nach-links): 'A' -> 'B' */
++cp;  /* Rückt den Zeiger auf 'B' (Index 1) vor */`,
            },
            {
              type: 'lab',
              labId: 'pointer-memory',
              initialTab: 'arithmetic',
              title: 'Adressarithmetik & p++ Schrittweite im Labor',
              intro:
                'Schalte zwischen `char*`, `int*` und `double*` um und beobachte bei `p++`, wie sich der Byte-Offset abhängig von `sizeof(T)` ändert.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'pt + n addiert intern n * sizeof(T) Bytes zur Speicheradresse.',
        'pt2 - pt1 liefert die Anzahl der Elemente zwischen zwei Zeigern gleichen Typs, nicht die Bytes.',
        'arr[i] ist exakt äquivalent zu *(arr + i), &arr[i] zu arr + i.',
        '*pt++ bewegt den Zeiger weiter (und liest den alten Wert); (*pt)++ erhöht den Zielwert.',
      ],
      relatedLessonIds: ['ch4-grundbegriffe', 'ch3-arrays', 'ch4-zeichenketten-zeiger'],
      quiz: [
        {
          id: 'q-ch4-2-step',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-adressarithmetik',
          type: 'single-choice',
          question:
            'Ein `int* p` (`sizeof(int) == 4`) zeigt auf Adresse `0x1000`. Welche Adresse ergibt `p + 3`?',
          options: ['0x1003', '0x100C (dezimal +12 Bytes)', '0x1018 (dezimal +24 Bytes)', '0x1004'],
          correctIndex: 1,
          explanation:
            'p + 3 verschiebt die Adresse um 3 * sizeof(int) = 3 * 4 = 12 Bytes. 12 in Hex ist 0xC, also 0x100C.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-2-diff',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-adressarithmetik',
          type: 'code-output',
          language: 'c',
          question: 'Welchen Wert gibt `printf` aus?',
          code: `double werte[5] = {1.0, 2.0, 3.0, 4.0, 5.0};
double* p1 = &werte[1];
double* p2 = &werte[4];
printf("%td\\n", p2 - p1);`,
          options: ['24', '3', '4', 'Compilerfehler: Zeiger kann man nicht subtrahieren'],
          correctIndex: 1,
          explanation:
            'Die Differenz zweier Zeiger vom selben Typ liefert die Anzahl der Elemente dazwischen (4 - 1 = 3), nicht die 24 Bytes.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-2-precedence',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-adressarithmetik',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt dieser Code?',
          code: `int a[] = {10, 20, 30};
int* p = a;
int x = *p++;
int y = (*p)++;
printf("%d %d %d\\n", x, y, a[1]);`,
          options: ['10 20 21', '11 20 20', '10 21 21', '20 20 21'],
          correctIndex: 0,
          explanation:
            '*p++ liest a[0] (10) in x und schiebt p danach auf a[1]. (*p)++ liest a[1] (20) in y und erhöht danach a[1] auf 21.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch4-zeichenketten-zeiger',
      chapterId: 'ch4-zeiger',
      number: '4.3',
      title: 'Zeichenketten: char[] vs. char*',
      subtitle: 'Speicherort (Stack vs. Read-Only-Segment), Veränderbarkeit und Teilstrings per Adressarithmetik',
      readingTimeMin: 6,
      tags: ['Strings', 'char[]', 'char*', 'String-Literal', 'Read-Only'],
      summary:
        'Obwohl beide mit %s ausgegeben werden können, unterscheiden sich char text[] = "Hallo"; und char* text = "Hallo"; fundamental: Das Array kopiert das Literal in beschreibbaren Speicher, während der Zeiger auf ein unveränderbares String-Literal im Read-Only-Segment verweist.',
      sections: [
        {
          id: 'ch4-3-vergleich',
          heading: '1. Gegenüberstellung: char[] vs. char*',
          blocks: [
            {
              type: 'code',
              language: 'c',
              title: 'Beide Schreibweisen im direkten Vergleich',
              code: `char text_array[] = "Hallo";   /* Variante 1: Array (beschreibbare Kopie) */
char* text_pointer = "Hallo";  /* Variante 2: Zeiger auf String-Literal */`,
            },
            {
              type: 'table',
              title: 'Speicherort und Veränderbarkeit',
              headers: ['Eigenschaft', '`char text[] = "Hallo";`', '`char* text = "Hallo";`'],
              rows: [
                ['**Bedeutung**', 'Eigenes `char`-Array mit Kopie des Textes', 'Zeigervariable auf ein konstantes String-Literal'],
                ['**Speicherort**', 'Stack (lokal) oder Data-Segment', 'Zeiger auf Stack; Literal im Read-Only-Segment'],
                ['**Variable umbiegbar?**', 'Nein (`text = ...` verboten, Zeigerkonstante)', 'Ja (`text = ...` erlaubt)'],
                ['**Zeichen veränderbar?**', 'Ja (`text[0] = \'h\';` erlaubt)', '**Nein!** `text[0] = \'h\';` → Undefined Behavior / Segfault!'],
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Schreibzugriff auf String-Literale = Segfault!',
              body: 'Ein String-Literal wie `"Hallo"` liegt meist in einem schreibgeschützten Speichersegment (Text-/Rodata-Segment). Änderst du über `char* p = "Hallo"; p[0] = \'h\';` ein Zeichen, stürzt das Programm typischerweise mit einem **Segmentation Fault** ab. Empfehlung: Für String-Literale immer `const char*` schreiben, damit der Compiler Schreibversuche sofort verhindert!',
            },
          ],
        },
        {
          id: 'ch4-3-praxis',
          heading: '2. Wann nutze ich was? Und Teilstrings gratis per Zeiger',
          blocks: [
            {
              type: 'bullets',
              title: 'Entscheidungsregel für die Praxis',
              items: [
                '**`char text[]` verwenden**, wenn der String-Inhalt bearbeitet oder als Eingabepuffer beschrieben werden soll (`strcpy`, `strcat`, `scanf`).',
                '**`const char* text` verwenden**, wenn der Zeiger flexibel auf verschiedene feste Texte zeigen oder ein String nur gelesen werden soll (z. B. Funktionsparameter).',
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Teilstring ohne Kopieren per Adressarithmetik',
              code: `char ort[] = "51469 Berg. Gladbach";
char* ortsname = &ort[6]; /* bzw. ort + 6 */

printf("Ohne PLZ: %s\\n", ortsname); /* Ausgabe: Berg. Gladbach */`,
              caption: 'ortsname zeigt einfach 6 Bytes weiter mitten in das bestehende char-Array.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'char s[] = "Hallo"; legt eine veränderbare Kopie an; s selbst kann aber nicht auf eine andere Adresse umgebogen werden.',
        'char* p = "Hallo"; lässt p auf ein unveränderbares Literal zeigen; p ist umbiegbar, aber *p = ... ist Undefined Behavior.',
        'Für reine Lese-Zeiger auf String-Literale empfiehlt sich const char*.',
        'Teilstrings ab Position k entstehen ohne Speicherallokation durch ort + k.',
      ],
      relatedLessonIds: ['ch3-zeichenketten', 'ch4-adressarithmetik', 'ch4-zeiger-auf-zeiger-const'],
      quiz: [
        {
          id: 'q-ch4-3-segfault',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeichenketten-zeiger',
          type: 'single-choice',
          question: 'Was passiert bei `char* p = "Hallo"; p[0] = \'B\';` auf einem typischen System?',
          options: [
            'p zeigt anschließend auf "Ballo".',
            'Undefined Behavior / meist Absturz (Segmentation Fault), weil ein String-Literal im Read-Only-Speicher liegt.',
            'Nur das erste Byte wird im Stack geändert.',
            'p wird automatisch in ein char[] umgewandelt.',
          ],
          correctIndex: 1,
          explanation:
            'String-Literale dürfen in C nicht verändert werden. Der Schreibversuch über p[0] verletzt meist den Schreibschutz des Speichersegments.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-3-reassign',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeichenketten-zeiger',
          type: 'single-choice',
          question: 'Welcher Ausdruck ist **nicht** erlaubt und führt zu einem Compilerfehler?',
          options: [
            'char a[] = "Hi"; a[0] = \'X\';',
            'char* p = "Hi"; p = "Bye";',
            'char a[] = "Hi"; a = "Bye";',
            'char a[] = "Hi"; char* p = a + 1;',
          ],
          correctIndex: 2,
          explanation:
            'Ein Array-Name (a) ist kein veränderbarer Lvalue — man kann ihm keine neue Adresse zuweisen (a = "Bye" ist verboten).',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-3-substring',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeichenketten-zeiger',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt `printf` aus?',
          code: `char datum[] = "2026-12-10";
char* monat_tag = datum + 5;
printf("%s\\n", monat_tag);`,
          options: ['12-10', '2026-', '5', '12'],
          correctIndex: 0,
          explanation:
            'datum + 5 zeigt auf das Zeichen an Index 5 (die 1 von "12-10"). printf("%s") gibt ab dort bis zum \\0 aus.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-dynamischer-speicher',
      chapterId: 'ch4-zeiger',
      number: '4.4',
      title: 'Dynamische Speicherverwaltung (Stack, Heap, malloc/free)',
      subtitle: 'Speicherbereiche eines Prozesses, malloc/free aus <stdlib.h> und typische Heap-Fehler',
      readingTimeMin: 9,
      tags: ['Heap', 'Stack', 'malloc', 'free', 'Memory Leak', 'Dangling Pointer'],
      summary:
        'Der Stack verwaltet lokale Variablen automatisch nur für die Dauer eines Funktionsaufrufs. Für Daten mit beliebiger Lebensdauer oder Laufzeitgröße fordert man Speicher mit malloc() auf dem Heap an und gibt ihn mit free() wieder frei — andernfalls drohen Memory Leaks, Dangling Pointer oder Double Free.',
      sections: [
        {
          id: 'ch4-4-speicherbereiche',
          heading: '1. Die vier Speicherbereiche eines C-Programms',
          blocks: [
            {
              type: 'table',
              title: 'Speicherarchitektur eines laufenden Prozesses',
              headers: ['Bereich', 'Inhalt', 'Verwaltung & Lebensdauer'],
              rows: [
                ['**Stack**', 'Lokale Variablen, Funktionsparameter, Rücksprungadressen', 'Automatisch (LIFO); nur während des Funktionsaufrufs gültig'],
                ['**Heap**', 'Dynamisch angeforderte Blöcke (`malloc` / `calloc`)', 'Manuell durch Programmierer (`free`); gültig bis zur Freigabe'],
                ['**Data / BSS**', 'Globale und `static` Variablen (initialisiert / genullt)', 'Automatisch; lebt während der gesamten Programmlaufzeit'],
                ['**Text / Code**', 'Maschinencode und String-Literale', 'Read-Only; gesamte Programmlaufzeit'],
              ],
            },
          ],
        },
        {
          id: 'ch4-4-malloc-free',
          heading: '2. malloc() und free() aus <stdlib.h>',
          blocks: [
            {
              type: 'paragraph',
              text: '`malloc(size_t bytes)` reserviert einen zusammenhängenden Block der Größe `bytes` auf dem Heap und liefert einen `void*` auf das erste Byte — oder `NULL`, falls nicht genug Speicher frei ist. Der Speicher ist **nicht initialisiert** (enthält zufällige Restwerte; Null-Initialisierung liefert `calloc(anzahl, sizeof(Typ))`).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Einzelnes Element und dynamisches Array sauber allokieren & freigeben',
              code: `#include <stdlib.h>

int main(void) {
    /* 1. Einzelner int auf dem Heap */
    int* ip = (int*) malloc(sizeof(int));
    if (ip == NULL) {
        return 1; /* Fehlerbehandlung: kein Speicher verfügbar */
    }
    *ip = 42;
    free(ip);
    ip = NULL; /* Best Practice gegen Dangling Pointer */

    /* 2. Dynamisches Array zur Laufzeit */
    int anzahl = 100;
    float* array = (float*) malloc(anzahl * sizeof(float));
    if (array == NULL) {
        return 1;
    }
    array[0] = 3.14f;
    *(array + 1) = 2.71f;

    free(array);
    array = NULL;
    return 0;
}`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'free(p) löscht nicht die Adresse in p!',
              body: '`free(ip)` meldet dem Heap-Manager lediglich, dass der Speicherblock wieder frei ist. Die alte Adresse steht weiterhin in `ip`! Ein Zugriff über `ip` danach ist **Use-After-Free** (Dangling Pointer). Setze den Zeiger deshalb direkt nach `free(ip)` auf `ip = NULL;`.',
            },
          ],
        },
        {
          id: 'ch4-4-fehler-und-lab',
          heading: '3. Die vier klassischen Heap-Fehler & Labor',
          blocks: [
            {
              type: 'bullets',
              title: 'Typische Speicherfehler in C',
              items: [
                '**Memory Leak (Speicherleck):** Speicher mit `malloc()` angefordert, aber `free()` vergessen (oder die letzte Adresse überschrieben, bevor freigegeben wurde).',
                '**Dangling Pointer / Use-After-Free:** Lesen oder Schreiben über einen Zeiger, dessen Zielblock bereits mit `free()` freigegeben wurde (oder auf eine verlassene lokale Stack-Variable zeigt).',
                '**Double Free:** Zweimal `free()` auf dieselbe Adresse aufrufen — zerstört meist die interne Heap-Verwaltung und führt zum Absturz (`free(NULL)` hingegen ist sicher und tut nichts!).',
                '**Buffer Overflow:** Über das Ende des allokierten Blocks (`anzahl * sizeof(Typ)`) hinausschreiben.',
              ],
            },
            {
              type: 'lab',
              labId: 'pointer-memory',
              initialTab: 'heap',
              title: 'Heap-Speicher-Simulator: Leaks, Dangling Pointer & Double Free',
              intro:
                'Allokiere Blöcke auf dem Heap, gib sie frei oder provoziere gezielt ein Memory Leak, einen Dangling Pointer oder ein Double Free.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Stack = automatisch & kurzlebig (Funktionsaufruf); Heap = manuell via malloc/free & funktionsübergreifend gültig.',
        'malloc(n * sizeof(Typ)) liefert uninitialisierten Speicher oder NULL — Rückgabe immer auf NULL prüfen.',
        'Nach free(p) sofort p = NULL setzen, um Dangling Pointer und Double Free zu vermeiden (free(NULL) ist ungefährlich).',
        'Memory Leak = Adresse verloren ohne free; Use-After-Free = Zugriff nach free.',
      ],
      relatedLessonIds: ['ch4-grundbegriffe', 'ch2-exceptions-fehlerbehandlung', 'ch7-einfuegen-aufgabe-8-1', 'ch8-speicher-ueberladen'],
      quiz: [
        {
          id: 'q-ch4-4-malloc-null',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-dynamischer-speicher',
          type: 'single-choice',
          question: 'Was gilt für den Speicherblock, den `int* p = malloc(10 * sizeof(int));` im Erfolgsfall liefert?',
          options: [
            'Alle 10 ints sind automatisch auf 0 initialisiert.',
            'Der Speicher ist uninitialisiert (enthält beliebige Restwerte) und muss vor dem Lesen beschrieben werden.',
            'Der Block wird am Ende der Funktion automatisch freigegeben.',
            'malloc wirft bei Speichermangel eine Exception.',
          ],
          correctIndex: 1,
          explanation:
            'malloc initialisiert den angeforderten Heap-Speicher nicht! Er lebt zudem über das Funktionsende hinaus, bis explizit free(p) aufgerufen wird.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-4-dangling',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-dynamischer-speicher',
          type: 'single-choice',
          question: 'Welcher Speicherfehler tritt in diesem Snippet auf?',
          code: `int* p = malloc(sizeof(int));
*p = 7;
free(p);
*p = 9;`,
          options: [
            'Memory Leak',
            'Use-After-Free / Dangling Pointer',
            'NullPointerException',
            'Stack Overflow',
          ],
          correctIndex: 1,
          explanation:
            'Nach free(p) ist der Speicher freigegeben, p zeigt aber noch auf die alte Adresse (Dangling Pointer). Der erneute Schreibzugriff *p = 9 ist ein Use-After-Free.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-4-leak',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-dynamischer-speicher',
          type: 'single-choice',
          question: 'Wodurch entsteht hier ein Memory Leak?',
          code: `int* p = malloc(100);
p = malloc(200);
free(p);`,
          options: [
            'free(p) darf auf 200 Bytes nicht angewendet werden.',
            'Durch p = malloc(200) wird die Adresse des ersten 100-Byte-Blocks überschrieben — er kann nie wieder freigegeben werden.',
            'malloc(100) ist nur für char erlaubt.',
            'Hier entsteht gar kein Memory Leak.',
          ],
          correctIndex: 1,
          explanation:
            'Bevor p auf den zweiten Block umgebogen wird, hätte der erste Block mit free(p) freigegeben werden müssen. So gehen die ersten 100 Bytes verloren.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch4-zeiger-auf-strukturen',
      chapterId: 'ch4-zeiger',
      number: '4.5',
      title: 'Zeiger auf Strukturen (->) & Vorwärtsdeklaration',
      subtitle: 'Pfeiloperator vs. (*pt).member, selbstreferenzierende Strukturen und zirkuläre Typen',
      readingTimeMin: 6,
      tags: ['Pfeiloperator', '->', 'Selbstreferenz', 'Vorwärtsdeklaration', 'Verkettete Liste'],
      summary:
        'Über einen Zeiger auf ein struct greift man bequem mit dem Pfeiloperator pt->member statt (*pt).member auf Felder zu. Zeiger auf den eigenen Strukturtyp ermöglichen verkettete Listen, Bäume und Graphen; gegenseitige Verweise zwischen zwei Structs löst man mit einer Vorwärtsdeklaration.',
      sections: [
        {
          id: 'ch4-5-pfeiloperator',
          heading: '1. Der Pfeiloperator ->',
          blocks: [
            {
              type: 'paragraph',
              text: 'Hält `pt` die Adresse eines `struct`, müsste man wegen der höheren Priorität des Punktes `.` eigentlich `(*pt).komponente` schreiben (`*pt.komponente` wäre falsch, weil es als `*(pt.komponente)` gelesen würde!). Deshalb bietet C den deutlich lesbareren **Pfeiloperator `->`**:',
            },
            {
              type: 'code',
              language: 'c',
              title: '(*pt).member vs. pt->member',
              code: `typedef struct {
    char name[41];
    int personalnummer;
    float gehalt;
} Angestellter;

Angestellter emp;
Angestellter* pt = &emp;

/* Beide Zeilen bedeuten exakt dasselbe: */
(*pt).personalnummer = 4711;
pt->personalnummer = 4711;  /* Bevorzugte C-Syntax */`,
            },
          ],
        },
        {
          id: 'ch4-5-selbstreferenz',
          heading: '2. Selbstreferenzierende Strukturen & verketteter Zugriff',
          blocks: [
            {
              type: 'paragraph',
              text: 'Indem eine Struktur einen **Zeiger** auf denselben Strukturtyp enthält, lassen sich Knoten beliebig zu verketteten Listen, Bäumen oder Graphen verknüpfen:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Selbstreferenzierende Struktur mit verkettetem ->-Zugriff',
              code: `struct angestellter {
    char name[41];
    struct angestellter* chef; /* Zeiger auf eine andere Instanz */
};
typedef struct angestellter Angestellter;

Angestellter majestix = { "Majestix", NULL };
Angestellter asterix  = { "Asterix", NULL };

asterix.chef = &majestix;
printf("Chef von Asterix: %s\\n", asterix.chef->name);`,
            },
          ],
        },
        {
          id: 'ch4-5-vorwaertsdeklaration',
          heading: '3. Zirkuläre Typen & Vorwärtsdeklaration',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wenn zwei Strukturen wechselseitig Zeiger aufeinander speichern (z. B. `struct knoten` und `struct kante` in einem Graphen), entsteht ein Henne-Ei-Problem: Welcher Typ steht zuerst? Die Lösung ist eine **Vorwärtsdeklaration (Forward Declaration)** wie `struct kante;`. Sie teilt dem Compiler vorab mit, dass es diesen Strukturtyp gibt — das genügt für jeden Zeiger `struct kante*`, weil alle Zeiger dieselbe bekannte Bytegröße haben.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Gegenseitige Verweise über Vorwärtsdeklaration lösen',
              code: `struct kante; /* Vorwärtsdeklaration: Typname ankündigen */

struct knoten {
    int nummer;
    struct kante* kanten;   /* Zeiger erlaubt, obwohl struct kante erst unten folgt */
};

struct kante {
    int gewicht;
    struct knoten *start, *ende;
};`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'pt->member ist exakt die Kurzform für (*pt).member (Klammern um *pt wären wegen Punkt-Priorität Pflicht).',
        'Selbstreferenzierende Strukturen (struct node* next;) bilden die Grundlage für Listen, Bäume und Graphen.',
        'Wechselseitige Zeiger zwischen zwei Structs löst man durch Vorwärtsdeklaration (struct kante;) vor der ersten Definition.',
      ],
      relatedLessonIds: ['ch3-structs', 'ch3-typedef-enums', 'ch4-dynamischer-speicher', 'ch7-grundlagen-graphmodell'],
      quiz: [
        {
          id: 'q-ch4-5-arrow-equiv',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-strukturen',
          type: 'single-choice',
          question: 'Welcher Ausdruck ist zur Schreibweise `p->wert` exakt äquivalent?',
          options: ['*p.wert', '(*p).wert', '&p.wert', '*(p.wert)'],
          correctIndex: 1,
          explanation:
            'Der Punkt-Operator (.) bindet stärker als *. Ohne Klammern würde *p.wert als *(p.wert) interpretiert und scheitern; richtig ist (*p).wert.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-5-forward',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-strukturen',
          type: 'single-choice',
          question:
            'Warum erlaubt C nach der Vorwärtsdeklaration `struct b;` zwar `struct b* ptr;` innerhalb von `struct a`, aber **nicht** einen direkten Member `struct b feld;`?',
          options: [
            'Weil Zeiger auf unbekannte Typen immer 8 Bytes (bzw. 4 Bytes) groß sind, während für ein direktes Feld die exakte Bytegröße von struct b bekannt sein muss.',
            'Weil struct-Namen mit einem Zeichen Abstand geschrieben werden müssen.',
            'Weil C nur maximal ein struct pro Datei erlaubt.',
            'Weil Vorwärtsdeklarationen nur für int-Typen gelten.',
          ],
          correctIndex: 0,
          explanation:
            'Für das Speicherlayout von struct a muss der Compiler die Größe jedes Members kennen. Bei einem Zeiger kennt er sie sofort (Zeigergröße); bei einem direkten Member bräuchte er die vollständige Definition von struct b.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-5-chain',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-strukturen',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt das Programm aus?',
          code: `struct node { int v; struct node* next; };
struct node n2 = { 99, NULL };
struct node n1 = { 10, &n2 };
struct node* head = &n1;
printf("%d\\n", head->next->v);`,
          options: ['10', '99', '0', 'Compilerfehler'],
          correctIndex: 1,
          explanation:
            'head zeigt auf n1; head->next ist &n2; head->next->v greift auf n2.v zu und gibt 99 aus.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch4-zeiger-auf-zeiger-const',
      chapterId: 'ch4-zeiger',
      number: '4.6',
      title: 'Zeiger auf Zeiger (**) & const-Regeln',
      subtitle: 'Mehrfache Indirektion (Pass-by-Reference für Zeiger) und die Rechts-nach-links-Leseregel für const',
      readingTimeMin: 7,
      tags: ['Doppelzeiger', 'const', 'Indirektion', 'Leseregel'],
      summary:
        'Ein Zeiger auf einen Zeiger (T**) ermöglicht es einer Funktion, die übergebene Zeigervariable beim Aufrufer selbst umzubiegen (z. B. den head-Zeiger einer Liste). Bei const-Zeigern entscheidet die Position von const relativ zum *, ob der Zielwert oder die Adresse schreibgeschützt ist.',
      sections: [
        {
          id: 'ch4-6-doppelzeiger',
          heading: '1. Zeiger auf Zeiger (**)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da ein Zeiger selbst eine Variable im Speicher ist, besitzt er ebenfalls eine Adresse — und auf diese Adresse kann ein **Zeiger auf Zeiger (`T**`)** verweisen (mehrfache Indirektion).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Zweifache Indirektion mit int**',
              code: `int i = 42;
int* pt = &i;     /* pt zeigt auf i */
int** ppt = &pt;  /* ppt zeigt auf die Zeigervariable pt */

printf("%d\\n", **ppt); /* Zweimal dereferenzieren -> gibt 42 aus */`,
            },
            {
              type: 'bullets',
              title: 'Typische Anwendungsfälle für **',
              items: [
                '**Zeiger-Argumente in Funktionen verändern:** Da C Call-by-Value nutzt, braucht eine Funktion `Knoten** head`, wenn sie den `head`-Zeiger des Aufrufers (z. B. beim Einfügen am Listenanfang) ändern soll.',
                '**Dynamische 2D-Arrays / String-Arrays:** Etwa `char** argv` in `main(int argc, char** argv)` oder dynamisch allokierte Matrizen `int** matrix`.',
              ],
            },
          ],
        },
        {
          id: 'ch4-6-const-regeln',
          heading: '2. const mit Zeigern: Die Rechts-nach-links-Leseregel',
          blocks: [
            {
              type: 'callout',
              variant: 'tip',
              title: 'Der Lese-Trick: Deklarationen von rechts nach links lesen!',
              body: 'Lies jede Zeigerdeklaration beginnend beim Variablennamen rückwärts bis zum Basistyp (`*` = "pointer to", `const` = "constant"). So siehst du sofort, ob `const` links vom `*` (schützt den **Wert**) oder rechts vom `*` (schützt die **Adresse im Zeiger**) steht!',
            },
            {
              type: 'table',
              title: 'Die drei const-Zeiger-Varianten im Überblick',
              headers: ['Deklaration', 'Bedeutung (rechts → links)', '`*pt = ...` (Wert ändern)', '`pt = ...` (Adresse ändern)'],
              rows: [
                ['`const int* pt` (oder `int const* pt`)', 'Zeiger auf konstantes `int`', '**Verboten**', '**Erlaubt**'],
                ['`int* const pt`', 'Konstanter Zeiger auf `int`', '**Erlaubt**', '**Verboten**'],
                ['`const int* const pt`', 'Konstanter Zeiger auf konstantes `int`', '**Verboten**', '**Verboten**'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Alle drei Varianten im Code',
              code: `int val = 10, val2 = 20;

const int* p1 = &val;        /* Wert geschützt, Adresse änderbar */
/* *p1 = 15;  FEHLER! */
p1 = &val2;                  /* OK */

int* const p2 = &val;        /* Adresse geschützt, Wert änderbar */
*p2 = 15;                    /* OK */
/* p2 = &val2; FEHLER! */

const int* const p3 = &val;  /* Weder *p3 = ... noch p3 = ... erlaubt */`,
            },
            {
              type: 'lab',
              labId: 'pointer-memory',
              initialTab: 'const-rules',
              title: 'const-Zeiger-Regeln interaktiv testen',
              intro:
                'Probiere im Labor aus, welche Zuweisungen (`*p = ...` vs. `p = ...`) der Compiler bei `const T*`, `T* const` und `const T* const` zulässt.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'T** speichert die Adresse einer Zeigervariablen; **ppt dereferenziert zweifach bis zum Zielwert.',
        'Doppelzeiger sind nötig, wenn eine Funktion einen Zeiger des Aufrufers (z. B. head einer Liste) neu setzen soll.',
        'const links vom * (const T* p) schützt den Zielwert; const rechts vom * (T* const p) fixiert die Adresse im Zeiger.',
        'const T* const p verhindert sowohl das Umbiegen des Zeigers als auch das Ändern des Ziels.',
      ],
      relatedLessonIds: ['ch4-grundbegriffe', 'ch4-zeichenketten-zeiger', 'ch5-parameter-stack-main', 'ch7-einfuegen-aufgabe-8-1'],
      quiz: [
        {
          id: 'q-ch4-6-const-ptr',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-zeiger-const',
          type: 'single-choice',
          question: 'Welche Aussage gilt für `int* const p = &x;`?',
          options: [
            'Weder *p noch p dürfen geändert werden.',
            '*p = 5; ist erlaubt, aber p = &y; ist ein Compilerfehler.',
            'p = &y; ist erlaubt, aber *p = 5; ist ein Compilerfehler.',
            'Die Syntax ist in C ungültig.',
          ],
          correctIndex: 1,
          explanation:
            'Von rechts nach links gelesen: "p is a const pointer to int". Der Zeiger p selbst ist konstant (keine neue Adresse), der Wert *p bleibt änderbar.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch4-6-ptr-to-const',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-zeiger-const',
          type: 'single-choice',
          question: 'Wie deklariert man einen Parameter `s`, über den eine Funktion einen String nur lesen darf, ihn aber innerhalb der Funktion umbiegen könnte?',
          options: ['char* const s', 'const char* s', 'const char* const s', 'char** s'],
          correctIndex: 1,
          explanation:
            'const char* s schützt die Zeichen (*s) vor Schreibzugriffen, erlaubt aber s++ bzw. s = ... auf der lokalen Zeigerkopie.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch4-6-double-ptr',
          chapterId: 'ch4-zeiger',
          lessonId: 'ch4-zeiger-auf-zeiger-const',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt dieses Programm?',
          code: `int a = 3, b = 8;
int* p = &a;
int** pp = &p;
*pp = &b;
**pp += 2;
printf("%d %d\\n", a, b);`,
          options: ['3 8', '5 8', '3 10', '5 10'],
          correctIndex: 2,
          explanation:
            '*pp greift auf p zu und biegt p auf &b um. Anschließend erhöht **pp (= *p = b) den Wert von b von 8 auf 10; a bleibt 3.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
