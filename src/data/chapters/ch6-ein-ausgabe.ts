import { Chapter } from '../../types/course';

export const ch6EinAusgabe: Chapter = {
  id: 'ch6-ein-ausgabe',
  number: 6,
  title: 'Ein- und Ausgabe in C',
  shortTitle: 'Ein- & Ausgabe',
  subtitle: 'Formatierte Ausgabe (printf), sichere Eingabe (scanf) und Dateizugriff mit FILE*',
  accentColor: '#0e7490',
  iconName: 'Terminal',
  lectureRef: 'Vorlesung 7: Ein-/Ausgabe in C',
  learningGoals: [
    'Formatangaben in printf (%[Flags][Feldbreite][.Precision][Modifier]Conversion) präzise aufbauen und auswerten.',
    'Die Unterschiede bei Typ-Promotions zwischen printf (%f für float und double) und scanf (%f vs. %lf) sicher beherrschen.',
    'Den Rückgabewert von scanf (Anzahl Zuweisungen vs. EOF), die Whitespace-Regel bei %c und Puffergrenzen (%31s, %127[^\\n]) korrekt anwenden.',
    'Sichere Alternativen wie fgets, getchar/putchar sowie den grundlegenden Dateizugriff über FILE*, fopen und fclose einsetzen.',
  ],
  labId: 'format-io',
  labTitle: 'Format-I/O & stdin-Puffer-Labor',
  labDescription:
    'Interaktive printf-Formatstring-Werkbank mit Zeichenraster und schrittweiser stdin-Puffer-Debugger für die scanf-Zeilenumbruch-Falle.',
  lessons: [
    {
      id: 'ch6-printf',
      chapterId: 'ch6-ein-ausgabe',
      number: '6.1',
      title: 'Formatierte Ausgabe mit printf',
      subtitle: 'Flags, Feldbreite, Precision, Size Modifier und Conversion Letters',
      readingTimeMin: 10,
      tags: ['printf', 'Formatstring', 'stdio.h', 'Formatierung'],
      summary:
        'printf aus <stdio.h> schreibt formatierte Werte auf stdout. Jede Formatangabe beginnt mit % und steuert über optionale Flags, Feldbreite, Precision und Size Modifier exakt das Ausgabeformat.',
      labId: 'format-io',
      sections: [
        {
          id: 'grundform-aufbau',
          heading: '1. Grundform und Aufbau einer Formatangabe',
          blocks: [
            {
              type: 'paragraph',
              text: '`printf` aus `<stdio.h>` gibt normalen Text zusammen mit formatierten Argumenten auf der Standardausgabe (`stdout`) aus. Jede Formatangabe startet mit `%` und folgt diesem Schema:',
            },
            {
              type: 'code',
              language: 'text',
              title: 'Allgemeine Syntax einer printf-Formatangabe',
              code: `%[Flags][Feldbreite][.Precision][Size Modifier]Conversion Letter`,
            },
            {
              type: 'table',
              title: 'Bestandteile im Überblick',
              headers: ['Bestandteil', 'Bedeutung', 'Beispiel'],
              rows: [
                ['**Flags**', 'Vorzeichen, Ausrichtung, Präfix oder Nullauffüllung', '`%-`, `%+`, `%#`, `%0`'],
                ['**Feldbreite**', 'Mindestanzahl Ausgabespalten (längere Werte werden nicht abgeschnitten)', '`%8d`'],
                ['**Precision**', 'Genauigkeit (Wirkung hängt vom Conversion Letter ab)', '`%.2f`'],
                ['**Size Modifier**', 'Größe bzw. exakter Typ des Arguments', '`%hd`, `%ld`, `%zu`, `%Lf`'],
                ['**Conversion Letter**', 'Art der Umwandlung', '`%d`, `%f`, `%s`, `%x`'],
              ],
            },
            {
              type: 'paragraph',
              text: 'Sowohl Feldbreite als auch Precision können dynamisch mit `*` als zusätzliches `int`-Argument vor dem eigentlichen Wert übergeben werden:',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Dynamische Breite und Precision mit *',
              code: `printf("%*.*f\\n", breite, nachkommastellen, wert);`,
            },
          ],
        },
        {
          id: 'flags-feldbreite-precision',
          heading: '2. Flags, Feldbreite und Precision',
          blocks: [
            {
              type: 'table',
              title: 'Wichtige Flags in printf',
              headers: ['Flag', 'Wirkung', 'Beispiel & Ausgabe'],
              rows: [
                ['`-`', 'Linksbündig innerhalb der Feldbreite', '`printf("|%-6d|", 42);` → `|42    |`'],
                ['`+`', 'Vorzeichen auch bei positiven Zahlen ausgeben', '`printf("%+d", 42);` → `+42`'],
                ['Leerzeichen', 'Bei positiven Zahlen führendes Leerzeichen statt `+`', '`printf("% d", 42);` → ` 42`'],
                ['`#`', 'Alternative Darstellung, z. B. `0x` bei Hexadezimalzahlen', '`printf("%#x", 42);` → `0x2a`'],
                ['`0`', 'Mit führenden Nullen auffüllen (sofern nicht `-` gesetzt)', '`printf("%06d", 42);` → `000042`'],
              ],
            },
            {
              type: 'paragraph',
              text: 'Die **Feldbreite** ist stets eine **Mindestbreite**. Ist der formatierte Wert länger als die angegebene Breite, wird die Ausgabe entsprechend erweitert und niemals abgeschnitten. Die **Precision** nach einem Punkt `.` wirkt dagegen je nach Conversion Letter unterschiedlich:',
            },
            {
              type: 'table',
              title: 'Bedeutung der Precision je nach Conversion Letter',
              headers: ['Conversion', 'Bedeutung der Precision'],
              rows: [
                ['Ganzzahl (`d`, `i`, `u`, `o`, `x`, `X`)', 'Mindestanzahl der Ziffern; ggf. führende Nullen'],
                ['Gleitkomma (`f`, `F`, `e`, `E`)', 'Anzahl der Nachkommastellen (Standardwert ist 6)'],
                ['Gleitkomma (`g`, `G`)', 'Höchstens so viele signifikante Stellen'],
                ['String (`s`)', 'Höchstens so viele Zeichen ausgeben (schneidet lange Strings ab)'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Beispiele zu Precision',
              code: `printf("%.3f\\n", 1.23456);  /* Ausgabe: 1.235 (gerundet) */
printf("%.4s\\n", "Hallo");  /* Ausgabe: Hall */`,
            },
          ],
        },
        {
          id: 'modifier-und-conversions',
          heading: '3. Size Modifier, Conversion Letters & Typ-Promotions',
          blocks: [
            {
              type: 'table',
              title: 'Häufige Size Modifier',
              headers: ['Modifier', 'Beispiel', 'Erwarteter Werttyp'],
              rows: [
                ['`hh`', '`%hhd`', 'Wert aus `signed char` (über Integer-Promotion als `int` übergeben)'],
                ['`h`', '`%hd`', 'Wert aus `short` (über Integer-Promotion als `int` übergeben)'],
                ['`l`', '`%ld`, `%lu`', '`long`, `unsigned long`'],
                ['`ll`', '`%lld`, `%llu`', '`long long`, `unsigned long long`'],
                ['`z`', '`%zu`', '`size_t` (z. B. Ergebnis von `sizeof`)'],
                ['`L`', '`%Lf`', '`long double`'],
              ],
            },
            {
              type: 'table',
              title: 'Wichtige Conversion Letters',
              headers: ['Conversion', 'Ausgabe'],
              rows: [
                ['`d`, `i`', 'Vorzeichenbehaftete Dezimalzahl'],
                ['`u`', 'Vorzeichenlose Dezimalzahl'],
                ['`o`, `x`, `X`', 'Oktal- bzw. Hexadezimalzahl (klein / groß)'],
                ['`f`, `F`', 'Dezimaldarstellung einer Gleitkommazahl'],
                ['`e`, `E`', 'Exponentialdarstellung'],
                ['`g`, `G`', 'Kürzere passende Darstellung aus Dezimal- oder Exponentialform'],
                ['`c`', 'Einzelnes Zeichen'],
                ['`s`', 'Zeichenkette bis zum Nullbyte `\\0`'],
                ['`p`', 'Zeigeradresse; erwartet ein `void *`-Argument'],
                ['`%%`', 'Ein wörtliches Prozentzeichen (verbraucht kein Argument)'],
              ],
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'Typgenauigkeit und Promotion-Regeln beachten',
              body: 'Conversion Letter und Size Modifier müssen exakt zum Typ des Arguments passen — sonst entsteht undefiniertes Verhalten. Da `printf` eine variadische Funktion ist, werden kleine Ganzzahltypen automatisch zu `int` (bzw. `unsigned int`) und `float` zu `double` promotet. Daher nutzt man `%f` bei `printf` sowohl für `float` als auch `double`, aber `%Lf` für `long double`. Bei `%p` sollte der Zeiger explizit nach `(void *)` gecastet werden.',
            },
            {
              type: 'lab',
              labId: 'format-io',
              initialTab: 'printf',
              title: 'printf-Formatstring-Werkbank',
              intro:
                'Experimentiere mit Typ, Flags, Feldbreite und Precision und prüfe die zeichenweise Ausgabe inkl. Leerzeichen und Typ-Warnungen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        'Aufbau: `%[Flags][Feldbreite][.Precision][Size Modifier]Conversion Letter`.',
        'Die Feldbreite ist eine Mindestbreite (kein Abschneiden); `.Precision` begrenzt bei `%s` die Zeichenzahl und bei `%f` die Nachkommastellen.',
        'In `printf` wird `float` automatisch zu `double` promotet (`%f`), während `size_t` mit `%zu` und Zeiger als `(void *)` mit `%p` ausgegeben werden.',
      ],
      relatedLessonIds: [
        'ch6-scanf',
        'ch3-skalare-datentypen',
        'ch3-zeichenketten',
      ],
      quiz: [
        {
          id: 'q6-1-1',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-printf',
          type: 'code-output',
          language: 'c',
          question: 'Welche Ausgabe erzeugt `printf("|%05d|%-5s|", 42, "Hi");`?',
          code: `printf("|%05d|%-5s|", 42, "Hi");`,
          options: [
            '`|   42|   Hi|`',
            '`|00042|Hi   |`',
            '`|42000|   Hi|`',
            '`|00042|Hi|`',
          ],
          correctIndex: 1,
          explanation:
            '`%05d` füllt auf 5 Stellen mit führenden Nullen auf (`00042`). `%-5s` gibt `"Hi"` linksbündig in einem 5-Zeichen-Feld mit 3 abschließenden Leerzeichen aus (`Hi   `).',
          difficulty: 'basis',
        },
        {
          id: 'q6-1-2',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-printf',
          type: 'code-output',
          language: 'c',
          question: 'Was gibt `printf("%.3s|%4d", "Programm", 12345);` aus?',
          code: `printf("%.3s|%4d", "Programm", 12345);`,
          options: [
            '`Pro|1234`',
            '`Pro|12345`',
            '`Programm|12345`',
            '`Pro| 123`',
          ],
          correctIndex: 1,
          explanation:
            '`.3` begrenzt bei `%s` auf maximal 3 Zeichen (`Pro`). Die Feldbreite `4` bei `%4d` ist jedoch nur eine Mindestbreite — `12345` wird ungekürzt ausgegeben.',
          difficulty: 'klausur',
        },
        {
          id: 'q6-1-3',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-printf',
          type: 'single-choice',
          question: 'Welcher Format-Specifier ist gemäß Standard korrekt, um einen `size_t`-Wert (z. B. `sizeof(int)`) mit `printf` auszugeben?',
          options: ['`%d`', '`%zu`', '`%p`', '`%Lf`'],
          correctIndex: 1,
          explanation:
            'Der Size Modifier `z` steht für `size_t`, also `%zu`. `%d` erwartet `int`, `%p` einen `void*`-Zeiger.',
          difficulty: 'basis',
        },
      ],
    },
    {
      id: 'ch6-scanf',
      chapterId: 'ch6-ein-ausgabe',
      number: '6.2',
      title: 'Formatierte Eingabe mit scanf',
      subtitle: 'Zeigerargumente, Rückgabewert, Whitespace-Falle bei %c und Puffergrenzen',
      readingTimeMin: 11,
      tags: ['scanf', 'stdin', 'Eingabepuffer', 'EOF', 'Pufferüberlauf'],
      summary:
        'scanf liest formatierte Daten aus stdin und schreibt sie direkt an übergebene Speicheradressen. Typische Fehlerquellen sind ungeprüfte Rückgabewerte, liegengebliebene \\n-Zeichen im Eingabepuffer und fehlende Feldbreiten bei %s.',
      labId: 'format-io',
      sections: [
        {
          id: 'grundform-und-rueckgabewert',
          heading: '1. Grundform, Zeiger und Rückgabewert',
          blocks: [
            {
              type: 'paragraph',
              text: '`scanf` aus `<stdio.h>` liest Eingaben aus `stdin` und speichert sie über die übergebenen **Adressen** direkt in den Zielvariablen. Jeder nicht durch `*` unterdrückte Conversion Letter benötigt exakt einen passenden Zeiger.',
            },
            {
              type: 'code',
              language: 'c',
              title: 'Rückgabewert von scanf immer prüfen',
              code: `int a, b;
if (scanf("%d %d", &a, &b) != 2) {
    printf("Fehlerhafte Eingabe!\\n");
}`,
            },
            {
              type: 'table',
              title: 'Bedeutung des Rückgabewerts von scanf',
              headers: ['Rückgabewert', 'Bedeutung'],
              rows: [
                ['Positive Zahl', 'Anzahl der **erfolgreich zugewiesenen** Eingabewerte.'],
                ['`0` oder kleiner als erwartet', 'Die nächste Eingabe passt nicht zum Format; das problematische Zeichen bleibt im Eingabepuffer stehen.'],
                ['`EOF`', 'Eingabe-/Dateiende (*End Of File*) oder Lesefehler, bevor die erste Konversion zugewiesen werden konnte.'],
              ],
            },
          ],
        },
        {
          id: 'formatangabe-und-unterschiede',
          heading: '2. Aufbau der Formatangabe & Unterschiede zu printf',
          blocks: [
            {
              type: 'code',
              language: 'text',
              title: 'Syntax einer scanf-Formatangabe',
              code: `%[*][maximale Feldbreite][Size Modifier]Conversion Letter`,
            },
            {
              type: 'table',
              title: 'Wichtige Unterschiede zwischen printf und scanf',
              headers: ['Aspekt', 'printf', 'scanf'],
              rows: [
                ['**Argumente**', 'Werte (z. B. `x`)', 'Zeiger auf Zielvariablen (z. B. `&x`)'],
                ['**Feldbreite**', 'Mindestbreite der Ausgabe', '**Obergrenze** der gelesenen Zeichen'],
                ['**Precision**', 'Vorhanden (`.2f`)', 'Nicht vorhanden'],
                ['**`%f` vs. `%lf`**', '`%f` für `float` und `double`', '`%f` für `float*`, **`%lf` für `double*`**'],
                ['**`*`-Modifier**', 'Dynamische Breite/Precision per `int`-Argument', 'Wert lesen, aber **nicht zuweisen** (kein Zeiger nötig)'],
              ],
            },
          ],
        },
        {
          id: 'whitespace-und-puffergrenzen',
          heading: '3. Whitespace-Regeln, %c und Puffergrenzen bei Strings',
          blocks: [
            {
              type: 'bullets',
              title: 'Wie scanf Whitespace behandelt',
              items: [
                'Whitespace im Formatstring (Leerzeichen, `\\t`, `\\n`) überspringt **beliebig viele** Whitespace-Zeichen in der Eingabe (auch null).',
                'Numerische Specifier wie `%d`, `%f` und `%s` überspringen führenden Whitespace automatisch.',
                '**Ausnahme `%c` und `%[...]`:** Sie überspringen **keinen** Whitespace! Nach `scanf("%d", &alter);` bleibt das gedrückte Enter (`\\n`) im Eingabepuffer liegen — ein direkt folgendes `scanf("%c", &c)` oder `scanf("%40[^\\n]", name)` liest dieses `\\n` sofort und scheitert bzw. liest das falsche Zeichen.',
              ],
            },
            {
              type: 'callout',
              variant: 'exam-trap',
              title: 'Pufferüberlauf und \\n-Rest im stdin-Puffer vermeiden',
              body: 'Bei `%s` und `%[...]` hängt `scanf` ein abschließendes Nullbyte `\\0` an. Bei einem Array der Größe `N` darf die maximale Feldbreite daher höchstens `N - 1` betragen (z. B. `char wort[32]; scanf("%31s", wort);`). Um nach einer Zahleneingabe übrig gebliebene Zeichen bis zum `\\n` zu verwerfen, nutzt man eine Hilfsfunktion `puffer_leeren()` mit `getchar()` oder wechselt zu `fgets()`.',
              code: `static void puffer_leeren(void) {
    int c;
    do {
        c = getchar();
    } while (c != '\\n' && c != EOF);
}`,
            },
            {
              type: 'lab',
              labId: 'format-io',
              initialTab: 'scanf',
              title: 'stdin-Puffer-Debugger: Die scanf-\\n-Falle',
              intro:
                'Führe `scanf("%d", &alter)` Schritt für Schritt auf einem echten stdin-Puffer aus und sieh live, warum das liegengelassene `\\n` das folgende `scanf("%40[^\\n]", name)` blockiert — und wie `puffer_leeren()` oder `fgets` es lösen.',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`scanf` erwartet Zeiger (`&x`), bei `double` zwingend `%lf` statt `%f`.',
        'Der Rückgabewert liefert die Anzahl erfolgreicher Zuweisungen (oder `EOF`); bei Mismatch verbleibt das ungültige Zeichen im Puffer.',
        'Die Feldbreite ist in `scanf` eine Obergrenze: Für `char buf[N]` maximal `%(N-1)s` oder `%(N-1)[^\\n]` angeben.',
        '`%c` und `%[...]` überspringen keinen führenden Whitespace; nach `%d` muss ein übrig gebliebenes `\\n` entfernt werden.',
      ],
      relatedLessonIds: [
        'ch6-printf',
        'ch6-dateizugriff',
        'ch3-zeichenketten',
      ],
      quiz: [
        {
          id: 'q6-2-1',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-scanf',
          type: 'single-choice',
          question: 'Welcher `scanf`-Aufruf liest eine Gleitkommazahl korrekt in `double preis;` ein?',
          options: [
            '`scanf("%f", preis);`',
            '`scanf("%f", &preis);`',
            '`scanf("%lf", &preis);`',
            '`scanf("%.2lf", &preis);`',
          ],
          correctIndex: 2,
          explanation:
            'Anders als bei `printf` unterscheidet `scanf` streng zwischen `float*` (`%f`) und `double*` (`%lf`). Precision-Angaben wie `.2` gibt es in `scanf` nicht.',
          difficulty: 'klausur',
        },
        {
          id: 'q6-2-2',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-scanf',
          type: 'single-choice',
          question: 'Ein Array ist als `char name[25];` deklariert. Welche maximale Feldbreite darf `scanf` bei `%s` höchstens angeben?',
          options: ['`25`', '`24`', '`26`', 'Feldbreite ist bei `%s` nicht erlaubt'],
          correctIndex: 1,
          explanation:
            '`scanf` schreibt zusätzlich zu den gelesenen Zeichen das Nullbyte `\\0`. Für maximal 24 Nutzzeichen plus `\\0` benötigt man alle 25 Bytes.',
          difficulty: 'basis',
        },
        {
          id: 'q6-2-3',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-scanf',
          type: 'code-output',
          language: 'c',
          question: 'Auf `stdin` liegt die Eingabe `"12\\nA"`. Welches Zeichen enthält `ch` nach den beiden Aufrufen?',
          code: `int n;
char ch;
scanf("%d", &n);
scanf("%c", &ch);`,
          options: [
            '`\'A\'`',
            '`\'\\n\'`',
            '`\'1\'`',
            '`\'\\0\'`',
          ],
          correctIndex: 1,
          explanation:
            '`%d` liest `12` und stoppt vor `\\n`, das im Puffer verbleibt. Da `%c` führenden Whitespace nicht überspringt, liest der zweite Aufruf sofort `\'\\n\'` statt `\'A\'`.',
          difficulty: 'klausur',
        },
      ],
    },
    {
      id: 'ch6-dateizugriff',
      chapterId: 'ch6-ein-ausgabe',
      number: '6.3',
      title: 'Weitere Ein-/Ausgabefunktionen & Dateizugriff',
      subtitle: 'getchar, putchar, fgets/fputs sowie Streams (stdin/stdout/stderr) und FILE*',
      readingTimeMin: 8,
      tags: ['fgets', 'getchar', 'FILE', 'fopen', 'fclose', 'Streams'],
      summary:
        'Neben printf und scanf bietet <stdio.h> zeichen- und zeilenorientierte Funktionen wie getchar und fgets sowie die Stream-Verarbeitung über FILE* für Dateien mit fopen, Lesen/Schreiben und fclose.',
      sections: [
        {
          id: 'weitere-stdio-funktionen',
          heading: '1. Zeichen- und zeilenbasierte Funktionen auf Standard-Streams',
          blocks: [
            {
              type: 'paragraph',
              text: 'Die C-Standardbibliothek stellt für jedes Programm drei bereits geöffnete Streams bereit: `stdin` (Standardeingabe), `stdout` (Standardausgabe) und `stderr` (Standardfehlerausgabe). Je nach Aufgabe sind spezielle Funktionen aus `<stdio.h>` deutlich robuster oder kompakter als `scanf`/`printf`:',
            },
            {
              type: 'table',
              title: 'Wichtige Ein-/Ausgabefunktionen in <stdio.h>',
              headers: ['Funktion', 'Zweck und Besonderheit'],
              rows: [
                ['`getchar()`', 'Liest ein einzelnes Zeichen aus `stdin`; Rückgabetyp ist `int` (nicht `char`!), damit auch `EOF` darstellbar ist.'],
                ['`putchar(c)`', 'Schreibt ein einzelnes Zeichen nach `stdout`.'],
                ['`fgets(puffer, groesse, stream)`', 'Liest höchstens `groesse - 1` Zeichen bis zum nächsten `\\n` (inklusive `\\n`, sofern Platz ist) und nullterminiert zuverlässig.'],
                ['`puts(text)`', 'Gibt eine Zeichenkette auf `stdout` aus und hängt automatisch ein `\\n` an.'],
                ['`fputs(text, stream)`', 'Schreibt eine Zeichenkette in einen Stream, ohne selbst einen Zeilenumbruch anzufügen.'],
                ['`fprintf(stream, fmt, ...)`', 'Formatierte Ausgabe in einen beliebigen `FILE*`-Stream (z. B. `stderr` oder eine Datei).'],
                ['`fscanf(stream, fmt, ...)`', 'Formatiertes Einlesen aus einem beliebigen `FILE*`-Stream.'],
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Sicheres zeilenweises Einlesen mit fgets',
              code: `char zeile[128];
if (fgets(zeile, sizeof zeile, stdin) != NULL) {
    printf("Eingabe: %s", zeile);
}`,
            },
          ],
        },
        {
          id: 'dateizugriff-grundbegriffe',
          heading: '2. Grundbegriffe des Dateizugriffs mit FILE*',
          blocks: [
            {
              type: 'paragraph',
              text: 'Der Zugriff auf Dateien folgt in C immer demselben dreistufigen Lebenszyklus über ein Handle vom Typ `FILE *`:',
            },
            {
              type: 'ordered',
              items: [
                '**Öffnen:** Mit `fopen(dateiname, modus)` (z. B. `"r"` zum Lesen, `"w"` zum Schreiben/Überschreiben, `"a"` zum Anhängen) den Stream öffnen und den Rückgabewert zwingend auf `NULL` prüfen.',
                '**Verarbeiten:** Über den `FILE *` lesen oder schreiben — beispielsweise mit `fgets`, `fscanf`, `fprintf`, `fread` oder `fwrite`.',
                '**Schließen:** Den Stream am Ende mit `fclose(datei)` wieder schließen, damit Puffer geleert und Betriebssystem-Ressourcen freigegeben werden.',
              ],
            },
            {
              type: 'code',
              language: 'c',
              title: 'Datei zeilenweise lesen und sicher schließen',
              code: `#include <stdio.h>

int main(void) {
    FILE *datei = fopen("daten.txt", "r");
    if (datei == NULL) {
        fprintf(stderr, "Datei konnte nicht geoeffnet werden.\\n");
        return 1;
    }

    char zeile[128];
    while (fgets(zeile, sizeof zeile, datei) != NULL) {
        fputs(zeile, stdout);
    }

    fclose(datei);
    return 0;
}`,
            },
            {
              type: 'callout',
              variant: 'warning',
              title: 'NULL-Prüfung und fclose() niemals vergessen',
              body: '`fopen` gibt `NULL` zurück, wenn die Datei fehlt oder Zugriffsrechte fehlen — eine sofortige Dereferenzierung wäre fatal. Ebenso muss jede erfolgreich geöffnete Datei mit `fclose()` geschlossen werden; beim Lesen unterscheidet man bei Bedarf zwischen Dateiende (`feof`) und Lesefehler (`ferror`).',
            },
          ],
        },
      ],
      keyTakeaways: [
        '`getchar()` gibt `int` zurück, damit alle `char`-Werte plus `EOF` unterschieden werden können.',
        '`fgets(buf, sizeof buf, stdin)` schützt zuverlässig vor Pufferüberläufen beim zeilenweisen Lesen.',
        'Jeder Dateizugriff besteht aus `fopen` (mit `NULL`-Prüfung), Stream-Operationen (`fgets`/`fprintf`) und `fclose`.',
      ],
      relatedLessonIds: [
        'ch6-scanf',
        'ch6-printf',
        'ch5-datenkapselung-opake-typen',
      ],
      quiz: [
        {
          id: 'q6-3-1',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-dateizugriff',
          type: 'single-choice',
          question: 'Warum hat `getchar()` in C den Rückgabetyp `int` statt `char`?',
          options: [
            'Weil `getchar()` die ASCII-Nummer nur als Dezimalzahl drucken kann.',
            'Damit neben allen möglichen Byte-Werten eines Zeichens auch der Sonderwert `EOF` eindeutig dargestellt werden kann.',
            'Weil `char` in C nicht von Funktionen zurückgegeben werden darf.',
            'Damit `getchar()` zwei Zeichen auf einmal liefern kann.',
          ],
          correctIndex: 1,
          explanation:
            '`EOF` ist ein negativer Wert (meist `-1`), der sich außerhalb des regulären Wertebereichs von `unsigned char` bewegt. Mit `int` können alle Zeichenwerte und `EOF` verwechslungsfrei unterschieden werden.',
          difficulty: 'klausur',
        },
        {
          id: 'q6-3-2',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-dateizugriff',
          type: 'single-choice',
          question: 'Welchen Vorteil hat `fgets(zeile, sizeof zeile, stdin)` gegenüber `scanf("%s", zeile)`?',
          options: [
            '`fgets` ignoriert Puffergrößen komplett.',
            '`fgets` liest nur bis zum ersten Leerzeichen.',
            '`fgets` berücksichtigt die übergebene Puffergröße automatisch, liest ganze Zeilen inkl. Leerzeichen und terminiert mit `\\0`.',
            '`fgets` konvertiert Zahlen automatisch in `int`.',
          ],
          correctIndex: 2,
          explanation:
            '`fgets` liest höchstens `groesse - 1` Zeichen bis zum Zeilenumbruch (oder EOF), bewahrt Leerzeichen innerhalb der Zeile und verhindert Pufferüberläufe.',
          difficulty: 'basis',
        },
        {
          id: 'q6-3-3',
          chapterId: 'ch6-ein-ausgabe',
          lessonId: 'ch6-dateizugriff',
          type: 'true-false',
          question: 'Schlägt `fopen("daten.txt", "r")` fehl, liefert die Funktion einen `FILE*` mit dem Wert `NULL`.',
          options: ['Wahr', 'Falsch'],
          correctIndex: 0,
          explanation:
            'Wahr. Kann eine Datei nicht geöffnet werden, gibt `fopen` `NULL` zurück. Dieser Fall muss vor der Weiterverwendung stets abgefangen werden.',
          difficulty: 'basis',
        },
      ],
    },
  ],
};
