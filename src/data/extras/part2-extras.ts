import {
  ExerciseItem,
  Flashcard,
  GlossaryEntry,
  LearningPath,
} from '../../types/course';

export const part2Exercises: ExerciseItem[] = [
  {
    id: 'ex-u5-1',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 1',
    title: 'Grundlagen zu struct und Zeigern',
    chapterId: 'ch4-zeiger',
    difficulty: 'basis',
    prompt:
      'Erstelle eine Struktur `struct punkt` mit `char label[20]`, `int x` und `int y`. Lege eine direkte Variable `p1` per Initialisierungsliste an und gib sie über den Punkt-Operator `.` aus. Reserviere anschließend einen zweiten Punkt `p2` dynamisch mit `malloc`, fülle die Felder sicher (`snprintf` + Pfeil-Operator `->`), gib `p2` aus und räume den Heap-Speicher mit `free(p2)` und `p2 = NULL` sauber auf.',
    starterCode: `#include <stdio.h>
#include <stdlib.h>

struct punkt {
    char label[20];
    int x;
    int y;
};

int main(void) {
    /* TODO: p1 direkt anlegen und ausgeben */
    /* TODO: p2 mit malloc anlegen, befüllen, ausgeben und freigeben */
    return 0;
}`,
    hints: [
      'Direkte Strukturvariablen werden mit `struct punkt p1 = {"Start", 2, 5};` initialisiert; der Feldzugriff erfolgt über `p1.label`.',
      'Prüfe nach `struct punkt *p2 = malloc(sizeof(struct punkt));` zwingend auf `p2 == NULL`.',
      'Beschreibe das `char`-Array in `p2` sicher über `snprintf(p2->label, sizeof(p2->label), "Ziel");` und setze nach `free(p2);` den Zeiger auf `NULL`.',
    ],
    solutionCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct punkt {
    char label[20];
    int x;
    int y;
};

int main(void) {
    struct punkt p1 = {"Start", 2, 5};
    printf("%s: (%d, %d)\\n", p1.label, p1.x, p1.y);

    struct punkt *p2 = malloc(sizeof(struct punkt));
    if (p2 == NULL) {
        return 1;
    }

    snprintf(p2->label, sizeof(p2->label), "Ziel");
    p2->x = 10;
    p2->y = 20;
    printf("%s: (%d, %d)\\n", p2->label, p2->x, p2->y);

    free(p2);
    p2 = NULL;

    return 0;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'Der Punkt-Operator `.` greift auf Felder einer direkten Strukturvariable (`p1.x`) zu, der Pfeil-Operator `->` dereferenziert zuerst einen Strukturzeiger (`p2->x` entspricht `(*p2).x`).',
      '`snprintf(p2->label, sizeof(p2->label), "Ziel")` verhindert Pufferüberläufe und garantiert die Nullterminierung.',
      'Nach `free(p2)` verhindert `p2 = NULL;`, dass versehentlich ein Dangling Pointer weiterverwendet wird.',
    ],
  },
  {
    id: 'ex-u5-2',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 2',
    title: 'Dynamisches Array aus Strukturzeigern & stdin-Puffer',
    chapterId: 'ch6-ein-ausgabe',
    difficulty: 'klausur',
    prompt:
      'Verwalte bis zu 10 Datensätze vom Typ `angestellter` (`name[41]`, `personalnummer`, `gehalt`) über ein Array `angestellter *array[10]`, das mit `NULL` vorinitialisiert wird. Der Nutzer wählt wiederholt einen Index (`0..9`, `-1` zum Beenden): Ist `array[index] == NULL`, wird per `malloc` ein neuer Eintrag eingelesen; ist der Platz belegt, wird er per `free` gelöscht und auf `NULL` zurückgesetzt. Leere nach jedem `scanf` den Eingabepuffer mit `puffer_leeren()`, damit `scanf("%40[^\\n]", neu->name)` nicht durch ein liegengelassenes `\\n` abbricht.',
    starterCode: `#include <stdio.h>
#include <stdlib.h>

#define NAME_LEN 40
#define ARRAY_GROESSE 10

typedef struct {
    char name[NAME_LEN + 1];
    int personalnummer;
    float gehalt;
} angestellter;

/* TODO: static void puffer_leeren(void) */
/* TODO: static void alle_ausgeben(angestellter *array[], int groesse) */

int main(void) {
    angestellter *array[ARRAY_GROESSE];
    /* TODO: Initialisierung, Eingabeschleife, malloc/free und abschließendes Aufräumen */
    return 0;
}`,
    hints: [
      '`puffer_leeren()` liest in einer `do { c = getchar(); } while (c != \'\\n\' && c != EOF);`-Schleife alle Restzeichen bis zum Zeilenumbruch.',
      'Initialisiere alle Elemente von `array` vor der Schleife mit `NULL`, um freie Plätze eindeutig von belegten unterscheiden zu können.',
      'Vergiss nicht, am Programmende in einer Schleife über `array` alle noch belegten Einträge mit `free(array[i])` freizugeben (`free(NULL)` ist in C sicher und tut nichts).',
    ],
    solutionCode: `#include <stdio.h>
#include <stdlib.h>

#define NAME_LEN 40
#define ARRAY_GROESSE 10

typedef struct {
    char name[NAME_LEN + 1];
    int personalnummer;
    float gehalt;
} angestellter;

static void puffer_leeren(void) {
    int c;
    do {
        c = getchar();
    } while (c != '\\n' && c != EOF);
}

static void alle_ausgeben(angestellter *array[], int groesse) {
    printf("\\n--- Gespeicherte Angestellte ---\\n");
    for (int k = 0; k < groesse; k++) {
        if (array[k] != NULL) {
            printf("[%d] Name: %s | Personalnr.: %d | Gehalt: %.2f\\n",
                   k, array[k]->name, array[k]->personalnummer, array[k]->gehalt);
        } else {
            printf("[%d] <leer>\\n", k);
        }
    }
    printf("--------------------------------\\n\\n");
}

int main(void) {
    angestellter *array[ARRAY_GROESSE];

    for (int i = 0; i < ARRAY_GROESSE; i++) {
        array[i] = NULL;
    }

    int aktiv = 1;
    while (aktiv) {
        int index = -1;
        printf("Index eingeben (0..%d, oder -1 zum Beenden): ", ARRAY_GROESSE - 1);
        if (scanf("%d", &index) != 1) {
            puffer_leeren();
            continue;
        }
        puffer_leeren();

        if (index == -1) {
            aktiv = 0;
            continue;
        }

        if (index < 0 || index >= ARRAY_GROESSE) {
            printf("Ungueltiger Index.\\n");
            continue;
        }

        if (array[index] == NULL) {
            angestellter *neu = malloc(sizeof(angestellter));
            if (neu == NULL) {
                printf("Speicherfehler!\\n");
                return 1;
            }

            printf("Name (max. %d Zeichen): ", NAME_LEN);
            if (scanf("%40[^\\n]", neu->name) != 1) {
                neu->name[0] = '\\0';
            }
            puffer_leeren();

            printf("Personalnummer: ");
            scanf("%d", &neu->personalnummer);
            puffer_leeren();

            printf("Gehalt: ");
            scanf("%f", &neu->gehalt);
            puffer_leeren();

            array[index] = neu;
        } else {
            free(array[index]);
            array[index] = NULL;
            printf("Eintrag an Index %d geloescht.\\n", index);
        }

        alle_ausgeben(array, ARRAY_GROESSE);
    }

    for (int i = 0; i < ARRAY_GROESSE; i++) {
        free(array[i]);
        array[i] = NULL;
    }

    return 0;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'Ein Zeiger-Array `angestellter *array[10]` speichert nur 10 Zeiger auf dem Stack; die eigentlichen `angestellter`-Strukturen werden erst bei Bedarf dynamisch auf dem Heap erzeugt.',
      '`puffer_leeren()` konsumiert das nach `scanf("%d", ...)` verbliebene `\\n`, sodass das nachfolgende Scanset `%40[^\\n]` sauber auf den Namen wartet.',
      'Beide Helferfunktionen sind `static` auf Dateiebene und bleiben dadurch modul-lokal.',
    ],
  },
  {
    id: 'ex-u5-3',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 3 (Bug-Hunt)',
    title: 'Baumstruktur mit Vorgängerzeigern reparieren',
    chapterId: 'ch7-datenstrukturen',
    difficulty: 'klausur',
    prompt:
      'Das folgende C-Programm aus Übungsblatt 5 liest Paare aus `(Knotenname, Vorgängername)` ein, verknüpft die `struct knoten`-Einträge über ihre `vorgaenger`-Zeiger und gibt ab einem Startknoten den Pfad bis zur Wurzel (`<none>`) aus. Im Originalcode haben sich jedoch **4 Fehler** (Schlüsselwort, Feldname, Strukturtag, Format-Specifier) eingeschlichen. Finde und behebe alle 4 Bugs, sodass der Code sauber kompiliert und korrekt ausgibt!',
    buggyCode: `#include <stdio.h>
#include <string.h>

#define MAX_KNOTEN 100
#define NAME_LEN 20

strut knoten {
\tchar name[NAME_LEN + 1];
\tstruct knoten *vorgaenger;\t
};

int main(void) {
\tstruct knoten knoten[MAX_KNOTEN];
\tchar vorgaenger_namen[MAX_KNOTEN][NAME_LEN + 1];
\tint anzahl = 0;
\t
\twhile (anzahl < MAX_KNOTEN && scanf("%20s %20s", knoten[anzahl].name, vorgaenger_namen[anzahl]) == 2) {
\t\tknoten[anzahl].gorgaenger = NULL;
\t\tanzahl++;
\t}
\t
\tfor (int i = 0; i < anzahl; i++) {
\t\tif (strcmp(vorgaenger_namen[i], "<none>") == 0) {
\t\t\tknoten[i].vorgaenger = NULL;
\t\t} else {
\t\t\tfor (int j = 0; j < anzahl; j++) {
\t\t\t\tif (strcmp(knoten[j].name, vorgaenger_namen[i]) == 0) {
\t\t\t\t\tknoten[i].vorgaenger = &knoten[j];
\t\t\t\t\tbreak;
\t\t\t\t}
\t\t\t}
\t\t}
\t}
\t
\tchar suchname[NAME_LEN + 1];
\tprintf("Startknoten eingeben: ");
\tif (scanf("%20s", suchname) != 1) {
\t\treturn 1;
\t}
\t
\tstruct konten *aktuell = NULL;
\tfor (int i = 0; i < anzahl; i++) {
\t\tif (strcmp(knoten[i].name, suchname) == 0) {
\t\t\taktuell = &knoten[i];
\t\t\tbreak;
\t\t}
\t}
\t
\tif (aktuell == NULL) {
\t\tprintf("Knoten '$s' nicht gefunden.\\n", suchname);
\t\treturn 1;
\t}
\t
\twhile (aktuell->vorgaenger != NULL) {
\t\tprintf("%s -> ", aktuell->name);
\t\taktuell = aktuell->vorgaenger;
\t}
\tprintf("%s\\n", aktuell->name);
\t
\treturn 0;
}`,
    hints: [
      'Bug 1 & Bug 2 liegen im ersten Drittel: Prüfe das Schlüsselwort bei `knoten {` (Zeile 7) und den Feldnamen bei `.gorgaenger = NULL;` (Zeile 18).',
      'Bug 3 steckt in der Zeigerdeklaration `struct konten *aktuell = NULL;` (Buchstabendreher im Strukturtag!).',
      'Bug 4 verbirgt sich in einer `printf`-Fehlermeldung: Dort steht `\'$s\'` statt des String-Format-Specifiers `\'%s\'`.',
    ],
    solutionCode: `#include <stdio.h>
#include <string.h>

#define MAX_KNOTEN 100
#define NAME_LEN 20

struct knoten {
    char name[NAME_LEN + 1];
    struct knoten *vorgaenger;
};

int main(void) {
    struct knoten knoten[MAX_KNOTEN];
    char vorgaenger_namen[MAX_KNOTEN][NAME_LEN + 1];
    int anzahl = 0;

    while (anzahl < MAX_KNOTEN && scanf("%20s %20s", knoten[anzahl].name, vorgaenger_namen[anzahl]) == 2) {
        knoten[anzahl].vorgaenger = NULL;
        anzahl++;
    }

    for (int i = 0; i < anzahl; i++) {
        if (strcmp(vorgaenger_namen[i], "<none>") == 0) {
            knoten[i].vorgaenger = NULL;
        } else {
            for (int j = 0; j < anzahl; j++) {
                if (strcmp(knoten[j].name, vorgaenger_namen[i]) == 0) {
                    knoten[i].vorgaenger = &knoten[j];
                    break;
                }
            }
        }
    }

    char suchname[NAME_LEN + 1];
    printf("Startknoten eingeben: ");
    if (scanf("%20s", suchname) != 1) {
        return 1;
    }

    struct knoten *aktuell = NULL;
    for (int i = 0; i < anzahl; i++) {
        if (strcmp(knoten[i].name, suchname) == 0) {
            aktuell = &knoten[i];
            break;
        }
    }

    if (aktuell == NULL) {
        printf("Knoten '%s' nicht gefunden.\\n", suchname);
        return 1;
    }

    while (aktuell->vorgaenger != NULL) {
        printf("%s -> ", aktuell->name);
        aktuell = aktuell->vorgaenger;
    }
    printf("%s\\n", aktuell->name);

    return 0;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'Bug 1 (Zeile 7): `strut knoten` → `struct knoten` (fehlendes `c` im Schlüsselwort).',
      'Bug 2 (Zeile 18): `knoten[anzahl].gorgaenger` → `knoten[anzahl].vorgaenger` (Tippfehler im Feldnamen).',
      'Bug 3 (Zeile 42): `struct konten *aktuell` → `struct knoten *aktuell` (unbekannter Strukturtyp `konten` führt zu inkompatiblem Zeigertyp).',
      'Bug 4 (Zeile 51): `\'$s\'` → `\'%s\'` (ein `$` startet keine `printf`-Formatangabe, sodass `suchname` nicht ausgegeben und `gcc -Wall` warnen würde).',
    ],
  },
  {
    id: 'ex-u5-4',
    sheetTitle: 'Übungsblatt 5',
    taskNumber: 'Aufgabe 4',
    title: 'Sicheres free0(void **ptr) mit Nullsetzen beim Aufrufer',
    chapterId: 'ch5-funktionen',
    difficulty: 'klausur',
    prompt:
      'Schreibe eine Hilfsfunktion `void free0(void **ptr)`, die einen dynamisch reservierten Speicherblock freigibt und den Zeiger des Aufrufers direkt auf `NULL` setzt, um Dangling Pointer zu verhindern. Demonstriere den Aufruf in `main()` an einem `char *p = malloc(10);` und prüfe vor und nach `free0` den Zeigerwert mit `%p`.',
    starterCode: `#include <stdio.h>
#include <stdlib.h>

/* TODO: void free0(void **ptr) implementieren */

int main(void) {
    char *p = malloc(10);
    if (p == NULL) {
        return 1;
    }

    printf("%p\\n", (void *)p);
    /* TODO: free0 aufrufen, sodass p auf NULL gesetzt wird */
    printf("%p\\n", (void *)p);

    return 0;
}`,
    hints: [
      'Da `free0` den Zeiger `p` beim Aufrufer selbst auf `NULL` ändern muss, benötigt es dessen Adresse (`&p`), also einen Doppelzeiger `void **ptr`.',
      'Prüfe in `free0` sowohl `ptr != NULL` als auch `*ptr != NULL`, bevor du `free(*ptr)` und `*ptr = NULL` ausführst.',
      'Beachte beim Aufruf den Cast `(void **)&p`, da in C `char **` nicht implizit in `void **` konvertiert wird.',
    ],
    solutionCode: `#include <stdio.h>
#include <stdlib.h>

void free0(void **ptr) {
    if (ptr != NULL && *ptr != NULL) {
        free(*ptr);
        *ptr = NULL;
    }
}

int main(void) {
    char *p = malloc(10);
    if (p == NULL) {
        return 1;
    }

    printf("%p\\n", (void *)p);
    free0((void **)&p);
    printf("%p\\n", (void *)p);

    return 0;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'Würde `free0` nur `void *ptr` annehmen, wäre `ptr = NULL` wirkungslos (Call-by-Value auf der Zeigerkopie). Erst `void **ptr` erlaubt `*ptr = NULL`.',
      'Der explizite Cast `(void **)&p` ist nötig, weil zwar `char *` implizit zu `void *` konvertiert, nicht aber `char **` zu `void **`.',
      'Nach dem Aufruf gibt das zweite `printf("%p\\n", (void *)p)` zuverlässig `(nil)` / `0x0` aus.',
    ],
  },
  {
    id: 'ex-aufgabe-8-1',
    sheetTitle: 'Vorlesung 8 (Listen)',
    taskNumber: 'Aufgabe 8.1',
    title: 'Sortiertes Einfügen & Einfügen nach Knoten (einfuegen_nach)',
    chapterId: 'ch7-datenstrukturen',
    difficulty: 'klausur',
    prompt:
      'Setze beide Varianten des gezielten Listeneinfügens aus Kapitel 7 um: (A) `int einfuegen_nach(knoten *nachdiesem, knoten *einzufueg)` aus der Vorlesung (Rückgabe `0` bei Erfolg, `-1` bei `NULL`-Argument) sowie (B) `knoten* insert_sorted(knoten *head, int val)` (sortiertes Einfügen in eine aufsteigende Liste mit `prev`/`curr` wie im Listen-Labor).',
    starterCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct knoten {
    int wert;
    struct knoten *next;
} knoten;

int einfuegen_nach(knoten *nachdiesem, knoten *einzufueg) {
    /* TODO: NULL-Prüfung, Zeiger in richtiger Reihenfolge umhängen */
    return -1;
}

knoten* insert_sorted(knoten *head, int val) {
    /* TODO: neuen Knoten anlegen, mit prev/curr Position suchen, einhängen */
    return head;
}`,
    hints: [
      'Bei `einfuegen_nach`: Zuerst `einzufueg->next = nachdiesem->next;`, danach `nachdiesem->next = einzufueg;` — niemals umgekehrt!',
      'Bei `insert_sorted`: Laufe mit `prev = NULL; curr = head;` weiter, solange `curr != NULL && curr->wert < val`.',
      'Ist nach der Schleife `prev == NULL`, gehört der neue Knoten ganz an den Anfang (`neu->next = curr; return neu;`); andernfalls hinter `prev` (`neu->next = curr; prev->next = neu; return head;`).',
    ],
    solutionCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct knoten {
    int wert;
    struct knoten *next;
} knoten;

int einfuegen_nach(knoten *nachdiesem, knoten *einzufueg) {
    if (nachdiesem == NULL || einzufueg == NULL) {
        return -1;
    }

    einzufueg->next = nachdiesem->next;
    nachdiesem->next = einzufueg;
    return 0;
}

knoten* insert_sorted(knoten *head, int val) {
    knoten *neu = malloc(sizeof *neu);
    if (neu == NULL) {
        return head;
    }
    neu->wert = val;

    knoten *prev = NULL;
    knoten *curr = head;
    while (curr != NULL && curr->wert < val) {
        prev = curr;
        curr = curr->next;
    }

    neu->next = curr;
    if (prev == NULL) {
        return neu; /* neuer Listenkopf (leere Liste oder kleinster Wert) */
    }

    prev->next = neu;
    return head;
}`,
    solutionLanguage: 'c',
    explanationPoints: [
      'In `einfuegen_nach` muss zuerst `einzufueg->next` den bisherigen Nachfolger `nachdiesem->next` sichern, bevor `nachdiesem->next` überschrieben wird.',
      'In `insert_sorted` deckt das Paar `prev`/`curr` alle drei Positionen einheitlich ab: leere Liste (`curr == NULL, prev == NULL`), kleinstes Element (`prev == NULL`), Mitte (`prev != NULL, curr != NULL`) und Ende (`curr == NULL, prev != NULL`).',
      'Beachte die Short-Circuit-Reihenfolge `curr != NULL && curr->wert < val`, damit am Listenende kein `NULL`-Zeiger dereferenziert wird.',
    ],
  },
];

export const learningPaths: LearningPath[] = [
  {
    id: 'lp-module-bauen',
    title: 'Module übersetzen und bauen',
    description:
      'Vom getrennten Header-/Implementierungsmodul über Präprozessor und GCC-Übersetzungskette bis zur automatisierten Makefile-Steuerung.',
    accentColor: '#0f766e',
    lessonIds: [
      'ch1-schnittstelle-implementierung',
      'ch1-praeprozessor',
      'ch1-uebersetzungsphasen-gcc',
      'ch1-makefiles',
    ],
    connectionNote:
      'Aufbauend auf Schnittstelle/Implementierung (.h/.c) zeigt dieser Pfad, wie Makros und Header-Includes vor dem eigentlichen Kompilieren aufgelöst, Objektdateien gelinkt und Multi-File-Builds mit make automatisiert werden.',
  },
  {
    id: 'lp-daten-zugriff',
    title: 'Daten und Zugriff',
    description:
      'Von elementaren Datentypen über Arrays und C-Strings hin zu Adressarithmetik, Stack-Parameterübergabe und dynamischer Heap-Verwaltung.',
    accentColor: '#0369a1',
    lessonIds: [
      'ch3-skalare-datentypen',
      'ch3-arrays',
      'ch3-zeichenketten',
      'ch4-adressarithmetik',
      'ch5-parameter-stack-main',
      'ch4-dynamischer-speicher',
    ],
    connectionNote:
      'Arrays führen direkt zur Adressarithmetik und erklären, warum Array-Parameter in Funktionen zu Zeigern zerfallen — und warum dynamische Größen erst mit malloc/free auf dem Heap möglich werden.',
  },
  {
    id: 'lp-strukturen-kapselung',
    title: 'Strukturen und Kapselung',
    description:
      'Verbunddaten mit struct definieren, per Zeiger auf dem Heap verknüpfen und als opake Typen sauber über Modulgrenzen kapseln.',
    accentColor: '#15803d',
    lessonIds: [
      'ch3-structs',
      'ch4-zeiger-auf-strukturen',
      'ch4-dynamischer-speicher',
      'ch1-schnittstelle-implementierung',
      'ch5-datenkapselung-opake-typen',
    ],
    connectionNote:
      'Verbindet das Speicherlayout von structs und Strukturzeigern mit der Modultrennung aus Kapitel 1 — gipfelnd in opaken Typen als C-Umsetzung von Information Hiding.',
  },
  {
    id: 'lp-ein-ausgabe',
    title: 'Ein- und Ausgabe',
    description:
      'Formatierte Konsolenausgabe mit printf, sicheres Einlesen mit scanf inkl. stdin-Puffer-Verständnis sowie fgets und FILE*-Dateizugriff.',
    accentColor: '#0e7490',
    lessonIds: [
      'ch3-zeichenketten',
      'ch6-printf',
      'ch6-scanf',
      'ch6-dateizugriff',
    ],
    connectionNote:
      'Wer Strings und Nullterminierung kennt, vermeidet klassische scanf-Pufferüberläufe (%31s), versteht die \\n-Falle bei %c und nutzt fgets sowie FILE* souverän.',
  },
  {
    id: 'lp-dynamische-strukturen',
    title: 'Dynamische Strukturen',
    description:
      'Alle Zeiger-Grundlagen (Strukturzeiger, Doppelzeiger **, Heap) zusammenführen und auf einfach verkettete Listen anwenden.',
    accentColor: '#b45309',
    lessonIds: [
      'ch4-zeiger-auf-strukturen',
      'ch4-zeiger-auf-zeiger-const',
      'ch4-dynamischer-speicher',
      'ch7-grundlagen-graphmodell',
      'ch7-durchlaufen-suchen',
      'ch7-einfuegen-aufgabe-8-1',
      'ch7-entfernen-knoten',
    ],
    connectionNote:
      'Verkettete Listen setzen unmittelbar voraus, dass Strukturzeiger (->), mehrfache Indirektion (knoten ** für Kopfänderungen) und malloc/free sicher sitzen.',
  },
  {
    id: 'lp-von-c-zu-cpp',
    title: 'Von C zu C++',
    description:
      'Schrittweiser Umstieg von C auf C++14: strengere Typisierung, {}‑Initialisierung, new/delete, Überladen, Namensräume, cout/cin und Referenzen.',
    accentColor: '#be123c',
    lessonIds: [
      'ch4-zeiger-auf-zeiger-const',
      'ch8-cpp-einfuehrung',
      'ch8-sprachanderungen-typisierung',
      'ch8-datentypen-initialisierung',
      'ch8-speicher-ueberladen',
      'ch8-namensraeume-io',
      'ch8-referenzen',
      'ch8-const-ref-range-for',
    ],
    connectionNote:
      'C++-Referenzen (T&) lösen direkt die umständliche Doppelzeiger-Technik (**) aus C ab, während cout/cin und std::string die fehleranfälligen printf/scanf- und char[]-Muster ersetzen.',
  },
];

export const part2Flashcards: Flashcard[] = [
  {
    id: 'fc-5-1',
    chapterId: 'ch5-funktionen',
    front: 'Worin unterscheiden sich `int f(void);` und `int f();` in C?',
    back: '`int f(void);` verbietet Argumente explizit und lässt den Compiler fehlerhafte Aufrufe ablehnen. `int f();` lässt die Parameterliste im klassischen C unspezifiziert.',
    tag: 'Prototypen',
  },
  {
    id: 'fc-5-2',
    chapterId: 'ch5-funktionen',
    front: 'Warum darf eine C-Funktion keinen Zeiger auf eine lokale Variable zurückgeben?',
    back: 'Die lokale Variable liegt im Stack-Frame der Funktion und wird beim `return` ungültig — der zurückgegebene Zeiger ist ein Dangling Pointer.',
    tag: 'Stack-Frame',
  },
  {
    id: 'fc-5-3',
    chapterId: 'ch5-funktionen',
    front: 'Was garantieren `argc` und `argv[argc]` in `int main(int argc, char* argv[])`?',
    back: '`argc` ist die Argumentanzahl inkl. Programmname `argv[0]` (mindestens 1). `argv[argc]` ist garantiert der Nullzeiger `NULL`.',
    tag: 'main()',
  },
  {
    id: 'fc-5-4',
    chapterId: 'ch5-funktionen',
    front: 'Wie funktioniert Information Hiding mit opaken Typen in C?',
    back: 'Die `.h`-Datei deklariert nur eine Vorwärtsdeklaration `struct s;` und ein Zeiger-`typedef`; die vollständigen Strukturfelder stehen verborgen in der `.c`-Datei.',
    tag: 'Opake Typen',
  },
  {
    id: 'fc-5-5',
    chapterId: 'ch5-funktionen',
    front: 'Wie unterscheidet sich `static` bei einer lokalen Variable vs. auf Dateiebene?',
    back: 'Lokal: verlängert die Lebensdauer bis Programmende (einmalige 0-Initialisierung im Datensegment). Global/Funktion: beschränkt Sichtbarkeit auf die eigene `.c`-Datei.',
    tag: 'Speicherklassen',
  },
  {
    id: 'fc-5-6',
    chapterId: 'ch5-funktionen',
    front: 'Wie lautet die Deklarationssyntax eines Funktionszeigers `fp` auf `int f(int)` (und wie macht man sie lesbar)?',
    code: 'int (*fp)(int);',
    back: 'Klammern um `(*fp)` sind Pflicht! Mit `typedef`: `typedef int (*VerarbFunc)(int); VerarbFunc fp = f;`.',
    tag: 'Funktionszeiger',
  },
  {
    id: 'fc-6-1',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Wie lautet die vollständige Reihenfolge aller Bestandteile einer `printf`-Formatangabe?',
    back: '`%[Flags][Feldbreite][.Precision][Size Modifier]Conversion Letter` (z. B. `%+08.2f`).',
    tag: 'printf',
  },
  {
    id: 'fc-6-2',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Wie unterscheidet sich die Bedeutung der Feldbreite bei `printf` vs. `scanf`?',
    back: 'Bei `printf` ist sie eine **Mindestbreite** (längere Werte werden nicht gekürzt); bei `scanf` ist sie eine **Obergrenze** der gelesenen Zeichen.',
    tag: 'Formatierung',
  },
  {
    id: 'fc-6-3',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Warum nutzt man bei `printf` `%f` für `float` und `double`, aber bei `scanf` `%f` vs. `%lf`?',
    back: 'Bei variadischem `printf` wird `float` automatisch zu `double` promotet. `scanf` erhält dagegen Zeiger: `float*` (`%f`) und `double*` (`%lf`) haben unterschiedliche Speichergrößen.',
    tag: 'printf / scanf',
  },
  {
    id: 'fc-6-4',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Warum scheitert `scanf("%c", &c)` oder `scanf("%40[^\\n]", s)` oft direkt nach `scanf("%d", &n)`?',
    back: '`%d` lässt das abschließende Enter (`\\n`) im `stdin`-Puffer zurück. Da `%c` und `%[...]` keinen führenden Whitespace überspringen, lesen sie sofort dieses `\\n`.',
    tag: 'stdin-Puffer',
  },
  {
    id: 'fc-6-5',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Welche maximale Feldbreite darf `scanf` bei `char buf[32];` höchstens angeben?',
    back: '`%31s` — ein Byte muss immer für das automatisch angehängte Nullbyte `\\0` reserviert bleiben (`N - 1`).',
    tag: 'Puffergrenzen',
  },
  {
    id: 'fc-6-6',
    chapterId: 'ch6-ein-ausgabe',
    front: 'Warum hat `getchar()` den Rückgabetyp `int` statt `char`?',
    back: 'Damit neben allen möglichen Byte-Werten eines Zeichens auch der Fehler-/Ende-Marker `EOF` (meist `-1`) eindeutig unterschieden werden kann.',
    tag: 'Streams',
  },
  {
    id: 'fc-7-1',
    chapterId: 'ch7-datenstrukturen',
    front: 'Wie definiert man in C einen Listen-Knotentyp und eine leere Liste?',
    code: 'typedef struct knoten {\n    int wert;\n    struct knoten *next;\n} knoten;',
    back: 'Innerhalb von `struct knoten` nutzt man den bereits bekannten Tag für den Selbstzeiger `struct knoten *next;`. Eine leere Liste ist `knoten *kopf = NULL;`.',
    tag: 'Verkettete Liste',
  },
  {
    id: 'fc-7-2',
    chapterId: 'ch7-datenstrukturen',
    front: 'Warum muss in `while (lauf != NULL && lauf->wert != ziel)` die Prüfung `lauf != NULL` zwingend links stehen?',
    back: 'Durch Short-Circuit-Evaluation von `&&` wird `lauf->wert` bei `lauf == NULL` nicht mehr ausgewertet — umgekehrt droht am Listenende ein Absturz.',
    tag: 'Listensuche',
  },
  {
    id: 'fc-7-3',
    chapterId: 'ch7-datenstrukturen',
    front: 'Wozu benötigt `einfuegen_kopf(knoten **kopfref, knoten *neu)` einen Doppelzeiger `knoten **`?',
    back: 'Um die `kopf`-Zeigervariable des Aufrufers selbst umzusetzen (Call-by-Reference für Zeiger). Mit einfachem `knoten *` würde nur eine lokale Kopie geändert.',
    tag: 'Doppelzeiger',
  },
  {
    id: 'fc-7-4',
    chapterId: 'ch7-datenstrukturen',
    front: 'Was passiert bei falscher Reihenfolge beim Vorne-Einfügen: `head = neu; neu->next = head;`?',
    back: 'Der alte Listenanfang geht verloren (Memory Leak / abgetrennte Liste) und `neu->next` zeigt auf `neu` selbst (Endlosschleife).',
    tag: 'Klausurfalle',
  },
  {
    id: 'fc-7-5',
    chapterId: 'ch7-datenstrukturen',
    front: 'In welcher Reihenfolge muss ein Knoten aus einer dynamischen Liste entfernt werden?',
    back: '1. Zeiger umhängen (`*kopfref = curr->next` oder `prev->next = curr->next`). 2. Erst danach `free(curr);` aufrufen (kein Use-after-free).',
    tag: 'Knoten entfernen',
  },
  {
    id: 'fc-8-1',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Mit welchem Befehl und welchen Flags wird in der Vorlesung ein C++14-Programm kompiliert?',
    back: '`g++ -std=c++14 -Wall -pedantic-errors source.cc` (aktiviert C++14, alle Warnungen und strikte Standardfehler).',
    tag: 'g++',
  },
  {
    id: 'fc-8-2',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Warum ist `nullptr` in C++ besser als `NULL`?',
    back: '`NULL` ist ein Makro für `0` und kollidiert bei überladenen Funktionen `f(int)` vs. `f(char*)`. `nullptr` ist ein reines, typsicheres Zeiger-Literal.',
    tag: 'nullptr',
  },
  {
    id: 'fc-8-3',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Warum empfiehlt C++ `T a {v};`, aber bei `auto` stattdessen `auto a = v;`?',
    back: '`{v}` verhindert verlustbehaftete Narrowing-Conversions bei bekanntem Zieltyp `T`. Bei `auto` gibt es keinen Zieltyp und `auto a {99};` würde in C++11/14 eine `std::initializer_list` ableiten.',
    tag: 'Initialisierung',
  },
  {
    id: 'fc-8-4',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Welche Deallokation gehört zu `new T` und welche zu `new T[n]`?',
    back: '`new T` → `delete p;` · `new T[n]` → `delete[] p;`. Niemals mischen oder mit `free()` kombinieren.',
    tag: 'new / delete',
  },
  {
    id: 'fc-8-5',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Gehört der Rückgabetyp in C++ zur Signatur beim Überladen von Funktionen?',
    back: 'Nein! Überladene Funktionen müssen sich in Anzahl oder Typen ihrer Parameter unterscheiden; ein anderer Rückgabetyp allein führt zum Kompilierfehler.',
    tag: 'Überladen',
  },
  {
    id: 'fc-8-6',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Warum darf `using namespace std;` niemals in einer `.h`-Header-Datei stehen?',
    back: 'Weil der Header per `#include` in jede Client-Datei kopiert wird und ihr so den gesamten `std`-Namensraum samt Namenskonflikten aufzwingt.',
    tag: 'Namespaces',
  },
  {
    id: 'fc-8-7',
    chapterId: 'ch8-von-c-zu-cpp',
    front: 'Wann verwendet man `T&`, wann `const T&` und wann ist eine Referenz-Rückgabe verboten?',
    back: '`T&`: echtes Call-by-Reference mit Änderung am Original (z. B. `swap`). `const T&`: effiziente Übergabe großer Objekte ohne Kopie und ohne Schreibzugriff. Verboten: Referenz auf eine lokale Variable zurückgeben (Dangling Reference).',
    tag: 'Referenzen',
  },
];

