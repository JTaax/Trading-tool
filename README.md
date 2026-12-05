# Strat5 Quant Analytics & Strategy Lab

Plateforme quantitative d'analyse de backtests de trading (compatible Strat 5 et tout fichier CSV de trades).

---

## 1. Lancer l'application en local (Machine personnelle)

### Prérequis
- **Node.js** version 20 ou supérieure (`node -v`)
- **npm** version 9 ou supérieure (`npm -v`)

### Installation & Démarrage
```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev
```

L'application s'ouvre sur :
`http://localhost:3000`

---

## 2. Lancer l'application depuis une Adresse IP (VPS / Serveur distant / Réseau local)

Le serveur Node/Express (`server.ts`) écoute déjà par défaut sur l'interface **`0.0.0.0`**, ce qui permet un accès direct via n'importe quelle adresse IP.

### Étape A : Sur votre serveur ou VPS Linux (Debian, Ubuntu, etc.)
```bash
# 1. Cloner ou décompresser l'archive zip
unzip strat5-quant-app.zip -d strat5-app
cd strat5-app

# 2. Installer les packages
npm install

# 3. Compiler pour la production (recommandé)
npm run build

# 4. Lancer le serveur
npm start
```

### Étape B : Ouvrir le port 3000 dans votre pare-feu
Si vous utilisez un pare-feu (`ufw` sur Ubuntu ou groupe de sécurité AWS/OVH/GCP) :
```bash
sudo ufw allow 3000/tcp
sudo ufw reload
```

### Étape C : Accéder à l'application
Ouvrez votre navigateur web et entrez :
`http://<VOTRE_ADRESSE_IP>:3000`

Exemple : `http://192.168.1.50:3000` ou `http://51.77.x.x:3000`

---

## 3. Garder l'application active en continu en arrière-plan (avec PM2)

Pour que l'application reste active même après avoir fermé votre terminal SSH :
```bash
# Installer PM2 globalement
npm install -g pm2

# Lancer l'application en arrière-plan
pm2 start "npm start" --name "strat5-quant"

# Sauvegarder pour redémarrage automatique en cas de reboot du serveur
pm2 save
pm2 startup
```

---

## 4. Changer de Port (Optionnel)

Si vous voulez utiliser le port 80 (HTTP standard) ou 8080 au lieu du port 3000 :
```bash
PORT=80 npm start
# ou
PORT=8080 npm start
```
Puis accédez à `http://<VOTRE_ADRESSE_IP>:8080` ou directement `http://<VOTRE_ADRESSE_IP>`.
