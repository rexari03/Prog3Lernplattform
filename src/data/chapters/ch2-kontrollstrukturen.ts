import { Chapter } from '../../types/course';

export const ch2Kontrollstrukturen: Chapter = {
  id: 'ch2-kontrollstrukturen',
  number: 2,
  title: 'Kontrollstrukturen in C',
  shortTitle: 'Kontrollstrukturen',
  subtitle: 'Blöcke & Shadowing, C-Wahrheitswerte, Kurzschlussauswertung, Schleifen & Fehlercodes',
  accentColor: '#0f9f6e',
  iconName: 'GitBranch',
  lectureRef: 'Vorlesung Kapitel 3 · Prof. Dr. Holger Peine',
  learningGoals: [
    'Gültigkeitsbereiche von Blöcken, den Unterschied zwischen C90 und C99+ sowie Variable Shadowing im Vergleich zu Java sicher einschätzen.',
    'Die numerische Wahrheitswert-Semantik in C (0 = false, alles ≠ 0 = true), <stdbool.h> und Kurzschlussauswertung (&&, ||) verstehen.',
    'Schleifen und Bedingungen (if/else, switch-Fallthrough, for in C90 vs. C99+) fehlerfrei einsetzen.',
    'Fehlerbehandlung ohne Exceptions über Rückgabewerte, NULL und errno umsetzen.',
  ],
  labId: 'control-flow',
  labTitle: 'Kontrollfluss & Short-Circuit-Labor',
  labDescription:
    'Untersuche Schritt für Schritt die Kurzschlussauswertung bei && und ||, fehlendes break in switch-Blöcken und klassische C-Wahrheitswert-Fallen wie if (x = 0).',
  lessons: [
    {
      id: 'ch2-bloecke-variablen',
      chapterId: 'ch2-kontrollstrukturen',
      number: '2.1',
      title: 'Blöcke & Variablen (C90 vs. C99+, Shadowing)',
      subtitle: 'Gültigkeitsbereiche, uninitialisierte Speicherwerte und Verdeckung in inneren Blöcken',
      readingTimeMin: 6,
      tags: ['Blöcke', 'C90', 'C99', 'Shadowing', 'Initialisierung'],
      summary:
        'Ein Block { ... } fasst Deklarationen und Anweisungen zu einem lokalen Gültigkeitsbereich zusammen. Anders als Java initialisiert C lokale Variablen nicht automatisch und erlaubt das Verdecken (Shadowing) äußerer Variablen in geschachtelten Blöcken.',
      sections: [
        {
          id: 'ch2-1-bloecke',
          heading: '1. Was ist ein Block und in welcher Reihenfolge wird deklariert?',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Block** wird in C durch geschweifte Klammern `{ ... }` begrenzt und bildet einen gemeinsamen Gültigkeitsbereich (Scope) für lokale Variablen. Ein historisch wichtiger Unterschied besteht zwischen dem alten Standard **C90** und modernem **C99+**.',
            },
            {
              type: 'comparison',
              leftTitle: 'Standard C90 (strikter Blockanfang)',
              leftCode: `/* C90: alle Variablen VOR der ersten Anweisung! */
int main(void) {
    int a = 6;
    int j;
    printf("%d\\n", a);
    j = 9;
    return 0;
}`,
              leftPoints: [
                'Alle Variablendefinitionen müssen zwingend **am Anfang des Blocks** vor jeder Anweisung stehen.',
                'Kompilieren mit `gcc -std=c90 -pedantic-errors` bricht sonst ab: `ISO C90 forbids mixed declarations and code`.',
              ],
              rightTitle: 'Standard C99+ (modernes C, wie Java)',
              rightCode: `/* C99+: Mischen von Deklarationen und Code erlaubt */
int main(void) {
    int a = 6;
    printf("%d\\n", a);
    int j = 9;  /* Erlaubt seit C99 */
    return 0;
}`,
              rightPoints: [
                'Ab **C99** dürfen Variablendefinitionen beliebig zwischen Anweisungen stehen — erst dort, wo sie benötigt werden.',
                'Empfohlener Stil mit `-std=c99` in Programmieren III.',
              ],
            },
          ],
        },
        {
          id: 'ch2-1-uninitialisiert',
          heading: '2. Gefahrenstelle: Uninitialisierte lokale Variablen',
          blocks: [
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Speicher-Müll (Garbage Values) statt 0!',
              body: 'Anders als Java-Objektattribute oder globale C-Variablen werden **lokale Variablen auf dem Stack in C nicht automatisch auf 0 gesetzt**. Sie enthalten den zufälligen Bit-Müll, der von vorherigen Funktionsaufrufen an dieser Speicheradresse übrig geblieben ist! Der Compiler warnt ohne `-Wall` oft nicht einmal davor.',
              code: `int x;            /* Enthält undefinierten Speicherinhalt, z. B. -1073741824 */
printf("%d", x);  /* Undefiniertes Verhalten! */`,
            },
          ],
        },
        {
          id: 'ch2-1-shadowing',
          heading: '3. Variable Shadowing (Verdeckung in inneren Blöcken)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Blöcke lassen sich beliebig ineinander schachteln. In C ist es ausdrücklich erlaubt, in einem inneren Block eine lokale Variable mit **exakt demselben Namen** wie in einem äußeren Block zu deklarieren. Diese innere Variable **verdeckt (shadows)** die äußere innerhalb des inneren Blocks.',
            },
            {
              type: 'callout',
              variant: 'comparison',
              title: 'Java vs. C beim Shadowing',
              body: 'In **Java** führt die erneute Deklaration einer gleichnamigen lokalen Variable in einem inneren Block zu einem **Compilerfehler**. In **C** ist genau das gültig — führt aber leicht zu schwer auffindbaren Logikfehlern, wenn man glaubt, die äußere Variable zu ändern.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Shadowing im verschachtelten Block',
              code: `#include <stdio.h>

int main(void) {
    int a = 0; /* Äußeres a */
    {
        int a = 1; /* Inneres a verdeckt äußeres a */
        printf("Wert der inneren Variablen: %d\\n", a); /* Gibt 1 aus */
    }
    printf("Wert der äußeren Variablen: %d\\n", a);     /* Gibt 0 aus */
    return 0;
}`,
              caption: 'Nach dem Verlassen des inneren Blocks existiert nur noch das äußere a mit dem unveränderten Wert 0.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Blöcke { ... } begrenzen Sichtbarkeit und Lebensdauer lokaler Variablen.',
        'C90 verlangt Variablendefinitionen am Blockanfang; ab C99 dürfen Deklarationen und Anweisungen gemischt werden.',
        'Lokale Variablen sind uninitialisiert (Garbage Values) — immer explizit initialisieren.',
        'Inneres Variable Shadowing ist in C erlaubt (anders als in Java), sollte aber zur Fehlervermeidung vermieden werden.',
      ],
      relatedLessonIds: ['ch2-boolesche-ausdruecke', 'ch2-schleifen-bedingungen', 'ch5-speicherklassen-sichtbarkeit'],
      quiz: [
        {
          id: 'q-ch2-1-shadowing',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-bloecke-variablen',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt dieses C-Programm?',
          code: `#include <stdio.h>

int main(void) {
    int a = 5;
    {
        int a = 12;
        a = a + 3;
        printf("%d ", a);
    }
    printf("%d\\n", a);
    return 0;
}`,
          options: ['15 15', '15 5', '5 15', 'Compilerfehler wegen doppelter Deklaration'],
          correctIndex: 1,
          explanation:
            'In C ist Shadowing erlaubt. Im inneren Block existiert ein eigenes a, das auf 12 gesetzt und auf 15 erhöht wird. Das äußere a bleibt unberührt bei 5.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch2-1-c90',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-bloecke-variablen',
          type: 'single-choice',
          question: 'Warum schlägt `int a = 1; printf("%d", a); int b = 2;` bei `gcc -std=c90 -pedantic-errors` fehl?',
          options: [
            'printf darf in C90 keine Variablen ausgeben.',
            'In C90 müssen alle Variablendefinitionen am Anfang eines Blocks vor der ersten Anweisung stehen.',
            'Variablen dürfen in C90 nicht bei der Deklaration initialisiert werden.',
            'int b = 2; benötigt <stdbool.h>.',
          ],
          correctIndex: 1,
          explanation:
            'C90 verbietet gemischte Deklarationen und Anweisungen ("forbids mixed declarations and code"). Erst C99 erlaubt Deklarationen an beliebiger Stelle im Block.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-1-uninit',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-bloecke-variablen',
          type: 'true-false',
          question: 'Eine lokale Variable `int count;` innerhalb von `main` wird in C automatisch mit `0` initialisiert.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch! Lokale Variablen (Speicherklasse auto auf dem Stack) bleiben uninitialisiert und enthalten zufälligen Speichermüll (Garbage Values).',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch2-boolesche-ausdruecke',
      chapterId: 'ch2-kontrollstrukturen',
      number: '2.2',
      title: 'Boolesche Ausdrücke, Wahrheitswerte & Short-Circuit',
      subtitle: '0 vs. ≠ 0, _Bool & <stdbool.h>, Kurzschlussauswertung und die Zuweisungs-Falle',
      readingTimeMin: 8,
      tags: ['Wahrheitswerte', '_Bool', 'stdbool.h', 'Short-Circuit', 'if (x = 0)'],
      summary:
        'Klassisches C kennt keinen echten boolean-Typ: 0 gilt als false, jeder Wert ungleich 0 als true. Ab C99 verbessert <stdbool.h> die Lesbarkeit, bietet aber keine strenge Typsicherheit wie Java. Gleichzeitig sind && und || kurzschließend (Short-Circuit Evaluation).',
      sections: [
        {
          id: 'ch2-2-wahrheitswerte',
          heading: '1. Die Repräsentation von Wahrheitswerten in C',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als Java besaß klassisches C (C90) überhaupt keinen eigenen Datentyp für Wahrheitswerte. Stattdessen wertet jede Bedingung (`if`, `while`, `for`, `?:`) beliebige numerische Ausdrücke — Ganzzahlen wie Gleitkommazahlen oder Zeiger — nach einer einfachen Regel aus:',
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Grundregel für Wahrheitswerte in C',
              body: 'Der Wert **`0`** (bzw. `0.0` oder `NULL`) entspricht **`false`**. **Jeder Wert ungleich `0`** (z. B. `1`, `-5`, `100`, `0.5`) entspricht **`true`**. Vergleichs- und logische Operatoren (`==`, `<`, `&&`, `||`, `!`) liefern selbst immer den `int`-Wert `1` (wahr) oder `0` (falsch).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Lesbarer Stil vs. implizite Zahl-Bedingung',
              code: `int a = 5;

/* Schlechter Stil: nutzt implizit aus, dass a != 0 als true gilt */
while (a) {
    a--;
}

/* Sauberer Stil: expliziter Vergleich */
while (a > 0) {
    a--;
}`,
            },
          ],
        },
        {
          id: 'ch2-2-stdbool',
          heading: '2. _Bool und <stdbool.h> ab C99',
          blocks: [
            {
              type: 'paragraph',
              text: 'Mit **C99** wurden der eingebaute Datentyp `_Bool` sowie der Standard-Header `<stdbool.h>` eingeführt. `_Bool` kann intern nur die Werte `0` oder `1` speichern: Jeder zugewiesene Wert ungleich `0` wird automatisch zu `1` normalisiert.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Definitionen in <stdbool.h>',
              code: `#include <stdbool.h>
/* <stdbool.h> definiert im Wesentlichen:
   #define bool _Bool
   #define true 1
   #define false 0
*/

bool aktiv = false;
aktiv = 5;  /* Erlaubt in C! Wird intern zu 1 (true) konvertiert */`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Eingeschränkte Typsicherheit gegenüber Java',
              body: 'Aus Rückwärtskompatibilität zu C90 bleibt `_Bool` ein ganzzahliger numerischer Typ. Anders als Javas `boolean` lehnt der C-Compiler Zuweisungen wie `bool b = 42;` nicht ab, sondern wandelt `42` stillschweigend in `1` um.',
            },
          ],
        },
        {
          id: 'ch2-2-short-circuit-und-falle',
          heading: '3. Kurzschlussauswertung (&&, ||) und die Zuweisungs-Falle',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die logischen Operatoren `&&` (UND) und `||` (ODER) werten ihre Operanden **streng von links nach rechts** aus und brechen ab (**Short-Circuit Evaluation**), sobald das Gesamtergebnis feststeht. Bei `a && b` wird `b` nicht mehr ausgewertet, wenn `a` falsch (`0`) ist; bei `a || b` wird `b` übersprungen, wenn `a` bereits wahr (`≠ 0`) ist. Das schützt z. B. vor Nullzeiger-Dereferenzierungen (`p != NULL && *p > 0`) oder Division durch Null.',
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klassische Klausurfalle: = statt == in Bedingungen!',
              body: 'In C ist eine Zuweisung `x = 0` ein **Ausdruck** mit dem zugewiesenen Wert (`0`). Deshalb kompiliert `if (x = 0)` fehlerfrei! Erst wird `x` auf `0` gesetzt, dann wertet `if (0)` die Bedingung als **falsch** aus — der `if`-Zweig wird nie betreten. Umgekehrt ist `if (x = 1)` **immer wahr**!',
              code: `int x = 5;
if (x = 0) {     /* Zuweisung statt == ! x wird 0, Bedingung ist false */
    printf("Nie ausgegeben\\n");
}`,
            },
          ],
        },
        {
          id: 'ch2-2-lab',
          heading: '4. Interaktives Labor: Short-Circuit & Wahrheitswerte',
          blocks: [
            {
              type: 'lab',
              labId: 'control-flow',
              initialTab: 'short-circuit',
              title: 'Kurzschlussauswertung und C-Wahrheitswerte durchsteppen',
              intro:
                'Teste Ausdrücke wie `p != NULL && *p > 0` oder `a == 0 || ++b > 0` im Stepper und vergleiche danach im Tab `truthiness`, wie sich `if (x = 0)` von `if (x == 0)` unterscheidet.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'In C gilt: 0 ist false, jeder Wert ungleich 0 (auch negative Zahlen) ist true.',
        'Seit C99 gibt es _Bool und <stdbool.h> (bool, true, false), allerdings bleibt _Bool intern ein Zahlentyp.',
        '&& und || nutzen Short-Circuit Evaluation: der rechte Operand wird nicht ausgewertet, wenn das Ergebnis links feststeht.',
        'if (x = 0) ist in C kein Syntaxfehler, sondern eine Zuweisung mit dem Ergebnis 0 (false).',
      ],
      relatedLessonIds: ['ch2-bloecke-variablen', 'ch2-schleifen-bedingungen', 'ch3-skalare-datentypen', 'ch8-sprachanderungen-typisierung'],
      quiz: [
        {
          id: 'q-ch2-2-truthiness',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-boolesche-ausdruecke',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt das folgende C-Fragment aus?',
          code: `int a = -3;
if (a) {
    printf("A");
} else {
    printf("B");
}`,
          options: ['A', 'B', 'Nichts', 'Compilerfehler wegen int in if'],
          correctIndex: 0,
          explanation:
            'In C gilt jeder Wert ungleich 0 als wahr — also auch negative Zahlen wie -3. Daher wird der if-Zweig ("A") ausgeführt.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-2-shortcircuit',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-boolesche-ausdruecke',
          type: 'code-output',
          language: 'c',
          question: 'Welche Werte haben `x` und `y` nach Ausführung dieser Zeilen?',
          code: `int x = 0;
int y = 5;
if (x != 0 && ++y > 5) {
    x = 10;
}`,
          options: ['x = 0, y = 5', 'x = 0, y = 6', 'x = 10, y = 6', 'x = 10, y = 5'],
          correctIndex: 0,
          explanation:
            'x != 0 ist falsch (0). Wegen der Kurzschlussauswertung von && wird ++y > 5 gar nicht mehr ausgewertet. y bleibt 5, x bleibt 0.',
          difficulty: 'klausur',
        },
        {
          id: 'q-ch2-2-assign-in-if',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-boolesche-ausdruecke',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt dieser Code aus?',
          code: `int x = 42;
if (x = 0) {
    printf("wahr %d", x);
} else {
    printf("falsch %d", x);
}`,
          options: ['wahr 42', 'falsch 42', 'falsch 0', 'Compilerfehler'],
          correctIndex: 2,
          explanation:
            'x = 0 weist x den Wert 0 zu und liefert als Ausdruckswert 0 zurück. 0 bedeutet false, also läuft der else-Zweig und gibt "falsch 0" aus.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch2-schleifen-bedingungen',
      chapterId: 'ch2-kontrollstrukturen',
      number: '2.3',
      title: 'Schleifen, Bedingungen & switch-Fallthrough',
      subtitle: 'if/else, switch ohne break, for-Schleifen in C90 vs. C99+, while und do-while',
      readingTimeMin: 6,
      tags: ['Schleifen', 'for', 'while', 'switch', 'Fallthrough', 'C90', 'C99'],
      summary:
        'Die Kontrollfluss-Syntax in C entspricht weitgehend Java (if/else, switch, for, while, do-while). Zentrale Stolpersteine sind fehlende break-Anweisungen in switch-Blöcken (Fallthrough) sowie die Deklaration von Laufvariablen in for-Schleifen unter C90 vs. C99+.',
      sections: [
        {
          id: 'ch2-3-uebersicht',
          heading: '1. Übersicht der Kontrollstrukturen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die syntaktischen Grundbausteine für Verzweigungen und Schleifen stimmen in C fast vollständig mit Java überein:',
            },
            {
              type: 'bullets',
              title: 'Verzweigungen & Schleifen in C',
              items: [
                '**Bedingte Anweisungen:** `if (bedingung) { ... } else { ... }` sowie `switch (ganzzahl_ausdruck) { case konstante: ... break; default: ... }`',
                '**Kopfgesteuerte Schleifen:** `for (initialisierung; bedingung; schritt) { ... }` und `while (bedingung) { ... }`',
                '**Fußgesteuerte Schleife:** `do { ... } while (bedingung);` (wird mindestens einmal durchlaufen; Semikolon am Ende nicht vergessen!)',
              ],
            },
          ],
        },
        {
          id: 'ch2-3-for-c90-c99',
          heading: '2. Hauptunterschied: for-Schleifen in C90 vs. C99+',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der wichtigste Unterschied zwischen älterem C90-Code und modernem C99+ liegt in der Frage, wo die Schleifenvariable deklariert werden darf.',
            },
            {
              type: 'comparison',
              leftTitle: 'C90: Laufvariable vor der Schleife',
              leftCode: `int i; /* Deklaration VOR der Schleife nötig */
for (i = 0; i < 10; i++) {
    printf("%d\\n", i);
}`,
              leftPoints: [
                'In C90 ist `for (int i = 0; ...)` ein **Syntaxfehler**.',
                'Die Variable `i` bleibt auch nach der Schleife im umgebenden Block sichtbar.',
              ],
              rightTitle: 'C99+: Deklaration direkt im for-Kopf',
              rightCode: `for (int i = 0; i < 10; i++) {
    printf("%d\\n", i);
}
/* i ist hier außerhalb nicht mehr gültig */`,
              rightPoints: [
                'Seit C99 darf `int i = 0` direkt im Kopf der `for`-Schleife stehen (wie in Java).',
                'Der Gültigkeitsbereich von `i` bleibt sauber auf die Schleife begrenzt.',
              ],
            },
          ],
        },
        {
          id: 'ch2-3-switch-fallthrough',
          heading: '3. switch-case und das Fallthrough-Verhalten',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein `switch`-Ausdruck wertet einen **ganzzahligen Ausdruck** (z. B. `int`, `char`, `enum`) aus und springt zur passenden `case`-Marke. Wichtig: `case`-Marken sind reine **Einsprungpunkte**! Fehlt am Ende eines Zweigs das `break;`, läuft die Ausführung nahtlos in alle nachfolgenden `case`-Zweige weiter (**Fallthrough**).',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Fehlendes break vs. bewusstes Gruppieren von case-Marken',
              code: `int tag = 2;
switch (tag) {
    case 1:
        printf("Montag\\n");
        /* FEHLENDES break -> läuft weiter in case 2! */
    case 2:
    case 3:
        printf("Werktag\\n");
        break;
    default:
        printf("Anderer Tag\\n");
        break;
}`,
            },
            {
              type: 'lab',
              labId: 'control-flow',
              initialTab: 'switch',
              title: 'switch-Fallthrough interaktiv nachvollziehen',
              intro:
                'Schalte `break` in den `case`-Zweigen ein und aus, um genau zu sehen, welche Anweisungen bei einem bestimmten Eingabewert durchlaufen werden.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'C nutzt dieselbe Syntax wie Java für if/else, switch, for, while und do-while.',
        'In C90 muss die Laufvariable vor der for-Schleife deklariert werden; seit C99 ist for (int i = 0; ...) erlaubt.',
        'switch-Marken sind nur Einsprungpunkte: Ohne break erfolgt Fallthrough in die folgenden case-Blöcke.',
      ],
      relatedLessonIds: ['ch2-bloecke-variablen', 'ch2-boolesche-ausdruecke', 'ch3-typedef-enums'],
      quiz: [
        {
          id: 'q-ch2-3-switch',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-schleifen-bedingungen',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt das folgende switch-Statement aus?',
          code: `int n = 2;
switch (n) {
    case 1: printf("1");
    case 2: printf("2");
    case 3: printf("3"); break;
    default: printf("D");
}`,
          options: ['2', '23', '23D', '123'],
          correctIndex: 1,
          explanation:
            'Der Einstieg erfolgt bei case 2 ("2"). Da kein break folgt, fällt die Ausführung in case 3 durch ("3"), wo das break den switch beendet.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-3-for-scope',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-schleifen-bedingungen',
          type: 'single-choice',
          question: 'Welche Aussage zur Deklaration `for (int i = 0; i < 5; i++)` in C ist richtig?',
          options: [
            'Sie ist in C90 und C99 gleichermaßen gültig.',
            'Sie ist erst ab C99 erlaubt und beschränkt den Scope von `i` auf die Schleife.',
            'Sie ist nur in C++ erlaubt, in C verboten.',
            '`i` bleibt auch in C99 nach der Schleife sichtbar.',
          ],
          correctIndex: 1,
          explanation:
            'C90 verlangt die Deklaration vor der Schleife. Seit C99 ist die Deklaration im for-Kopf gültig und i ist auf die Schleife begrenzt.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-3-dowhile',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-schleifen-bedingungen',
          type: 'code-output',
          language: 'c',
          question: 'Wie oft wird der Schleifenrumpf ausgeführt?',
          code: `int x = 10;
do {
    x++;
} while (x < 5);
printf("%d\\n", x);`,
          options: ['0-mal (Ausgabe 10)', '1-mal (Ausgabe 11)', 'Endlosschleife', 'Compilerfehler'],
          correctIndex: 1,
          explanation:
            'do-while ist fußgesteuert: Der Rumpf läuft mindestens einmal (x wird 11), erst danach wird (11 < 5) als false ausgewertet.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch2-exceptions-fehlerbehandlung',
      chapterId: 'ch2-kontrollstrukturen',
      number: '2.4',
      title: 'Exceptions & Fehlerbehandlung in C',
      subtitle: 'Warum es kein try/catch gibt und wie Rückgabewerte, NULL und errno Fehler melden',
      readingTimeMin: 6,
      tags: ['Fehlerbehandlung', 'Exceptions', 'NULL', 'errno', 'Rückgabewerte'],
      summary:
        'C kennt keine Exceptions (kein try, catch, throw oder finally). Stattdessen müssen Fehler explizit durch den Aufrufer über Funktionsrückgabewerte, NULL-Zeiger und die globale Fehlervariable errno (<errno.h>) geprüft werden.',
      sections: [
        {
          id: 'ch2-4-keine-exceptions',
          heading: '1. Gibt es Exceptions in C?',
          blocks: [
            {
              type: 'callout',
              variant: 'warning',
              title: 'Kein Exception-Mechanismus in C',
              body: 'In der Programmiersprache C existiert **kein Konzept für Exceptions** (`try`, `catch`, `throw`, `finally`). Ein Laufzeitfehler wie eine fehlgeschlagene Dateiöffnung oder ein Speicherengpass wirft keine Ausnahme — wird er nicht explizit geprüft, läuft das Programm mit ungültigen Daten weiter oder stürzt später ab.',
            },
          ],
        },
        {
          id: 'ch2-4-konzepte',
          heading: '2. Die drei Standard-Mechanismen zur Fehlerbehandlung',
          blocks: [
            {
              type: 'ordered',
              title: 'So werden Fehler in C gemeldet und abgefangen',
              items: [
                '**Status-Rückgabewerte:** Funktionen liefern spezielle Fehlercodes zurück — verbreitet ist `0` für Erfolg und `-1` (oder ein negativer Code) bei Fehlern (alternativ `EOF` bei Eingabefunktionen).',
                '**`NULL`-Zeiger bei Zeiger-Funktionen:** Funktionen, die einen Zeiger zurückgeben (z. B. `malloc()` oder `fopen()`), liefern im Fehlerfall `NULL`. Vor jeder Dereferenzierung muss auf `!= NULL` geprüft werden.',
                '**Globale Variable `errno` (`<errno.h>`):** Viele System- und Bibliotheksfunktionen setzen im Fehlerfall zusätzlich die globale Ganzzahl `errno`, die den genauen Fehlergrund (z. B. `ENOENT` = Datei nicht gefunden, `ENOMEM` = kein Speicher) codiert. Mit `perror("Kontext")` oder `strerror(errno)` lässt sich eine lesbare Meldung ausgeben.',
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Beispiel: Explizite Fehlerprüfung mit NULL und errno',
              code: `#include <stdio.h>
#include <errno.h>

int main(void) {
    FILE* fp = fopen("nicht_da.txt", "r");
    if (fp == NULL) {
        /* Fehlerfall explizit behandeln! */
        perror("Fehler beim Oeffnen");
        return 1; /* Fehlerstatus an Betriebssystem zurückgeben */
    }

    fclose(fp);
    return 0; /* 0 = Programm erfolgreich beendet */
}`,
            },
            {
              type: 'callout',
              variant: 'comparison',
              title: 'Java vs. C bei Fehlern',
              body: 'In **Java** zwingt dich das Typsystem bei checked Exceptions (`IOException`) oft zur Behandlung, oder ein Fehler wandert den Call-Stack nach oben. In **C** gibt es keinen automatischen Stack-Unwind: Wenn du den Rückgabewert einer Funktion ignorierst, merkst du den Fehler unter Umständen gar nicht — prüfe Rückgabewerte deshalb konsequent sofort nach dem Aufruf!',
            },
          ],
        },
      ],
      keyTakeaways: [
        'C besitzt keine Exceptions (kein try, catch, throw, finally).',
        'Fehler werden explizit über Status-Rückgabewerte (z. B. 0 vs. -1) oder NULL-Zeiger gemeldet.',
        'Die globale Variable errno (<errno.h>) speichert bei System-/Bibliotheksfunktionen den genauen Fehlercode.',
        'Rückgabewerte kritischer Funktionen (malloc, fopen, scanf) müssen immer direkt vom Aufrufer geprüft werden.',
      ],
      relatedLessonIds: ['ch2-boolesche-ausdruecke', 'ch4-dynamischer-speicher', 'ch6-dateizugriff'],
      quiz: [
        {
          id: 'q-ch2-4-exceptions',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-exceptions-fehlerbehandlung',
          type: 'true-false',
          question: 'In C99 lassen sich fehlgeschlagene Speicherreservierungen sauber mit `try { ... } catch (...)` abfangen.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'C kennt keine Exceptions (try/catch existiert erst in C++ bzw. Java). In C prüft man z. B. den Rückgabewert von malloc auf == NULL.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-4-errno',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-exceptions-fehlerbehandlung',
          type: 'single-choice',
          question: 'Welchem Zweck dient die Variable `errno` aus `<errno.h>`?',
          options: [
            'Sie zählt alle Syntaxfehler während der Kompilierung.',
            'Sie speichert einen Fehlercode, den System- und Bibliotheksfunktionen im Fehlerfall setzen, um die genaue Ursache zu beschreiben.',
            'Sie ersetzt die return-Anweisung in main().',
            'Sie erzwingt das automatische Beenden des Programms bei Fehlern.',
          ],
          correctIndex: 1,
          explanation:
            'errno wird von Funktionen der Standard-/Systembibliothek auf einen spezifischen Fehlercode gesetzt, nachdem ein Fehler (z. B. Rückgabe -1 oder NULL) aufgetreten ist.',
          difficulty: 'basis',
        },
        {
          id: 'q-ch2-4-return-code',
          chapterId: 'ch2-kontrollstrukturen',
          lessonId: 'ch2-exceptions-fehlerbehandlung',
          type: 'single-choice',
          question: 'Was gibt eine Zeiger-liefernde C-Standardfunktion wie `fopen` oder `malloc` typischerweise im Fehlerfall zurück?',
          options: ['-1', '0 (als NULL-Zeiger)', 'Sie wirft eine NullPointerException', 'Einen leeren String ""'],
          correctIndex: 1,
          explanation:
            'Funktionen mit Zeiger-Rückgabetyp signalisieren Fehler durch Rückgabe von NULL. Deshalb muss vor der Nutzung immer auf != NULL geprüft werden.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