export const part2Glossary: GlossaryEntry[] = [
  {
    id: 'gl-prototyp',
    term: 'Funktionsprototyp',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Vorwärtsdeklaration einer Funktion mit Rückgabetyp, Name und Parametertypen ohne Rumpf; steht bei Modulen in der `.h`-Datei.',
    example: 'int max_wert(int a, int b);',
    relatedLessonId: 'ch5-grundlagen-prototypen',
  },
  {
    id: 'gl-call-by-value',
    term: 'Call-by-Value',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Standard-Übergabemechanismus in C: Die aufgerufene Funktion erhält stets eine lokale Wertkopie des Arguments.',
    example: 'void inc(int x) { x++; } // ändert Original nicht',
    relatedLessonId: 'ch5-parameter-stack-main',
  },
  {
    id: 'gl-stack-frame',
    term: 'Stack-Frame',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Speicherbereich auf dem Aufrufstapel für genau einen aktiven Funktionsaufruf (Parameterkopien, Rücksprungadresse, lokale Variablen).',
    relatedLessonId: 'ch5-parameter-stack-main',
  },
  {
    id: 'gl-argc-argv',
    term: 'argc / argv',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Kommandozeilenparameter von `main`: `argc` zählt die Argumente (inkl. Programmname `argv[0]`), `argv[argc]` ist garantiert `NULL`.',
    example: 'int main(int argc, char* argv[])',
    relatedLessonId: 'ch5-parameter-stack-main',
  },
  {
    id: 'gl-opaker-typ',
    term: 'Opaker Typ (Information Hiding)',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'C-Umsetzung eines Abstrakten Datentyps: Der Header liefert nur eine Vorwärtsdeklaration + Zeigertyp, die Felder bleiben in der `.c`-Datei verborgen.',
    example: 'typedef struct angestellter_s* angestellter;',
    relatedLessonId: 'ch5-datenkapselung-opake-typen',
  },
  {
    id: 'gl-speicherklasse',
    term: 'Speicherklasse (auto / static / extern)',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Legt Scope/Linkage, Lebensdauer, Null-Initialisierung und Speicherort (Stack vs. Datensegment) einer Variable oder Funktion fest.',
    example: 'static int lineCount = 0;',
    relatedLessonId: 'ch5-speicherklassen-sichtbarkeit',
  },
  {
    id: 'gl-funktionszeiger',
    term: 'Funktionszeiger & Callback',
    category: 'Funktionen & Module',
    chapterId: 'ch5-funktionen',
    shortDef:
      'Zeigervariable, die die Startadresse einer Funktion hält, um Verhalten als Argument an Algorithmen wie `for_each` oder `qsort` zu übergeben.',
    example: 'typedef int (*VerarbFunc)(int);',
    relatedLessonId: 'ch5-funktionszeiger-callbacks',
  },
  {
    id: 'gl-conversion-letter',
    term: 'Conversion Letter',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Abschließender Buchstabe einer Formatangabe (`%d`, `%f`, `%s`, `%c`, `%p`), der die Umwandlungsart festlegt.',
    example: 'printf("%+8.2f", 19.9);',
    relatedLessonId: 'ch6-printf',
  },
  {
    id: 'gl-precision',
    term: 'Precision (printf)',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Genauigkeitsangabe nach einem Punkt in `printf`: Nachkommastellen bei `%f`/`%e`, Mindestziffern bei Ganzzahlen oder Maximalzeichen bei `%s`.',
    example: 'printf("%.3f %.4s", 1.2345, "Hallo");',
    relatedLessonId: 'ch6-printf',
  },
  {
    id: 'gl-size-modifier',
    term: 'Size Modifier',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Zusatz vor dem Conversion Letter (`hh`, `h`, `l`, `ll`, `z`, `L`), der die genaue Bitbreite des Arguments bzw. Zielzeigers beschreibt.',
    example: 'printf("%zu", sizeof(int)); scanf("%lf", &d);',
    relatedLessonId: 'ch6-printf',
  },
  {
    id: 'gl-eof',
    term: 'EOF (End Of File)',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Negativer `int`-Sonderwert aus `<stdio.h>`, der bei `getchar()` oder `scanf()` das Ende des Eingabestreams bzw. einen Lesefehler anzeigt.',
    example: 'while ((c = getchar()) != EOF)',
    relatedLessonId: 'ch6-scanf',
  },
  {
    id: 'gl-scanset',
    term: 'Scanset (%[...])',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Formatangabe in `scanf`, die Zeichen entsprechend einer Zeichenmenge liest (z. B. `%40[^\\n]` für eine Zeile inkl. Leerzeichen bis zum Umbruch).',
    example: 'scanf("%127[^\\n]", zeile);',
    relatedLessonId: 'ch6-scanf',
  },
  {
    id: 'gl-fgets',
    term: 'fgets',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Sichere Funktion zum zeilenweisen Einlesen aus einem `FILE*`-Stream mit expliziter Puffergröße und garantierter Nullterminierung.',
    example: 'fgets(zeile, sizeof zeile, stdin);',
    relatedLessonId: 'ch6-dateizugriff',
  },
  {
    id: 'gl-file-stream',
    term: 'FILE* Stream',
    category: 'Ein-/Ausgabe',
    chapterId: 'ch6-ein-ausgabe',
    shortDef:
      'Opaker Zeigertyp aus `<stdio.h>` für geöffnete Dateien sowie Standardstreams (`stdin`, `stdout`, `stderr`), verwaltet über `fopen`/`fclose`.',
    example: 'FILE *f = fopen("daten.txt", "r");',
    relatedLessonId: 'ch6-dateizugriff',
  },
  {
    id: 'gl-selbstreferenzierende-struktur',
    term: 'Selbstreferenzierende Struktur',
    category: 'Datenstrukturen',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Ein `struct`, das einen Zeiger auf seinen eigenen Strukturtyp (`struct knoten *next;`) als Komponente enthält — Grundbaustein verketteter Listen.',
    example: 'struct knoten { int wert; struct knoten *next; };',
    relatedLessonId: 'ch7-grundlagen-graphmodell',
  },
  {
    id: 'gl-listeninvariante',
    term: 'Listeninvariante',
    category: 'Datenstrukturen',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Strukturelle Bedingung, die vor und nach jeder Listenoperation gelten muss (leere Liste `kopf == NULL`, letztes `next == NULL`, keine unbeabsichtigten Zyklen).',
    relatedLessonId: 'ch7-grundlagen-graphmodell',
  },
  {
    id: 'gl-laufzeiger',
    term: 'Laufzeiger (Traversierung)',
    category: 'Datenstrukturen',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Lokale Hilfsvariable, die vom Kopf aus über `lauf = lauf->next` durch eine Liste wandert, ohne den eigentlichen Kopfzeiger zu verlieren.',
    example: 'for (const knoten *p = kopf; p != NULL; p = p->next)',
    relatedLessonId: 'ch7-durchlaufen-suchen',
  },
  {
    id: 'gl-doppelzeiger-liste',
    term: 'Kopfzeiger-Referenz (knoten **)',
    category: 'Datenstrukturen',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Übergabe der Adresse des Kopfzeigers (`&kopf`), damit Einfüge- oder Löschfunktionen den Anfang einer Liste beim Aufrufer verändern können.',
    example: 'int einfuegen_kopf(knoten **kopfref, knoten *neu);',
    relatedLessonId: 'ch7-einfuegen-aufgabe-8-1',
  },
  {
    id: 'gl-abgetrennte-liste',
    term: 'Abgetrennte Liste (Zeigerreihenfolge-Falle)',
    category: 'Datenstrukturen',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Typischer Fehler beim Umhängen (`head = neu; neu->next = head;`), der den Rest der Liste verliert (Memory Leak) und eine Selbstreferenz erzeugt.',
    relatedLessonId: 'ch7-einfuegen-aufgabe-8-1',
  },
  {
    id: 'gl-use-after-free',
    term: 'Use-after-free (beim Löschen)',
    category: 'Speicher & Zeiger',
    chapterId: 'ch7-datenstrukturen',
    shortDef:
      'Zugriff auf einen Knoten (z. B. `curr->next`), nachdem er bereits per `free(curr)` freigegeben wurde — immer zuerst aushängen, dann `free()`.',
    relatedLessonId: 'ch7-entfernen-knoten',
  },
  {
    id: 'gl-gpp',
    term: 'g++ (GNU C++-Compiler)',
    category: 'Werkzeuge',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'C++-Frontend des GNU-Compilers; in PR3 verwendet mit `g++ -std=c++14 -Wall -pedantic-errors`.',
    example: 'g++ -std=c++14 -Wall -pedantic-errors main.cc',
    relatedLessonId: 'ch8-cpp-einfuehrung',
  },
  {
    id: 'gl-nullptr',
    term: 'nullptr',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Typsicheres Zeiger-Literal in C++, das `NULL` ablöst und Verwechslungen mit `int` (`0`) bei Funktionsüberladungen verhindert.',
    example: 'int* p {nullptr};',
    relatedLessonId: 'ch8-sprachanderungen-typisierung',
  },
  {
    id: 'gl-static-cast',
    term: 'static_cast<T>(x)',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Compile-Zeit-Typumwandlung in C++, die die unkontrollierten C-Casts `(T)x` ersetzt.',
    example: 'float q = static_cast<float>(i) / y;',
    relatedLessonId: 'ch8-sprachanderungen-typisierung',
  },
  {
    id: 'gl-auto-typinferenz',
    term: 'auto (Typinferenz)',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Schlüsselwort, bei dem der Compiler den statischen Typ einer Variable (und ab C++14 auch den Rückgabetyp) aus dem Ausdruck ableitet; immer mit `=` initialisieren.',
    example: 'auto zahl = 42;',
    relatedLessonId: 'ch8-datentypen-initialisierung',
  },
  {
    id: 'gl-brace-init',
    term: 'Einheitliche Initialisierung ({})',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Seit C++11 empfohlene Initialisierung `T a {v};`, die alle Varianten vereinheitlicht und verlustbehaftete Narrowing-Conversions verbietet.',
    example: 'int x {5}; char c {1234}; // Fehler!',
    relatedLessonId: 'ch8-datentypen-initialisierung',
  },
  {
    id: 'gl-new-delete',
    term: 'new / delete / delete[]',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Typsichere C++-Operatoren zur dynamischen Speicherreservierung und -freigabe inkl. Konstruktor-/Destruktoraufruf; Arrays erfordern zwingend `delete[]`.',
    example: 'int* a {new int[10]}; delete[] a;',
    relatedLessonId: 'ch8-speicher-ueberladen',
  },
  {
    id: 'gl-ueberladen',
    term: 'Funktionsüberladung',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Mehrere Funktionen gleichen Namens mit unterschiedlicher Parameterliste (der Rückgabetyp zählt nicht zur Signatur).',
    example: 'void print(int x); void print(double x);',
    relatedLessonId: 'ch8-speicher-ueberladen',
  },
  {
    id: 'gl-namespace',
    term: 'namespace & std',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Gekapselte Namensräume zur Vermeidung von Symbolkollisionen. Die C++-Standardbibliothek liegt in `std`; `using namespace std;` niemals in Header-Dateien nutzen.',
    example: 'std::cout << "Hallo" << std::endl;',
    relatedLessonId: 'ch8-namensraeume-io',
  },
  {
    id: 'gl-referenz',
    term: 'Referenz (T& & const T&)',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Sofort initialisierter, nicht umbiegarer Alias auf ein bestehendes Objekt für echtes Call-by-Reference (`T&`) bzw. kopierfreies Lesen (`const T&`).',
    example: 'void swap(int& x, int& y);',
    relatedLessonId: 'ch8-referenzen',
  },
  {
    id: 'gl-range-for',
    term: 'Range-based for-Schleife',
    category: 'C++',
    chapterId: 'ch8-von-c-zu-cpp',
    shortDef:
      'Kompakte Iterationsschleife über Container/Arrays; mit `const auto& elem` ohne teure Elementkopien und mit `auto&` zum direkten Verändern.',
    example: 'for (const auto& elem : collection)',
    relatedLessonId: 'ch8-const-ref-range-for',
  },
];
