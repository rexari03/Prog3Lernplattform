import {
  ExerciseItem,
  Flashcard,
  GlossaryEntry,
  LearningPath,
} from '../../types/course';

export const part3Exercises: ExerciseItem[] = [
  {
    id: 'ex-v10-1',
    sheetTitle: 'Vorlesung 10',
    taskNumber: 'Aufgabe 10.1',
    title: 'Eingabe-Operator operator>> für Klasse Vektor',
    chapterId: 'ch9-klassen-objekte',
    difficulty: 'klausur',
    prompt:
      'Schreiben Sie für die Klasse `Vektor` die globale Eingabefunktion `operator>>(...)`, mit der sich zwei Elemente (`N = 2`) direkt per `cin >> v;` einlesen lassen. Denken Sie auch an die nötige Deklaration im Header `vektor.h`.',
    starterCode: `// vektor.h
class Vektor {
private:
    double* elems;
public:
    Vektor();
    ~Vektor();
    // TODO: friend-Deklaration ergänzen
};

// vektor.cc
// TODO: globale Funktion operator>> implementieren`,
    hints: [
      'Da `cin` (ein `istream`) links vom `>>` steht, muss `operator>>` eine globale Funktion mit erstem Parameter `istream& in` sein.',
      'Der zweite Parameter `Vektor& v` darf hier NICHT `const` sein, weil seine Elemente überschrieben werden.',
      'Für den Zugriff auf `v.elems` benötigt `class Vektor` eine `friend`-Deklaration; für Ketten (`cin >> v1 >> v2;`) muss `in` als `istream&` zurückgegeben werden.',
    ],
    solutionLanguage: 'cpp',
    solutionCode: `// In vektor.h innerhalb von class Vektor:
class Vektor {
    friend istream& operator >> (istream& in, Vektor& v);
private:
    double* elems;
public:
    Vektor();
    ~Vektor();
};

// In vektor.cc:
istream& operator >> (istream& in, Vektor& v) {
    in >> v.elems[0] >> v.elems[1];
    return in;
}`,
    explanationPoints: [
      'Der Parameter `Vektor& v` ist eine nicht-konstante Referenz, da das Einlesen den Zielvektor verändert.',
      'Die Rückgabe von `istream&` ermöglicht verkettete Eingaben wie `cin >> v1 >> v2;`.',
      'Weil `elems` `private` ist, benötigt die globale Funktion eine `friend`-Freigabe in `class Vektor`.',
    ],
  },
  {
    id: 'ex-v10-2',
    sheetTitle: 'Vorlesung 10',
    taskNumber: 'Quiz 10.8 (Bug-Hunt)',
    title: 'Fehlerhaften Zuweisungsoperator (Storage::operator=) reparieren',
    chapterId: 'ch9-klassen-objekte',
    difficulty: 'klausur',
    prompt:
      'Analysieren Sie den fehlerhaften Zuweisungsoperator der Klasse `Storage` aus der Vorlesung (Folie 10-55). Finden Sie alle Bugs und bauen Sie ihn nach der Dreier-Regel (inkl. Selbstzuweisungstest und tiefer Kopie eines `N`-elementigen `int`-Arrays) sauber um.',
    buggyCode: `class Storage {
private:
    int* data;
public:
    Storage operator = (const Storage other) {
        data = other.data;
        return this;
    }
};`,
    hints: [
      'Prüfe zuerst Signatur und Rückgabe: `Storage` und Call-by-Value `const Storage` vs. `Storage&` und `const Storage&`, sowie `return this;` (`Storage*`) vs. `return *this;`.',
      'Durch `data = other.data;` entsteht eine flache Zeigerkopie (Memory Leak des alten `data`-Arrays und Double Free im Destruktor).',
      'Vergiss bei Selbstzuweisung (`s = s;`) nicht `if (this == &other) return *this;` vor `delete[] data;`!',
    ],
    solutionLanguage: 'cpp',
    solutionCode: `class Storage {
private:
    int* data;
    int size;
public:
    Storage(int n = 4) : data { new int[n]{} }, size {n} {}

    Storage(const Storage& other) : data {nullptr}, size {0} {
        *this = other;
    }

    ~Storage() {
        delete[] data;
    }

    Storage& operator = (const Storage& other) {
        if (this == &other) return *this;   // 1. Selbstzuweisung abfangen
        delete[] data;                      // 2. Alten Speicher freigeben
        size = other.size;
        data = new int[size];               // 3. Eigenen Speicher allokieren
        for (int i = 0; i < size; ++i) {    //    und Elemente tief kopieren
            data[i] = other.data[i];
        }
        return *this;                       // 4. Referenz für a = b = c
    }
};`,
    explanationPoints: [
      'Rückgabetyp `Storage&` und `return *this;` erlauben effiziente Kettenzuweisungen (`a = b = c`).',
      'Parameter `const Storage& other` verhindert eine unnötige Kopie beim Aufruf.',
      'Durch `if (this == &other)`, `delete[] data` und tiefe Elementkopie werden Leaks, Double Free und Selbstzuweisungs-Bugs ausgeschlossen.',
    ],
  },
  {
    id: 'ex-v10-3',
    sheetTitle: 'Vorlesung 10',
    taskNumber: 'Quiz 10.6 (Bug-Hunt)',
    title: 'Heap- vs. Stack-Ownership bei Zeigerattributen korrigieren',
    chapterId: 'ch9-klassen-objekte',
    difficulty: 'vertiefung',
    prompt:
      'In Quiz 10.6 stürzt das Programm beim Verlassen von `aufgabe()` ab, weil 2 `string`-Konstruktoren auf 3 Destruktoren treffen. Finden Sie die Ursache im fehlerhaften Code und korrigieren Sie die Klasse `X` gemäß Dreier-Regel.',
    buggyCode: `class X {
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
    hints: [
      'Schau dir den Konstruktor `X(string& ps) : s {&ps}` an: Welchen Speicherbereich hält `&ps` im Aufruf `X b {leer};`?',
      '`leer` ist eine lokale Stack-Variable in `aufgabe()` — `~X()` ruft darauf unzulässig `delete s;` auf, und am Funktionsende wird `leer` ein zweites Mal destruiert!',
      'Konstruiere im zweiten Konstruktor ein eigenes Heap-Objekt `new string {ps}` (Parameter als `const string& ps`) und ergänze Copy-Konstruktor + `operator=` nach der Dreier-Regel (oder verwende gleich ein direkt eingebettetes `string s;` ohne Zeiger!).',
    ],
    solutionLanguage: 'cpp',
    solutionCode: `class X {
public:
    string* s;

    X() : s { new string{} } {}
    X(const string& ps) : s { new string{ps} } {}

    X(const X& other) : s { new string{*other.s} } {}

    X& operator = (const X& other) {
        if (this == &other) return *this;
        delete s;
        s = new string{*other.s};
        return *this;
    }

    ~X() { delete s; }
};

void aufgabe() {
    string leer {""};
    X a {};
    X b {leer};   // besitzt nun eigene Heap-Kopie -> 3 Konstruktoren / 3 Destruktoren
}`,
    explanationPoints: [
      'Wer in `~X()` `delete s;` ausführt, darf in Konstruktoren niemals Adressen von fremden Stack-Variablen (`&ps`) speichern.',
      'Mit `X(const string& ps) : s { new string{ps} }` besitzt jedes `X`-Objekt exklusiv seinen eigenen Heap-String.',
      'Zusammen mit Copy-Konstruktor und `operator=` (Dreier-Regel) stimmen Konstruktor- und Destruktoranzahl sauber überein (3 / 3).',
    ],
  },
];

export const part3LearningPaths: LearningPath[] = [
  {
    id: 'lp-klassen-objekte',
    title: 'Klassen und Objekte in C++',
    description:
      'Von der .h/.cpp-Modultrennung über Konstruktion, Destruktion, Komposition, const-Methoden, Operatorüberladung und Dreier-Regel bis zu friend, Exceptions und Streams.',
    accentColor: '#db2777',
    lessonIds: [
      'ch9-klassen-programmstruktur',
      'ch9-konstruktion-destruktion-copy',
      'ch9-komposition-const-methoden',
      'ch9-operatoren-dreier-regel',
      'ch9-io-operatoren-friend',
      'ch9-exceptions-streams',
    ],
    connectionNote:
      'Führt die C-Modultrennung (Kapitel 1), dynamische Speicherverwaltung (Kapitel 4) und Fehlerbehandlung (Kapitel 2) konsequent in objektorientiertes C++ (Vorlesung 10) weiter.',
  },
];

export const part3Flashcards: Flashcard[] = [
  {
    id: 'fc-9-1',
    chapterId: 'ch9-klassen-objekte',
    front: 'Welche Standardsichtbarkeit gilt in einer C++-`class` ohne Schlüsselwort — und welche in `struct`?',
    back: 'In `class` sind Member ohne Angabe automatisch `private`, in `struct` automatisch `public`.',
    tag: 'Sichtbarkeit',
  },
  {
    id: 'fc-9-2',
    chapterId: 'ch9-klassen-objekte',
    front: 'Warum müssen in `Ort.h` auch alle `private`-Attribute der Klasse stehen?',
    back: 'Weil der Compiler in jedem `#include`-nutzenden Modul die Gesamtgröße (`sizeof(Ort)`) und das Speicherlayout kennen muss (z. B. für Stack-Objekte).',
    tag: 'Header/Source',
  },
  {
    id: 'fc-9-3',
    chapterId: 'ch9-klassen-objekte',
    front: 'In welcher Reihenfolge führt `delete p;` seine Arbeitsschritte aus?',
    back: 'Zuerst wird der Destruktor (`~Klasse()`) auf `*p` aufgerufen, danach wird der Heap-Speicher von `*p` freigegeben.',
    tag: 'new / delete',
  },
  {
    id: 'fc-9-4',
    chapterId: 'ch9-klassen-objekte',
    front: 'Wann generiert der C++-Compiler einen Standard-Konstruktor — und was initialisiert dieser NICHT?',
    back: 'Nur wenn die Klasse keinen eigenen Konstruktor definiert. Er konstruiert Attribut-Objekte per Standard-Konstruktor, lässt aber elementare Attribute (`int`, `double`, Zeiger) uninitialisiert.',
    tag: 'Konstruktor',
  },
  {
    id: 'fc-9-5',
    chapterId: 'ch9-klassen-objekte',
    front: 'Welche Attribute MÜSSEN in der Initialisierungsliste eines Konstruktors initialisiert werden, und in welcher Reihenfolge läuft sie ab?',
    back: '`const`-Attribute, Referenz-Attribute (`&`) sowie Attribut-Objekte ohne Standard-Konstruktor. Die Abarbeitung erfolgt immer in der Deklarationsreihenfolge in der Klasse.',
    tag: 'Initialisierungsliste',
  },
  {
    id: 'fc-9-6',
    chapterId: 'ch9-klassen-objekte',
    front: 'In welcher Reihenfolge werden Konstruktoren und Destruktoren bei Objektkomposition aufgerufen?',
    back: 'Konstruktion: Erst Attribut-Objekte (in Deklarationsreihenfolge), dann Konstruktorrumpf der Hüllklasse. Destruktion: Erst Destruktorrumpf der Hüllklasse, dann Attribut-Destruktoren (umgekehrt).',
    tag: 'Komposition',
  },
  {
    id: 'fc-9-7',
    chapterId: 'ch9-klassen-objekte',
    front: 'Welchen Typ hat `this` innerhalb einer `const`-Methode der Klasse `C`?',
    back: '`const C*` — deshalb darf `this` in einer `const`-Methode nicht als nicht-konstanter Zeiger `C*` zurückgegeben werden (Quiz 10.7).',
    tag: 'const-Methoden',
  },
  {
    id: 'fc-9-8',
    chapterId: 'ch9-klassen-objekte',
    front: 'Welche drei Methoden gehören zur Dreier-Regel (Rule of Three)?',
    back: '1) Copy-Konstruktor (`T(const T&)`), 2) Destruktor (`~T()`), 3) Zuweisungsoperator (`T& operator=(const T&)`). Klassen mit eigener Ressourcenverwaltung brauchen alle drei oder keine.',
    tag: 'Dreier-Regel',
  },
  {
    id: 'fc-9-9',
    chapterId: 'ch9-klassen-objekte',
    front: 'Welche vier Schritte gehören in einen sauberen Zuweisungsoperator `T& operator=(const T& other)`?',
    back: '1) `if (this == &other) return *this;`, 2) alte eigene Ressource freigeben (`delete[]`), 3) neuen Speicher anlegen & tief kopieren, 4) `return *this;`.',
    tag: 'operator=',
  },
  {
    id: 'fc-9-10',
    chapterId: 'ch9-klassen-objekte',
    front: 'Warum werden `operator<<` und `operator>>` in C++ als globale Funktionen (meist `friend`) geschrieben?',
    back: 'Weil links vom Operator ein `ostream`/`istream` (`cout`/`cin`) steht — man kann der Standardbibliotheksklasse `ostream` keine eigene Methode hinzufügen.',
    tag: 'Streams & friend',
  },
  {
    id: 'fc-9-11',
    chapterId: 'ch9-klassen-objekte',
    front: 'Was erlaubt eine C++-Methode, wenn sie KEINE `throw(...)`-Deklaration am Kopf trägt?',
    back: 'Sie darf **jede** beliebige Exception werfen (genau umgekehrt zu Java!). Zudem gibt es in C++ kein `finally` — Destruktoren lokaler Objekte räumen auf.',
    tag: 'Exceptions',
  },
  {
    id: 'fc-9-12',
    chapterId: 'ch9-klassen-objekte',
    front: 'Wie prüft und bereinigt man Formatfehler beim Einlesen mit `std::cin`?',
    back: 'Streams werfen standardmäßig keine Exceptions, sondern setzen ein Fehlerbit (`cin.fail()`). Dieses setzt man mit `cin.clear()` zurück.',
    tag: 'Streams',
  },
];

