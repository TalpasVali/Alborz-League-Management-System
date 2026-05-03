# Plan de Arhitectură: Global Season Orchestrator (Alborz Style)

Acest document descrie viziunea pentru viitoarea generație a motorului de programare a meciurilor, trecând de la o generare per serie la o orchestrare globală la nivel de sezon.

## 1. Obiectivul Principal
Sincronizarea automată a întregului campionat astfel încât ligile cu mai multe serii să joace în paralel (oglindă), iar blocurile de ligi să se rotească echitabil pe parcursul weekendului.

## 2. Concepte Core

### A. Blocurile de Competiție (Competition Blocks)
În loc să tratăm fiecare serie individual, le grupăm în unități logice:
- **Bloc Liga 1**: Ocupă ambele terenuri (TR1 și TR2) simultan (mod Parallel).
- **Bloc Liga 2**: Perechea [Seria 2A + Seria 2B]. Seria A pe TR1, Seria B pe TR2, sincronizate la minut.
- **Bloc Liga 3**: Perechea [Seria 3A + Seria 3B].
- **Bloc Mixt**: Folosit pentru ligi cu serii impare sau serii rămase singure.

### B. Grila de Weekend (The Weekend Grid)
Definim sloturi standard de timp pentru ambele zile:
- **Slot Dimineață**: 09:00 - 14:00
- **Slot După-amiază**: 14:00 - 19:00
- **Slot Seară**: 19:00 - 23:00

### C. Algoritmul de Rotație Globală (The Big Wheel)
În fiecare etapă, blocurile se rotesc prin sloturile grilei:
- **Etapa 1**: Liga 1 (Dimineață), Liga 2 (După-amiază), Liga 3 (Seară).
- **Etapa 2**: Liga 3 (Dimineață), Liga 1 (După-amiază), Liga 2 (Seară).

## 3. Modificări Backend Necesare

### Prisma Schema
- Adăugarea unui câmp `priority` sau `order` în tabela `League` pentru a defini ierarhia oficială.
- Extinderea `Season` pentru a salva `defaultSlots` (o listă de ore de start preferate).

### MatchesService
- Metodă nouă: `generateSeasonMatches(seasonId: number)`.
- Logică de calcul a duratei blocului: `maxMatchesInBlock = max(seriesA.matches, seriesB.matches)`.
- Gestionarea automată a zilelor: Dacă avem mai multe blocuri decât sloturi sâmbăta, restul trec automat duminica, păstrând aceeași logică de rotație.

## 4. Modificări Frontend Necesare

### Dashboard Admin
- Un nou tab/buton: **"Season Orchestrator"**.
- Interfață de tip "Visual Scheduler":
    - Drag-and-drop pentru a schimba ordinea ligilor.
    - Definirea orelor de start globale.
    - Preview instantaneu: "Vezi cum va arăta Etapa 5 înainte de a genera".

## 5. Beneficii Directe
1. **Zero Coliziuni**: Fiind generate toate deodată, este imposibil ca două serii să fie programate din greșeală în același loc.
2. **Echitate Absolută**: Nicio ligă nu va putea spune că „noi jucăm mereu seara”.
3. **Ușurință în Operare**: Adminul apasă un singur buton pentru tot campionatul, în loc de 7-10 butoane individuale.

---
*Document creat la data de 29.04.2026 pentru Alborz League Match Engine Evolution.*
