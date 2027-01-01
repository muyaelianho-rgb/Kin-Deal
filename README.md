# Kin Deal

Application web pour les particuliers : annonces, visites virtuelles et gestion locative à Kinshasa. Elle s’installe depuis le navigateur, sans boutique.

```bash
npm install
npm run dev
```

Puis ouvrez http://localhost:3000. Le bouton **Installer** ajoute Kin Deal à l’écran d’accueil (Chrome, Edge, ou Partager sur iPhone).

Les visites, biens gardés, demandes au bailleur et annonces publiées sont liés au compte. Le mot de passe est haché sur le serveur. Un lien de réinitialisation expire au bout de 30 minutes. En production, ce lien part par e-mail lorsque `RESEND_API_KEY` et `MAIL_FROM` sont définis. Les logements, terrains et bureaux se publient à la vente ou en location. Les hôtels et les restaurants se publient pour la visite virtuelle, avec l’adresse et l’itinéraire.

Pour contrôler les protections : `npm run build`, démarrer le site, puis `npm run security` et `npm run secret-scan`.
