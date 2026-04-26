import { createRandomizer } from "../src/index.js";

const r = await createRandomizer({ seed: 42 });

console.log("=== Persona ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.nome} ${r.cognome}  sesso=${r.persona.sesso}  ${r.persona.statoCivile}  CF=${r.persona.codiceFiscale}`,
  );
}

console.log("\n=== Contatti ===");
for (let i = 0; i < 3; i++) {
  console.log(`email=${r.persona.email}  tel=${r.persona.telefono}`);
}

console.log("\n=== Indirizzi ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.paese.indirizzo}  (${r.paese.provincia})  GPS: ${r.paese.coordinate}`,
  );
}

console.log("\n=== Geografia ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.paese.nazione} - capitale ${r.paese.capitale} (${r.paese.continente})`,
  );
}

console.log("\n=== Date e tempo ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.data.giornoSettimana} ${r.data.giorno} ${r.data.meseNome} ${r.data.anno}, ore ${r.data.ora}, stagione: ${r.data.stagione}`,
  );
}

console.log("\n=== Internet ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.internet.username}  ${r.internet.email}  ipv4=${r.internet.ipv4}  mac=${r.internet.mac}`,
  );
}

console.log("\n=== Finanza ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `IBAN ${r.finanza.iban}  P.IVA ${r.finanza.partitaIva}  carta ${r.finanza.cartaCredito}  prezzo ${r.finanza.prezzo}`,
  );
}

console.log("\n=== Veicoli ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.veicolo.marca} ${r.veicolo.modello}  ${r.veicolo.tipo}  ${r.veicolo.carburante}  targa ${r.veicolo.targa}`,
  );
}

console.log("\n=== Lavoro ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.lavoro.posizione} ${r.persona.professione} @ ${r.lavoro.azienda} (${r.lavoro.settore} / ${r.lavoro.dipartimento})`,
  );
}

console.log("\n=== Cibo ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `${r.cibo.piatto} con ${r.cibo.condimento}, ${r.cibo.bevanda}, dolce: ${r.cibo.dolce}`,
  );
}

console.log("\n=== Cultura ===");
for (let i = 0; i < 3; i++) {
  console.log(
    `libro: ${r.cultura.genereLibro}  film: ${r.cultura.genereFilm}  musica: ${r.cultura.genereMusicale}  game: ${r.cultura.videogioco}`,
  );
}

console.log("\n=== Colori ===");
for (let i = 0; i < 3; i++) {
  console.log(`${r.colore} → ${r.colore.hex} / ${r.colore.rgb} / ${r.colore.hsl}`);
}

console.log("\n=== Lorem ipsum ===");
console.log("frase  : " + r.lorem.frase);
console.log("paragr.: " + r.lorem.paragrafo);

console.log("\n=== Misc ===");
console.log(
  `uuid=${r.uuid}  bool=${r.booleano}  emoji=${r.emoji}  pianeta=${r.pianeta}  elemento=${r.elemento}`,
);
