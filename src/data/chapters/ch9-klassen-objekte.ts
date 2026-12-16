import { Chapter } from '../../types/course';

export const ch9KlassenObjekte: Chapter = {
  id: 'ch9-klassen-objekte',
  number: 9,
  title: 'Klassen und Objekte in C++',
  shortTitle: 'Klassen & Objekte',
  subtitle:
    'Klassenaufbau, Trennung in Header/Source, Konstruktion & Destruktion, Komposition, const-Methoden, Operatorüberladung, Dreier-Regel, friend, Exceptions & Streams.',
  accentColor: '#4d7c0f',
  iconName: 'Box',
  lectureRef: 'Vorlesung 10',
  learningGoals: [
    'C++-Klassen mit Sichtbarkeiten (private/public/protected), this-Zeiger und .h/.cpp-Modultrennung sauber strukturieren.',
    'Objekte auf Stack, Datensegment und Heap (new/delete) verwalten sowie Konstruktor-Überladung und Initialisierungslisten einsetzen.',
    'Copy-Konstruktor, Objektkomposition (Konstruktions-/Destruktionsreihenfolge) und const-Beobachtermethoden sicher beherrschen.',
    'Operatoren (+, [], =, +=, <<, >>) korrekt überladen und bei Ressourcenverwaltung die Dreier-Regel anwenden.',
    'friend-Deklarationen gezielt einsetzen sowie C++-Exceptions (ohne finally) und Streams (cin/cout/fstream/sstream) nutzen.',
  ],
  labId: 'cpp-oop-lifecycle',
  labTitle: 'C++ OOP- & Dreier-Regel-Labor',
  labDescription:
    'Live-Tracer für Konstruktion/Destruktion (Quiz 10.1–10.5), Dreier-Regel-Speichersimulator (flache vs. tiefe Kopie) und interaktiver const-Methoden-/this-/friend-Prüfer.',
  lessons: [
    {
      id: 'ch9-klassen-programmstruktur',
      chapterId: 'ch9-klassen-objekte',
      number: '9.1',
      title: 'Klassen, Programmstruktur und Übersetzung',
      subtitle: 'Member, Sichtbarkeiten, this-Zeiger, Beispielklasse Ort und .h/.cpp-Trennung',
      readingTimeMin: 12,
      tags: ['class', 'this', 'Sichtbarkeit', 'Header/Source', 'Makefile'],
      summary:
        'Wie C++-Klassen Attribute und Methoden bündeln, warum der Scope-Operator :: Methoden außerhalb der Klasse verknüpft und wie Header, Implementierung und Makefile sauber getrennt werden.',
      sections: [
        {
          id: 'klassen-und-member',
          heading: '1. Klassen, Member und Methodenarten',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine Klasse in C++ umfasst zwei Arten von **Membern** (Elementen): **Attribute** (auch Datenelemente oder Felder genannt) und **Methoden** (Elementfunktionen, Operationen). In der Vorlesung werden vier typische Rollen von Methoden unterschieden:',
            },
            {
              type: 'table',
              title: 'Arten von Methoden in C++',
              headers: ['Methodenart', 'Aufgabe', 'Sprachliche Unterstützung'],
              rows: [
                ['Beobachter (Accessor)', 'Liest Daten und lässt den Objektzustand unverändert', 'Konvention + `const`-Methoden'],
                ['Mutator', 'Ändert den internen Zustand des Objekts', 'Konvention (nicht `const`)'],
                ['Konstruktor', 'Speicherplatzreservierung und Initialisierung', 'Eigene Syntax (`Klassenname(...)`)'],
                ['Destruktor', 'Speicher freigeben und sonstige Ressourcen zurückgeben', 'Eigene Syntax (`~Klassenname()`)'],
              ],
            },
            {
              type: 'bullets',
              title: 'Sichtbarkeitsmodifikatoren',
              items: [
                '`private:` — nur innerhalb der Klasse (und für `friend`s) sichtbar, z. B. `private: int n; void foo();`.',
                '`public:` — auch außerhalb der Klasse für beliebigen Client-Code sichtbar (analog zu C-`struct`s).',
                '`protected:` — innerhalb der Klasse und ihrer abgeleiteten Unterklassen sichtbar.',
                '**Standard ohne Schlüsselwort:** In einer `class` ist ohne Angabe alles automatisch **`private`** (bei `struct` in C++ dagegen `public`).',
              ],
            },
          ],
        },
        {
          id: 'beispielklasse-ort',
          heading: '2. Beispielklasse Ort, this-Zeiger und Speicherlayout',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Vorlesungsklasse `Ort` kapselt Koordinaten und einen Ortsnamen. Aus didaktischen Gründen nutzt das erste Beispiel noch `char*` mit `malloc`/`free`, damit ein expliziter Destruktor notwendig wird (in modernem C++ nutzt man stattdessen `std::string`).',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Ort — Inline-Klassendefinition mit Konstruktor und Destruktor',
              code: `#include <cstring>   // für strlen, strcpy
#include <cstdlib>   // für malloc, free

class Ort {
private:
    double breite;   // Breitengrad
    double laenge;   // Längengrad
    double hoehe;    // Höhe über NN in m
    char* name;      // Ortsname

    void initName(const char* pname) {
        name = (char*)malloc(strlen(pname) + 1);
        strcpy(name, pname);
    }

public:
    double getBreite()    { return breite; }
    double getLaenge()    { return laenge; }
    double getHoehe()     { return hoehe; }
    const char* getName() { return name; }

    Ort(double breite, double laenge, double hoehe, const char* name) {
        this->breite = breite;
        this->laenge = laenge;
        this->hoehe = hoehe;
        initName(name);
    }

    ~Ort() {
        free(name);
        name = nullptr;
    }
}; // Semikolon nach class { ... } ist Pflicht!

int main(void) {
    Ort hannover {52.3667, 9.71667, 55.0, "Hannover"};
}`,
              highlightLines: [22, 23, 30, 33, 36],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'this-Zeiger und Speicherverteilung',
              body: 'Innerhalb einer nicht-`const`-Methode ist `this` ein **Zeiger auf das eigene Objekt** (`Ort*`). Heißen Parameter und Attribut gleich (`breite`), löst `this->breite = breite;` die Verdeckung auf. Nach der schließenden `}` einer `class` steht — wie bei `struct` — zwingend ein **Semikolon** `;`.',
            },
            {
              type: 'diagram',
              title: 'Speicherlayout von Ort hannover {..., "Hannover"}',
              ascii: `Stack (Frame von main)                     Heap
+----------------------------------+       +-------------------------+
| hannover (Ort)                   |       | "Hannover\\0" (9 Bytes)  |
|   breite : 52.3667               |       +-------------------------+
|   laenge : 9.71667               |         ^
|   hoehe  : 55.0                  |         |
|   name   : [ 0x6000_1420 ] ------+---------+
+----------------------------------+
  -> Am Ende von main() ruft ~Ort() automatisch free(name) auf.`,
              caption: 'Das Objekt hannover selbst liegt auf dem Stack, der per malloc reservierte String auf dem Heap.',
            },
          ],
        },
        {
          id: 'header-und-source-trennung',
          heading: '3. Inline-Methoden vs. Trennung in Header und Source',
          blocks: [
            {
              type: 'paragraph',
              text: 'Methodenkörper dürfen direkt in der Klassendefinition stehen („inline“) oder sauber in eine `.cpp`/`.cc`-Implementierungsdatei ausgelagert werden. Bei der Aufteilung steht in der `.h`-Datei die komplette Klassendefinition inkl. **aller `private`-Attribute** und der Methodenköpfe — geschützt durch Include-Guards.',
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Scope-Operator :: bei Methoden vs. Namensräumen',
              body: '`Ort::initName(...)` definiert die Methode `initName` der **Klasse** `Ort`. Nicht mit einem `namespace` verwechseln! Zudem muss `Ort.cpp` den eigenen Header `"Ort.h"` zwingend inkludieren, damit dem Compiler die Klasse bekannt ist (in C++ Pflicht, nicht nur Fehlerschutz wie in C).',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Ort.h — Schnittstelle inkl. private-Attributen und Include-Guards',
              code: `#ifndef ORT_H
#define ORT_H

class Ort {
private:
    double breite;   // Breitengrad
    double laenge;   // Längengrad
    double hoehe;    // Höhe über NN in m
    char* name;      // Ortsname
    void initName(const char* pname);
public:
    double getBreite();
    double getLaenge();
    double getHoehe();
    const char* getName();
    Ort(double breite, double laenge, double hoehe, const char* name);
    ~Ort();
};

#endif`,
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Ort.cpp & main.cpp — Implementierung mit Ort:: und Client-Code',
              code: `// Ort.cpp
#include <cstring>
#include <cstdlib>
#include "Ort.h"

void Ort::initName(const char* pname) {
    name = (char*)malloc(strlen(pname) + 1);
    strcpy(name, pname);
}

double Ort::getBreite() { return breite; }
const char* Ort::getName() { return name; }

Ort::Ort(double breite, double laenge, double hoehe, const char* name) {
    this->breite = breite;
    this->laenge = laenge;
    this->hoehe = hoehe;
    initName(name);
}

Ort::~Ort() {
    free(name);
    name = nullptr;
}

// main.cpp
#include "Ort.h"

int main(void) {
    Ort hannover {52.3667, 9.71667, 55.0, "Hannover"};
    return 0;
}`,
            },
          ],
        },
        {
          id: 'uebersetzung-und-makefile',
          heading: '4. Übersetzung und Makefile für C++-Module',
          blocks: [
            {
              type: 'paragraph',
              text: 'Genau wie in C werden nur die Implementierungsdateien (`*.cpp`, `*.cc`) getrennt in Objektdateien (`*.o`) übersetzt und anschließend mit `g++` zum ausführbaren Programm gelinkt. Header-Dateien stehen als Abhängigkeiten bei den `.o`-Targets, damit deren Änderung ein Neukompilieren auslöst.',
            },
            {
              type: 'code',
              language: 'makefile',
              title: 'Makefile für ein C++-Projekt mit Ort.h / Ort.cpp / main.cpp',
              code: `OBJ = Ort.o main.o
GCC_FLAGS = -std=c++14 -pedantic-errors -Wall

orte: $(OBJ)
\tg++ $(GCC_FLAGS) -o $@ $(OBJ)

%.o: %.cpp
\tg++ $(GCC_FLAGS) -c $<

main.o: Ort.h
Ort.o: Ort.h`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'Ohne Sichtbarkeitsangabe sind alle Member einer `class` automatisch **`private`** (bei `struct` `public`).',
        'Nach `class Name { ... };` ist das abschließende Semikolon `;` Pflicht.',
        '`this` ist ein Zeiger auf das eigene Objekt (`Ort*`); Zugriff auf Attribute erfolgt mit `this->attribut`.',
        'Der Header `Ort.h` enthält **alle** Attribute (auch `private`) und Methodenköpfe; `Ort.cpp` definiert sie mit `Ort::methode(...)` und muss `"Ort.h"` inkludieren.',
      ],
      relatedLessonIds: [
        'ch1-schnittstelle-implementierung',
        'ch1-praeprozessor',
        'ch1-makefiles',
        'ch3-structs',
        'ch5-datenkapselung-opake-typen',
        'ch9-konstruktion-destruktion-copy',
      ],
      quiz: [
        {
          id: 'q9-1-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-klassen-programmstruktur',
          type: 'single-choice',
          question: 'Welche Sichtbarkeit haben Member einer C++-`class`, wenn kein `public:`/`private:`/`protected:` angegeben ist?',
          options: [
            '`public` wie bei einer `struct` in C',
            '`private` (nur innerhalb der Klasse und für `friend`s sichtbar)',
            '`protected` (nur für Unterklassen sichtbar)',
            'Package-private wie in Java',
          ],
          correctIndex: 1,
          explanation:
            'In C++ unterscheidet sich `class` von `struct` genau durch die Standardsichtbarkeit: Bei `class` sind Member ohne Schlüsselwort `private`, bei `struct` hingegen `public`.',
          difficulty: 'basis',
        },
        {
          id: 'q9-1-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-klassen-programmstruktur',
          type: 'single-choice',
          question: 'Warum müssen in `Ort.h` auch die `private`-Attribute der Klasse stehen?',
          options: [
            'Damit Client-Code direkt darauf zugreifen kann.',
            'Weil der Compiler in jedem Modul die vollständige Objektgröße (`sizeof(Ort)`) und das Speicherlayout kennen muss.',
            'Weil `private`-Attribute nicht in `.cpp`-Dateien erlaubt sind.',
            'Nur wegen des Makefiles, der Compiler braucht sie nicht.',
          ],
          correctIndex: 1,
          explanation:
            'Wenn Client-Code z. B. `Ort hannover {...};` auf dem Stack anlegt, muss der Compiler exakt wissen, wie groß ein `Ort`-Objekt ist. Dafür braucht er alle Attribute im Header.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-1-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-klassen-programmstruktur',
          type: 'single-choice',
          question: 'Welchen Typ und Zweck hat `this` in einer regulären (nicht-`const`) Methode der Klasse `Ort`?',
          options: [
            'Es ist eine Referenz `Ort&` auf das globale Objekt.',
            'Es ist ein Zeiger `Ort*` auf das aktuelle Objekt, über den z. B. `this->breite` auf verdeckte Attribute zugreift.',
            'Es ist ein Zeiger auf den Destruktor der Klasse.',
            'Es ist in C++ nur in Konstruktoren erlaubt.',
          ],
          correctIndex: 1,
          explanation:
            '`this` ist ein Zeiger (`Ort*`) auf die Objektinstanz, auf der die Methode aufgerufen wurde. Damit lassen sich gleichnamige Parameter und Attribute eindeutig unterscheiden.',
          difficulty: 'basis',
        },
        {
          id: 'q9-1-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-klassen-programmstruktur',
          type: 'single-choice',
          question: 'Wofür steht der Scope-Operator `::` in `double Ort::getBreite()` in `Ort.cpp`?',
          options: [
            'Er deklariert einen Namensraum `Ort`.',
            'Er ordnet die außerhalb der Klasse definierte Methode eindeutig der Klasse `Ort` zu.',
            'Er ruft eine statische Java-Methode auf.',
            'Er markiert eine Methode als `private`.',
          ],
          correctIndex: 1,
          explanation:
            'Bei getrennter Implementierung in `.cpp` ordnet `Klassenname::Methodenname` die Funktionsdefinition der Klasse zu — das ist der Klassen-Scope, kein `namespace`.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch9-konstruktion-destruktion-copy',
      chapterId: 'ch9-klassen-objekte',
      number: '9.2',
      title: 'Konstruktion, Destruktion und Copy-Konstruktor',
      subtitle: 'Stack/Datensegment/Heap, delete, Initialisierungsliste, flache vs. tiefe Kopie & Quiz 10.1–10.4',
      readingTimeMin: 15,
      tags: ['Konstruktor', 'Destruktor', 'new/delete', 'Initialisierungsliste', 'Copy-Konstruktor'],
      summary:
        'Wann Objekte auf Stack, im Datensegment oder per new/delete auf dem Heap entstehen und vergehen, warum Initialisierungslisten unverzichtbar sind und wie sich der Copy-Konstruktor von einer Zuweisung unterscheidet.',
      sections: [
        {
          id: 'speicherklassen-und-destruktor',
          heading: '1. Speicherklassen von Objekten und Destruktor',
          blocks: [
            {
              type: 'paragraph',
              text: 'Anders als in Java müssen Objekte in C++ nicht zwingend auf dem Heap liegen. Sie können lokal auf dem Stack, global im Datensegment oder dynamisch auf dem Heap leben — in allen drei Fällen läuft bei der Erzeugung automatisch ein Konstruktor und am Lebensende der Destruktor.',
            },
            {
              type: 'table',
              title: 'Objekt-Speicherklassen im Sprachvergleich',
              headers: ['Speicherort', 'C', 'Java', 'C++'],
              rows: [
                ['Lokal (Stack)', '`int localVar;` (`auto`)', 'Nur elementare Typen', '`MyObject obj {...};` — auch anonym: `print(MyObject{...});`'],
                ['Global (Datensegment)', '`int globalVar;`', 'Nicht möglich', '`MyObject globalObj {...};`'],
                ['Dynamisch (Heap)', '`malloc(...)` / `free(...)`', 'Immer (`new`), Garbage Collector', '`MyObject* p { new MyObject {...} };` bis `delete p;`'],
              ],
            },
            {
              type: 'bullets',
              title: 'Regeln für den Destruktor (~MyClass)',
              items: [
                'Name ist `~Klassenname()`, **keine Parameter**, **kein Rückgabetyp**, höchstens **ein** Destruktor pro Klasse.',
                'Aufgabe: Freigabe von Ressourcen (Speicher mit `free`/`delete[]`, offene Dateien, Sperren).',
                'Wird fast nie direkt aufgerufen — der Compiler fügt den Aufruf automatisch ein (am Block-/Funktionsende, bei Programmende oder bei `delete`).',
              ],
            },
          ],
        },
        {
          id: 'dynamische-objekte-new-delete',
          heading: '2. Dynamische Objekte (new / delete) und Use-after-free',
          blocks: [
            {
              type: 'paragraph',
              text: '`new Ort {...}` reserviert Speicher auf dem Heap, führt den passenden Konstruktor aus und liefert einen Zeiger `Ort*`. Da C++ keine Garbage Collection besitzt, muss jedes mit `new` erzeugte Objekt explizit mit `delete` freigegeben werden.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Dynamisches Objekt anlegen, nutzen und korrekt löschen',
              code: `Ort* hannover { new Ort {52.3667, 9.71667, 55.0, "Hannover"} };
cout << "Neuer Ort heißt " << hannover->getName() << endl;

delete hannover;      // 1. ruft ~Ort() auf *hannover auf, 2. gibt Speicher frei
hannover = nullptr;   // Schutz vor versehentlicher Weiterverwendung`,
              highlightLines: [1, 4, 5],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Use-after-free nach delete!',
              body: 'Nach `delete hannover;` ist `*hannover` bereits zerstört. Ein Zugriff wie `hannover->getLaenge()` kann zufällig noch scheinbar funktionieren, erzeugt aber **undefiniertes Verhalten** (Crash oder Datenmüll).',
              code: `delete hannover;
cout << hannover->getLaenge() << endl; // FEHLER: *hannover schon gelöscht!`,
            },
          ],
        },
        {
          id: 'ueberladen-und-initialisierungsliste',
          heading: '3. Überladene Konstruktoren, Standard-Konstruktor und Initialisierungsliste',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine Klasse kann mehrere Konstruktoren mit unterschiedlichen Parameterlisten anbieten. Sobald man allerdings **mindestens einen eigenen Konstruktor** definiert, erzeugt der Compiler **keinen** parameterlosen Standard-Konstruktor mehr automatisch — falls `Ort nirgends {};` möglich sein soll, muss `Ort();` selbst deklariert werden.',
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Standard-Konstruktor initialisiert keine elementaren Attribute!',
              body: 'Der automatisch erzeugte Standard-Konstruktor ruft zwar die Standard-Konstruktoren aller eingebetteten Attribut-Objekte auf, lässt `int`, `double` oder rohe Zeiger aber **uninitialisiert** (Zufallswerte)!',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Konstruktor mit Initialisierungsliste',
              code: `Ort::Ort(double breite, double laenge, const char* name)
    : breite {breite}, laenge {laenge}, hoehe {0.0} {
    initName(name);
}`,
              highlightLines: [2],
            },
            {
              type: 'bullets',
              title: 'Regeln zur Initialisierungsliste',
              items: [
                'Gleichnamige Parameter und Attribute funktionieren problemlos (`breite {breite}`).',
                '**`const`-Attribute und Referenz-Attribute (`&`) müssen zwingend** über die Initialisierungsliste initialisiert werden — im Rumpf wäre es bereits eine unerlaubte Zuweisung.',
                'Reihenfolge: Zuerst läuft die Initialisierungsliste, danach der Konstruktorrumpf.',
                '**Klausurfalle Reihenfolge:** Innerhalb der Initialisierungsliste wird **nicht** in der geschriebenen Reihenfolge nach dem `:`, sondern streng in der **Deklarationsreihenfolge der Attribute in der Klasse** initialisiert (damit der Destruktor eindeutig umgekehrt aufräumen kann).',
              ],
            },
          ],
        },
        {
          id: 'copy-konstruktor-vs-zuweisung',
          heading: '4. Copy-Konstruktor vs. Zuweisung (=)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Copy-Konstruktor** hat die Signatur `Klassenname(const Klassenname&)` und erzeugt ein **neues** Objekt als Kopie eines bestehenden. Das Quellobjekt wird als `const`-Referenz übergeben: `const` schützt das Original, und `&` verhindert Effizienzverluste sowie eine Endlosrekursion durch Call-by-Value.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Tiefe Kopie im Copy-Konstruktor von Ort',
              code: `Ort::Ort(const Ort& old) {
    this->breite = old.breite;
    this->laenge = old.laenge;
    this->hoehe  = old.hoehe;
    initName(old.name);   // allokiert eigenen Speicher für die Zeichenkette!
}`,
              highlightLines: [1, 5],
            },
            {
              type: 'comparison',
              leftTitle: 'Copy-Konstruktor wird aufgerufen bei …',
              leftCode: `Ort h2 {hannover};    // Direkte Kopie
Ort h3 = hannover;    // Initialisierung (= ist hier KEINE Zuweisung!)
foo(hannover);        // Call-by-Value Parameter`,
              leftPoints: [
                'Es entsteht ein **neues** Objekt.',
                'Standard-Copy-Konstruktor des Compilers kopiert Zeiger leider nur flach (Bit für Bit)!',
                'Bei eigenen Heap-Ressourcen (`char* name`) ist ein eigener Copy-Konstruktor Pflicht.',
              ],
              rightTitle: 'Zuweisung (operator=) wird aufgerufen bei …',
              rightCode: `Ort h2 {};           // Erst Standard-Konstruktor
h2 = hannover;       // Bereits existierendes Objekt überschreiben!`,
              rightPoints: [
                'Beide Objekte existieren **bereits** vor der Zeile.',
                'Ohne eigenes `operator=` kopiert C++ Zeiger flach (Memory Leak + doppeltes `free`).',
                'Lösung: Überladen von `operator=` (siehe Lektion 9.4).',
              ],
            },
            {
              type: 'lab',
              labId: 'cpp-oop-lifecycle',
              initialTab: 'lifecycle',
              title: 'Live-Tracer: Quiz 10.1–10.5 Schritt für Schritt',
              intro:
                'Verfolge im interaktiven Tracer Zeile für Zeile, wann Konstruktoren, Copy-Konstruktoren, Zuweisungen und Destruktoren ausgelöst werden.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Objekte in C++ können auf Stack (Blockende), global (Programmende) oder auf dem Heap (`new` / `delete`) leben.',
        '`delete p;` ruft **erst den Destruktor** auf `*p` auf und gibt **danach** den Heap-Speicher frei.',
        'Definiert man einen eigenen Konstruktor, fällt der automatische Standard-Konstruktor weg.',
        'Initialisierungslisten (`: attr {val}`) sind Pflicht für `const`- und Referenz-Attribute und laufen in **Deklarationsreihenfolge** der Klasse.',
        '`Ort b = a;` (bei Neudeklaration) ruft den **Copy-Konstruktor** auf; `b = a;` auf einem schon bestehenden `b` ruft **`operator=`** auf.',
      ],
      relatedLessonIds: [
        'ch5-speicherklassen-sichtbarkeit',
        'ch8-speicher-ueberladen',
        'ch8-datentypen-initialisierung',
        'ch9-komposition-const-methoden',
        'ch9-operatoren-dreier-regel',
      ],
      labId: 'cpp-oop-lifecycle',
      quiz: [
        {
          id: 'q9-2-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-konstruktion-destruktion-copy',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.1: Welche Ausgabe erzeugt `aufgabe()` (mit `X()` -> `S0`, `X(int pi)` -> `+pi`, `~X()` -> `-i`)?',
          code: `void aufgabe() {
    X* p { new X {8} };
    X a {};
    a.i++;
    delete p;
}`,
          options: [
            '`+8 S0 -0 -8`',
            '`S0 +8 -8 -1`',
            '`+8 S0 -8 -1`',
            '`+8 S0 -1 -8`',
          ],
          correctIndex: 2,
          explanation:
            '1) `new X {8}` gibt `+8` aus. 2) `X a {};` ruft Standard-Konstruktor `S0` auf. 3) `a.i++` setzt `a.i` auf `1`. 4) `delete p;` destruiert `*p` (`-8`). 5) Am Funktionsende wird `a` destruiert (`-1`).',
          difficulty: 'klausur',
        },
        {
          id: 'q9-2-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-konstruktion-destruktion-copy',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.2: Welche Ausgabe erzeugt `aufgabe()`?',
          code: `void aufgabe() {
    if (true) {
        X f;
    }
    X b {4};
}`,
          options: [
            '`S0 +4 -4 -0`',
            '`S0 -0 +4 -4`',
            '`+4 S0 -0 -4`',
            '`S0 +4 -0 -4`',
          ],
          correctIndex: 1,
          explanation:
            '`f` lebt nur bis zur schließenden Klammer `}` des `if`-Blocks (`S0` und sofort `-0`), bevor `b` konstruiert (`+4`) und am Funktionsende destruiert (`-4`) wird.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-2-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-konstruktion-destruktion-copy',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.3: Welche Ausgabe erzeugt `aufgabe()` (Copy-Konstruktor `X(const X& x)` gibt `C` + `x.i` aus)?',
          code: `void aufgabe() {
    X a {3};
    while (a.i >= 3) {
        X b {a};
        a.i--;
    }
}`,
          options: [
            '`+3 C3 -2 -3`',
            '`+3 C3 C2 -2 -3`',
            '`+3 C3 -3 -2`',
            '`+3 +3 -3 -2`',
          ],
          correctIndex: 2,
          explanation:
            '`a` startet mit `+3`. In der Schleife entsteht `b` per Copy-Konstruktor (`C3`). Dann wird `a.i` auf `2` dekrementiert. Am Schleifenende stirbt `b` (`-3`), die Schleife bricht ab und am Funktionsende stirbt `a` (`-2`).',
          difficulty: 'klausur',
        },
        {
          id: 'q9-2-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-konstruktion-destruktion-copy',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.4: Welche Ausgabe entsteht durch `d = a;`?',
          code: `void aufgabe() {
    X a {3};
    for (int k = 7; k < 8; k++) {
        X d {k};
        d = a;
    }
}`,
          options: [
            '`+3 +7 -3 -3`',
            '`+3 +7 C3 -3 -3`',
            '`+3 C7 -7 -3`',
            '`+3 +7 -7 -3`',
          ],
          correctIndex: 0,
          explanation:
            '`X d {k};` erzeugt `d` mit `i = 7` (`+7`). Danach ist `d = a;` eine gewöhnliche **Zuweisung**, kein Copy-Konstruktor — sie überschreibt `d.i` mit `3`. Am Schleifenende wird `d` destruiert (`-3`), am Funktionsende `a` (`-3`).',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch9-komposition-const-methoden',
      chapterId: 'ch9-klassen-objekte',
      number: '9.3',
      title: 'Objektkomposition und const-Methoden',
      subtitle: 'Eingebettete Attribut-Objekte, Konstruktions-/Destruktionsreihenfolge, const-Korrektheit & ostringstream',
      readingTimeMin: 14,
      tags: ['Komposition', 'const-Methoden', 'ostringstream', 'Quiz 10.5–10.7'],
      summary:
        'Warum C++ Attribut-Objekte physisch einbettet, in welcher Reihenfolge Teilobjekte konstruiert und destruiert werden, weshalb Beobachter const sein müssen und wie toString() mit ostringstream arbeitet.',
      sections: [
        {
          id: 'objektkomposition',
          heading: '1. Objektkomposition („hat-ein“-Beziehung)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ersetzt man `char* name` in `Ort` durch ein Attribut vom Typ `std::string`, besitzt `Ort` ein Objekt einer anderen Klasse als Attribut — man spricht von **Komposition**. Ein angenehmer Nebeneffekt: Der Standard-Copy-Konstruktor ruft nun automatisch den Copy-Konstruktor von `string` auf.',
            },
            {
              type: 'comparison',
              leftTitle: 'C++: Physische Einbettung',
              leftCode: `class Ort {
    double breite, laenge, hoehe;
    string name; // Volles Objekt im Speicher von Ort
};`,
              leftPoints: [
                'Das `string`-Objekt liegt **direkt im Speicherbereich** jedes `Ort`-Objekts.',
                'Kein `malloc`/`free` im eigenen Code nötig — `string` verwaltet sich selbst.',
                'Der Compiler ruft Konstruktoren und Destruktoren der Attribut-Objekte automatisch mit auf.',
              ],
              rightTitle: 'Java: Referenz auf Heap-Objekt',
              rightCode: `class Ort {
    double breite, laenge, hoehe;
    String name; // Nur Referenz auf separates Heap-Objekt
}`,
              rightPoints: [
                'Ein `String`-Attribut in Java ist immer nur eine **Referenz** auf ein separates Objekt auf dem Heap.',
                'Referenz kann `null` sein; Speicherbereinigung übernimmt der Garbage Collector.',
              ],
            },
          ],
        },
        {
          id: 'konstruktions-destruktions-reihenfolge',
          heading: '2. Konstruktions- und Destruktionsreihenfolge',
          blocks: [
            {
              type: 'diagram',
              title: 'Lebenszyklus bei zusammengesetzten Objekten (Komposition)',
              ascii: `KONSTRUKTION (von innen nach außen):
  1. Attribut-Objekte (in Deklarationsreihenfolge in der Klasse)
       - explizit über Initialisierungsliste (: name {pname})
       - oder implizit über deren Standard-Konstruktor
  2. Übrige Initialisierungsliste (elementare Attribute)
  3. Konstruktorrumpf der umfassenden Klasse { ... }

DESTRUKTION (exakt umgekehrt, von außen nach innen):
  1. Destruktorrumpf der umfassenden Klasse ~Ort() { ... }
  2. Destruktoren der Attribut-Objekte (umgekehrte Deklarationsreihenfolge)`,
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Ort mit string-Attribut in der Initialisierungsliste',
              code: `Ort::Ort() {
    // Impliziter Aufruf von string::string() für name vor diesem Rumpf!
    breite = laenge = hoehe = 0.0;
}

Ort::Ort(double pbreite, double plaenge, double phoehe, const char* pname)
    : name {pname} {   // Expliziter Aufruf von string::string(const char*)
    breite = pbreite; laenge = plaenge; hoehe = phoehe;
}`,
              highlightLines: [2, 7],
            },
          ],
        },
        {
          id: 'const-methoden',
          heading: '3. const-Methoden (Beobachtermethoden)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Versucht man im Copy-Konstruktor `Ort::Ort(const Ort& old)` eine Methode wie `old.getBreite()` aufzurufen, ohne dass `getBreite` als `const` markiert ist, verweigert der Compiler den Build:',
            },
            {
              type: 'code',
              language: 'text',
              title: 'Typische Compiler-Fehlermeldung bei fehlendem const',
              code: `error: no matching function for call to 'Ort::getBreite() const'
note: candidates are: double Ort::getBreite() <near match>`,
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Korrekte Deklaration und Definition von const-Methoden',
              code: `// Ort.h
class Ort {
public:
    double getBreite() const;
    double getLaenge() const;
    const string& getName() const;
};

// Ort.cpp
double Ort::getBreite() const {
    return breite;
}`,
              highlightLines: [4, 5, 6, 10],
            },
            {
              type: 'bullets',
              title: 'Regeln für const-Methoden',
              items: [
                '`const` steht **hinter der Parameterliste** und ist Teil der Signatur (muss in `.h` **und** `.cpp` stehen!).',
                'In einer `const`-Methode der Klasse `C` hat `this` den Typ **`const C*`** statt `C*` — Attribute lassen sich darüber nicht verändern.',
                'Auf `const`-Objekten und `const`-Referenzen dürfen **ausschließlich** `const`-Methoden aufgerufen werden.',
                'Auf veränderlichen Objekten dürfen sowohl `const`- als auch nicht-`const`-Methoden aufgerufen werden.',
              ],
            },
            {
              type: 'lab',
              labId: 'cpp-oop-lifecycle',
              initialTab: 'const-methods',
              title: 'Interaktiver const-Methoden- & this-Prüfer',
              intro:
                'Teste selbst, welche Kombinationen aus Objekt-Qualifizierung, Methodensignatur (`const`) und `this`-Rückgabe der C++-Compiler akzeptiert.',
            },
          ],
        },
        {
          id: 'tostring-ostringstream',
          heading: '4. Beispiel: toString() const mit ostringstream',
          blocks: [
            {
              type: 'paragraph',
              text: 'Eine typische Beobachtermethode `toString() const` formatiert den Objektzustand mithilfe von `ostringstream` aus `<sstream>` (vergleichbar mit Javas `StringBuilder`) und Format-Manipulatoren wie `fixed` und `setprecision(1)` aus `<iomanip>`.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Ort::toString() const mit ostringstream',
              code: `// Ort.cpp
#include "Ort.h"
#include <iomanip>
#include <sstream>
using namespace std;

string Ort::toString() const {
    ostringstream os {};
    os << fixed << setprecision(1) << name
       << " (" << breite << "°B, "
       << laenge << "°L, "
       << hoehe << " m ü. NN)";
    return os.str(); // zusammengesetzten string zurückgeben
}`,
              highlightLines: [7, 8, 9, 13],
            },
          ],
        },
      ],
      keyTakeaways: [
        'Bei Komposition liegen Attribut-Objekte physisch im Speicher des umfassenden Objekts.',
        'Konstruktion läuft von **innen nach außen** (erst Attribut-Objekte in Deklarationsreihenfolge, dann umfassender Rumpf); Destruktion läuft exakt umgekehrt.',
        'Bei `const`-Methoden gehört `const` hinter die Parameterliste in Header **und** Implementierung; `this` hat darin den Typ `const C*`.',
        'Alle reinen Beobachtermethoden sollten grundsätzlich als `const` deklariert werden.',
      ],
      relatedLessonIds: [
        'ch9-konstruktion-destruktion-copy',
        'ch8-const-ref-range-for',
        'ch4-zeiger-auf-zeiger-const',
        'ch9-exceptions-streams',
      ],
      labId: 'cpp-oop-lifecycle',
      quiz: [
        {
          id: 'q9-3-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-komposition-const-methoden',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.5: Welche Ausgabe erzeugt `aufgabe()` (Klasse `Y` enthält Attribut `X x;` und `int i;`)?',
          code: `void aufgabe() {
    Y f {};
    if (true) {
        Y g {f};
        g.i = 9;
        f.i = 7;
    }
}`,
          options: [
            '`YS0 XS YC0 XC Y-9 X- Y-7 X-`',
            '`XS YS0 XC YC0 X- Y-9 X- Y-7`',
            '`XS YS0 XC YC0 Y-9 X- Y-7 X-`',
            '`XS YS0 XC YC0 Y-7 X- Y-9 X-`',
          ],
          correctIndex: 2,
          explanation:
            'Bei `f` wird zuerst Attribut `x` (`XS`), dann `Y()` (`YS0`) ausgeführt. Bei `g` zuerst `x {y.x}` (`XC`), dann `YC0`. Am `if`-Ende stirbt `g` (`Y-9` dann `X-`), am Funktionsende `f` (`Y-7` dann `X-`).',
          difficulty: 'klausur',
        },
        {
          id: 'q9-3-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-komposition-const-methoden',
          type: 'code-output',
          language: 'cpp',
          question: 'Quiz 10.6: Wie oft werden hier `string`-Konstruktoren / -Destruktoren aufgerufen (und warum stürzt das Programm ab)?',
          code: `class X {
public:
    string* s;
    X()            { s = new string{}; }
    X(string& ps)  : s {&ps} { }
    ~X()           { delete s; }
};

void aufgabe() {
    string leer {""};
    X a {};
    X b {leer};
}`,
          options: [
            '`3 / 3` (alles korrekt)',
            '`2 / 3` (Stack-Objekt `leer` wird unzulässig per `delete` und danach ein zweites Mal destruiert)',
            '`2 / 2` (beide Strings werden einmal freigegeben)',
            '`3 / 2` (Memory Leak bei `a`)',
          ],
          correctIndex: 1,
          explanation:
            'Nur `leer` und `*a.s` werden konstruiert (2 Konstruktoren). `b.s` speichert nur `&leer`. Beim Verlassen von `aufgabe()` führt `~X()` von `b` ein unzulässiges `delete &leer` auf Stack-Speicher aus, `~X()` von `a` löscht `*a.s`, und anschließend wird `leer` nochmals regulär destruiert (3 Destruktoren -> UB/Absturz).',
          difficulty: 'vertiefung',
        },
        {
          id: 'q9-3-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-komposition-const-methoden',
          type: 'single-choice',
          question: 'Quiz 10.7: Welche der vier Klassen kompiliert NICHT?',
          code: `class A { public:       A* get() const { return this; } };
class B { public:       B* get()       { return this; } };
class C { public: const C* get() const { return this; } };
class D { public: const D* get()       { return this; } };`,
          options: ['Nur `A`', 'Nur `D`', '`A` und `D`', 'Nur `C`'],
          correctIndex: 0,
          explanation:
            'In `A::get() const` hat `this` den Typ `const A*` und darf nicht als nicht-konstanter Zeiger `A*` zurückgegeben werden (das würde `const` aushebeln). In `D` ist das Einschränken von `D*` auf `const D*` hingegen erlaubt.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-3-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-komposition-const-methoden',
          type: 'single-choice',
          question: 'Welchen Header und welche Methode braucht man, um einen `ostringstream os` am Ende als `std::string` zurückzugeben?',
          options: [
            '`<iostream>` und `os.toString()`',
            '`<sstream>` und `os.str()`',
            '`<cstring>` und `os.c_str()`',
            '`<fstream>` und `os.flush()`',
          ],
          correctIndex: 1,
          explanation:
            '`std::ostringstream` ist in `<sstream>` deklariert; den aufgebauten Textinhalt liefert die Methode `.str()`.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch9-operatoren-dreier-regel',
      chapterId: 'ch9-klassen-objekte',
      number: '9.4',
      title: 'Operatoren und Dreier-Regel',
      subtitle: 'Operator-Methoden (+, [], =, +=), tiefe Zuweisung, Rule of Three & Quiz 10.8',
      readingTimeMin: 15,
      tags: ['Operatorüberladung', 'operator[]', 'operator=', 'Dreier-Regel', 'Vektor'],
      summary:
        'Wie Operatoren mathematische Ausdrücke und Indexzugriffe mit Bereichsprüfung lesbar machen, wie operator= korrekt implementiert wird und warum Copy-Konstruktor, Destruktor und operator= immer zusammengehören.',
      sections: [
        {
          id: 'vektor-und-operator-methoden',
          heading: '1. Motivation und Operator-Methoden am Beispiel Vektor',
          blocks: [
            {
              type: 'paragraph',
              text: 'Für eine Klasse `Vektor` mit dynamischem Array `double* elems` werden Methodenketten wie `a.plus(b.smult(2.0)).minus(basis).sprod(z)` schnell unleserlich. In C++ lassen sich Standardoperatoren für eigene Klassen als Methoden `operator op(...)` definieren — der Compiler übersetzt `a + b` in `a.operator+(b)`.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Operator-Methoden in vektor.h und vektor.cc',
              code: `// vektor.h
#define N 3
class Vektor {
private:
    double* elems;
public:
    Vektor();
    Vektor(const Vektor& v);
    ~Vektor();
    Vektor& operator = (const Vektor& other);

    Vektor operator + (const Vektor& v) const;
    Vektor operator - (const Vektor& v) const;
    double operator * (const Vektor& v) const;
};

// vektor.cc
Vektor Vektor::operator + (const Vektor& v) const {
    Vektor result {};
    for (int i = 0; i < N; ++i)
        result.elems[i] = this->elems[i] + v.elems[i];
    return result;
}`,
              highlightLines: [12, 13, 14, 18],
            },
          ],
        },
        {
          id: 'index-operator',
          heading: '2. Der Index-Operator operator[]',
          blocks: [
            {
              type: 'paragraph',
              text: 'Durch Überladen von `operator[]` lässt sich ein Objekt wie ein eingebautes Array verwenden — jedoch inklusive Indexprüfung! Gibt `operator[]` eine **Referenz (`double&`)** zurück, funktioniert sogar schreibender Zugriff auf der linken Seite einer Zuweisung (`v[1] = 3.14;`).',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Index-Operator mit Bereichsprüfung und Referenz-Rückgabe',
              code: `double& Vektor::operator [] (int index) {
    if (index < 0 || index >= N)
        throw invalid_argument("Indexfehler");
    return elems[index];
}

// Nutzung:
Vektor v {}, w {};
v[1] = 3.14;               // schreibend dank double&
double x = (v + w)[2];     // lesend auf temporärem Vektor`,
              highlightLines: [1, 2, 4, 9],
            },
            {
              type: 'callout',
              variant: 'tip',
              title: 'Beliebige Indextypen möglich',
              body: 'Der Parametertyp von `operator[]` muss kein `int` sein — etwa bei einer Hashtabelle (`int& HashTable::operator[](string key)` für `wordCount[word]`).',
            },
          ],
        },
        {
          id: 'zuweisungsoperator-und-dreier-regel',
          heading: '3. Zuweisungsoperator (operator=) und die Dreier-Regel',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die Standardzuweisung `=` des Compilers kopiert Zeigerattribute wie `double* elems` nur **flach** (Adresse wird kopiert -> Memory Leak des alten Arrays, doppeltes `delete[]` im Destruktor, ungewolltes Aliasing). Klassen mit eigenen dynamischen Ressourcen benötigen deshalb eine **tiefe Zuweisung** nach festem 4-Schritte-Muster:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Korrekter Zuweisungsoperator und Delegation aus dem Copy-Konstruktor',
              code: `Vektor& Vektor::operator = (const Vektor& other) {
    if (this == &other) return *this;  // 1. Schutz vor Selbstzuweisung (a = a)
    delete[] elems;                    // 2. Alte eigene Ressource freigeben
    elems = new double[N];             // 3. Neuen Speicher anlegen ...
    for (int i = 0; i < N; ++i)        //    ... und Werte tief kopieren
        elems[i] = other.elems[i];
    return *this;                      // 4. Referenz für Kettenzuweisung (a = b = c)
}

// Code-Duplikation vermeiden: Copy-Konstruktor delegiert an operator=
Vektor::Vektor(const Vektor& v) {
    elems = nullptr;   // PFLICHT, weil operator= delete[] elems aufruft!
    *this = v;
}`,
              highlightLines: [1, 2, 3, 7, 12, 13],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Die Dreier-Regel (Rule of Three)',
              body: 'Eine Klasse benötigt entweder **keine** oder **alle drei** dieser Methoden: **1. Copy-Konstruktor** (`T(const T&)`), **2. Destruktor** (`~T()`), **3. Zuweisungsoperator** (`T& operator=(const T&)`). Fehlt auch nur eine davon bei Klassen mit `new[]`/`malloc`, drohen Memory Leaks oder Double-Free-Abstürze!',
            },
            {
              type: 'lab',
              labId: 'cpp-oop-lifecycle',
              initialTab: 'rule-of-three',
              title: 'Dreier-Regel- & Speicher-Simulator (flache vs. tiefe Kopie)',
              intro:
                'Vergleiche im Simulator, wie die flache Standardkopie bei `Vektor b = a;` oder `a = a;` zu Double-Free und Leaks führt und wie die Dreier-Regel das Problem löst.',
            },
          ],
        },
        {
          id: 'einschraenkungen-operatoren',
          heading: '4. Einschränkungen und Verbundoperatoren (+=)',
          blocks: [
            {
              type: 'bullets',
              items: [
                '**Fast alle Operatoren überladbar:** Arithmetik, Vergleich, Logik, `&`, `*`, `->`, `[]`, `new`, `delete` usw.',
                '**Keine neuen Zeichen:** Neue Operatoren wie `**` (Potenz) lassen sich nicht erfinden.',
                '**Vorrang und Stelligkeit fest:** Punkt-vor-Strich (`*` vor `+`) und Parameteranzahl bleiben unveränderlich.',
                '**Mindestens ein Klassenobjekt:** Man kann keine Operatoren für reine Basistypen wie `int + int` umdefinieren.',
                '**Keine Automatismen bei `+=`:** Selbst wenn `operator+` und `operator=` definiert sind, existiert `operator+=` **nicht** automatisch — er muss explizit geschrieben werden.',
              ],
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Verbundoperator operator+= für Vektor',
              code: `Vektor& Vektor::operator += (const Vektor& v) {
    for (int i = 0; i < N; ++i)   // Bei += ist Selbstzuweisung (a += a) harmlos
        elems[i] += v.elems[i];
    return *this;
}`,
            },
          ],
        },
      ],
      keyTakeaways: [
        'Die **Dreier-Regel**: Destruktor, Copy-Konstruktor und `operator=` gehören bei eigener Ressourcenverwaltung immer zusammen.',
        '`operator=` muss (1) `if (this == &other) return *this;` prüfen, (2) alte Ressourcen freigeben, (3) neu anlegen/kopieren und (4) `*this` als Referenz `T&` zurückgeben.',
        'Delegiert der Copy-Konstruktor an `*this = other;`, muss der Zeiger vorher zwingend auf `nullptr` stehen.',
        '`operator[]` gibt für schreibenden Zugriff eine Referenz `T&` zurück; `operator+=` folgt **nicht** automatisch aus `+` und `=`.',
      ],
      relatedLessonIds: [
        'ch9-konstruktion-destruktion-copy',
        'ch9-io-operatoren-friend',
        'ch8-referenzen',
        'ch9-exceptions-streams',
      ],
      labId: 'cpp-oop-lifecycle',
      quiz: [
        {
          id: 'q9-4-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-operatoren-dreier-regel',
          type: 'single-choice',
          question: 'Quiz 10.8: Welcher Teil dieser fehlerhaften `operator=`-Methode ist für sich genommen noch gültiges (wenn auch ineffizientes) C++?',
          code: `class Storage {
    int* data;
public:
    Storage operator = (const Storage other) {
        data = other.data;
        return this;
    }
};`,
          options: [
            'Rückgabetyp `Storage`',
            'Parametertyp `const Storage` (Call-by-Value)',
            'Zuweisung `data = other.data;`',
            'Rückgabe `return this;`',
          ],
          correctIndex: 1,
          explanation:
            '`const Storage` als Wertparameter ist zwar ineffizient (löst eine Kopie aus, besser `const Storage&`), aber syntaktisch/semantisch gültiges C++. Dagegen verfehlt `Storage` Kettenzuweisungen, `data = other.data` erzeugt eine flache Kopie/Leak, und `return this;` ist ein Typfehler (`Storage*` statt `Storage`).',
          difficulty: 'klausur',
        },
        {
          id: 'q9-4-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-operatoren-dreier-regel',
          type: 'single-choice',
          question: 'Warum prüft man in `Vektor::operator=` gleich zu Beginn `if (this == &other) return *this;`?',
          options: [
            'Um den Copy-Konstruktor aufzurufen.',
            'Damit bei `v = v;` nicht zuerst `delete[] elems` den eigenen Speicher zerstört, bevor kopiert werden soll.',
            'Weil C++ Selbstzuweisungen sonst als Syntaxfehler ablehnt.',
            'Um `other` als `const` zu markieren.',
          ],
          correctIndex: 1,
          explanation:
            'Ohne Selbstzuweisungsprüfung würde `delete[] elems;` bei `v = v` auch `other.elems` (denselben Speicher) freigeben, sodass danach aus gelöschtem Speicher gelesen würde.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-4-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-operatoren-dreier-regel',
          type: 'single-choice',
          question: 'Welche drei Methoden bilden zusammen die Dreier-Regel (Rule of Three)?',
          options: [
            'Standard-Konstruktor, Getter, Setter',
            'Copy-Konstruktor, Destruktor, Zuweisungsoperator (`operator=`)',
            'Konstruktor, `operator+`, `operator<<`',
            '`new`, `delete`, `malloc`',
          ],
          correctIndex: 1,
          explanation:
            'Verwaltet eine Klasse eine Ressource selbst (z. B. `double* elems`), braucht sie Destruktor, Copy-Konstruktor und Zuweisungsoperator `operator=`.',
          difficulty: 'basis',
        },
        {
          id: 'q9-4-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-operatoren-dreier-regel',
          type: 'single-choice',
          question: 'Warum muss `elems = nullptr;` gesetzt werden, wenn ein Copy-Konstruktor `*this = v;` aufruft?',
          options: [
            'Weil `nullptr` automatisch `N` Elemente allokiert.',
            'Weil `operator=` zuerst `delete[] elems` ausführt — auf einem uninitialisierten Zeiger wäre das undefiniertes Verhalten, auf `nullptr` ist es sicher wirkungslos.',
            'Weil der Destruktor sonst zweimal läuft.',
            'Nur um eine Compiler-Warnung in C++20 zu vermeiden.',
          ],
          correctIndex: 1,
          explanation:
            'Im frisch entstehenden Objekt ist `elems` zunächst uninitialisiert. `delete[]` auf einen Zufallszeiger stürzt ab, während `delete[] nullptr` garantiert nichts tut.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch9-io-operatoren-friend',
      chapterId: 'ch9-klassen-objekte',
      number: '9.5',
      title: 'Ein-/Ausgabe-Operatoren, friend und Best Practices',
      subtitle: 'Globales Überladen von << und >> (Aufgabe 10.1), friend-Deklarationen und Entwurfsregeln',
      readingTimeMin: 11,
      tags: ['operator<<', 'operator>>', 'friend', 'Kapselung', 'Best Practices'],
      summary:
        'Warum Stream-Operatoren << und >> als globale Funktionen geschrieben werden müssen, wie friend gezielt private-Zugriff erlaubt und wann Operatorüberladung sinnvoll oder schädlich ist.',
      sections: [
        {
          id: 'ausgabe-und-eingabe-operator',
          heading: '1. Ausgabe- (<<) und Eingabe-Operator (>>) als globale Funktionen',
          blocks: [
            {
              type: 'paragraph',
              text: 'Für `cout << v;` steht `cout` (Typ `ostream`) links und `v` rechts. Als Methode müsste `operator<<` daher in der Standardbibliotheksklasse `ostream` ergänzt werden — diese darf und kann man nicht ändern. Die Lösung ist eine **globale Funktion** mit `(ostream&, const Vektor&)`:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Globale Stream-Operatoren << und >> (inkl. Aufgabe 10.1)',
              code: `// Ausgabe-Operator (vektor.cc)
ostream& operator << (ostream& out, const Vektor& v) {
    out << "(" << v.elems[0] << ", " << v.elems[1] << ")";
    return out;   // Referenz ermöglicht Verkettung: cout << v1 << v2 << endl;
}

// Aufgabe 10.1: Eingabe-Operator für N = 2 (vektor.cc)
istream& operator >> (istream& in, Vektor& v) {
    in >> v.elems[0] >> v.elems[1];
    return in;    // v darf hier NICHT const sein, da es beschrieben wird!
}`,
              highlightLines: [2, 4, 8, 10],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Auflösung von cout << a << b',
              body: 'Der Compiler prüft zuerst, ob `ostream` eine passende Methode besitzt, und sucht anschließend nach einer globalen Funktion mit erstem Parameter `ostream&`. Durch Rückgabe von `out` bzw. `in` bleibt der Stream links für die nächste Verkettung erhalten.',
            },
          ],
        },
        {
          id: 'friend-deklarationen',
          heading: '2. friend-Deklarationen und Kapselung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Da globale Funktionen nicht Teil von `Vektor` sind, scheitert der Zugriff `v.elems[0]` zunächst mit `error: \'double* Vektor::elems\' is private`. Durch eine **`friend`-Deklaration** in der Klasse erlaubt man gezielt externen Funktionen, fremden Methoden oder ganzen Klassen den Zugriff auf `private`-Member:',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'friend-Deklarationen in class Vektor',
              code: `class Vektor {
    friend ostream& operator << (ostream& out, const Vektor& v);
    friend istream& operator >> (istream& in, Vektor& v);
    friend void Helfer1::foo();   // nur eine Methode einer anderen Klasse
    friend class Helfer2;         // alle Methoden der Klasse Helfer2
private:
    double* elems;
    // ...
};`,
              highlightLines: [2, 3, 4, 5],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'friend sparsam einsetzen!',
              body: '`friend` bricht die Datenkapselung auf und koppelt Implementierungsdetails nach außen. Nutze es nur dort, wo es technisch nötig ist (z. B. globale `<<`/`>>`-Operatoren oder symmetrische mathematische Operatoren).',
            },
          ],
        },
        {
          id: 'best-practices-operatoren',
          heading: '3. Entwurfsempfehlungen: Methode vs. globale Funktion',
          blocks: [
            {
              type: 'table',
              title: 'Wann Operator-Methode, wann globale Funktion?',
              headers: ['Kriterium / Operator', 'Empfohlene Form', 'Begründung'],
              rows: [
                ['`operator=`, `+=`, `[]`', 'Methode der Klasse', 'Verändert bzw. indiziert direkt das linke Zielobjekt (`*this`).'],
                ['`operator+`, `operator==`', 'Globale Funktion (ggf. `friend`)', 'Symmetrisch — gehört konzeptionell zu keinem der beiden Operanden allein.'],
                ['`operator<<`, `operator>>`', 'Globale Funktion (meist `friend`)', 'Linker Operand ist `ostream`/`istream`, den man nicht modifizieren kann.'],
              ],
            },
            {
              type: 'bullets',
              title: 'Operatoren sparsam und intuitiv überladen',
              items: [
                'Nur überladen, wenn die Bedeutung **sofort offensichtlich** ist (z. B. Mathematik: Vektoren, Matrizen, komplexe Zahlen; bekannte Container-Operationen wie `+=` zum Anhängen oder `&`/`->` für Smart Pointer).',
                'Willkürliche Konstrukte wie `x % "abc"` sind technisch möglich, machen Code aber unlesbar — genau wegen dieser Missbrauchsgefahr verzichtet Java auf Operatorüberladung.',
              ],
            },
          ],
        },
      ],
      keyTakeaways: [
        '`operator<<` und `operator>>` müssen globale Funktionen sein und `ostream&` bzw. `istream&` für Verkettungen zurückgeben.',
        'Bei `operator>>` darf der Zielparameter **nicht** `const` sein (`Vektor& v`).',
        '`friend` gewährt ausgewählten globalen Funktionen, Methoden oder Klassen Zugriff auf `private`-Attribute.',
        'Verändernde Operatoren (`=`, `+=`, `[]`) implementiert man als Methode, symmetrische bzw. Stream-Operatoren (`+`, `<<`, `>>`) als globale Funktion.',
      ],
      relatedLessonIds: [
        'ch9-operatoren-dreier-regel',
        'ch9-exceptions-streams',
        'ch8-namensraeume-io',
        'ch5-datenkapselung-opake-typen',
      ],
      quiz: [
        {
          id: 'q9-5-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-io-operatoren-friend',
          type: 'single-choice',
          question: 'Warum implementiert man `operator<<` für eine eigene Klasse `Vektor` als globale Funktion statt als Methode von `Vektor`?',
          options: [
            'Weil globale Funktionen in C++ immer schneller sind.',
            'Weil bei `cout << v` der linke Operand ein `ostream` (`cout`) ist — und man `ostream` nicht um eine neue Methode erweitern kann.',
            'Weil `Vektor::operator<<` in C++ verboten ist.',
            'Damit `v` darin verändert werden kann.',
          ],
          correctIndex: 1,
          explanation:
            'Bei `a.operator<<(b)` steht immer `a` links vom Operator. Da `cout` links steht, bräuchte man eine Methode in `std::ostream` — als globale Funktion `operator<<(ostream&, const Vektor&)` funktioniert es dagegen sauber.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-5-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-io-operatoren-friend',
          type: 'single-choice',
          question: 'Welche Signatur ist für den Eingabe-Operator (Aufgabe 10.1) korrekt?',
          options: [
            '`void operator>>(istream in, const Vektor& v);`',
            '`istream& operator>>(istream& in, const Vektor& v);`',
            '`istream& operator>>(istream& in, Vektor& v);`',
            '`Vektor& operator>>(Vektor& v, istream& in);`',
          ],
          correctIndex: 2,
          explanation:
            'Der Stream `in` und der Zielvektor `v` werden beim Einlesen verändert (dürfen nicht `const` sein), und die Rückgabe von `istream&` ermöglicht `cin >> v1 >> v2;`.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-5-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-io-operatoren-friend',
          type: 'single-choice',
          question: 'Was bewirkt `friend ostream& operator<<(ostream& out, const Vektor& v);` innerhalb von `class Vektor`?',
          options: [
            'Es macht die Funktion zu einer normalen Methode der Klasse `Vektor`.',
            'Es erlaubt dieser externen globalen Funktion den Zugriff auf `private`-Member (wie `v.elems`) von `Vektor`.',
            'Es macht `elems` für das gesamte Programm `public`.',
            'Es vererbt `Vektor` an `ostream`.',
          ],
          correctIndex: 1,
          explanation:
            'Eine `friend`-Deklaration hebt für genau die benannte Funktion, Methode oder Klasse den `private`-/`protected`-Schutz auf, ohne sie zu einer Klassenmethode zu machen.',
          difficulty: 'basis',
        },
        {
          id: 'q9-5-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-io-operatoren-friend',
          type: 'single-choice',
          question: 'Wieso gehört `friend` laut Vorlesung zu den sparsam einzusetzenden Sprachmitteln?',
          options: [
            'Weil der Compiler bei `friend` keinen Optimierer einschalten darf.',
            'Weil `friend` die Datenkapselung durchbricht und fremden Code an interne Attribute koppelt.',
            'Weil `friend` nur in `struct`, nicht in `class` funktioniert.',
            'Weil `friend` Speicher auf dem Heap verbraucht.',
          ],
          correctIndex: 1,
          explanation:
            'Jeder `friend` darf auf interne `private`-Implementierungsdetails zugreifen — ändern sich diese, muss auch der `friend` angepasst werden.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch9-exceptions-streams',
      chapterId: 'ch9-klassen-objekte',
      number: '9.6',
      title: 'Exceptions und Streams',
      subtitle: 'throw/catch ohne finally (RAII), Java-Vergleich sowie istream, ostream, fstream & stringstream',
      readingTimeMin: 11,
      tags: ['Exceptions', 'throw', 'catch(...)', 'Streams', 'ifstream', 'ofstream'],
      summary:
        'Unterschiede zwischen C++- und Java-Exceptions (beliebige Typen, fehlende throw-Klausel erlaubt alles, kein finally dank Destruktoren) sowie das vollständige C++-Stream-System.',
      sections: [
        {
          id: 'exceptions-in-cpp',
          heading: '1. Exceptions in C++ im Vergleich zu Java',
          blocks: [
            {
              type: 'bullets',
              title: 'Kernregeln zu throw, catch und Exception-Spezifikationen',
              items: [
                '**Stack-Objekt werfen:** Exceptions werden als anonyme Objekte auf dem Stack geworfen (`throw invalid_argument("Indexfehler");`). `new` wäre unpraktisch, da sonst der Fänger `delete` aufrufen müsste.',
                '**Jeder Typ werfbar:** Man kann sogar `throw "Fehler";` oder `throw 42;` nutzen; üblich sind aber Subklassen von `std::exception` aus `<stdexcept>` (z. B. `out_of_range`, `bad_cast`, `invalid_argument`).',
                '**`catch`-Reihenfolge:** Wie in Java zuerst spezifische Subklassen fangen, danach Oberklassen. Zusätzlich fängt **`catch (...)`** jede beliebige Exception (auch primitive Typen!).',
                '**Methodenkopf `throw(...)`:** In der Vorlesung (C++14) wird die Signatur `float divide(float x, float y) throw (MyExc, AnotherExc);` behandelt. **Wichtig:** Fehlt die `throw`-Klausel, darf die Methode **jede** Exception werfen (genau umgekehrt zu Java!).',
                '**Kein `finally`:** Beim Verlassen eines `try`-Blocks durch eine Exception werden automatisch die **Destruktoren aller lokalen Stack-Objekte** aufgerufen (RAII-Prinzip).',
              ],
            },
            {
              type: 'table',
              title: 'Exceptions: Java vs. C++',
              headers: ['Aspekt', 'Java', 'C++'],
              rows: [
                ['Werfbare Typen', 'Nur Subklassen von `Throwable`', 'Jeder Typ (üblich: Subklassen von `std::exception`)'],
                ['Catch-All', '`catch (Exception e)`', '`catch (...)`'],
                ['Deklaration am Kopf', '`throws Exc1, Exc2`', '`throw (Exc1, Exc2)` (in modernem C++ veraltet/entfernt, aber klausurrelevant)'],
                ['Ohne Deklaration', 'Keine Checked Exceptions erlaubt', '**Jede** Exception erlaubt'],
                ['Aufräumen', '`finally { ... }`', 'Kein `finally` — Destruktoren lokaler Objekte laufen automatisch'],
              ],
            },
          ],
        },
        {
          id: 'streams-konsole-und-fehlerbits',
          heading: '2. Streams: istream, ostream und Fehlerbehandlung',
          blocks: [
            {
              type: 'paragraph',
              text: 'Ein **Stream** abstrahiert eine Datenquelle (`istream`) oder Datensenke (`ostream`). In `<iostream>` sind die drei Standardströme `cin` (`istream`), `cout` (`ostream`) und `cerr` (`ostream`, Fehlerausgabe) vordefiniert. Neben `<<` und `>>` gibt es auch direkte Methoden wie `cout.put(\'A\');`.',
            },
            {
              type: 'code',
              language: 'cpp',
              title: 'Fehlerbit-Prüfung bei Konsoleneingaben mit fail() und clear()',
              code: `int n = 0;
while (!cin.fail()) {
    cin >> n;
    // ... verarbeiten
}
cin.clear();   // Fehlerbit zurücksetzen, bevor weiter gelesen wird`,
              highlightLines: [2, 6],
            },
            {
              type: 'callout',
              variant: 'info',
              title: 'Standardmäßig keine Exceptions bei Stream-Fehlern',
              body: 'Tritt beim Einlesen ein Parsing-Fehler auf (z. B. Buchstaben statt einer Zahl), wirft `cin` standardmäßig **keine** Exception, sondern setzt ein Fehlerbit (`cin.fail()` wird `true`), das man mit `cin.clear()` zurücksetzen muss (alternativ lassen sich Stream-Exceptions explizit aktivieren).',
            },
          ],
        },
        {
          id: 'datei-und-string-streams',
          heading: '3. Datei- und String-Streams (Klassenhierarchie)',
          blocks: [
            {
              type: 'paragraph',
              text: 'Dasselbe Interface (`<<`, `>>`, `fail()`) funktioniert einheitlich für Konsole, Dateien (`ifstream` lesen, `ofstream` schreiben, `fstream` beides) und In-Memory-Strings (`istringstream`, `ostringstream`, `stringstream`):',
            },
            {
              type: 'diagram',
              title: 'Vereinfachte C++-Stream-Klassenhierarchie (Basis -> Spezialisierung)',
              ascii: `                        ios_base
                           ^
                          ios
                     /            \\
               istream            ostream
              /   |   \\          /   |   \\
   istringstream  |   ifstream  |  ofstream  ostringstream
                   \\           /
                     iostream
                    /        \\
               fstream      stringstream`,
              caption: 'Alle spezialisierten Datei- und String-Streams erben die Operatoren << / >> und Fehlerbits von istream/ostream.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'In C++ wirft man anonyme Stack-Objekte (`throw invalid_argument("...");`) und fängt mit spezifischen `catch`-Blöcken oder `catch (...)`.',
        'Fehlt am Methodenkopf eine `throw(...)`-Angabe, darf die Funktion in C++ **alle** Exceptions werfen.',
        'Es gibt **kein `finally`** — Destruktoren lokaler Objekte räumen beim Verlassen des Blocks automatisch auf.',
        'Streams (`cin`, `cout`, `cerr`, `ifstream`, `ofstream`, `ostringstream`) signalisieren Fehler standardmäßig über Fehlerbits (`fail()` / `clear()`).',
      ],
      relatedLessonIds: [
        'ch2-exceptions-fehlerbehandlung',
        'ch6-dateizugriff',
        'ch8-namensraeume-io',
        'ch9-io-operatoren-friend',
        'ch9-komposition-const-methoden',
      ],
      quiz: [
        {
          id: 'q9-6-1',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-exceptions-streams',
          type: 'single-choice',
          question: 'Worin unterscheidet sich eine C++-Funktion **ohne** `throw(...)`-Angabe fundamental von einer Java-Methode ohne `throws`-Klausel?',
          options: [
            'Sie darf in C++ gar keine Exceptions werfen.',
            'Sie darf in C++ **jede** beliebige Exception werfen (genau umgekehrt zu Checked Exceptions in Java).',
            'Sie fängt alle Exceptions automatisch mit `catch(...)` ab.',
            'Sie wandelt Exceptions in `errno`-Rückgabewerte um.',
          ],
          correctIndex: 1,
          explanation:
            'In Java muss jede Checked Exception deklariert werden. In C++ bedeutet das Fehlen einer `throw(...)`-Klausel, dass beliebige Exceptions geworfen werden dürfen.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-6-2',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-exceptions-streams',
          type: 'single-choice',
          question: 'Warum gibt es in C++ kein `finally`-Schlüsselwort wie in Java?',
          options: [
            'Weil C++-Programme bei Exceptions sofort abstürzen.',
            'Weil lokale Stack-Objekte beim Verlassen eines Blocks (auch durch Exceptions) automatisch über ihre **Destruktoren** aufräumen.',
            'Weil man in C++ stattdessen `goto cleanup;` schreiben muss.',
            'Weil C++ eine Garbage Collection für Dateien hat.',
          ],
          correctIndex: 1,
          explanation:
            'Dieses Prinzip heißt RAII: Ressourcen (Speicher, Dateien, Locks) gehören zu lokalen Objekten, deren Destruktoren beim Verlassen des Blocks garantiert aufgerufen werden.',
          difficulty: 'klausur',
        },
        {
          id: 'q9-6-3',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-exceptions-streams',
          type: 'single-choice',
          question: 'Mit welchem `catch`-Block fängt man in C++ absolut **jeden** geworfenen Typ (auch `throw 42;` oder `throw "Text";`)?',
          options: ['`catch (Exception e)`', '`catch (void* all)`', '`catch (...)`', '`catch (any)`'],
          correctIndex: 2,
          explanation:
            'Da in C++ jeder beliebige Typ geworfen werden kann, existiert das Catch-all-Muster `catch (...)` (drei Punkte), das man nach allen spezifischeren `catch`-Blöcken notiert.',
          difficulty: 'basis',
        },
        {
          id: 'q9-6-4',
          chapterId: 'ch9-klassen-objekte',
          lessonId: 'ch9-exceptions-streams',
          type: 'single-choice',
          question: 'Wie reagiert `std::cin >> n;` standardmäßig, wenn der Nutzer Text statt einer Ganzzahl eingibt?',
          options: [
            'Es wirft sofort eine `std::invalid_argument`-Exception.',
            'Es setzt ein Fehlerbit (`cin.fail()` wird `true`), das mit `cin.clear()` zurückgesetzt werden muss.',
            'Es setzt `n` stillschweigend auf `-1` und liest normal weiter.',
            'Es beendet das Programm mit Exit-Code `1`.',
          ],
          correctIndex: 1,
          explanation:
            'C++-Streams werfen standardmäßig keine Exceptions bei Formatfehlern, sondern gehen in den Fehlerzustand (`fail()`). Vor weiterem Lesen muss der Zustand mit `clear()` bereinigt werden.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
