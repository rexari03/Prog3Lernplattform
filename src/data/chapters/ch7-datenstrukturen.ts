import { Chapter } from '../../types/course';

export const ch7Datenstrukturen: Chapter = {
  id: 'ch7-datenstrukturen',
  number: 7,
  title: 'Dynamische Datenstrukturen in C',
  shortTitle: 'Datenstrukturen',
  subtitle: 'Graphmodell, selbstreferenzierende Strukturen und einfach verkettete Listen',
  accentColor: '#059669',
  iconName: 'GitFork',
  lectureRef: 'Vorlesung 8: Dynamische Datenstrukturen in C',
  learningGoals: [
    'Dynamische Datenstrukturen als Graphen aus Knoten (struct) und Kanten (Zeiger) modellieren und selbstreferenzierende Strukturen definieren.',
    'Einfach verkettete Listen mit einem Laufzeiger ohne Verlust des Kopfzeigers durchlaufen und durchsuchen.',
    'Knoten am Kopf (mit knoten **), nach einem bestimmten Knoten (Aufgabe 8.1) sowie am Ende und sortiert korrekt einfügen — ohne Zyklen oder abgetrennte Listen.',
    'Die drei Zeigerfälle beim Entfernen von Knoten (Kopf, Mitte/Ende, leere Liste) und die Speicherinvariante („erst aushängen, dann free“) verstehen.',
  ],
  labId: 'linked-list',
  labTitle: 'Verkettete-Listen-Visualizer',
  labDescription:
    'Interaktive Heap-Knoten-Boxen für Suche, Einfügen (inkl. sortiertes Einfügen mit prev/curr), Entfernen und die Klausurfalle bei falscher Zeigerreihenfolge.',
  lessons: [
    {
      id: 'ch7-grundlagen-graphmodell',
      chapterId: 'ch7-datenstrukturen',
      number: '7.1',
      title: 'Grundlagen & Graphmodell',
      subtitle: 'Selbstreferenzierende Strukturen, Kopfzeiger, Heap-Allokation und Listeninvarianten',
      readingTimeMin: 9,
      tags: ['Datenstrukturen', 'Verkettete Liste', 'Graphmodell', 'malloc', 'struct'],
      summary:
        'Listen, Bäume und Hashtabellen lassen sich als Graphen aus struct-Knoten und Zeiger-Kanten darstellen. Eine selbstreferenzierende Struktur enthält einen Zeiger auf denselben Strukturtyp; eine leere Liste wird durch kopf == NULL markiert.',
      sections: [
        {
          id: 'das-graphmodell',
          heading: '1. Das Graphmodell dynamischer Datenstrukturen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Im Gegensatz zu Arrays mit fester Größe zur Compile-Zeit wachsen und schrumpfen dynamische Datenstrukturen zur Laufzeit. Konzeptionell bestehen Listen, Bäume und Graphen aus miteinander verknüpften `struct`-Objekten auf dem Heap:',
            },
            {
              type: 'table',
              title: 'Begriffe des Graphmodells in C',
              headers: ['Begriff', 'Bedeutung in C'],
              rows: [
                ['**Knoten**', '`struct` mit Nutzdaten und einer oder mehreren Zeigerkomponenten'],
                ['**Kante (Link)**', 'Zeiger von einem Knoten auf den nächsten (oder `NULL`)'],
                ['**Kopfzeiger (`kopf`)**', 'Einstiegszeiger auf den ersten Knoten der Liste'],
                ['**Listenende**', 'Knoten ohne Nachfolger; sein `next`-Zeiger ist `NULL`'],
              ],
            },
            {
              type: 'diagram',
              title: 'Aufbau einer einfach verketteten Liste',
              ascii: `kopf ──► [ wert: 7 | next ] ──► [ wert: 12 | next ] ──► [ wert: 19 | NULL ]`,
              caption: 'Jeder Knoten kennt nur seinen direkten Nachfolger; das letzte next zeigt auf NULL.',
            },
          ],
        },
        {
          id: 'knotentyp-und-allokation',
          heading: '2. Selbstreferenzierende Struktur definieren & Knoten anlegen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Innerhalb einer Strukturdeklaration ist der Tag-Name `struct knoten` bereits bekannt, bevor die geschweifte Klammer geschlossen wird. Daher darf die Struktur einen **Zeiger auf sich selbst** (aber niemals sich selbst direkt als Wert!) enthalten:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Definition des Knotentyps und leere Liste',
              code: `typedef struct knoten {
    int wert;
    struct knoten *next;
} knoten;

knoten *kopf = NULL; /* Leere Liste: noch kein erster Knoten */`,
            },
            {
              type: 'paragraph',
              text: 'Neue Knoten werden einzeln mit `malloc()` auf dem Heap erzeugt. Da `malloc` uninitialisierten Speicher liefert, müssen Nutzdaten und `next` vor dem Verknüpfen sauber gesetzt werden:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Knoten sicher anlegen und initialisieren',
              code: `#include <stdlib.h>

knoten *neu = malloc(sizeof *neu);
if (neu == NULL) {
    /* Speicheranforderung fehlgeschlagen */
} else {
    neu->wert = 42;
    neu->next = NULL;
}`,
              caption: '`sizeof *neu` passt die Bytegröße automatisch an den Zieltyp von `neu` an.',
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Speicherlebensdauer auf dem Heap',
              body: 'Ein mit `malloc()` angelegter Knoten bleibt bestehen, bis er explizit mit `free()` freigegeben wird. Wird ein Knoten ausgehängt ohne `free()`, entsteht ein Memory Leak; ein Zugriff nach `free()` erzeugt einen Dangling Pointer mit undefiniertem Verhalten.',
            },
          ],
        },
        {
          id: 'listeninvarianten',
          heading: '3. Zentrale Invarianten einer einfach verketteten Liste',
          blocks: [
            {
              type: 'bullets',
              title: 'Invarianten, die nach jeder Operation gelten müssen',
              items: [
                'Bei einer leeren Liste gilt `kopf == NULL`.',
                'Bei einer nicht-leeren Liste zeigt `kopf` auf den ersten gültigen Knoten.',
                'Jeder `next`-Zeiger zeigt entweder auf einen gültigen Folgeknoten oder auf `NULL`.',
                'Der `next`-Zeiger des letzten Knotens **muss** `NULL` sein (sonst drohen Endlosschleifen oder Abstürze).',
                'Ein neu erzeugter Einzelknoten ist vor dem Einfügen sauber abgetrennt (`neu->next == NULL`).',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Selbstreferenzierende Strukturen nutzen `struct knoten *next;` im Inneren — ein direktes `struct knoten next;` wäre unendlich groß und ungültig.',
        '`kopf == NULL` repräsentiert eine leere Liste; der letzte Knoten endet ebenfalls mit `next == NULL`.',
        'Jeder per `malloc` erzeugte Knoten muss auf `NULL` geprüft und vor dem Verknüpfen initialisiert werden.',
      ],
      relatedLessonIds: [
        'ch4-zeiger-auf-strukturen',
        'ch4-dynamischer-speicher',
        'ch7-durchlaufen-suchen',
      ],
      quiz: [
        {
          id: 'q7-1-1',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-grundlagen-graphmodell',
          type: 'single-choice',
          question: 'Warum schreibt man in `struct knoten` einen Zeiger `struct knoten *next;` und nicht `struct knoten next;`?',
          options: [
            'Weil `typedef` erst nach dem Semikolon gilt.',
            'Weil eine direkte Strukturkopie derselben Struktur rekursiv unendlich groß wäre; ein Zeiger hat hingegen feste Adressgröße.',
            'Weil `->` nur mit Zeigern funktioniert.',
            'Weil `struct`-Felder in C immer Zeiger sein müssen.',
          ],
          correctIndex: 1,
          explanation:
            'Würde `struct knoten` ein direktes Exemplar von `struct knoten` enthalten, könnte der Compiler keine endliche Größe bestimmen. Ein Zeiger `struct knoten *` hat immer eine bekannte, feste Größe.',
          difficulty: 'basis',
        },
        {
          id: 'q7-1-2',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-grundlagen-graphmodell',
          type: 'single-choice',
          question: 'Woran erkennt man bei einer einfach verketteten Liste das Ende der Liste?',
          options: [
            '`knoten->wert == 0`',
            '`knoten->next == kopf`',
            '`knoten->next == NULL`',
            '`sizeof(knoten) == 0`',
          ],
          correctIndex: 2,
          explanation:
            'Das `next`-Feld des letzten Knotens muss immer `NULL` sein. Bei einer leeren Liste ist bereits `kopf == NULL`.',
          difficulty: 'basis',
        },
        {
          id: 'q7-1-3',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-grundlagen-graphmodell',
          type: 'true-false',
          question: 'Nach `knoten *neu = malloc(sizeof *neu);` ist `neu->next` automatisch mit `NULL` vorbelegt.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. `malloc` initialisiert den reservierten Speicher nicht. `neu->wert` und `neu->next = NULL;` müssen explizit gesetzt werden.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch7-durchlaufen-suchen',
      chapterId: 'ch7-datenstrukturen',
      number: '7.2',
      title: 'Liste durchlaufen & Werte suchen',
      subtitle: 'Laufzeiger statt Kopfzeiger verändern, Short-Circuit bei && und O(n)-Komplexität',
      readingTimeMin: 8,
      tags: ['Traversierung', 'Suche', 'Laufzeiger', 'Short-Circuit', 'O(n)'],
      summary:
        'Zum Durchlaufen oder Durchsuchen einer Liste wandert ein eigener Laufzeiger von kopf über next = laufzeiger->next bis NULL. Die Bedingungsreihenfolge laufzeiger != NULL && laufzeiger->wert != gesucht verhindert NULL-Dereferenzierungen.',
      sections: [
        {
          id: 'liste-durchlaufen',
          heading: '1. Alle Listenelemente mit einem Laufzeiger ausgeben',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da der Kopfzeiger `kopf` beim Traversieren nicht verloren gehen darf, legt man zu Beginn einen separaten **Laufzeiger** `laufzeiger = kopf` an und rückt ihn in jedem Schleifendurchlauf über `laufzeiger = laufzeiger->next` weiter. Weil das Lesen die Knoten nicht verändert, verwendet man `const knoten *`:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Liste vollständig durchlaufen und ausgeben',
              code: `#include <stdio.h>

void durchlaufen(const knoten *kopf) {
    const knoten *laufzeiger = kopf;

    while (laufzeiger != NULL) {
        printf("%d ", laufzeiger->wert);
        laufzeiger = laufzeiger->next;
    }
    putchar('\\n');
}`,
              caption: 'Ist die Liste leer (kopf == NULL), wird der Schleifenrumpf nullmal durchlaufen.',
            },
          ],
        },
        {
          id: 'wert-suchen',
          heading: '2. Einen bestimmten Wert suchen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Suche verknüpft die Abbruchbedingung „Listenende erreicht“ (`laufzeiger != NULL`) per logischem UND (`&&`) mit dem Wertvergleich:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Suchen eines Knotens mit Short-Circuit-Schutz',
              code: `const knoten *suchen(const knoten *kopf, int gesuchter_wert) {
    const knoten *laufzeiger = kopf;

    while (laufzeiger != NULL &&
           laufzeiger->wert != gesuchter_wert) {
        laufzeiger = laufzeiger->next;
    }
    return laufzeiger;
}`,
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klausurfalle: Reihenfolge in && nicht vertauschen!',
              body: 'Nur weil `&&` in C per **Short-Circuit-Evaluation** von links nach rechts ausgewertet wird, wird `laufzeiger->wert` bei `laufzeiger == NULL` nicht mehr ausgewertet. Schreibt man versehentlich `laufzeiger->wert != gesucht && laufzeiger != NULL`, stürzt das Programm am Listenende oder bei leerer Liste ab!',
            },
            {
              type: 'table',
              title: 'Rückgabewerte von suchen()',
              headers: ['Rückgabe', 'Bedeutung'],
              rows: [
                ['Zeiger `!= NULL`', 'Erster Knoten mit `wert == gesuchter_wert` gefunden'],
                ['`NULL`', 'Wert nicht in der Liste enthalten oder Liste leer'],
              ],
            },
          ],
        },
        {
          id: 'komplexitaet',
          heading: '3. Laufzeit- und Speicherkomplexität',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als bei Arrays gibt es bei einfach verketteten Listen **keinen direkten Indexzugriff** (`liste[i]`). Um das `i`-te Element zu erreichen, müssen ausgehend von `kopf` alle `i` Vorgängerkanten durchlaufen werden.',
            },
            {
              type: 'bullets',
              title: 'Aufwand für Durchlauf und Suche bei n Knoten',
              items: [
                '**Zeitkomplexität:** Im ungünstigsten Fall (Wert steht ganz hinten oder fehlt) muss jeder Knoten besucht werden → **O(n)**.',
                '**Zusätzlicher Speicherbedarf:** Nur ein einziger Laufzeiger auf dem Stack → **O(1)**.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Verwende immer einen eigenen Laufzeiger statt `kopf` zu überschreiben; lesende Funktionen erhalten `const knoten *`.',
        'Bei `while (laufzeiger != NULL && laufzeiger->wert != gesucht)` schützt die Kurzschlussauswertung vor NULL-Dereferenzierung.',
        'Suche und Durchlauf benötigen O(n) Zeit und O(1) Zusatzspeicher, da kein wahlfreier Indexzugriff existiert.',
      ],
      relatedLessonIds: [
        'ch7-grundlagen-graphmodell',
        'ch7-einfuegen-aufgabe-8-1',
        'ch2-boolesche-ausdruecke',
        'ch4-adressarithmetik',
      ],
      quiz: [
        {
          id: 'q7-2-1',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-durchlaufen-suchen',
          type: 'single-choice',
          question: 'Was passiert, wenn in `suchen` die Schleifenbedingung `while (laufzeiger->wert != gesuchter_wert && laufzeiger != NULL)` geschrieben wird?',
          options: [
            'Kein Unterschied, `&&` ist kommutativ.',
            'Bei einer leeren Liste oder wenn der Wert fehlt, wird `NULL->wert` ausgewertet → undefiniertes Verhalten / Absturz.',
            'Die Schleife bricht bereits beim ersten Knoten ab.',
            'Der Compiler korrigiert die Reihenfolge automatisch.',
          ],
          correctIndex: 1,
          explanation:
            'C wertet `&&` von links nach rechts aus. Steht `laufzeiger->wert` links, wird beim Erreichen von `NULL` zuerst der Nullzeiger dereferenziert.',
          difficulty: 'klausur',
        },
        {
          id: 'q7-2-2',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-durchlaufen-suchen',
          type: 'single-choice',
          question: 'Welche Zeitkomplexität hat das Suchen nach einem Element in einer unsortierten einfach verketteten Liste mit `n` Knoten im Worst Case?',
          options: ['`O(1)`', '`O(log n)`', '`O(n)`', '`O(n^2)`'],
          correctIndex: 2,
          explanation:
            'Ohne Direktzugriff muss im schlechtesten Fall die gesamte Liste Knoten für Knoten bis zum Ende (`NULL`) durchlaufen werden: O(n).',
          difficulty: 'basis',
        },
        {
          id: 'q7-2-3',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-durchlaufen-suchen',
          type: 'true-false',
          question: 'Wenn man in `durchlaufen(const knoten *kopf)` direkt `kopf = kopf->next;` schreiben würde, wäre die Liste auch in `main` danach zerstört.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch — da `kopf` per Call-by-Value kopiert wurde, würde `main`s `kopf` unverändert bleiben. Trotzdem ist ein eigener `laufzeiger` sauberer Stil, weil man sonst innerhalb derselben Funktion den Listenanfang verliert.',
          difficulty: 'vertiefung',
        },
      ],
    },
    {
      id: 'ch7-einfuegen-aufgabe-8-1',
      chapterId: 'ch7-datenstrukturen',
      number: '7.3',
      title: 'Knoten einfügen & Aufgabe 8.1',
      subtitle: 'Einfügen am Kopf mit knoten **, Aufgabe 8.1 (einfuegen_nach), Ende & sortiertes Einfügen',
      readingTimeMin: 12,
      tags: ['Einfügen', 'Aufgabe 8.1', 'Doppelzeiger', 'Zeigerreihenfolge', 'Sortierte Liste'],
      summary:
        'Soll eine Funktion den Kopfzeiger der Liste ändern, benötigt sie einen Zeiger auf den Kopfzeiger (knoten **). Zudem entscheidet beim Umhängen der next-Zeiger die strikte Reihenfolge darüber, ob die Restliste erhalten bleibt oder abgetrennt wird.',
      labId: 'linked-list',
      sections: [
        {
          id: 'einfuegen-kopf-doppelzeiger',
          heading: '1. Einfügen am Kopf mit knoten **',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Einfügefunktionen übernehmen einen bereits per `malloc` angelegten und **abgetrennten** Knoten (`einzufueg`) und melden bei ungültigen `NULL`-Argumenten `-1`, bei Erfolg `0`. Da beim Einfügen am Kopf die Variable `kopf` des Aufrufers auf den neuen Knoten zeigen muss, erhält die Funktion deren Adresse (`knoten **kopfref`):',
            },
            {
              type: 'code',
              language: 'c',
              title: 'einfuegen_kopf mit Zeiger auf Zeiger',
              code: `int einfuegen_kopf(knoten **kopfref, knoten *einzufueg) {
    if (kopfref == NULL || einzufueg == NULL) {
        return -1;
    }

    einzufueg->next = *kopfref; /* 1. Erst auf bisherigen Kopf zeigen */
    *kopfref = einzufueg;       /* 2. Dann Kopfzeiger umsetzen */
    return 0;
}

/* Aufruf in main: */
knoten *kopf = NULL;
if (einfuegen_kopf(&kopf, neu) != 0) {
    /* Fehler behandeln; Aufrufer besitzt neu weiterhin */
}`,
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Klassische Klausurfalle: Falsche Reihenfolge beim Vorne-Einfügen!',
              body: 'Vertauscht man die beiden Zuweisungen (`*kopfref = einzufueg; einzufueg->next = *kopfref;`), zeigt `*kopfref` bereits auf `einzufueg`, bevor der alte Anfang gesichert wurde. Ergebnis: Die gesamte bisherige Liste wird **abgetrennt** (Memory Leak) und `einzufueg->next` zeigt auf **sich selbst** (Endlosschleife)!',
            },
            {
              type: 'lab',
              labId: 'linked-list',
              initialTab: 'wrong-order',
              title: 'Visualizer: Richtige vs. falsche Zeigerreihenfolge',
              intro:
                'Spiele Schritt für Schritt durch, wie die falsche Reihenfolge (`head = neu; neu->next = head;`) den Rest der Liste verliert und eine Selbstreferenz erzeugt.',
            },
          ],
        },
        {
          id: 'aufgabe-8-1-einfuegen-nach',
          heading: '2. Aufgabe 8.1: Einfügen nach einem gegebenen Knoten',
          blocks: [
            {
              type: 'paragraph',
              text: '**Aufgabenstellung (Aufgabe 8.1):** Schreibe eine Funktion `einfuegen_nach(nachdiesem, einzufueg)`, sodass der neue Knoten `einzufueg` direkt hinter dem bestehenden Knoten `nachdiesem` in die Liste eingehängt wird. Bei Erfolg soll `0`, im Fehlerfall `-1` zurückgegeben werden.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Lösung zu Aufgabe 8.1',
              code: `int einfuegen_nach(knoten *nachdiesem, knoten *einzufueg) {
    if (nachdiesem == NULL || einzufueg == NULL) {
        return -1;
    }

    einzufueg->next = nachdiesem->next; /* Restliste sichern */
    nachdiesem->next = einzufueg;       /* Neuen Knoten einhängen */
    return 0;
}`,
            },
            {
              type: 'table',
              title: 'Fehlerfälle bei einfuegen_nach',
              headers: ['Fehlerfall', 'Verhalten'],
              rows: [
                ['`nachdiesem == NULL`', 'Rückgabe `-1`; keine Dereferenzierung, Liste bleibt unverändert.'],
                ['`einzufueg == NULL`', 'Rückgabe `-1`; Liste bleibt unverändert.'],
                ['`einzufueg` ist nicht abgetrennt', 'Vorbedingung verletzt — bestehende Verknüpfungen können verloren gehen oder Zyklen entstehen.'],
              ],
            },
          ],
        },
        {
          id: 'einfuegen-ende-und-sortiert',
          heading: '3. Einfügen am Ende & sortiertes Einfügen mit prev/curr',
          blocks: [
            {
              type: 'paragraph',
              text: 'Auch beim Einfügen am Listenende benötigt die Funktion `knoten **kopfref`, weil bei einer ursprünglich leeren Liste (`*kopfref == NULL`) der Kopfzeiger aktualisiert werden muss. Ist die Liste nicht leer, läuft man bis zum letzten Knoten (`letzter->next == NULL`):',
            },
            {
              type: 'code',
              language: 'c',
              title: 'einfuegen_ende',
              code: `int einfuegen_ende(knoten **kopfref, knoten *einzufueg) {
    if (kopfref == NULL || einzufueg == NULL) {
        return -1;
    }

    einzufueg->next = NULL;
    if (*kopfref == NULL) {
        *kopfref = einzufueg;
        return 0;
    }

    knoten *letzter = *kopfref;
    while (letzter->next != NULL) {
        letzter = letzter->next;
    }
    letzter->next = einzufueg;
    return 0;
}`,
            },
            {
              type: 'paragraph',
              text: 'Soll ein neuer Knoten **aufsteigend sortiert** eingefügt werden, sucht man die richtige Position mit einem Zeigerpaar `prev` (Vorgänger) und `curr` (aktueller Knoten): Solange `curr != NULL && curr->wert < einzufueg->wert`, rücken beide vor (`prev = curr; curr = curr->next;`). Ist `prev == NULL`, erfolgt das Einfügen am Kopf; andernfalls hinter `prev` mittels `einzufueg->next = curr; prev->next = einzufueg;`.',
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Ownership bei Fehlern nicht verwechseln',
              body: 'Schlägt eine Einfügefunktion (`-1`) nach einem erfolgreichen `malloc` fehl, gehört der Knoten weiterhin dem Aufrufer — dieser muss ihn bei Nichtverwendung mit `free()` freigeben. Bei Erfolg (`0`) gehört der Knoten der Liste.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Soll eine Funktion `kopf` beim Aufrufer ändern können, muss `knoten **kopfref` mit `&kopf` übergeben werden.',
        'Beim Einhängen immer **zuerst** den neuen `next`-Zeiger auf die Restliste setzen, **danach** den Vorgänger bzw. Kopf umhängen.',
        'Aufgabe 8.1 (`einfuegen_nach`) prüft auf `NULL`, sichert `einzufueg->next = nachdiesem->next` und setzt dann `nachdiesem->next = einzufueg`.',
        'Sortiertes Einfügen kombiniert die Suche über `prev`/`curr` mit dem Kopf-Fall (`prev == NULL`) oder Nachfolger-Fall.',
      ],
      relatedLessonIds: [
        'ch4-zeiger-auf-zeiger-const',
        'ch7-durchlaufen-suchen',
        'ch7-entfernen-knoten',
      ],
      quiz: [
        {
          id: 'q7-3-1',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-einfuegen-aufgabe-8-1',
          type: 'single-choice',
          question: 'Warum benötigt `einfuegen_ende(knoten **kopfref, knoten *einzufueg)` einen Doppelzeiger `knoten **`?',
          options: [
            'Weil am Ende der Liste zwei Knoten auf einmal angehängt werden.',
            'Weil auch beim Einfügen am Ende der Kopfzeiger geändert werden muss, falls die Liste vorher leer (`*kopfref == NULL`) war.',
            'Weil `while (letzter->next != NULL)` sonst nicht kompiliert.',
            'Weil `einzufueg` in C++ sonst kopiert wird.',
          ],
          correctIndex: 1,
          explanation:
            'Ist die Liste zu Beginn leer (`*kopfref == NULL`), wird der neue Knoten gleichzeitig zum ersten Knoten der Liste. Dafür muss die Funktion `kopf` beim Aufrufer verändern können.',
          difficulty: 'klausur',
        },
        {
          id: 'q7-3-2',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-einfuegen-aufgabe-8-1',
          type: 'single-choice',
          question: 'Was passiert bei `nachdiesem->next = einzufueg; einzufueg->next = nachdiesem->next;`?',
          options: [
            'Der Knoten wird sauber hinter `nachdiesem` eingefügt.',
            'Die bisherige Restliste nach `nachdiesem` geht verloren und `einzufueg->next` zeigt auf `einzufueg` selbst (Zyklus).',
            'Der neue Knoten wird vor `nachdiesem` eingefügt.',
            'Es gibt einen Kompilierfehler.',
          ],
          correctIndex: 1,
          explanation:
            'Durch die erste Zuweisung wird der Zeiger auf die ursprüngliche Restliste überschrieben. Die zweite Zuweisung liest den bereits überschriebenen Wert (`einzufueg`) und erzeugt eine Selbstschleife.',
          difficulty: 'klausur',
        },
        {
          id: 'q7-3-3',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-einfuegen-aufgabe-8-1',
          type: 'single-choice',
          question: 'Was muss mit einem neu allokierten Knoten `neu` geschehen, wenn `einfuegen_nach(NULL, neu)` den Fehlercode `-1` zurückgibt?',
          options: [
            'Er wird automatisch von `einfuegen_nach` mit `free(neu)` freigegeben.',
            'Er bleibt im Besitz des Aufrufers und muss dort ggf. mit `free(neu)` freigegeben werden, um ein Memory Leak zu vermeiden.',
            'Er wurde bereits am Listenende angehängt.',
            'Man muss ihn nicht freigeben, da er auf dem Stack liegt.',
          ],
          correctIndex: 1,
          explanation:
            'Schlägt das Einfügen fehl (`-1`), übernimmt die Liste den Knoten nicht. Der Aufrufer bleibt Eigentümer und ist für `free(neu)` verantwortlich.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch7-entfernen-knoten',
      chapterId: 'ch7-datenstrukturen',
      number: '7.4',
      title: 'Entfernen von Knoten — Zeigerfälle & Invarianten',
      subtitle: 'Kopf vs. Vorgänger umhängen, Randfälle und die goldene Reihenfolge vor free()',
      readingTimeMin: 7,
      tags: ['Entfernen', 'free', 'Vorgänger', 'Invarianten', 'Memory Leak'],
      summary:
        'Das Entfernen eines Knotens wird in Vorlesung 8 als weiterführende Leseaufgabe behandelt. Zentral sind die drei Zeigerfälle (Kopf, innerer/letzter Knoten, nicht gefunden) sowie die Regel: erst aus der Kette aushängen, dann free() aufrufen.',
      labId: 'linked-list',
      sections: [
        {
          id: 'zeigerfaelle-beim-entfernen',
          heading: '1. Die drei Zeigerfälle beim Entfernen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Beim Entfernen eines Knotens darf die Verkettung der übrigen Elemente nicht abreißen. Da jeder Knoten nur einen `next`-Zeiger auf seinen **Nachfolger** kennt (nicht auf seinen Vorgänger), unterscheidet man je nach Position des Zielknotens drei Fälle:',
            },
            {
              type: 'table',
              title: 'Fallunterscheidung beim Entfernen eines Knotens',
              headers: ['Position des Knotens', 'Erforderliche Zeigeranpassung'],
              rows: [
                ['**Kopf der Liste**', 'Es gibt keinen Vorgängerknoten: Der Kopfzeiger (`*kopfref`) muss auf `ziel->next` weiterrücken (deshalb `knoten **` als Parameter).'],
                ['**Mitte oder Ende**', 'Der Vorgängerknoten `prev` muss am entfernten Knoten vorbeizeigen: `prev->next = ziel->next`. Beim letzten Knoten wird `prev->next` dadurch automatisch `NULL`.'],
                ['**Nicht gefunden / leere Liste**', 'Kein Knoten wird verändert; kein `NULL`-Zeiger darf dereferenziert werden.'],
              ],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Einordnung zur Vorlesungs-Leseaufgabe',
              body: 'In den Folien zu Vorlesung 8 wird das Entfernen von Knoten nicht vollständig ausimplementiert, sondern als ergänzende Leseaufgabe fortgeführt. Die konkrete Funktionssignatur und Fehlerbehandlung ergeben sich aus der jeweiligen Aufgabenstellung — die hier genannten Zeiger- und Speicherinvarianten gelten jedoch universell.',
            },
          ],
        },
        {
          id: 'erst-aushaengen-dann-free',
          heading: '2. Speicherinvariante: Erst aushängen, dann freigeben',
          blocks: [
            {
              type: 'paragraph',
              text: 'Wurden die Knoten dynamisch mit `malloc()` erzeugt, reicht das Umhängen von `prev->next` bzw. `*kopfref` nicht aus — der Knoten bliebe sonst unerreichbar im Heap liegen (Memory Leak). Entscheidend ist jedoch die **Reihenfolge**:',
            },
            {
              type: 'ordered',
              title: 'Sicheres Entfernen und Freigeben',
              items: [
                'Position des zu entfernenden Knotens `curr` (und seines Vorgängers `prev`) bestimmen.',
                'Verbindung aus der Liste aushängen (`*kopfref = curr->next` oder `prev->next = curr->next`), **solange `curr->next` noch gültig gelesen werden kann**.',
                'Erst danach `free(curr);` aufrufen — nach `free(curr)` darf `curr->next` unter keinen Umständen mehr gelesen werden (Use-after-free).',
              ],
            },
            {
              type: 'lab',
              labId: 'linked-list',
              initialTab: 'operations',
              title: 'Interaktives Listen-Labor: Suchen, sortiert Einfügen & Entfernen',
              intro:
                'Teste alle Operationen visuell an echten Heap-Boxen: Füge sortiert ein (Aufgabe 8.1 / prev-curr), suche Werte und entferne Knoten am Anfang, in der Mitte oder am Ende.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Beim Entfernen sind drei Fälle sauber zu trennen: Kopf entfernen (`*kopfref` umsetzen), Mitte/Ende entfernen (`prev->next` vorbeiführen) und nicht gefunden/leer.',
        'Weil einfach verkettete Listen nur vorwärts verlinkt sind, muss beim Durchsuchen immer ein Vorgängerzeiger `prev` mitgeführt werden.',
        'Goldene Reihenfolge: Immer erst `next` umhängen, danach `free(curr)` aufrufen — niemals auf ein bereits freigegebenes `curr->next` zugreifen.',
      ],
      relatedLessonIds: [
        'ch7-einfuegen-aufgabe-8-1',
        'ch7-grundlagen-graphmodell',
        'ch4-dynamischer-speicher',
      ],
      quiz: [
        {
          id: 'q7-4-1',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-entfernen-knoten',
          type: 'single-choice',
          question: 'Warum ist `free(curr); prev->next = curr->next;` ein schwerer Programmfehler?',
          options: [
            '`prev->next` darf nach `free()` nicht mehr geschrieben werden.',
            'Nach `free(curr)` ist der Speicher von `curr` freigegeben; das Lesen von `curr->next` ist ein Use-after-free mit undefiniertem Verhalten.',
            '`free()` löscht automatisch die gesamte restliche Liste ab `curr`.',
            'Weil `prev` ebenfalls freigegeben wurde.',
          ],
          correctIndex: 1,
          explanation:
            'Sobald `free(curr)` aufgerufen wurde, gehört der Speicherbereich dem System zurück und darf nicht mehr über `curr->next` dereferenziert werden. Man muss den Knoten immer zuerst aushängen und erst danach `free(curr)` ausführen.',
          difficulty: 'klausur',
        },
        {
          id: 'q7-4-2',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-entfernen-knoten',
          type: 'single-choice',
          question: 'Warum benötigt eine Funktion zum Entfernen beliebiger Knoten in einer einfach verketteten Liste zusätzlich zum Suchzeiger einen Vorgängerzeiger `prev`?',
          options: [
            'Weil `struct knoten` keinen `prev`-Zeiger zurück auf den Vorgänger besitzt und dessen `next`-Feld angepasst werden muss.',
            'Weil man sonst nicht prüfen kann, ob die Liste leer ist.',
            'Weil `free()` zwei Zeiger als Argumente erwartet.',
            'Um den Kopfzeiger doppelt zu speichern.',
          ],
          correctIndex: 0,
          explanation:
            'In einer einfach verketteten Liste gibt es nur Vorwärtszeiger (`next`). Um am Zielknoten `curr` vorbeizuzeigen, muss `prev->next = curr->next` geändert werden.',
          difficulty: 'basis',
        },
        {
          id: 'q7-4-3',
          chapterId: 'ch7-datenstrukturen',
          lessonId: 'ch7-entfernen-knoten',
          type: 'true-false',
          question: 'Wenn der letzte Knoten einer einfach verketteten Liste entfernt wird, muss `prev->next` explizit auf den vorletzten Knoten zurückgesetzt werden.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 1,
          explanation:
            'Falsch. Da `curr` der letzte Knoten ist, gilt `curr->next == NULL`. Mit `prev->next = curr->next;` wird `prev->next` automatisch korrekt auf `NULL` gesetzt.',
          difficulty: 'klausur',
        },
      ],
    },
  ],
};
