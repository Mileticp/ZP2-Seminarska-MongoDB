# Vsebinska analiza videoposnetkov z uporabo MongoDB

**Patrik Miletić | Zbirke podatkov 2**

- `Porocilo.docx`: viri, metode, primerjave in rezultati.
- `mongodb_export/`: štirje JSON-i za javni prikaz. Vsebujejo 617 lem z besedno vrsto, 64 dolžin stavkov, 4 videe in 4 analize. Pri besedah in stavkih je zaporedje odstranjeno; prepisi in neposredno citirani stavki niso del javnega izvoza. Vsi rezultati poizvedb za zagovor so enaki kot v polnem projektu.
- `poizvedbe_zagovor.mongodb.js`: posamezne poizvedbe za MongoDB for VS Code, vključno s TF-IDF in petimi vsebinskimi iskanji.
- `poizvedbe.mongodb.js` in `python/obdelava_zagovor.py`: izvorna koda celotnega postopka uvoza oziroma enostavne lematizacije. Za ti dve skripti potrebuješ dodatne vhodne datoteke iz polnega paketa za pregled; ne zaganjaj ju iz te mape.
- `Odstopanja_in_pravice.md`: opombe o Subtitle Edit, uradnem prepisu v03 in javni objavi.

## Prikaz iz javnega nabora na Windows

1. Namesti **MongoDB Community Server 7.0 ali novejši**, **MongoDB Database Tools** (za `mongoimport`) in razširitev **MongoDB for VS Code**. Zaženi lokalno storitev MongoDB.
2. V terminalu PowerShell te mape **na sveži lokalni bazi brez teh zbirk** uvozi štiri izvoze. Ukaz brez `--drop` ne briše obstoječih zbirk, vendar bi ponavljanje dodalo dvojnike. Če si polni projekt že uvozil, ta korak preskoči.

   ```powershell
   foreach ($ime in "besede","stavki","videoposnetki","analize") {
     mongoimport --uri "mongodb://127.0.0.1:27017" --db seminarska_poplave --collection $ime --file ".\mongodb_export\$ime.json" --jsonArray
   }
   ```

3. V razširitvi se poveži na `mongodb://127.0.0.1:27017`. Odpri `poizvedbe_zagovor.mongodb.js`. Označi en blok skupaj z `use(...)` in izberi **Run Selected Lines from Playground**.

Polne zasebne zbirke z besedilom so v ločenem paketu in niso del tega nabora. Pri v01/v02 rezultati iskanja uporabljajo oznaki pod posnetkoma; v poročilu sta za vir navedena naslova odsekov.
