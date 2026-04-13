# 🍳 Pannetje Pannetje

Multiplayer party game — omschrijven, uitbeelden, één woord, één geluid.

---

## 🚀 Live zetten in ~15 minuten

### Stap 1 — Code downloaden

Download de bestanden die je net hebt gekregen en pak ze uit in een map, bijv. `pannetje-pannetje`.

---

### Stap 2 — Firebase instellen (gratis)

1. Ga naar [console.firebase.google.com](https://console.firebase.google.com)
2. Klik **"Add project"** → geef het een naam (bijv. `pannetje`)
3. Google Analytics: **uitschakelen** → Create project
4. In je project: links klik op **"Realtime Database"**
5. Klik **"Create database"** → kies **Europe (europe-west1)** → kies **"Start in test mode"** → Enable
6. Bovenin zie je een URL zoals: `https://pannetje-default-rtdb.europe-west1.firebasedatabase.app` — onthoud deze

7. Klik linksboven op ⚙️ **Project settings**
8. Scroll naar **"Your apps"** → klik op het `</>` icoontje (Web)
9. Geef je app een naam → **Register app**
10. Je ziet nu een `firebaseConfig` object met sleutels — **kopieer dit**

11. Open `src/firebase.js` en **vervang** de waarden met jouw eigen config:
```js
const firebaseConfig = {
  apiKey: "JOUW_API_KEY",           // ← vervang
  authDomain: "...",                // ← vervang
  databaseURL: "https://...",       // ← vervang (zie stap 4)
  projectId: "...",                 // ← vervang
  storageBucket: "...",             // ← vervang
  messagingSenderId: "...",         // ← vervang
  appId: "..."                      // ← vervang
}
```

---

### Stap 3 — Vercel instellen (gratis hosting)

1. Ga naar [vercel.com](https://vercel.com) en maak een gratis account
2. Klik **"Add New Project"**
3. Kies **"Import Git Repository"** — of upload je bestanden direct

**Optie A: Via GitHub (aanbevolen)**
- Maak een gratis account op [github.com](https://github.com)
- Maak een nieuw repository aan → upload je bestanden
- In Vercel: koppel je GitHub → selecteer je repo → **Deploy**

**Optie B: Via Vercel CLI**
```bash
# In de terminal, in je projectmap:
npm install -g vercel
vercel
# Volg de instructies
```

---

### Stap 4 — App installeren op telefoon (PWA)

**iPhone:**
1. Open de website in Safari
2. Tik op het Deel-icoontje (□↑)
3. Kies **"Zet op beginscherm"**
4. Klaar — het icoontje staat op je homescreen!

**Android:**
1. Open in Chrome
2. Chrome toont automatisch een banner "App installeren"
3. Of: menu (⋮) → **"Toevoegen aan beginscherm"**

---

## 🎮 Hoe het spel werkt

1. **Host** maakt een spel aan met naam + instellingen
2. **Anderen** joinen via de lobby code (bijv. `AB3XZ`)
3. Iedereen voegt zijn eigen woorden toe in de app
4. Het spel start automatisch wanneer iedereen klaar is
5. Teams worden **random samengesteld**

### 4 rondes:
| Ronde | Naam | Regel |
|-------|------|-------|
| 1 | Omschrijven | Zeg alles behalve het woord zelf |
| 2 | Uitbeelden | Geen woorden, alleen gebaren |
| 3 | Één woord | Precies één woord als hint |
| 4 | Één geluid | Alleen geluiden, geen woorden |

---

## 🛠 Lokaal testen

```bash
npm install
npm run dev
# Open http://localhost:5173
```

---

## ❓ Problemen?

- **Firebase error**: Check of je `databaseURL` correct is in `firebase.js`
- **Build error**: Zorg dat je `npm install` hebt gedraaid
- **App laadt niet**: Check de browser console (F12) voor foutmeldingen
