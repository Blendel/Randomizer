# Randomizer

> Modulo TypeScript per generare valori casuali da pool di costanti, navigabili per path tramite Proxy. Auto-discovery dei file, coercion implicita a primitivi, determinismo opzionale tramite seed.

```ts
import { randomizer } from "randomizer";

`${randomizer.nome}`                     // "Sofia"
`${randomizer.paese.regione}`            // "Toscana"
`${randomizer.paese.regione.citta}`      // "Firenze"
+randomizer.numero                       // 73
`${randomizer.persona.codiceFiscale}`    // "RSSMRA80A01H501U"
`${randomizer.finanza.iban}`             // "IT49L8639638130067984712102"
```

## Sommario

- [Caratteristiche](#caratteristiche)
- [Installazione](#installazione)
- [Concetti base](#concetti-base)
- [API](#api)
- [Aggiungere i tuoi pool](#aggiungere-i-tuoi-pool)
- [Catalogo pool inclusi](#catalogo-pool-inclusi)
- [Limiti e consigli](#limiti-e-consigli)
- [Sviluppo](#sviluppo)
- [Licenza](#licenza)

## Caratteristiche

- **Accesso per path naturale**: `randomizer.foo.bar.baz` ritorna un valore casuale dal pool corrispondente.
- **Auto-discovery dei pool**: aggiungi un file `.ts` nella cartella `pools/` e viene esposto automaticamente, senza nessuna registrazione.
- **Niente dipendenze runtime**: solo Node ≥ 18.
- **Coercion automatica**: il proxy si comporta da stringa, numero o oggetto a seconda del contesto (`${...}`, `+...`, `JSON.stringify`).
- **Determinismo opzionale**: passando un `seed` ottieni sempre la stessa sequenza di valori.
- **Estendibile**: ogni progetto consumer può fornire una propria `poolsDir` che si fonde con quella di default (override foglia-per-foglia).
- **Generatori procedurali**: oltre ai semplici array, supporta funzioni che producono valori (UUID, codice fiscale italiano con checksum, IBAN, IPv4/IPv6, targhe, lorem ipsum, ecc.).
- **180+ pool predefiniti** in 25 categorie: persona, geografia, internet, finanza, medicina, fisica, biologia, mitologia, e molto altro.

## Installazione

Il modulo non è (ancora) pubblicato su npm. Da repository:

```bash
git clone <url>
cd Randomizer
npm install
npm run build
```

Per usarlo come dipendenza in un altro progetto:

```bash
npm install file:../Randomizer
# oppure, se pubblicato:
npm install randomizer
```

Requisiti: **Node ≥ 18** (per `node:test` nativo e `withFileTypes` ricorsivo) e **TypeScript ≥ 5** in dev.

## Concetti base

### Accesso per path

Ogni segmento di path è un nome di file (o cartella) dentro `pools/`. L'accesso terminale pesca un valore casuale; l'accesso intermedio restituisce un altro nodo navigabile.

```ts
randomizer.cognome              // pool: src/pools/cognome.ts
randomizer.paese.regione        // pool: src/pools/paese/regione.ts
randomizer.paese.regione.citta  // città indipendente, non legata alla regione sopra
```

> Nota: l'albero è **navigazionale, non relazionale**. `paese.regione.citta` non significa "città di quella regione" — sono due pool fratelli, e ciascuno pesca per conto proprio. Per coerenza incrociata, scrivi un Generator dedicato che restituisca un oggetto annidato.

### Coercion automatica

Un nodo terminale **non è una stringa**: è un Proxy. Diventa un primitivo quando JS lo "richiede":

| Contesto | Hint | Risultato |
|---|---|---|
| `` `${node}` `` | string | la stringa pescata |
| `String(node)` | string | idem |
| `+node` | number | il valore convertito a numero |
| `node + 1` | default | il valore raw |
| `JSON.stringify({n: node})` | toJSON | il valore raw |
| `console.log(node)` | inspect | `[RandomizerNode <path>]` |

```ts
const num: number = +randomizer.numero;
const obj = JSON.stringify({
  nome: randomizer.nome,
  eta:  randomizer.numero,
});
```

Se il nodo è un **ramo puro** (cioè non ha un valore self), provare a coercerlo lancia un errore esplicito che elenca i figli disponibili. Esempio: `${randomizer.persona}` fallisce perché `persona` è solo un contenitore.

### Determinismo con seed

Senza seed l'RNG parte da `Date.now() ^ random32()`. Con seed esplicito le sequenze sono **riproducibili bit-per-bit**.

```ts
import { createRandomizer } from "randomizer";

const a = await createRandomizer({ seed: 42 });
const b = await createRandomizer({ seed: 42 });

`${a.nome}` === `${b.nome}`;  // true
`${a.nome}` === `${b.nome}`;  // true ancora
```

Ogni accesso "consuma" un numero dall'RNG: due `randomizer.nome` consecutivi producono due valori diversi (è il comportamento atteso).

## API

### `randomizer`

Istanza pre-inizializzata con i pool di default e seed casuale. Pronta all'uso.

```ts
import { randomizer } from "randomizer";
console.log(`${randomizer.matematica.teorema}`);
```

### `createRandomizer(opts?)`

```ts
async function createRandomizer(opts?: RandomizerOptions): Promise<RandomizerNode>;

interface RandomizerOptions {
  poolsDir?: string;          // path assoluto o relativo a una dir di pool aggiuntivi
  seed?: number;              // intero ≥ 0; senza, RNG da Date.now()
  includeDefaults?: boolean;  // default true; false esclude src/pools/
}
```

Ritorna una nuova istanza isolata. Async perché esegue `await import()` di tutti i file pool.

```ts
import { createRandomizer } from "randomizer";

// Solo pool del consumer, niente default
const r = await createRandomizer({
  poolsDir: "./my-pools",
  includeDefaults: false,
  seed: 1234,
});

// Default + pool aggiuntivi del consumer (consumer vince in caso di conflitto)
const mix = await createRandomizer({ poolsDir: "./extra-pools" });
```

### Tipi esportati

```ts
import type { RandomizerNode, RandomizerOptions, Pool, Generator, RNG } from "randomizer";

type RNG = () => number;
type Generator = ((rng: RNG) => unknown) & { [key: string]: Pool };
type Pool = readonly unknown[] | { [key: string]: Pool } | Generator;
```

## Aggiungere i tuoi pool

### Convenzioni

1. Un file = un pool. Il **nome del pool è il nome del file** (senza estensione).
2. Il file deve fare `export default <Pool>`. Niente named export.
3. Il nome del file deve essere un **identifier JS valido**: `[A-Za-z_][A-Za-z0-9_]*`. Niente trattini.
4. Estensioni accettate a runtime: `.js`, `.mjs`, `.ts`, `.mts` (i `.ts` funzionano solo se l'host runtime sa caricarli, p.es. con `tsx` in dev).
5. **Sottocartelle = nidificazione**: `pools/paese/regione.ts` → `randomizer.paese.regione`.

### Tipi di pool

```ts
// 1. Array (pool statico) — pick uniforme
export default ["alfa", "beta", "gamma"] as const;

// 2. Funzione (Generator) — produce valori dinamici
import type { RNG } from "randomizer";
export default (rng: RNG) => Math.floor(rng() * 100);

// 3. Oggetto annidato — declaration multipla
export default {
  regione: ["Lazio", "Lombardia"],
  citta:   ["Roma", "Milano"],
};
// equivalente a creare due file: nodo/regione.ts e nodo/citta.ts
```

### Self-value di un nodo intermedio (Pattern A vs B)

Quando vuoi che un nodo intermedio sia **anche** un valore terminale, hai due forme equivalenti.

**Pattern A — `index.ts` dentro la cartella**

```
pools/
└── data/
    ├── index.ts      # default: (rng) => "1987-04-12"
    ├── anno.ts
    └── mese.ts
```

**Pattern B — file fratello della cartella**

```
pools/
├── colore.ts         # default: ["rosso", "blu", "verde"]
└── colore/
    ├── hex.ts
    └── rgb.ts
```

In entrambi i casi `${randomizer.data}` o `${randomizer.colore}` restituisce il valore terminale; `randomizer.data.anno` e `randomizer.colore.hex` navigano nei figli.

> Errore esplicito se metti **sia** `colore.ts` **sia** `colore/index.ts` — il loader non sa quale dei due è il self-value e ti dice di sceglierne uno solo.

### Pool del consumer (poolsDir esterna)

```
my-app/
├── src/
│   └── constants/
│       ├── prodotti.ts   # le tue costanti
│       └── clienti/
│           └── tipo.ts
└── package.json
```

```ts
const r = await createRandomizer({ poolsDir: "./src/constants" });

`${r.prodotti}`                // pesca un prodotto tuo
`${r.clienti.tipo}`            // pesca un tipo cliente
`${r.persona.codiceFiscale}`   // pesca dai pool di default
```

I tuoi pool **si fondono** con quelli di default. In caso di conflitto sullo stesso path, **vince il consumer**: per esempio se hai un tuo `nome.ts`, `randomizer.nome` userà il tuo, non quello incluso.

Per partire da zero senza i default:

```ts
const r = await createRandomizer({
  poolsDir: "./src/constants",
  includeDefaults: false,
});
```

## Catalogo pool inclusi

I pool sono ~180, organizzati in 25 categorie. **(g)** indica un Generator procedurale; le altre voci sono array statici.

### Persone

| Path | Tipo | Esempio |
|---|---|---|
| `randomizer.nome` | array | `"Sofia"` |
| `randomizer.cognome` | array | `"Russo"` |
| `randomizer.persona.sesso` | array | `"F"` |
| `randomizer.persona.statoCivile` | array | `"coniugato/a"` |
| `randomizer.persona.titoloStudio` | array | `"laurea magistrale"` |
| `randomizer.persona.segnoZodiacale` | array | `"Bilancia"` |
| `randomizer.persona.nazionalita` | array | `"italiana"` |
| `randomizer.persona.professione` | array | `"medico"` |
| `randomizer.persona.codiceFiscale` | (g) | CF italiano valido con checksum |
| `randomizer.persona.email` | (g) | `"marco.rossi42@gmail.com"` |
| `randomizer.persona.telefono` | (g) | `"+39 347 5826739"` |

### Geografia (Italia + mondo)

| Path | Tipo |
|---|---|
| `randomizer.paese.regione` | array (regioni italiane) |
| `randomizer.paese.citta` | array (città italiane) |
| `randomizer.paese.nazione` | array |
| `randomizer.paese.continente` | array |
| `randomizer.paese.capitale` | array |
| `randomizer.paese.provincia` | array (sigle IT) |
| `randomizer.paese.cap` | (g) — 5 cifre |
| `randomizer.paese.via` | array |
| `randomizer.paese.indirizzo` | (g) — `"Via Roma, 42, 00100 Milano"` |
| `randomizer.paese.coordinate` | (g) — `"45.123456, 9.654321"` |

### Geografia naturale

| Path | Esempio |
|---|---|
| `randomizer.geografia.fiume` | `"Po"`, `"Nilo"`, `"Volga"` |
| `randomizer.geografia.monte` | `"Cervino"`, `"Everest"` |
| `randomizer.geografia.catena` | `"Alpi"`, `"Himalaya"` |
| `randomizer.geografia.mare` | `"Mar Mediterraneo"` |
| `randomizer.geografia.oceano` | `"Oceano Pacifico"` |
| `randomizer.geografia.lago` | `"Lago di Garda"` |
| `randomizer.geografia.isola` | `"Sicilia"`, `"Cipro"` |
| `randomizer.geografia.deserto` | `"Sahara"`, `"Gobi"` |
| `randomizer.geografia.foresta` | `"Foresta Amazzonica"` |
| `randomizer.geografia.vulcano` | `"Etna"`, `"Stromboli"` |

### Date e tempo

| Path | Tipo | Esempio |
|---|---|---|
| `randomizer.data` | (g) terminale | `"1987-04-12"` |
| `randomizer.data.anno` | (g) | `1987` |
| `randomizer.data.mese` | (g) | `4` |
| `randomizer.data.meseNome` | array | `"aprile"` |
| `randomizer.data.giorno` | (g) | `12` |
| `randomizer.data.giornoSettimana` | array | `"giovedì"` |
| `randomizer.data.ora` | (g) | `"14:38"` |
| `randomizer.data.timestamp` | (g) | `"1987-04-12T03:18:42.000Z"` |
| `randomizer.data.stagione` | array | `"primavera"` |

### Internet

| Path | Tipo |
|---|---|
| `randomizer.internet.username` | (g) — `"happy_tiger3712"` |
| `randomizer.internet.email` | (g) |
| `randomizer.internet.password` | (g) — 12-16 char misti |
| `randomizer.internet.url` | (g) |
| `randomizer.internet.dominio` | (g) |
| `randomizer.internet.ipv4` | (g) |
| `randomizer.internet.ipv6` | (g) |
| `randomizer.internet.mac` | (g) |
| `randomizer.internet.userAgent` | array |
| `randomizer.internet.protocollo` | array — `"https"`, `"ssh"`, `"mqtt"`, ... |
| `randomizer.internet.httpStatus` | (g) — codice valido (`200`, `404`, ...) |

### Finanza

| Path | Tipo |
|---|---|
| `randomizer.finanza.iban` | (g) — formato IT |
| `randomizer.finanza.partitaIva` | (g) — con check digit |
| `randomizer.finanza.cartaCredito` | (g) — Luhn-valida (Visa/Mastercard/Amex/Discover) |
| `randomizer.finanza.prezzo` | (g) — `"€ 1234.56"` |
| `randomizer.finanza.banca` | array |

### Lavoro

| Path |
|---|
| `randomizer.lavoro.settore` |
| `randomizer.lavoro.dipartimento` |
| `randomizer.lavoro.posizione` |
| `randomizer.lavoro.azienda` (g) |

### Veicoli

| Path |
|---|
| `randomizer.veicolo.marca` |
| `randomizer.veicolo.modello` |
| `randomizer.veicolo.tipo` |
| `randomizer.veicolo.carburante` |
| `randomizer.veicolo.targa` (g) — formato IT `XX000XX` |

### Cibo

| Path |
|---|
| `randomizer.cibo.piatto` |
| `randomizer.cibo.bevanda` |
| `randomizer.cibo.dolce` |
| `randomizer.cibo.condimento` |
| `randomizer.cibo.cucina` |

### Cultura e arti

| Path |
|---|
| `randomizer.cultura.genereLibro`, `.genereFilm`, `.genereMusicale`, `.videogioco` |
| `randomizer.letteratura.autoreItaliano`, `.autoreStraniero`, `.opera`, `.movimento`, `.figuraRetorica`, `.personaggio` |
| `randomizer.arte.movimento`, `.tecnica`, `.artista`, `.stileArchitettonico` |
| `randomizer.filosofia.corrente`, `.filosofo`, `.concetto` |
| `randomizer.religione.religione`, `.festivita`, `.luogoSacro` |
| `randomizer.mitologia.dioGreco`, `.dioRomano`, `.dioNorreno`, `.dioEgizio`, `.eroe`, `.creatura` |
| `randomizer.strumentoMusicale` |

### Scienze

| Path |
|---|
| `randomizer.matematica.costante`, `.simbolo`, `.branca`, `.teorema`, `.figuraGeometrica`, `.baseNumerica`, `.matematico` |
| `randomizer.fisica.costante`, `.unitaSI`, `.particella`, `.legge`, `.fisico`, `.statoMateria`, `.branca` |
| `randomizer.chimica.composto`, `.gruppoFunzionale`, `.reazione`, `.legame`, `.famiglia`, `.branca` |
| `randomizer.biologia.regno`, `.phylum`, `.organello`, `.sistema`, `.ecosistema`, `.processo`, `.biomolecola`, `.branca` |
| `randomizer.medicina.specialita`, `.organo`, `.sintomo`, `.malattia`, `.farmaco`, `.esame`, `.vitamina` |
| `randomizer.statistica.distribuzione`, `.test`, `.misura`, `.grafico` |
| `randomizer.elemento`, `randomizer.pianeta` |
| `randomizer.astronomia.galassia`, `.costellazione`, `.stella`, `.oggetto`, `.missione` |

### Economia e politica

| Path |
|---|
| `randomizer.economia.termine`, `.mercato`, `.indice`, `.modello`, `.criptovaluta` |
| `randomizer.politica.sistema`, `.organizzazione`, `.ideologia`, `.trattato`, `.partitoItaliano` |

### Tecnologia

| Path |
|---|
| `randomizer.tecnologia.linguaggio`, `.framework`, `.os`, `.database`, `.algoritmo`, `.struttDati`, `.cloud`, `.azienda`, `.concetto` |

### Colore

| Path | Tipo |
|---|---|
| `randomizer.colore` | array — nome italiano (`"rosso"`, `"verde"`) |
| `randomizer.colore.hex` | (g) — `"#A3F2C1"` |
| `randomizer.colore.rgb` | (g) — `"rgb(163, 242, 193)"` |
| `randomizer.colore.hsl` | (g) — `"hsl(140, 80%, 60%)"` |

### Lorem ipsum

| Path |
|---|
| `randomizer.lorem.parola` |
| `randomizer.lorem.frase` (g) |
| `randomizer.lorem.paragrafo` (g) |

### Misc

| Path | Esempio |
|---|---|
| `randomizer.numero` (g) | intero 0–100 |
| `randomizer.booleano` (g) | `true` / `false` |
| `randomizer.uuid` (g) | UUID v4 |
| `randomizer.lingua` | `"italiano"` |
| `randomizer.valuta` | `"EUR"` |
| `randomizer.emoji` | `"🦊"` |
| `randomizer.animale` | `"volpe"` |
| `randomizer.frutta` | `"mango"` |
| `randomizer.verdura` | `"carciofo"` |
| `randomizer.sport` | `"vela"` |

## Limiti e consigli

- **Profondità**: nessun limite hard. In pratica resta **sotto i 4-5 livelli** per leggibilità e per evitare di sforare `MAX_PATH=260` su Windows. Per gerarchie davvero profonde modella un Generator unico che ritorni un oggetto annidato in un colpo solo.
- **Coerenza tra rami fratelli**: il modulo è random puro, non relazionale. `paese.regione` e `paese.citta` sono indipendenti — la città *non* corrisponde alla regione. Per coerenza serve un Generator dedicato.
- **Performance**: ogni accesso ricrea i Proxy della catena (no cache). È O(profondità). Trascurabile fino a centinaia di livelli.
- **Determinismo**: con stesso seed l'output è bit-per-bit identico fra esecuzioni. L'ordine delle letture conta — `nome` prima di `cognome` consuma due RNG step.
- **Convenzione naming**: tutti i pool sono nominati in italiano. Se introduci pool propri, scegli una convenzione e tienila uniforme.
- **Pool vuoti**: un array vuoto lancia errore alla prima coercion. Validalo a build time, non a runtime.

## Sviluppo

```bash
npm install               # installa devDeps (typescript, tsx, @types/node)
npm run build             # compila src/ in dist/
npm test                  # 25 test su node:test (compila in dist-tests/)
npm run dev               # esegue examples/demo.ts via tsx (no build)
npm run clean             # rimuove dist/ e dist-tests/
```

### Struttura

```
src/
├── index.ts          # export randomizer + createRandomizer
├── proxy.ts          # Proxy navigabile/coercibile
├── loader.ts         # auto-discovery + merge
├── rng.ts            # mulberry32 seedabile
├── types.ts          # Pool, Generator, RNG, RandomizerOptions
└── pools/            # 180+ pool di default, auto-discovered
tests/
├── rng.test.ts
├── proxy.test.ts
├── loader.test.ts    # con fixture in tests/fixtures/
└── pools.test.ts
examples/
└── demo.ts
```

## Licenza

MIT
