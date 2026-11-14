/* ===== MOTEUR : catalogue des événements ===== */
function K(n){ return Math.round(n*ST.cpi); }
EVENTS=[
  E('anniv',function(){return ST.age>=21;},'VIE SOCIALE','L’anniversaire de ton meilleur ami tombe la veille d’un salon important','Il fête ses 30 ans dans un bar du centre de %V.',
    {e:'🎂',t:'Y aller',fx:'Humeur +5 · Réputation pro −4 · −60 €',run:function(){bump('hum',5);bump('rep',-4);cash(-K(60),'vie');return 'Salon un peu bâclé, mais quelle soirée.';}},
    {e:'📂',t:'Préparer le salon',fx:'Réputation pro +5 · Humeur −4',run:function(){bump('rep',5);bump('hum',-4);return 'Stand impeccable. Ton pote boude un peu.';}}),
  E('vacances',function(){return ST.prof==='chef';},'VIE PERSO','Une semaine de vacances, ou tu restes pour les fêtes ?','%B tourne à plein en décembre.',
    {e:'🏝️',t:'Partir',fx:'−900 € · Humeur +10 · Couple +5',run:function(){cash(-K(900),'vie');bump('hum',10);bump('couple',5);return 'Bronzé·e et reposé·e.';}},
    {e:'📦',t:'Rester',fx:'Réputation pro +4 · Humeur −5',run:function(){bump('rep',4);bump('hum',-5);return 'Tu as emballé des colis jusqu’au 24 au soir.';}}),
  E('rencontre',function(){return ST.couple===null&&ST.age>=21&&ST.age<55;},'AMOUR','Au mariage d’un ami, quelqu’un te sourit','Vous avez les mêmes goûts musicaux. Tu tentes ?',
    {e:'💘',t:'Aller lui parler',fx:'Humeur +8 · nouvelle relation',run:function(){ meet(); bump('hum',8); return 'Tu es en couple avec '+ST.partner+' ❤️'; }},
    {e:'🕺',t:'Danser avec tes potes',fx:'Humeur +3',run:function(){bump('hum',3);return 'Grosse soirée entre amis.';}},function(){return ST.age<35?3:1.5;}),
  E('mariage',function(){return ST.couple!==null&&!ST.married&&ST.couple>=55;},'AMOUR','Ce soir, la bague est dans ta poche','Dîner aux chandelles avec %P.',
    {e:'💍',t:'Faire ta demande',fx:'Couple +15 · mariage −9 000 € · 2 parts fiscales',run:function(){ST.married=true;cash(-K(9000),'vie');bump('couple',15);bump('hum',8);(ST.achQ=ST.achQ||[]).push('oui');return '« Oui ! » Mariage l’été prochain.';}},
    {e:'⏳',t:'Attendre encore',fx:'Rien ne bouge',run:function(){return 'La bague attendra.';}},2),
  E('enfant',function(){return ST.couple!==null&&ST.couple>=40&&ST.kids<3&&ST.age>=24&&ST.age<44;},'FAMILLE','%P aimerait un enfant','Plus de joie, moins de sommeil, environ 200 € par mois.',
    {e:'👶',t:'On se lance',fx:'Humeur +8 · Couple +6 · ≈ 200 €/mois',run:function(){ST.kids++;bump('hum',8);bump('couple',6);return 'Bienvenue au bébé n° '+ST.kids+' !';}},
    {e:'🗓️',t:'Pas maintenant',fx:'Couple −8',run:function(){bump('couple',-8);return 'On en reparlera.';}},2),
  E('karim',function(){return ST.cash>K(2500)&&!ST.flags.karim;},'AMIS','Karim te demande de lui prêter 2 000 €','Sa voiture est en panne, il jure de rembourser l’an prochain.',
    {e:'🤝',t:'Prêter',fx:'−2 000 € · 6 chances sur 10 de les revoir l’an prochain',run:function(){ var x=K(2000); cash(-x,'dossier'); ST.flags.karim=1; openDossier({id:'karim',e:'🤝',t:'Prêt à Karim',stake:x,due:ST.year+1,o:[[.6,1,'Karim t’a remboursé, avec une bouteille en prime. 🙏'],[.4,0,'Karim ne t’a jamais remboursé. 😶']]}); return 'Karim te serre dans ses bras.';}},
    {e:'🙅',t:'Refuser',fx:'Humeur −3',run:function(){ST.flags.karim=2;bump('hum',-3);return 'Ambiance un peu froide avec Karim.';}}),
  E('toiture',function(){return ST.age>=27&&ST.cash>K(3000);},'FAMILLE','Tes parents doivent refaire leur toiture','La facture : 6 000 €. Ils n’osent pas te demander.',
    {e:'❤️',t:'Payer la moitié',fx:'−3 000 € · Humeur +6',run:function(){cash(-K(3000),'vie');bump('hum',6);return 'Ta mère a pleuré au téléphone.';}},
    {e:'😬',t:'Ne rien proposer',fx:'Humeur −6',run:function(){bump('hum',-6);return 'Repas de famille un peu tendu.';}}),
  E('loin',function(){return ST.prof==='chomage';},'EMPLOI','Une offre à 80 km de chez toi','Un CDD de 2 ans, mais deux heures de route par jour.',
    {e:'🚗',t:'Accepter',fx:'Un CDD tout de suite · Humeur −6',run:function(){ var o=jobOffer(); startJob(o.net*1.04,o.title,'Groupe Delta, à 80 km',2); ST.cho=null; bump('hum',-6); return 'Contrat signé : '+eur(ST.job.net)+' net.'; }},
    {e:'🔎',t:'Chercher plus près',fx:'Humeur +2',run:function(){bump('hum',2);return 'Tu continues tes recherches.';}}),
  {id:'krach',bet:true,e:'💎',cond:function(){return ST.cash>K(500)&&ST.eco.crash;},kick:'MARCHÉS',t:'Les marchés ont perdu 25 % : tout le monde vend',p:'Tu peux acheter un ETF Monde en solde. Le dénouement tombe l’an prochain.',dt:'Achat pendant le krach',delay:1,o:[[.7,1.3,'Le marché a rebondi : +30 % sur ta mise. 💎'],[.3,.85,'Ça a encore baissé : −15 % sur ta mise.']],ach:'diamant',w:6},
  {id:'ia',bet:true,e:'🤖',cond:function(){return ST.cash>K(500)&&ST.age>=22;},kick:'OPPORTUNITÉ',t:'Ton cousin lève des fonds pour sa startup d’IA',p:'Il ouvre le capital aux proches. Dans 3 ans : rachat (×3) ou fermeture.',dt:'Parts dans la startup du cousin',delay:3,steps:[[1,'La startup de ton cousin signe son premier gros client.'],[2,'Ton cousin cherche un acheteur pour sa startup.']],o:[[.3,3,'La startup a été rachetée : ta mise ×3 ! 🚀'],[.7,.1,'La startup a fermé. Il te reste 10 % de ta mise.']]},
  {id:'jeton',bet:true,e:'🪙',cond:function(){return ST.cash>K(300);},kick:'OPPORTUNITÉ',t:'Un pote lance un jeton numérique',p:'« Ça va faire ×10, fais-moi confiance. » Verdict l’an prochain.',dt:'Jeton numérique de ton pote',delay:1,o:[[.1,8,'Le jeton a fait ×8 ! 🌕'],[.9,0,'Le jeton ne vaut plus rien. Ton pote ne répond plus.']],ach:'jackpot'}
];
function meet(){ var L=PARTN[ST.sexe]; ST.partner=pick(L); ST.couple=70; var base=ST.job?ST.job.net:1600*ST.cpi; ST.pInc=r10(base*(.75+rnd()*.5)); }