export const part3Glossary: GlossaryEntry[] = [
  {
    id: 'gl-9-1',
    term: 'this-Zeiger',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Impliziter Zeiger auf das aktuelle Objekt in Methoden einer Klasse `C` (Typ `C*`, in `const`-Methoden `const C*`).',
    example: 'this->breite = breite;',
    relatedLessonId: 'ch9-klassen-programmstruktur',
  },
  {
    id: 'gl-9-2',
    term: 'Scope-Operator (Klasse::)',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Verknüpft außerhalb der Klasse definierte Methoden in der `.cpp`-Datei eindeutig mit ihrer Klasse (nicht mit `namespace` verwechseln).',
    example: 'double Ort::getBreite() const { return breite; }',
    relatedLessonId: 'ch9-klassen-programmstruktur',
  },
  {
    id: 'gl-9-3',
    term: 'Destruktor (~Klasse)',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Parameterlose Sondermethode (`~Klassenname()`), die beim Objektende automatisch Ressourcen (Heap-Speicher, Dateien) freigibt.',
    example: '~Vektor() { delete[] elems; }',
    relatedLessonId: 'ch9-konstruktion-destruktion-copy',
  },
  {
    id: 'gl-9-4',
    term: 'Initialisierungsliste',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Komma-getrennte Initialisierung nach `:` vor dem Konstruktorrumpf; Pflicht für `const`- & `&`-Attribute; läuft in Deklarationsreihenfolge der Klasse.',
    example: 'Ort::Ort(double b) : breite {b}, laenge {0.0} {}',
    relatedLessonId: 'ch9-konstruktion-destruktion-copy',
  },
  {
    id: 'gl-9-5',
    term: 'Copy-Konstruktor',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Konstruktor `T(const T&)`, der ein neues Objekt als Kopie erzeugt (z. B. `T b {a};`, `T b = a;` oder Call-by-Value).',
    example: 'Vektor(const Vektor& v);',
    relatedLessonId: 'ch9-konstruktion-destruktion-copy',
  },
  {
    id: 'gl-9-6',
    term: 'Objektkomposition',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: '„Hat-ein“-Beziehung: Ein Attribut-Objekt liegt in C++ physisch eingebettet im Speicher der umfassenden Klasse.',
    example: 'class Ort { string name; };',
    relatedLessonId: 'ch9-komposition-const-methoden',
  },
  {
    id: 'gl-9-7',
    term: 'const-Methode',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Beobachtermethode mit `const` hinter der Parameterliste (in `.h` und `.cpp`); macht `this` zu `const C*` und erlaubt Aufrufe auf `const`-Objekten.',
    example: 'string toString() const;',
    relatedLessonId: 'ch9-komposition-const-methoden',
  },
  {
    id: 'gl-9-8',
    term: 'ostringstream',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'In-Memory-Ausgabestream aus `<sstream>`, um formatierten Text über `<<` (und `<iomanip>`) zusammenzubauen und via `.str()` abzurufen.',
    example: 'ostringstream os {}; os << fixed << setprecision(1) << x; return os.str();',
    relatedLessonId: 'ch9-komposition-const-methoden',
  },
  {
    id: 'gl-9-9',
    term: 'Dreier-Regel (Rule of Three)',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Entwurfsregel: Klassen mit eigener Ressourcenverwaltung brauchen alle drei: Copy-Konstruktor, Destruktor und Zuweisungsoperator (`operator=`).',
    relatedLessonId: 'ch9-operatoren-dreier-regel',
  },
  {
    id: 'gl-9-10',
    term: 'operator= (Zuweisungsoperator)',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Überschreibt bestehendes Objekt; muss Selbstzuweisung (`this == &other`) abfangen, alten Speicher freigeben, tief kopieren und `*this` als `T&` zurückgeben.',
    example: 'Vektor& operator = (const Vektor& other);',
    relatedLessonId: 'ch9-operatoren-dreier-regel',
  },
  {
    id: 'gl-9-11',
    term: 'operator[] (Index-Operator)',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Erlaubt Array-ähnlichen Zugriff mit Bereichsprüfung; Rückgabe als Referenz (`T&`) ermöglicht auch schreibenden Zugriff `v[i] = x;`.',
    example: 'double& operator [] (int index);',
    relatedLessonId: 'ch9-operatoren-dreier-regel',
  },
  {
    id: 'gl-9-12',
    term: 'friend-Deklaration',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Gewährt einer externen Funktion, Methode oder Klasse gezielt Zugriff auf `private`-/`protected`-Member; sparsam einsetzen!',
    example: 'friend ostream& operator << (ostream& out, const Vektor& v);',
    relatedLessonId: 'ch9-io-operatoren-friend',
  },
  {
    id: 'gl-9-13',
    term: 'catch (...) & stdexcept',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Standard-Exceptions wie `invalid_argument`/`out_of_range` liegen in `<stdexcept>`; `catch (...)` fängt jeden geworfenen Typ. Destruktoren ersetzen `finally`.',
    example: 'throw invalid_argument("Indexfehler");',
    relatedLessonId: 'ch9-exceptions-streams',
  },
  {
    id: 'gl-9-14',
    term: 'ifstream / ofstream / fail()',
    category: 'C++',
    chapterId: 'ch9-klassen-objekte',
    shortDef: 'Datei-Streams für Eingabe/Ausgabe; Streams signalisieren Parsing-Fehler standardmäßig über Fehlerbits (`fail()`, zurückgesetzt via `clear()`).',
    example: 'if (cin.fail()) { cin.clear(); }',
    relatedLessonId: 'ch9-exceptions-streams',
  },
];
