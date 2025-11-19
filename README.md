# Lavial Admin - Panou de administrare transport

Aplicație web modernă pentru administrarea rutelor și rezervărilor companiei de transport Lavial. Construită cu React, Material-UI și Vite.

## 📋 Cuprins

- [Caracteristici](#caracteristici)
- [Tehnologii](#tehnologii)
- [Cerințe](#cerințe)
- [Instalare](#instalare)
- [Configurare](#configurare)
- [Utilizare](#utilizare)
- [Dezvoltare](#dezvoltare)
- [Deployment](#deployment)
- [Structură proiect](#structură-proiect)
- [Securitate](#securitate)

## ✨ Caracteristici

- **Administrare rute**: Gestionează rutele companiei, inclusiv prețuri, orare, disponibilitate și zile închise
- **Gestionare rezervări**: Monitorizează rezervările clienților cu filtrare și căutare avansată
- **Interfață modernă**: Design responsive cu Material-UI, optimizat pentru desktop și mobile
- **Autentificare**: Sistem de protecție cu cod de acces pentru secțiunea de administrare rute
- **Real-time updates**: Actualizări în timp real folosind React Query

## 🛠 Tehnologii

- **React 19** - Biblioteca UI
- **Vite** - Build tool și dev server
- **Material-UI (MUI) v7** - Componente UI
- **React Router v7** - Routing
- **TanStack Query (React Query)** - State management și data fetching
- **Axios** - HTTP client
- **React Hook Form** - Gestionare formulare
- **Day.js** - Manipulare date
- **Notistack** - Notificări toast

## 📦 Cerințe

- Node.js 18+ sau mai recent
- npm, yarn sau pnpm

## 🚀 Instalare

1. **Clonează repository-ul**
   ```bash
   git clone https://github.com/your-username/lavial-admin.git
   cd lavial-admin
   ```

2. **Instalează dependențele**
   ```bash
   npm install
   # sau
   yarn install
   # sau
   pnpm install
   ```

3. **Configurează variabilele de mediu**
   ```bash
   cp .env.example .env
   ```
   
   Editează fișierul `.env` și actualizează valorile cu datele tale reale.

## ⚙️ Configurare

### Variabile de mediu

Creează un fișier `.env` în rădăcina proiectului cu următoarele variabile:

| Variabilă | Descriere | Exemplu |
|-----------|-----------|---------|
| `VITE_API_BASE_URL` | URL-ul de bază al API-ului backend | `https://api.example.com/api` |
| `VITE_ROUTES_ACCESS_CODE` | Codul de acces pentru pagina de administrare rute | `your-secret-code` |

**Notă**: Variabilele de mediu trebuie să înceapă cu `VITE_` pentru a fi disponibile în aplicația Vite.

## 💻 Utilizare

### Modul dezvoltare

```bash
npm run dev
# sau
yarn dev
# sau
pnpm dev
```

Aplicația va fi disponibilă la `http://localhost:5173`

### Build pentru producție

```bash
npm run build
# sau
yarn build
# sau
pnpm build
```

Fișierele build vor fi generate în directorul `dist/`.

### Preview build-ului

```bash
npm run preview
# sau
yarn preview
# sau
pnpm preview
```

### Linting

```bash
npm run lint
# sau
yarn lint
# sau
pnpm lint
```

## 📱 Funcționalități

### Pagina Rezervări (`/rezervari`)

- Vizualizează toate rezervările clienților
- Filtrează după status (Plătite, Anulate)
- Caută după nume, prenume, email, telefon sau cod rezervare
- Filtrează după data călătoriei
- Statistici rapide (total, plătite, anulate)
- Vizualizare responsive (tabel pe desktop, carduri pe mobile)

### Pagina Rute (`/rute`)

- **Protecție cu cod de acces**: Accesul necesită introducerea unui cod
- Selectează oraș de plecare și destinație
- Vizualizează detalii despre rută (prețuri, orare, disponibilitate)
- Creează rute noi
- Editează rute existente
- Șterge rute
- Gestionează zile închise pentru rezervări
- Configurează zilele disponibile pentru fiecare rută

## 🏗 Structură proiect

```
lavial-admin/
├── public/              # Fișiere statice
├── src/
│   ├── components/      # Componente reutilizabile
│   │   ├── common/      # Componente comune (ConfirmDialog)
│   │   ├── navigation/  # Componente de navigare (Sidebar)
│   │   ├── routes/      # Componente specifice rutelor
│   │   └── status/      # Componente pentru status
│   ├── hooks/          # Custom React hooks
│   ├── layouts/        # Layout-uri (AdminLayout)
│   ├── pages/          # Pagini principale
│   ├── routes/         # Configurare routing
│   ├── services/       # Servicii API
│   └── theme/          # Configurare temă Material-UI
├── .env.example        # Template variabile de mediu
├── .gitignore         # Fișiere ignorate de Git
├── package.json       # Dependențe și scripturi
├── vite.config.js     # Configurare Vite
└── vercel.json        # Configurare deployment Vercel
```

## 🔒 Securitate

### Informații sensibile

- **Nu comiteți** fișierul `.env` în Git
- **Nu expuneți** codul de acces în codul sursă
- Folosiți variabile de mediu pentru toate configurațiile sensibile
- Actualizați codul de acces în producție

### Best practices

- Codul de acces pentru rute este stocat în localStorage (doar pentru sesiune)
- Toate cererile API sunt făcute prin interceptor-ul Axios configurat
- Validare și sanitizare a datelor în formulare

## 🚢 Deployment

### Vercel (recomandat)

Aplicația este configurată pentru deployment pe Vercel:

1. Conectează repository-ul GitHub cu Vercel
2. Configurează variabilele de mediu în dashboard-ul Vercel:
   - `VITE_API_BASE_URL`
   - `VITE_ROUTES_ACCESS_CODE`
3. Deploy automat la fiecare push pe branch-ul principal

### Alte platforme

Aplicația poate fi deployată pe orice platformă care suportă aplicații React statice:
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Azure Static Web Apps

**Notă**: Asigură-te că configurezi variabilele de mediu corespunzător pe platforma de deployment.

## 🧪 Dezvoltare

### Adăugare funcționalități noi

1. Creează componente în `src/components/`
2. Adaugă servicii API în `src/services/`
3. Creează custom hooks în `src/hooks/` pentru logică reutilizabilă
4. Adaugă rute noi în `src/routes/index.jsx`

### Stiluri

Aplicația folosește Material-UI pentru styling. Tema poate fi personalizată în `src/theme/index.js`.

## 📝 Scripturi disponibile

- `npm run dev` - Pornește serverul de dezvoltare
- `npm run build` - Creează build pentru producție
- `npm run preview` - Preview build-ului de producție
- `npm run lint` - Rulează ESLint

## 🤝 Contribuții

Contribuțiile sunt binevenite! Pentru modificări majore:

1. Creează un branch nou (`git checkout -b feature/amazing-feature`)
2. Comite modificările (`git commit -m 'Add amazing feature'`)
3. Push pe branch (`git push origin feature/amazing-feature`)
4. Deschide un Pull Request

## 📄 Licență

Acest proiect este proprietate privată a companiei Lavial.

## 👥 Autor

Dezvoltat pentru Lavial - Sistem de administrare transport.

---

**Notă**: Asigură-te că ai configurat corect variabilele de mediu înainte de a rula aplicația. Consultă secțiunea [Configurare](#configurare) pentru detalii.
