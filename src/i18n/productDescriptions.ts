// Product description translations (EN/FR/ES) for the 80 catalogue
// products, translated from the German source descriptions
// (TechStore-descriptions-2026-12-25.csv). German remains the source
// served by the backend; catalogueApi swaps in these texts when the
// active UI language is not German. No specifications or claims were
// added in translation; brand and model names are kept as-is.
export interface TranslatedDescription {
  en: string;
  // Optional: BEAUMONT imports ship DE (backend) + EN first;
  // fr/es fall back to EN in catalogueApi until translated.
  fr?: string;
  es?: string;
}

export const productShortDescriptions: Record<string, TranslatedDescription> = {
  p1: {
    en: `The Acer Aspire 5 is a notebook for everyday use, work and study. The exact specification depends on the model variant.`,
    fr: `L'Acer Aspire 5 est un ordinateur portable pour le quotidien, le travail et les études. L'équipement exact dépend de la variante du modèle.`,
    es: `El Acer Aspire 5 es un portátil para el día a día, el trabajo y el estudio. El equipamiento exacto depende de la variante del modelo.`,
  },
  p2: {
    en: `The Amazon Fire TV Stick 4K is a streaming stick for the television. The 4K designation is part of the product name.`,
    fr: `L'Amazon Fire TV Stick 4K est une clé de streaming pour le téléviseur. La mention 4K fait partie du nom du produit.`,
    es: `El Amazon Fire TV Stick 4K es un dispositivo de streaming para el televisor. La denominación 4K forma parte del nombre del producto.`,
  },
  p3: {
    en: `The Anker Power Station is a portable power supply from Anker. Capacity and connections depend on the specific model.`,
    fr: `L'Anker Power Station est une alimentation électrique portable d'Anker. La capacité et les connecteurs dépendent du modèle précis.`,
    es: `La Anker Power Station es una fuente de alimentación portátil de Anker. La capacidad y las conexiones dependen del modelo concreto.`,
  },
  p4: {
    en: `The Apple AirPods Pro are wireless in-ear headphones from Apple. They are designed for music, podcasts and phone calls in everyday life.`,
    fr: `Les Apple AirPods Pro sont des écouteurs intra-auriculaires sans fil d'Apple. Ils sont conçus pour la musique, les podcasts et les appels au quotidien.`,
    es: `Los Apple AirPods Pro son auriculares intraurales inalámbricos de Apple. Están pensados para música, podcasts y llamadas en el día a día.`,
  },
  p5: {
    en: `The Apple iPad Air is a tablet from Apple for work, learning and entertainment. The exact specification depends on the generation and variant.`,
    fr: `L'Apple iPad Air est une tablette d'Apple pour le travail, l'apprentissage et le divertissement. L'équipement exact dépend de la génération et de la variante.`,
    es: `El Apple iPad Air es una tableta de Apple para trabajar, aprender y entretenerse. El equipamiento exacto depende de la generación y la variante.`,
  },
  p6: {
    en: `The Apple iPhone 15 Pro Max is a smartphone from Apple's iPhone 15 series. Storage and colour depend on the variant offered.`,
    fr: `L'Apple iPhone 15 Pro Max est un smartphone de la série iPhone 15 d'Apple. Le stockage et la couleur dépendent de la variante proposée.`,
    es: `El Apple iPhone 15 Pro Max es un smartphone de la serie iPhone 15 de Apple. El almacenamiento y el color dependen de la variante ofrecida.`,
  },
  p7: {
    en: `The Apple iPhone 17 is a smartphone from Apple. Specific equipment details can be found in the information for the variant offered.`,
    fr: `L'Apple iPhone 17 est un smartphone d'Apple. Les détails précis de l'équipement figurent dans les informations de la variante proposée.`,
    es: `El Apple iPhone 17 es un smartphone de Apple. Los detalles concretos del equipamiento figuran en la información de la variante ofrecida.`,
  },
  p8: {
    en: `The Apple MacBook Air is a notebook from Apple for work, study and everyday use. Generation and specification depend on the variant.`,
    fr: `L'Apple MacBook Air est un ordinateur portable d'Apple pour le travail, les études et le quotidien. La génération et l'équipement dépendent de la variante.`,
    es: `El Apple MacBook Air es un portátil de Apple para el trabajo, el estudio y el día a día. La generación y el equipamiento dependen de la variante.`,
  },
  p9: {
    en: `The ASUS ZenBook 14 is a notebook from the ASUS ZenBook series. The exact configuration depends on the variant offered.`,
    fr: `L'ASUS ZenBook 14 est un ordinateur portable de la série ZenBook d'ASUS. La configuration exacte dépend de la variante proposée.`,
    es: `El ASUS ZenBook 14 es un portátil de la serie ZenBook de ASUS. La configuración exacta depende de la variante ofrecida.`,
  },
  p10: {
    en: `The AWOL Vision 4K Laser Projector is a laser projector from AWOL Vision. The 4K designation is part of the product name.`,
    fr: `L'AWOL Vision 4K Laser Projector est un vidéoprojecteur laser d'AWOL Vision. La mention 4K fait partie du nom du produit.`,
    es: `El AWOL Vision 4K Laser Projector es un proyector láser de AWOL Vision. La denominación 4K forma parte del nombre del producto.`,
  },
  p11: {
    en: `Compact Bluetooth tracker for finding items such as keys, bags or wallets. Simply attach it to the item and locate it via the Bluetooth connection when needed.`,
    fr: `Traceur Bluetooth compact pour retrouver des objets comme des clés, des sacs ou des portefeuilles. Fixez-le simplement à l'objet et localisez-le via la connexion Bluetooth si nécessaire.`,
    es: `Rastreador Bluetooth compacto para encontrar objetos como llaves, bolsos o carteras. Solo hay que fijarlo al objeto y localizarlo mediante la conexión Bluetooth cuando sea necesario.`,
  },
  p12: {
    en: `Portable power station from BLUETTI for mobile power on the go and at home. Practical for camping, trips and as a backup during power outages.`,
    fr: `Station d'énergie portable de BLUETTI pour une alimentation mobile en déplacement et à la maison. Pratique pour le camping, les excursions et comme réserve en cas de coupure de courant.`,
    es: `Estación de energía portátil de BLUETTI para suministro eléctrico móvil fuera y en casa. Práctica para camping, excursiones y como reserva ante cortes de luz.`,
  },
  p13: {
    en: `Bose QuietComfort headphones with noise cancellation for focused music listening and relaxed travel. The well-known comfort of the QuietComfort series for everyday life and on the go.`,
    fr: `Casque Bose QuietComfort avec réduction de bruit pour écouter de la musique en toute concentration et voyager détendu. Le confort reconnu de la série QuietComfort au quotidien et en déplacement.`,
    es: `Auriculares Bose QuietComfort con cancelación de ruido para escuchar música con concentración y viajar relajado. La conocida comodidad de la serie QuietComfort para el día a día y los desplazamientos.`,
  },
  p14: {
    en: `Electric shaver from Braun for a well-groomed shave at home and on the go. Electric shaving saves time in everyday life and works without razor blades.`,
    fr: `Rasoir électrique de Braun pour un rasage soigné à la maison et en déplacement. Le rasage électrique fait gagner du temps au quotidien et fonctionne sans lames de rasoir.`,
    es: `Afeitadora eléctrica de Braun para un afeitado cuidado en casa y de viaje. El afeitado eléctrico ahorra tiempo en el día a día y no necesita cuchillas.`,
  },
  p15: {
    en: `Electric city bicycle for journeys in the city and everyday life. The electric motor assists while riding and makes longer distances more pleasant too.`,
    fr: `Vélo de ville électrique pour les trajets en ville et au quotidien. Le moteur électrique assiste pendant le trajet et rend aussi les distances plus longues plus agréables.`,
    es: `Bicicleta urbana eléctrica para trayectos por la ciudad y el día a día. El motor eléctrico ayuda al pedalear y hace más agradables también las distancias largas.`,
  },
  p16: {
    en: `Dell UltraSharp monitor for the office, home office and demanding screen work. Dell's UltraSharp series stands for high-quality monitors for the workplace.`,
    fr: `Moniteur Dell UltraSharp pour le bureau, le télétravail et le travail exigeant sur écran. La série UltraSharp de Dell est synonyme de moniteurs de qualité pour le poste de travail.`,
    es: `Monitor Dell UltraSharp para la oficina, el teletrabajo y el trabajo exigente con pantalla. La serie UltraSharp de Dell representa monitores de alta calidad para el puesto de trabajo.`,
  },
  p17: {
    en: `Charger for e-bike batteries for charging at home or in the garage. Please compare voltage and connector with your own battery before buying.`,
    fr: `Chargeur pour batteries de vélo électrique, pour recharger à la maison ou dans le garage. Veuillez comparer la tension et le connecteur avec votre propre batterie avant l'achat.`,
    es: `Cargador para baterías de bicicleta eléctrica para cargar en casa o en el garaje. Compare el voltaje y el conector con su propia batería antes de comprar.`,
  },
  p18: {
    en: `Helmet for rides on an e-scooter, designed to protect the head in falls. An important part of personal protective equipment in road traffic.`,
    fr: `Casque pour les trajets en trottinette électrique, conçu pour protéger la tête en cas de chute. Un élément important de l'équipement de protection individuelle dans la circulation.`,
    es: `Casco para trayectos en patinete eléctrico, diseñado para proteger la cabeza en caso de caída. Una parte importante del equipo de protección personal en el tráfico.`,
  },
  p19: {
    en: `Portable power station from EcoFlow for mobile power on the go and at home. Practical for camping, trips and as a backup during power outages.`,
    fr: `Station d'énergie portable d'EcoFlow pour une alimentation mobile en déplacement et à la maison. Pratique pour le camping, les excursions et comme réserve en cas de coupure de courant.`,
    es: `Estación de energía portátil de EcoFlow para suministro eléctrico móvil fuera y en casa. Práctica para camping, excursiones y como reserva ante cortes de luz.`,
  },
  p20: {
    en: `Electric moped for journeys in the city and everyday life, entirely without fuel. The electric drive ensures a quiet ride in city traffic.`,
    fr: `Cyclomoteur électrique pour les trajets en ville et au quotidien, entièrement sans carburant. La propulsion électrique assure une conduite silencieuse dans la circulation urbaine.`,
    es: `Ciclomotor eléctrico para trayectos por la ciudad y el día a día, totalmente sin combustible. La propulsión eléctrica garantiza una conducción silenciosa en el tráfico urbano.`,
  },
  p21: {
    en: `Electrically powered motorcycle for everyone who wants to do without a combustion engine. Please check the regulations that apply to this model and your place of use before riding.`,
    fr: `Moto à propulsion électrique pour tous ceux qui souhaitent se passer d'un moteur à combustion. Veuillez vérifier avant utilisation les règles applicables à ce modèle et à votre lieu d'utilisation.`,
    es: `Motocicleta de propulsión eléctrica para quienes quieren prescindir del motor de combustión. Compruebe antes de usarla la normativa aplicable a este modelo y a su lugar de uso.`,
  },
  p22: {
    en: `External SSD for storing and transporting files outside the computer. Practical for documents, photos, videos and backup copies.`,
    fr: `SSD externe pour stocker et transporter des fichiers en dehors de l'ordinateur. Pratique pour les documents, photos, vidéos et copies de sauvegarde.`,
    es: `SSD externo para guardar y transportar archivos fuera del ordenador. Práctico para documentos, fotos, vídeos y copias de seguridad.`,
  },
  p23: {
    en: `E-bike with particularly wide tyres in fat-tire style. The wide contact patch provides a stable riding feel on different surfaces.`,
    fr: `Vélo électrique avec des pneus particulièrement larges de type fat tire. La large surface de contact procure une sensation de conduite stable sur différents revêtements.`,
    es: `Bicicleta eléctrica con neumáticos especialmente anchos estilo fat tire. La amplia superficie de contacto ofrece una sensación de conducción estable en distintas superficies.`,
  },
  p24: {
    en: `Folding electric bicycle that folds up to save space for transport and storage. Ideal when there is little space at home or on the go.`,
    fr: `Vélo électrique pliable qui se replie de façon compacte pour le transport et le rangement. Idéal lorsque la place est limitée à la maison ou en déplacement.`,
    es: `Bicicleta eléctrica plegable que se pliega ahorrando espacio para el transporte y el almacenamiento. Ideal cuando hay poco espacio en casa o de viaje.`,
  },
  p25: {
    en: `Fast charger with GaN technology based on gallium nitride. A compact solution for charging suitable devices.`,
    fr: `Chargeur rapide avec technologie GaN à base de nitrure de gallium. Une solution compacte pour charger les appareils adaptés.`,
    es: `Cargador rápido con tecnología GaN basada en nitruro de galio. Una solución compacta para cargar dispositivos compatibles.`,
  },
  p26: {
    en: `Smart home camera from Google from the Nest series. For keeping an eye on selected areas of your home.`,
    fr: `Caméra de maison connectée de Google, de la série Nest. Pour garder un œil sur certaines zones de votre logement.`,
    es: `Cámara de hogar inteligente de Google, de la serie Nest. Para vigilar zonas seleccionadas de su hogar.`,
  },
  p27: {
    en: `Smartphone from Google with a 6.3-inch Actua OLED display and Google Tensor G5 processor. With 12 GB of RAM and, depending on the version, 128 GB or 256 GB of storage.`,
    fr: `Smartphone de Google avec écran Actua OLED de 6,3 pouces et processeur Google Tensor G5. Avec 12 Go de mémoire vive et, selon la version, 128 Go ou 256 Go de stockage.`,
    es: `Smartphone de Google con pantalla Actua OLED de 6,3 pulgadas y procesador Google Tensor G5. Con 12 GB de RAM y, según la versión, 128 GB o 256 GB de almacenamiento.`,
  },
  p28: {
    en: `Pro model of the Google Pixel 11 series. A smartphone from Google for everyone looking for a device from the Pixel family.`,
    fr: `Modèle Pro de la série Google Pixel 11. Un smartphone de Google pour tous ceux qui cherchent un appareil de la famille Pixel.`,
    es: `Modelo Pro de la serie Google Pixel 11. Un smartphone de Google para quienes buscan un dispositivo de la familia Pixel.`,
  },
  p29: {
    en: `Smartphone from Google from the Pixel 11 series. For everyone looking for a device from the Pixel family.`,
    fr: `Smartphone de Google de la série Pixel 11. Pour tous ceux qui cherchent un appareil de la famille Pixel.`,
    es: `Smartphone de Google de la serie Pixel 11. Para quienes buscan un dispositivo de la familia Pixel.`,
  },
  p30: {
    en: `Streaming device from Google for the television, with support for up to 4K HDR at 60 fps. With 32 GB of storage and 4 GB of RAM according to the manufacturer.`,
    fr: `Appareil de streaming de Google pour le téléviseur, avec prise en charge jusqu'à 4K HDR à 60 ips. Avec 32 Go de stockage et 4 Go de mémoire vive selon le fabricant.`,
    es: `Dispositivo de streaming de Google para el televisor, compatible con hasta 4K HDR a 60 fps. Con 32 GB de almacenamiento y 4 GB de RAM según el fabricante.`,
  },
  p31: {
    en: `Hair dryer for daily hair care at home. It is suitable for drying and styling hair after washing.`,
    fr: `Sèche-cheveux pour les soins capillaires quotidiens à la maison. Il convient pour sécher et coiffer les cheveux après le lavage.`,
    es: `Secador de pelo para el cuidado diario del cabello en casa. Es adecuado para secar y peinar el pelo después del lavado.`,
  },
  p32: {
    en: `HDMI cable for connecting devices with an HDMI port. It transmits picture and sound over a single cable.`,
    fr: `Câble HDMI pour relier des appareils dotés d'un port HDMI. Il transmet l'image et le son par un seul câble.`,
    es: `Cable HDMI para conectar dispositivos con puerto HDMI. Transmite imagen y sonido por un solo cable.`,
  },
  p33: {
    en: `Power bank for extra energy on the go. It helps when no power socket is available nearby.`,
    fr: `Batterie externe pour une énergie supplémentaire en déplacement. Elle aide lorsqu'aucune prise électrique n'est disponible à proximité.`,
    es: `Batería externa para energía adicional fuera de casa. Ayuda cuando no hay ningún enchufe disponible cerca.`,
  },
  p34: {
    en: `HP Pavilion 15 notebook for work, study and everyday use. A laptop from HP's Pavilion series for daily tasks at the desk and on the go.`,
    fr: `Ordinateur portable HP Pavilion 15 pour le travail, les études et le quotidien. Un portable de la série Pavilion de HP pour les tâches quotidiennes au bureau et en déplacement.`,
    es: `Portátil HP Pavilion 15 para el trabajo, el estudio y el día a día. Un portátil de la serie Pavilion de HP para las tareas diarias en el escritorio y fuera de casa.`,
  },
  p35: {
    en: `JBL Bluetooth speaker for wireless music playback. Music can be streamed via Bluetooth from a compatible device.`,
    fr: `Enceinte Bluetooth JBL pour une lecture de musique sans fil. La musique peut être diffusée par Bluetooth depuis un appareil compatible.`,
    es: `Altavoz Bluetooth JBL para reproducción de música inalámbrica. La música se puede transmitir por Bluetooth desde un dispositivo compatible.`,
  },
  p36: {
    en: `Laptop stand for a tidier and more comfortable workplace. It raises the notebook on the desk.`,
    fr: `Support pour ordinateur portable pour un poste de travail plus rangé et plus confortable. Il surélève le portable sur le bureau.`,
    es: `Soporte para portátil para un puesto de trabajo más ordenado y cómodo. Eleva el portátil sobre el escritorio.`,
  },
  p37: {
    en: `Lenovo ThinkPad E14 notebook for the office, study and mobile working. A laptop from Lenovo's ThinkPad series for the working day.`,
    fr: `Ordinateur portable Lenovo ThinkPad E14 pour le bureau, les études et le travail mobile. Un portable de la série ThinkPad de Lenovo pour la journée de travail.`,
    es: `Portátil Lenovo ThinkPad E14 para la oficina, el estudio y el trabajo móvil. Un portátil de la serie ThinkPad de Lenovo para la jornada laboral.`,
  },
  p38: {
    en: `LG OLED television with a 55-inch screen diagonal. A large television for films, series and sport in the living room.`,
    fr: `Téléviseur LG OLED avec une diagonale d'écran de 55 pouces. Un grand téléviseur pour les films, les séries et le sport dans le salon.`,
    es: `Televisor LG OLED con diagonal de pantalla de 55 pulgadas. Un televisor grande para películas, series y deporte en el salón.`,
  },
  p39: {
    en: `LG UltraGear gaming monitor for the desk at home. A monitor from LG's UltraGear series, designed for games.`,
    fr: `Moniteur de jeu LG UltraGear pour le bureau à la maison. Un moniteur de la série UltraGear de LG, conçu pour les jeux.`,
    es: `Monitor gaming LG UltraGear para el escritorio en casa. Un monitor de la serie UltraGear de LG, diseñado para juegos.`,
  },
  p40: {
    en: `Apple MagSafe charger for wireless charging with magnetic alignment. The magnet helps position the device correctly on the charging surface.`,
    fr: `Chargeur Apple MagSafe pour une charge sans fil avec alignement magnétique. L'aimant aide à positionner l'appareil correctement sur la surface de charge.`,
    es: `Cargador Apple MagSafe para carga inalámbrica con alineación magnética. El imán ayuda a colocar el dispositivo correctamente sobre la superficie de carga.`,
  },
  p41: {
    en: `Bluetooth speaker from Marshall for wireless music listening at home and on the go. Connect your smartphone or tablet via Bluetooth and play your music directly.`,
    fr: `Enceinte Bluetooth de Marshall pour écouter de la musique sans fil à la maison et en déplacement. Connectez votre smartphone ou votre tablette par Bluetooth et lancez directement votre musique.`,
    es: `Altavoz Bluetooth de Marshall para escuchar música sin cables en casa y fuera. Conecte su smartphone o tableta por Bluetooth y reproduzca su música directamente.`,
  },
  p42: {
    en: `Mechanical keyboard for a direct, tactile typing feel at the workplace and when gaming. A practical choice for everyone who writes a lot.`,
    fr: `Clavier mécanique pour une sensation de frappe directe et tactile au poste de travail et en jeu. Un choix pratique pour tous ceux qui écrivent beaucoup.`,
    es: `Teclado mecánico para una sensación de escritura directa y táctil en el trabajo y al jugar. Una opción práctica para quienes escriben mucho.`,
  },
  p43: {
    en: `Mesh Wi-Fi system for more even Wi-Fi coverage in your flat or house. Several access points work together so you stay connected in more distant rooms too.`,
    fr: `Système Wi-Fi maillé pour une couverture Wi-Fi plus homogène dans votre appartement ou votre maison. Plusieurs points d'accès travaillent ensemble pour que vous restiez connecté aussi dans les pièces éloignées.`,
    es: `Sistema Wi-Fi mesh para una cobertura Wi-Fi más uniforme en su piso o casa. Varios puntos de acceso trabajan juntos para que siga conectado también en habitaciones alejadas.`,
  },
  p44: {
    en: `NAVEE XT5 Ultra electric scooter for getting around the city and for trips. Please check the regulations that apply where you are before use.`,
    fr: `Trottinette électrique NAVEE XT5 Ultra pour se déplacer en ville et pour les excursions. Veuillez vérifier avant utilisation les règles applicables chez vous.`,
    es: `Patinete eléctrico NAVEE XT5 Ultra para moverse por la ciudad y para excursiones. Compruebe antes de usarlo la normativa aplicable en su zona.`,
  },
  p45: {
    en: `Electric toothbrush from Oral-B for daily dental care at home. Electric cleaning supports your routine in the morning and evening.`,
    fr: `Brosse à dents électrique d'Oral-B pour les soins dentaires quotidiens à la maison. Le nettoyage électrique accompagne votre routine du matin et du soir.`,
    es: `Cepillo de dientes eléctrico de Oral-B para el cuidado dental diario en casa. La limpieza eléctrica apoya su rutina de mañana y noche.`,
  },
  p46: {
    en: `Hair clipper from Philips for cutting and trimming hair at home. Practical for regular care between visits to the hairdresser.`,
    fr: `Tondeuse à cheveux de Philips pour couper et tailler les cheveux à la maison. Pratique pour l'entretien régulier entre les visites chez le coiffeur.`,
    es: `Cortapelos de Philips para cortar y recortar el pelo en casa. Práctico para el cuidado regular entre visitas a la peluquería.`,
  },
  p47: {
    en: `Philips OneBlade for trimming, edging and shaving in one device. A versatile solution for daily facial care.`,
    fr: `Philips OneBlade pour tailler, dessiner les contours et raser avec un seul appareil. Une solution polyvalente pour les soins quotidiens du visage.`,
    es: `Philips OneBlade para recortar, perfilar y afeitar en un solo dispositivo. Una solución versátil para el cuidado facial diario.`,
  },
  p48: {
    en: `Phone case to protect your smartphone in everyday life. It helps reduce scratches and impacts on the housing.`,
    fr: `Coque de téléphone pour protéger votre smartphone au quotidien. Elle aide à réduire les rayures et les chocs sur le boîtier.`,
    es: `Funda de teléfono para proteger su smartphone en el día a día. Ayuda a reducir arañazos e impactos en la carcasa.`,
  },
  p49: {
    en: `E-scooter with the designation Premium Long Range for longer journeys in everyday life and leisure. Please check the regulations that apply where you are before use.`,
    fr: `Trottinette électrique portant la désignation Premium Long Range pour des trajets plus longs au quotidien et pendant les loisirs. Veuillez vérifier avant utilisation les règles applicables chez vous.`,
    es: `Patinete eléctrico con la denominación Premium Long Range para trayectos más largos en el día a día y el ocio. Compruebe antes de usarlo la normativa aplicable en su zona.`,
  },
  p50: {
    en: `Replacement battery for an e-scooter if the existing battery needs to be replaced. Be sure to check compatibility with your scooter model before buying.`,
    fr: `Batterie de remplacement pour une trottinette électrique si la batterie existante doit être remplacée. Vérifiez impérativement la compatibilité avec votre modèle de trottinette avant l'achat.`,
    es: `Batería de repuesto para un patinete eléctrico si hay que sustituir la batería existente. Compruebe sin falta la compatibilidad con su modelo de patinete antes de comprar.`,
  },
  p51: {
    en: `The Ring Video Doorbell is a video doorbell for the entrance area. It lets you see visitors at the door by video and talk to them.`,
    fr: `La Ring Video Doorbell est une sonnette vidéo pour l'entrée. Elle permet de voir les visiteurs à la porte en vidéo et de leur parler.`,
    es: `El Ring Video Doorbell es un timbre con vídeo para la zona de entrada. Permite ver a las visitas en la puerta por vídeo y hablar con ellas.`,
  },
  p52: {
    en: `The Samsung 55 QLED TV is a television with a 55-inch screen diagonal and QLED display technology. It is suitable for films, series, sport and games in the living room.`,
    fr: `Le Samsung 55 QLED TV est un téléviseur avec une diagonale d'écran de 55 pouces et la technologie d'affichage QLED. Il convient pour les films, les séries, le sport et les jeux dans le salon.`,
    es: `El Samsung 55 QLED TV es un televisor con diagonal de pantalla de 55 pulgadas y tecnología de pantalla QLED. Es adecuado para películas, series, deporte y juegos en el salón.`,
  },
  p53: {
    en: `The Samsung Freestyle Projector is a compact, portable projector for flexible film evenings. It can be set up in different places and projects the picture onto a wall or screen.`,
    fr: `Le Samsung Freestyle Projector est un vidéoprojecteur compact et portable pour des soirées cinéma flexibles. Il peut être installé à différents endroits et projette l'image sur un mur ou un écran.`,
    es: `El Samsung Freestyle Projector es un proyector compacto y portátil para veladas de cine flexibles. Se puede colocar en distintos lugares y proyecta la imagen sobre una pared o pantalla.`,
  },
  p54: {
    en: `The Samsung Galaxy A56 is a smartphone with a 6.7-inch Super AMOLED display and 120 Hz refresh rate. It offers a 50-megapixel main camera and a 5,000 mAh battery for everyday life.`,
    fr: `Le Samsung Galaxy A56 est un smartphone avec écran Super AMOLED de 6,7 pouces et taux de rafraîchissement de 120 Hz. Il offre un appareil photo principal de 50 mégapixels et une batterie de 5 000 mAh pour le quotidien.`,
    es: `El Samsung Galaxy A56 es un smartphone con pantalla Super AMOLED de 6,7 pulgadas y frecuencia de actualización de 120 Hz. Ofrece una cámara principal de 50 megapíxeles y una batería de 5.000 mAh para el día a día.`,
  },
  p55: {
    en: `The Samsung Galaxy Book is a laptop from Samsung for work, study and everyday use. The exact specification depends on the respective model in the Galaxy Book series.`,
    fr: `Le Samsung Galaxy Book est un ordinateur portable de Samsung pour le travail, les études et le quotidien. L'équipement exact dépend du modèle respectif de la série Galaxy Book.`,
    es: `El Samsung Galaxy Book es un portátil de Samsung para el trabajo, el estudio y el día a día. El equipamiento exacto depende del modelo concreto de la serie Galaxy Book.`,
  },
  p56: {
    en: `The Samsung Galaxy Buds are wireless in-ear headphones for music, podcasts and phone calls. They are carried in a charging case and are made for use on the go.`,
    fr: `Les Samsung Galaxy Buds sont des écouteurs intra-auriculaires sans fil pour la musique, les podcasts et les appels. Ils se transportent dans un boîtier de charge et sont conçus pour une utilisation en déplacement.`,
    es: `Los Samsung Galaxy Buds son auriculares intraurales inalámbricos para música, podcasts y llamadas. Se transportan en un estuche de carga y están hechos para usar fuera de casa.`,
  },
  p57: {
    en: `The Samsung Galaxy S26 Ultra is a smartphone from Samsung's Galaxy S series. It is designed for communication, photography, media and apps in everyday life.`,
    fr: `Le Samsung Galaxy S26 Ultra est un smartphone de la série Galaxy S de Samsung. Il est conçu pour la communication, la photographie, les médias et les applications au quotidien.`,
    es: `El Samsung Galaxy S26 Ultra es un smartphone de la serie Galaxy S de Samsung. Está diseñado para comunicación, fotografía, multimedia y aplicaciones en el día a día.`,
  },
  p58: {
    en: `The Samsung Galaxy S26 is a smartphone from Samsung's Galaxy S series. It is designed for communication, photography, media and apps in everyday life.`,
    fr: `Le Samsung Galaxy S26 est un smartphone de la série Galaxy S de Samsung. Il est conçu pour la communication, la photographie, les médias et les applications au quotidien.`,
    es: `El Samsung Galaxy S26 es un smartphone de la serie Galaxy S de Samsung. Está diseñado para comunicación, fotografía, multimedia y aplicaciones en el día a día.`,
  },
  p59: {
    en: `The Samsung Galaxy Tab S10 is a tablet from Samsung for media, learning and mobile working. The exact specification depends on the respective version in the Tab S10 series.`,
    fr: `La Samsung Galaxy Tab S10 est une tablette de Samsung pour les médias, l'apprentissage et le travail mobile. L'équipement exact dépend de la version respective de la série Tab S10.`,
    es: `La Samsung Galaxy Tab S10 es una tableta de Samsung para multimedia, aprendizaje y trabajo móvil. El equipamiento exacto depende de la versión concreta de la serie Tab S10.`,
  },
  p60: {
    en: `This SD card is a memory card for expanding storage space in compatible devices. It is suitable for storing photos, videos and files.`,
    fr: `Cette carte SD est une carte mémoire pour étendre l'espace de stockage des appareils compatibles. Elle convient pour stocker photos, vidéos et fichiers.`,
    es: `Esta tarjeta SD es una tarjeta de memoria para ampliar el espacio de almacenamiento en dispositivos compatibles. Es adecuada para guardar fotos, vídeos y archivos.`,
  },
  p61: {
    en: `Electric KickScooter from Segway with rear-wheel drive and 10-inch pneumatic tyres. The manufacturer states a theoretical range of up to 70 km and a top speed of up to 20 km/h.`,
    fr: `Trottinette électrique KickScooter de Segway avec propulsion arrière et pneus pneumatiques de 10 pouces. Le fabricant indique une autonomie théorique allant jusqu'à 70 km et une vitesse maximale allant jusqu'à 20 km/h.`,
    es: `Patinete eléctrico KickScooter de Segway con tracción trasera y neumáticos de 10 pulgadas. El fabricante indica una autonomía teórica de hasta 70 km y una velocidad máxima de hasta 20 km/h.`,
  },
  p62: {
    en: `Digital bathroom scale for checking your weight at home. The smart scale is suitable for regular everyday use.`,
    fr: `Pèse-personne numérique pour contrôler son poids à la maison. La balance connectée convient à un usage régulier au quotidien.`,
    es: `Báscula digital para controlar el peso en casa. La báscula inteligente es adecuada para un uso regular en el día a día.`,
  },
  p63: {
    en: `Electronic door lock for the smart home. It replaces or supplements a conventional lock on a suitable door.`,
    fr: `Serrure de porte électronique pour la maison connectée. Elle remplace ou complète une serrure classique sur une porte adaptée.`,
    es: `Cerradura electrónica para el hogar inteligente. Sustituye o complementa una cerradura convencional en una puerta adecuada.`,
  },
  p64: {
    en: `Set of smart LED bulbs for lighting at home. LED technology stands for an economical alternative to conventional light bulbs.`,
    fr: `Lot d'ampoules LED connectées pour l'éclairage à la maison. La technologie LED est une alternative économe aux ampoules classiques.`,
    es: `Juego de bombillas LED inteligentes para la iluminación en casa. La tecnología LED representa una alternativa económica a las bombillas convencionales.`,
  },
  p65: {
    en: `Smart plug for use on a suitable household socket. It brings connected devices into the smart home.`,
    fr: `Prise connectée à utiliser sur une prise domestique adaptée. Elle intègre les appareils raccordés à la maison connectée.`,
    es: `Enchufe inteligente para usar en una toma doméstica adecuada. Integra los dispositivos conectados en el hogar inteligente.`,
  },
  p66: {
    en: `Solar panel set for generating your own electricity from sunlight. Please see the scope-of-delivery information for the exact equipment.`,
    fr: `Kit de panneaux solaires pour produire votre propre électricité à partir de la lumière du soleil. L'équipement exact figure dans les informations sur le contenu de la livraison.`,
    es: `Kit de paneles solares para generar su propia electricidad a partir de la luz solar. Consulte la información del contenido del suministro para el equipamiento exacto.`,
  },
  p67: {
    en: `65-inch QD-OLED television from Sony with 4K resolution and Google TV. The A95L model supports Dolby Vision, HDR10 and HLG.`,
    fr: `Téléviseur QD-OLED de 65 pouces de Sony avec résolution 4K et Google TV. Le modèle A95L prend en charge Dolby Vision, HDR10 et HLG.`,
    es: `Televisor QD-OLED de 65 pulgadas de Sony con resolución 4K y Google TV. El modelo A95L es compatible con Dolby Vision, HDR10 y HLG.`,
  },
  p68: {
    en: `Headphones from Sony from the WH-1000XM series for music and media in everyday life. The exact model generation is not stated in the product name.`,
    fr: `Casque de Sony de la série WH-1000XM pour la musique et les médias au quotidien. La génération exacte du modèle n'est pas indiquée dans le nom du produit.`,
    es: `Auriculares de Sony de la serie WH-1000XM para música y multimedia en el día a día. La generación exacta del modelo no se indica en el nombre del producto.`,
  },
  p69: {
    en: `Soundbar with subwoofer for television sound at home. The subwoofer complements the soundbar in the bass range.`,
    fr: `Barre de son avec caisson de basses pour le son du téléviseur à la maison. Le caisson complète la barre de son dans les graves.`,
    es: `Barra de sonido con subwoofer para el sonido del televisor en casa. El subwoofer complementa la barra de sonido en los graves.`,
  },
  p70: {
    en: `Tempered glass screen protector to protect the screen surface. It helps avoid scratches and wear in everyday life.`,
    fr: `Protection d'écran en verre trempé pour protéger la surface de l'écran. Elle aide à éviter les rayures et l'usure au quotidien.`,
    es: `Protector de pantalla de cristal templado para proteger la superficie de la pantalla. Ayuda a evitar arañazos y desgaste en el día a día.`,
  },
  p71: {
    en: `Smart security camera from TP-Link for your home. It is suitable for monitoring rooms and entrance areas in the smart home.`,
    fr: `Caméra de sécurité connectée de TP-Link pour votre logement. Elle convient pour surveiller des pièces et des entrées dans la maison connectée.`,
    es: `Cámara de seguridad inteligente de TP-Link para su hogar. Es adecuada para vigilar habitaciones y zonas de entrada en el hogar inteligente.`,
  },
  p72: {
    en: `USB-C cable for devices with a USB-C port. A practical accessory for everyday life, the office and on the go.`,
    fr: `Câble USB-C pour les appareils dotés d'un port USB-C. Un accessoire pratique pour le quotidien, le bureau et les déplacements.`,
    es: `Cable USB-C para dispositivos con puerto USB-C. Un accesorio práctico para el día a día, la oficina y los desplazamientos.`,
  },
  p73: {
    en: `USB-C charger for laptops with a USB-C port. Practical as a replacement power supply or an additional charger for the office and travel.`,
    fr: `Chargeur USB-C pour ordinateurs portables dotés d'un port USB-C. Pratique comme alimentation de remplacement ou chargeur supplémentaire pour le bureau et les voyages.`,
    es: `Cargador USB-C para portátiles con puerto USB-C. Práctico como fuente de alimentación de repuesto o cargador adicional para la oficina y los viajes.`,
  },
  p74: {
    en: `USB-C to HDMI adapter for connecting to a monitor, television or projector with an HDMI input. Ideal for presentations and the workplace.`,
    fr: `Adaptateur USB-C vers HDMI pour se raccorder à un moniteur, un téléviseur ou un vidéoprojecteur doté d'une entrée HDMI. Idéal pour les présentations et le poste de travail.`,
    es: `Adaptador de USB-C a HDMI para conectar a un monitor, televisor o proyector con entrada HDMI. Ideal para presentaciones y el puesto de trabajo.`,
  },
  p75: {
    en: `USB flash drive for storing and carrying your files. Practical for documents, photos and other data in everyday life, at school and at work.`,
    fr: `Clé USB pour stocker et emporter vos fichiers. Pratique pour les documents, photos et autres données au quotidien, à l'école et au travail.`,
    es: `Memoria USB para guardar y llevar sus archivos. Práctica para documentos, fotos y otros datos en el día a día, en la escuela y en el trabajo.`,
  },
  p76: {
    en: `Wi-Fi router with Wi-Fi 6 for your home network. It provides your devices at home with a wireless internet connection.`,
    fr: `Routeur Wi-Fi avec Wi-Fi 6 pour votre réseau domestique. Il fournit à vos appareils à la maison une connexion internet sans fil.`,
    es: `Router Wi-Fi con Wi-Fi 6 para su red doméstica. Proporciona a sus dispositivos en casa una conexión a internet inalámbrica.`,
  },
  p77: {
    en: `Wireless charger for compatible devices. Simply place the device on it and charge without cable clutter.`,
    fr: `Chargeur sans fil pour les appareils compatibles. Posez simplement l'appareil dessus et chargez sans enchevêtrement de câbles.`,
    es: `Cargador inalámbrico para dispositivos compatibles. Solo hay que colocar el dispositivo encima y cargar sin líos de cables.`,
  },
  p78: {
    en: `Wireless mouse for computer and laptop. It ensures a tidy workplace without an annoying cable.`,
    fr: `Souris sans fil pour ordinateur et portable. Elle assure un poste de travail rangé, sans câble gênant.`,
    es: `Ratón inalámbrico para ordenador y portátil. Garantiza un puesto de trabajo ordenado sin un cable molesto.`,
  },
  p79: {
    en: `Projector from XGIMI's Horizon series for film evenings and presentations on a big screen. It brings the cinema experience into your living room.`,
    fr: `Vidéoprojecteur de la série Horizon de XGIMI pour les soirées cinéma et les présentations sur grand écran. Il apporte l'expérience du cinéma dans votre salon.`,
    es: `Proyector de la serie Horizon de XGIMI para veladas de cine y presentaciones en pantalla grande. Lleva la experiencia del cine a su salón.`,
  },
  p80: {
    en: `Electric scooter from Xiaomi for getting around the city. A practical solution for short distances in everyday life.`,
    fr: `Trottinette électrique de Xiaomi pour se déplacer en ville. Une solution pratique pour les courtes distances au quotidien.`,
    es: `Patinete eléctrico de Xiaomi para moverse por la ciudad. Una solución práctica para distancias cortas en el día a día.`,
  },
  'bea-shiatsu-neck-massage-pillow': {
    en: `A cosy kneading pillow for slow evenings on the sofa.`,
  },
  'bea-crystal-hair-remover': {
    en: `A smooth glass surface for gentle hair removal at home, no blades to change.`,
  },
  'bea-multi-head-massage-gun': {
    en: `A compact massage gun with a wide multi-node head for a relaxing wind-down.`,
  },
  'bea-wireless-neck-shoulder-massager': {
    en: `A wireless wrap-around massager for relaxed evenings at home.`,
  },
  'bea-electric-heating-knee-wrap': {
    en: `A soft wrap that adds gentle warmth while you put your feet up.`,
  },
  'bea-electric-head-massager': {
    en: `A small round massager for a calm, relaxing head massage at home.`,
  },
  'bea-back-massage-cushion': {
    en: `A tall cushion that turns an armchair into a relaxing seat.`,
  },
  'bea-lumbar-support-cushion-heat': {
    en: `A contoured cushion with gentle warmth for your desk chair or armchair.`,
  },
  'bea-silicone-body-scrubber-set': {
    en: `Soft silicone bristles for a gentle, refreshing shower routine.`,
  },
  'bea-microfiber-hair-drying-towel': {
    en: `A plush wrap that holds damp hair up while you get ready.`,
  },
  'bea-moon-sun-bracelets': {
    en: `One of you is the moon, the other is the sun. Wear it that way.`,
  },
  'bea-infinity-rose-dome': {
    en: `Fresh flowers fade in a week, but the occasion deserves longer.`,
  },
  'bea-date-night-cards': {
    en: `Same sofa, same screens, same conversation every evening.`,
  },
  'bea-mug-set-two': {
    en: `Two people, two favourite mugs, and neither one matches.`,
  },
  'bea-touch-lamp-duo': {
    en: `One bedside lamp means one of you reads in the dark.`,
  },
  'bea-couples-spa-set': {
    en: `A spa day for two is lovely, and rarely fits the diary.`,
  },
  'bea-picnic-set-two': {
    en: `A picnic for two always ends with mismatched plates in a tote bag.`,
  },
  'bea-matching-bracelets': {
    en: `You want a small matching gift, without anything engraved or overdone.`,
  },
  'bea-throw-for-two': {
    en: `One throw blanket, two people, and someone always loses.`,
  },
  'bea-couples-candle-duo': {
    en: `One candle by the bed is nice. A matching pair sets the evening.`,
  },
  'bea-star-map-frame': {
    en: `A bare wall above the sofa, and nothing that means anything on it.`,
  },
  'bea-wine-glass-pair': {
    en: `Two different glasses from two different sets, every single toast.`,
  },
  'bea-breakfast-tray-two': {
    en: `Breakfast in bed usually means crumbs, spills and a wobbling plate.`,
  },
  'bea-fondue-set-two': {
    en: `Dessert for two deserves better than a shared bar of chocolate.`,
  },
  'bea-couples-journal': {
    en: `The good days blur together unless somebody writes them down.`,
  },
  'bea-matching-pyjamas': {
    en: `Matching pyjamas sound like a joke, until the first cosy evening in.`,
  },
  'bea-heart-mug-pair': {
    en: `Morning coffee tastes better when the mugs belong together.`,
  },
  'bea-heart-pillowcase-pair': {
    en: `Plain white pillowcases say nothing about who sleeps there.`,
  },
  'bea-matching-sweatshirts': {
    en: `Matching outfits usually shout. These ones whisper.`,
  },
  'bea-blanket-for-two': {
    en: `A normal throw covers one person well and the second person badly.`,
  },
  'bea-towel-pair-two': {
    en: `Two identical towels, and nobody remembers which one is whose.`,
  },
  'bea-puzzle-heart-keychains': {
    en: `You each carry a house key. The keyrings may as well match.`,
  },
  'bea-love-letter-blanket': {
    en: `A card gets read once. A blanket gets used every evening.`,
  },
  'bea-apron-set-two': {
    en: `Cooking together is romantic until one apron has to do for two.`,
  },
  'bea-romantic-breakfast-basket': {
    en: `Slow mornings for two, gathered into one woven basket.`,
  },
  'bea-sparkling-grape-chocolate-box': {
    en: `A celebration toast for two, with no alcohol involved.`,
  },
  'bea-spa-pamper-basket': {
    en: `An evening in, set up like a small spa for two.`,
  },
  'bea-movie-night-basket': {
    en: `Film night for two, with the snacks already sorted.`,
  },
  'bea-coffee-lovers-basket': {
    en: `For the couple whose day starts with coffee, together.`,
  },
  'bea-sweet-treats-hamper': {
    en: `Hot chocolate, marshmallows and something sweet to share.`,
  },
  'bea-picnic-hamper-two': {
    en: `A proper picnic for two, packed and ready to carry.`,
  },
  'bea-anniversary-gift-box': {
    en: `Candles, chocolates and a frame for the photo that matters.`,
  },
  'bea-spin-scrubber': {
    en: `Grout, tubs and tiles eat your whole Saturday.`,
  },
  'bea-heatless-curls': {
    en: `Curls usually mean heat, time and a hot tool near your face.`,
  },
  'bea-sleep-mask': {
    en: `Street light and early sun cut your rest short.`,
  },
  'bea-portable-blender': {
    en: `Smoothies need a kitchen, a counter and a sink full of parts.`,
  },
  'bea-sensor-lights': {
    en: `Cabinets, stairs and hallways go pitch black at night.`,
  },
  'bea-led-mask': {
    en: `Your evening skincare routine feels rushed and forgettable.`,
  },
  'bea-sunrise-clock': {
    en: `A harsh alarm in a dark room is a rough way to start.`,
  },
  'bea-power-bank': {
    en: `Your phone battery gives up halfway through the day.`,
  },
  'bea-car-vacuum': {
    en: `Crumbs and grit hide in every seat gap.`,
  },
  'bea-pet-groom-kit': {
    en: `Loose pet hair ends up on clothes, sofas and floors.`,
  },
  'bea-scalp-massager': {
    en: `Your head feels tense after a long day at a screen.`,
  },
  'bea-packing-cubes': {
    en: `Your suitcase will not close and everything arrives creased.`,
  },
  'bea-mini-projector': {
    en: `Movie night is squeezed onto a small laptop screen.`,
  },
  'bea-galaxy-projector': {
    en: `Plain ceilings and harsh bedside lamps kill the evening mood.`,
  },
  'bea-pepper-grinder': {
    en: `Twisting a stiff grinder with wet or busy hands is a fight.`,
  },
  'bea-shower-filter': {
    en: `Hard water leaves your shower feeling harsh and your glass spotty.`,
  },
  'bea-pet-rolling-toy': {
    en: `Your cat is bored and your ankles are the entertainment.`,
  },
  'bea-pet-hair-roller': {
    en: `Pet hair coats the sofa, bed and every dark jumper you own.`,
  },
  'bea-solar-garden-lights': {
    en: `The garden path goes pitch black the moment the sun drops.`,
  },
  'bea-ice-roller': {
    en: `Your morning skincare routine needs a cool, calm finishing step.`,
  },
  'bea-vegetable-chopper': {
    en: `Chopping, slicing and grating by hand makes dinner prep take forever.`,
  },
  'bea-milk-frother': {
    en: `Cafe-style foam at home usually means a big machine on the counter.`,
  },
  'bea-storage-jars': {
    en: `Half-open packets spill, go stale and hide at the back of the cupboard.`,
  },
  'bea-toiletry-bag': {
    en: `Hotel bathrooms have no counter space and your toiletries end up everywhere.`,
  },
  'bea-neck-pillow': {
    en: `Flights and long train rides leave your neck stiff and sore.`,
  },
  'bea-travel-adapter': {
    en: `Every country has a different socket and your chargers never fit.`,
  },
  'bea-tire-inflator': {
    en: `A soft tyre on a Sunday morning means hunting for a petrol station pump.`,
  },
  'bea-seat-organizer': {
    en: `Bottles, toys and tablets slide around the back seat on every trip.`,
  },
  'bea-silk-pillowcase': {
    en: `Rough cotton pillowcases tug at hair and feel warm against your face.`,
  },
  'bea-white-noise': {
    en: `Traffic, neighbours and thin walls keep breaking the quiet at night.`,
  },
  'bea-wireless-charger': {
    en: `Phone, watch and earbuds each need their own cable by the bed.`,
  },
  'bea-lint-remover': {
    en: `Bobbles and lint make favourite jumpers look old before their time.`,
  },
  'bea-hot-air-styler': {
    en: `Dryer, curler, straightener and brushes take over the whole bathroom shelf.`,
  },
  'bea-led-makeup-mirror': {
    en: `Dim bathroom light makes makeup a guessing game.`,
  },
  'bea-makeup-brush-set': {
    en: `One tired brush cannot do foundation, blush, eyes and detail work.`,
  },
  'bea-facial-cleansing-brush': {
    en: `Washing your face by hand never feels like a proper routine.`,
  },
  'bea-gua-sha-set': {
    en: `Your evening routine has no slow, relaxing moment in it.`,
  },
  'bea-electric-manicure-set': {
    en: `Salon manicures cost time and money every single week.`,
  },
  'bea-makeup-brush-cleaner': {
    en: `Dirty makeup brushes pile up because washing them by hand is a chore.`,
  },
  'bea-facial-steamer': {
    en: `Your skincare routine starts cold, rushed and forgettable.`,
  },
  'bea-violet-crystal-twist-ring': {
    en: `A plain band is fine. A violet stone gets noticed.`,
  },
  'bea-crystal-pendant-necklace': {
    en: `A bare neckline can make a good outfit feel unfinished.`,
  },
  'bea-pearl-drop-earrings': {
    en: `Stud earrings disappear. A pearl-look drop moves with you.`,
  },
  'bea-gold-tone-crystal-bangle': {
    en: `A bare wrist next to a dressed-up outfit looks like an afterthought.`,
  },
  'bea-midnight-blue-crystal-ring': {
    en: `Some evenings call for one deep blue stone and nothing else.`,
  },
  'bea-crystal-tennis-bracelet': {
    en: `A classic line of crystals works with almost everything you own.`,
  },
  'bea-heated-massage-mat': {
    en: `The sofa is comfortable, but it never quite helps you unwind.`,
  },
  'bea-neck-massager': {
    en: `Long days at a desk leave your neck asking for a break.`,
  },
  'bea-sleep-light-orb': {
    en: `A bright bedside lamp is the wrong light for the last hour of the day.`,
  },
  'bea-electric-wine-opener': {
    en: `A stubborn cork can hold up dinner and break into the wine.`,
  },
  'bea-levitating-speaker': {
    en: `Most speakers sit on a shelf and get ignored. This one floats.`,
  },
  'bea-portable-espresso-maker': {
    en: `Good espresso usually means a cafe queue or a big machine.`,
  },
  'bea-aurora-crystal-solitaire-necklace': {
    en: `One clear crystal, worn close, catches light with every move.`,
  },
  'bea-pearl-look-drop-necklace': {
    en: `A plain chain is easy to forget. A pearl-look drop is not.`,
  },
  'bea-heart-crystal-pendant-necklace': {
    en: `Some gifts should say it plainly, in crystal.`,
  },
  'bea-circle-crystal-pendant-necklace': {
    en: `A full circle of crystals frames a neckline like nothing else.`,
  },
  'bea-cross-crystal-pendant-necklace': {
    en: `A small cross, set with crystals, kept close every day.`,
  },
  'bea-layered-gold-tone-chain-necklace': {
    en: `Layering three chains by hand takes patience. This one is ready.`,
  },
  'bea-crystal-tennis-necklace': {
    en: `A full line of crystals turns a simple dress into an occasion.`,
  },
  'bea-gold-tone-charm-necklace': {
    en: `Three small charms carry more meaning than one big pendant.`,
  },
};

export const productDescriptions: Record<string, TranslatedDescription> = {
  p1: {
    en: `The Acer Aspire 5 belongs to Acer's Aspire notebook series and is suitable as a work device for office tasks, learning and daily use at home or on the go.\n\n• Notebook from the Acer Aspire series\n• For office, study and everyday use\n• Specific equipment depending on the model variant\n\nPlease check the information for the variant offered before buying, as processor, memory and display can differ within the model series.`,
    fr: `L'Acer Aspire 5 appartient à la série d'ordinateurs portables Aspire d'Acer et convient comme appareil de travail pour les tâches de bureau, l'apprentissage et l'utilisation quotidienne à la maison ou en déplacement.\n\n• Ordinateur portable de la série Acer Aspire\n• Pour le bureau, les études et le quotidien\n• Équipement précis selon la variante du modèle\n\nVeuillez vérifier avant l'achat les informations de la variante proposée, car le processeur, la mémoire et l'écran peuvent différer au sein de la série.`,
    es: `El Acer Aspire 5 pertenece a la serie de portátiles Aspire de Acer y es adecuado como equipo de trabajo para tareas de oficina, aprendizaje y uso diario en casa o fuera de ella.\n\n• Portátil de la serie Acer Aspire\n• Para oficina, estudio y día a día\n• Equipamiento concreto según la variante del modelo\n\nCompruebe antes de comprar la información de la variante ofrecida, ya que el procesador, la memoria y la pantalla pueden diferir dentro de la serie.`,
  },
  p2: {
    en: `With the Amazon Fire TV Stick 4K, a television becomes a streaming platform for films, series and apps. The stick is connected directly to the TV and is designed for playing streaming content in the living room.\n\n• Streaming stick from Amazon\n• 4K in the product name\n• For films, series and streaming apps on the television\n\nWhich services and content are available depends on the respective provider and the terms of use.`,
    fr: `Avec l'Amazon Fire TV Stick 4K, un téléviseur devient une plateforme de streaming pour films, séries et applications. La clé se raccorde directement au téléviseur et est conçue pour lire des contenus en streaming dans le salon.\n\n• Clé de streaming d'Amazon\n• 4K dans le nom du produit\n• Pour films, séries et applications de streaming sur le téléviseur\n\nLes services et contenus disponibles dépendent du fournisseur respectif et des conditions d'utilisation.`,
    es: `Con el Amazon Fire TV Stick 4K, un televisor se convierte en una plataforma de streaming para películas, series y aplicaciones. El dispositivo se conecta directamente al televisor y está pensado para reproducir contenidos en streaming en el salón.\n\n• Dispositivo de streaming de Amazon\n• 4K en el nombre del producto\n• Para películas, series y aplicaciones de streaming en el televisor\n\nLos servicios y contenidos disponibles dependen del proveedor respectivo y de las condiciones de uso.`,
  },
  p3: {
    en: `The Anker Power Station is designed as a mobile power supply for at home, in the garden or on the go. It serves to supply electrical devices with power away from a fixed socket too.\n\n• Portable power station from Anker\n• Mobile power supply for on the go and at home\n• Specific capacity and connections depending on the model\n\nPlease check the information for the version offered before buying, as performance and equipment differ depending on the model.`,
    fr: `L'Anker Power Station est conçue comme une alimentation électrique mobile pour la maison, le jardin ou les déplacements. Elle sert à alimenter des appareils électriques en courant, même loin d'une prise fixe.\n\n• Station d'énergie portable d'Anker\n• Alimentation mobile pour les déplacements et la maison\n• Capacité et connecteurs précis selon le modèle\n\nVeuillez vérifier avant l'achat les informations de la version proposée, car la puissance et l'équipement diffèrent selon le modèle.`,
    es: `La Anker Power Station está diseñada como fuente de alimentación móvil para casa, el jardín o fuera de casa. Sirve para suministrar electricidad a aparatos eléctricos también lejos de un enchufe fijo.\n\n• Estación de energía portátil de Anker\n• Suministro móvil para fuera y en casa\n• Capacidad y conexiones concretas según el modelo\n\nCompruebe antes de comprar la información de la versión ofrecida, ya que la potencia y el equipamiento difieren según el modelo.`,
  },
  p4: {
    en: `The Apple AirPods Pro are wireless in-ear headphones for daily use, whether listening to music, podcasts or making phone calls. The compact format is suitable for on the go and for use at home or in the office.\n\n• Wireless in-ear headphones from Apple\n• AirPods Pro model series\n• For music, podcasts and phone calls\n\nThe exact generation and scope of delivery can be found in the information for the product offered.`,
    fr: `Les Apple AirPods Pro sont des écouteurs intra-auriculaires sans fil pour un usage quotidien, que ce soit pour écouter de la musique, des podcasts ou téléphoner. Le format compact convient aux déplacements ainsi qu'à la maison ou au bureau.\n\n• Écouteurs intra-auriculaires sans fil d'Apple\n• Série AirPods Pro\n• Pour la musique, les podcasts et les appels\n\nLa génération exacte et le contenu de la livraison figurent dans les informations du produit proposé.`,
    es: `Los Apple AirPods Pro son auriculares intraurales inalámbricos para el uso diario, ya sea para escuchar música, podcasts o hacer llamadas. El formato compacto es adecuado para fuera de casa y para usar en casa o en la oficina.\n\n• Auriculares intraurales inalámbricos de Apple\n• Serie AirPods Pro\n• Para música, podcasts y llamadas\n\nLa generación exacta y el contenido del suministro figuran en la información del producto ofrecido.`,
  },
  p5: {
    en: `The Apple iPad Air is a tablet for versatile everyday use. It is suitable for reading, browsing, learning, working and entertainment at home or on the go.\n\n• Tablet from Apple's iPad Air series\n• For work, study and entertainment\n• Generation and storage depending on the variant\n\nPlease note the information for the version offered, as display size, storage and equipment can differ depending on the generation.`,
    fr: `L'Apple iPad Air est une tablette pour un usage quotidien polyvalent. Elle convient pour lire, naviguer, apprendre, travailler et se divertir à la maison ou en déplacement.\n\n• Tablette de la série iPad Air d'Apple\n• Pour le travail, les études et le divertissement\n• Génération et stockage selon la variante\n\nVeuillez tenir compte des informations de la version proposée, car la taille d'écran, le stockage et l'équipement peuvent différer selon la génération.`,
    es: `El Apple iPad Air es una tableta para un uso diario versátil. Es adecuada para leer, navegar, aprender, trabajar y entretenerse en casa o fuera de ella.\n\n• Tableta de la serie iPad Air de Apple\n• Para trabajo, estudio y entretenimiento\n• Generación y almacenamiento según la variante\n\nTenga en cuenta la información de la versión ofrecida, ya que el tamaño de pantalla, el almacenamiento y el equipamiento pueden diferir según la generación.`,
  },
  p6: {
    en: `The Apple iPhone 15 Pro Max belongs to the iPhone 15 series and is designed as a smartphone for communication, photography, apps and mobile internet in everyday life. The Pro Max designation identifies the larger version within this model series.\n\n• Smartphone from Apple\n• iPhone 15 Pro Max model\n• For communication, apps and mobile use\n\nPlease check the information on storage, colour and scope of delivery for the variant offered before buying.`,
    fr: `L'Apple iPhone 15 Pro Max appartient à la série iPhone 15 et est conçu comme un smartphone pour la communication, la photographie, les applications et l'internet mobile au quotidien. La désignation Pro Max identifie la version plus grande au sein de cette série.\n\n• Smartphone d'Apple\n• Modèle iPhone 15 Pro Max\n• Pour la communication, les applications et l'usage mobile\n\nVeuillez vérifier avant l'achat les informations sur le stockage, la couleur et le contenu de la livraison de la variante proposée.`,
    es: `El Apple iPhone 15 Pro Max pertenece a la serie iPhone 15 y está pensado como smartphone para comunicación, fotografía, aplicaciones e internet móvil en el día a día. La denominación Pro Max identifica la versión más grande dentro de esta serie.\n\n• Smartphone de Apple\n• Modelo iPhone 15 Pro Max\n• Para comunicación, aplicaciones y uso móvil\n\nCompruebe antes de comprar la información sobre almacenamiento, color y contenido del suministro de la variante ofrecida.`,
  },
  p7: {
    en: `The Apple iPhone 17 is a smartphone for communication, apps and mobile use in everyday life. It is aimed at users looking for an iPhone for telephony, messages, internet and entertainment.\n\n• Smartphone from Apple\n• iPhone 17 model\n• For communication, apps and mobile use\n\nPlease check the information on storage, colour and scope of delivery for the version offered before buying.`,
    fr: `L'Apple iPhone 17 est un smartphone pour la communication, les applications et l'usage mobile au quotidien. Il s'adresse aux utilisateurs qui cherchent un iPhone pour la téléphonie, les messages, internet et le divertissement.\n\n• Smartphone d'Apple\n• Modèle iPhone 17\n• Pour la communication, les applications et l'usage mobile\n\nVeuillez vérifier avant l'achat les informations sur le stockage, la couleur et le contenu de la livraison de la version proposée.`,
    es: `El Apple iPhone 17 es un smartphone para comunicación, aplicaciones y uso móvil en el día a día. Está dirigido a usuarios que buscan un iPhone para telefonía, mensajes, internet y entretenimiento.\n\n• Smartphone de Apple\n• Modelo iPhone 17\n• Para comunicación, aplicaciones y uso móvil\n\nCompruebe antes de comprar la información sobre almacenamiento, color y contenido del suministro de la versión ofrecida.`,
  },
  p8: {
    en: `The Apple MacBook Air is a notebook for office work, study and daily use at home or on the go. At Apple, the Air series stands for the slim notebook line.\n\n• Notebook from Apple's MacBook Air series\n• For work, study and everyday use\n• Generation, display and storage depending on the variant\n\nPlease note the information for the version offered, as the equipment differs depending on generation and configuration.`,
    fr: `L'Apple MacBook Air est un ordinateur portable pour le travail de bureau, les études et l'utilisation quotidienne à la maison ou en déplacement. Chez Apple, la série Air désigne la gamme d'ordinateurs portables fins.\n\n• Ordinateur portable de la série MacBook Air d'Apple\n• Pour le travail, les études et le quotidien\n• Génération, écran et stockage selon la variante\n\nVeuillez tenir compte des informations de la version proposée, car l'équipement diffère selon la génération et la configuration.`,
    es: `El Apple MacBook Air es un portátil para trabajo de oficina, estudio y uso diario en casa o fuera de ella. En Apple, la serie Air representa la línea de portátiles delgados.\n\n• Portátil de la serie MacBook Air de Apple\n• Para trabajo, estudio y día a día\n• Generación, pantalla y almacenamiento según la variante\n\nTenga en cuenta la información de la versión ofrecida, ya que el equipamiento difiere según la generación y la configuración.`,
  },
  p9: {
    en: `The ASUS ZenBook 14 belongs to ASUS's ZenBook notebook series and is designed for work, study and mobile everyday use. The compact notebook format is suitable for the desk as well as for on the go.\n\n• Notebook from the ASUS ZenBook series\n• ZenBook 14 model\n• For work, study and everyday use\n\nPlease check the information for the variant offered before buying, as processor, memory and display can differ within the model series.`,
    fr: `L'ASUS ZenBook 14 appartient à la série d'ordinateurs portables ZenBook d'ASUS et est conçu pour le travail, les études et l'usage mobile au quotidien. Le format compact convient au bureau comme aux déplacements.\n\n• Ordinateur portable de la série ASUS ZenBook\n• Modèle ZenBook 14\n• Pour le travail, les études et le quotidien\n\nVeuillez vérifier avant l'achat les informations de la variante proposée, car le processeur, la mémoire et l'écran peuvent différer au sein de la série.`,
    es: `El ASUS ZenBook 14 pertenece a la serie de portátiles ZenBook de ASUS y está pensado para el trabajo, el estudio y el uso móvil diario. El formato compacto es adecuado tanto para el escritorio como para fuera de casa.\n\n• Portátil de la serie ASUS ZenBook\n• Modelo ZenBook 14\n• Para trabajo, estudio y día a día\n\nCompruebe antes de comprar la información de la variante ofrecida, ya que el procesador, la memoria y la pantalla pueden diferir dentro de la serie.`,
  },
  p10: {
    en: `The AWOL Vision 4K Laser Projector is a projector for home cinema and large picture display at home. As a laser projector, it is designed for playing films, series and other video content on a screen or suitable projection surface.\n\n• Laser projector from AWOL Vision\n• 4K in the product name\n• For home cinema and large picture display\n\nThe specific model as well as connections and equipment can be found in the information for the product offered.`,
    fr: `L'AWOL Vision 4K Laser Projector est un vidéoprojecteur pour le home cinéma et l'affichage d'images en grand format à la maison. En tant que vidéoprojecteur laser, il est conçu pour lire films, séries et autres contenus vidéo sur un écran ou une surface de projection adaptée.\n\n• Vidéoprojecteur laser d'AWOL Vision\n• 4K dans le nom du produit\n• Pour le home cinéma et l'image en grand format\n\nLe modèle précis ainsi que les connecteurs et l'équipement figurent dans les informations du produit proposé.`,
    es: `El AWOL Vision 4K Laser Projector es un proyector para cine en casa y visualización de imágenes grandes en el hogar. Como proyector láser, está pensado para reproducir películas, series y otros contenidos de vídeo en una pantalla o superficie de proyección adecuada.\n\n• Proyector láser de AWOL Vision\n• 4K en el nombre del producto\n• Para cine en casa e imagen en gran formato\n\nEl modelo concreto, así como las conexiones y el equipamiento, figuran en la información del producto ofrecido.`,
  },
  p11: {
    en: `The Bluetooth tracker helps you find important everyday items more quickly. It is attached to keys, bags or other items and connects via Bluetooth to a compatible device.\n\n• Compact design for key ring, bag or wallet\n• Connection via Bluetooth\n• Practical help when searching for misplaced items\n\nPlease check before buying which app and operating system are required for this model.`,
    fr: `Le traceur Bluetooth aide à retrouver plus vite les objets importants du quotidien. Il se fixe aux clés, sacs ou autres objets et se connecte par Bluetooth à un appareil compatible.\n\n• Format compact pour porte-clés, sac ou portefeuille\n• Connexion par Bluetooth\n• Aide pratique pour chercher des objets égarés\n\nVeuillez vérifier avant l'achat quelle application et quel système d'exploitation sont nécessaires pour ce modèle.`,
    es: `El rastreador Bluetooth ayuda a encontrar más rápido objetos importantes del día a día. Se fija a llaves, bolsos u otros objetos y se conecta por Bluetooth a un dispositivo compatible.\n\n• Diseño compacto para llavero, bolso o cartera\n• Conexión por Bluetooth\n• Ayuda práctica para buscar objetos extraviados\n\nCompruebe antes de comprar qué aplicación y sistema operativo requiere este modelo.`,
  },
  p12: {
    en: `The portable power station from BLUETTI provides electricity where no socket is available. It is suitable for charging and operating electrical devices on the go, in the garden, when camping or as an emergency power reserve at home.\n\n• Mobile energy storage in a portable design\n• For use on the go and at home\n• Suitable for camping, trips and emergencies\n\nCapacity, connections and charging options depend on the respective model. Please check the information for the specific device before buying.`,
    fr: `La station d'énergie portable de BLUETTI fournit de l'électricité là où aucune prise n'est disponible. Elle convient pour charger et faire fonctionner des appareils électriques en déplacement, dans le jardin, en camping ou comme réserve d'urgence à la maison.\n\n• Stockage d'énergie mobile au format portable\n• Pour une utilisation en déplacement et à la maison\n• Adaptée au camping, aux excursions et aux urgences\n\nLa capacité, les connecteurs et les options de charge dépendent du modèle respectif. Veuillez vérifier avant l'achat les informations de l'appareil précis.`,
    es: `La estación de energía portátil de BLUETTI proporciona electricidad donde no hay ningún enchufe disponible. Es adecuada para cargar y alimentar aparatos eléctricos fuera de casa, en el jardín, de camping o como reserva de emergencia en casa.\n\n• Almacenamiento de energía móvil en formato portátil\n• Para uso fuera y en casa\n• Adecuada para camping, excursiones y emergencias\n\nLa capacidad, las conexiones y las opciones de carga dependen del modelo respectivo. Compruebe antes de comprar la información del dispositivo concreto.`,
  },
  p13: {
    en: `The Bose QuietComfort headphones combine the comfort of the QuietComfort series with active noise cancellation. This lets you enjoy music, podcasts and audiobooks more relaxed even in noisy surroundings, for example in the office, on the train or when travelling.\n\n• Active noise cancellation of the QuietComfort series\n• Comfortable fit for longer listening\n• For music, podcasts and audiobooks in everyday life and when travelling`,
    fr: `Le casque Bose QuietComfort combine le confort de la série QuietComfort avec une réduction de bruit active. Vous pouvez ainsi profiter plus détendu de la musique, des podcasts et des livres audio même dans un environnement bruyant, par exemple au bureau, dans le train ou en voyage.\n\n• Réduction de bruit active de la série QuietComfort\n• Port confortable pour une écoute prolongée\n• Pour la musique, les podcasts et les livres audio au quotidien et en voyage`,
    es: `Los auriculares Bose QuietComfort combinan la comodidad de la serie QuietComfort con cancelación activa de ruido. Así podrá disfrutar con más relajación de música, podcasts y audiolibros incluso en entornos ruidosos, por ejemplo en la oficina, en el tren o de viaje.\n\n• Cancelación activa de ruido de la serie QuietComfort\n• Ajuste cómodo para escuchar durante más tiempo\n• Para música, podcasts y audiolibros en el día a día y de viaje`,
  },
  p14: {
    en: `The electric shaver from Braun is made for regular everyday shaving. It sits well in the hand and is suitable for use at home as well as when travelling.\n\n• Electric shaver from Braun\n• For daily shaving at home and on the go\n• Shaving without razor blades\n\nEquipment and functions depend on the respective model. Please check the information for the specific device before buying.`,
    fr: `Le rasoir électrique de Braun est conçu pour un rasage régulier au quotidien. Il tient bien en main et convient à une utilisation à la maison comme en voyage.\n\n• Rasoir électrique de Braun\n• Pour le rasage quotidien à la maison et en déplacement\n• Rasage sans lames de rasoir\n\nL'équipement et les fonctions dépendent du modèle respectif. Veuillez vérifier avant l'achat les informations de l'appareil précis.`,
    es: `La afeitadora eléctrica de Braun está hecha para el afeitado regular diario. Se maneja bien y es adecuada para usar en casa y de viaje.\n\n• Afeitadora eléctrica de Braun\n• Para el afeitado diario en casa y fuera\n• Afeitado sin cuchillas\n\nEl equipamiento y las funciones dependen del modelo respectivo. Compruebe antes de comprar la información del dispositivo concreto.`,
  },
  p15: {
    en: `The electric city bicycle is made for city traffic and everyday journeys, for example for shopping, to work or in your free time. The electric motor assists the ride and relieves you on inclines and in headwinds.\n\n• Electric drive to assist while riding\n• For city traffic and everyday journeys\n• Practical for work, shopping and leisure\n\nPlease find out about the regulations that apply to this vehicle where you live before use.`,
    fr: `Le vélo de ville électrique est conçu pour la circulation urbaine et les trajets quotidiens, par exemple pour les courses, le travail ou les loisirs. Le moteur électrique assiste le trajet et soulage dans les montées et face au vent contraire.\n\n• Propulsion électrique pour assister pendant le trajet\n• Pour la circulation urbaine et les trajets quotidiens\n• Pratique pour le travail, les courses et les loisirs\n\nVeuillez vous informer avant utilisation sur les règles applicables à ce véhicule là où vous vivez.`,
    es: `La bicicleta urbana eléctrica está hecha para el tráfico urbano y los trayectos diarios, por ejemplo para comprar, ir al trabajo o en el tiempo libre. El motor eléctrico ayuda en el trayecto y alivia en subidas y con viento en contra.\n\n• Propulsión eléctrica de ayuda al pedalear\n• Para tráfico urbano y trayectos diarios\n• Práctica para trabajo, compras y ocio\n\nInfórmese antes de usarla sobre la normativa aplicable a este vehículo donde vive.`,
  },
  p16: {
    en: `The Dell UltraSharp monitor is made for the workplace in the office and home office. It is suitable for office applications, video conferences, image editing and all tasks where a large, clear screen is needed.\n\n• Monitor from the Dell UltraSharp series\n• For office and home office\n• Suitable for office work, video conferences and creative work\n\nScreen size, resolution and connections depend on the respective model. Please check the information for the specific device before buying.`,
    fr: `Le moniteur Dell UltraSharp est conçu pour le poste de travail au bureau et en télétravail. Il convient aux applications de bureau, aux visioconférences, à la retouche d'image et à toutes les tâches nécessitant un grand écran clair.\n\n• Moniteur de la série Dell UltraSharp\n• Pour le bureau et le télétravail\n• Adapté au travail de bureau, aux visioconférences et au travail créatif\n\nLa taille d'écran, la résolution et les connecteurs dépendent du modèle respectif. Veuillez vérifier avant l'achat les informations de l'appareil précis.`,
    es: `El monitor Dell UltraSharp está hecho para el puesto de trabajo en la oficina y en casa. Es adecuado para aplicaciones ofimáticas, videoconferencias, edición de imágenes y todas las tareas que requieren una pantalla grande y clara.\n\n• Monitor de la serie Dell UltraSharp\n• Para oficina y teletrabajo\n• Adecuado para ofimática, videoconferencias y trabajo creativo\n\nEl tamaño de pantalla, la resolución y las conexiones dependen del modelo respectivo. Compruebe antes de comprar la información del dispositivo concreto.`,
  },
  p17: {
    en: `This e-bike charger is used to charge e-bike batteries. It is a practical replacement or second charger, for example for at home, the garage or the workplace.\n\n• Charger for e-bike batteries\n• Suitable as a replacement or second charger\n• For home, garage or workplace\n\nImportant: voltage, charging power and plug must match the respective battery. Please compare this information with your e-bike battery before buying.`,
    fr: `Ce chargeur de vélo électrique sert à recharger les batteries de vélo électrique. C'est un chargeur de remplacement ou un second chargeur pratique, par exemple pour la maison, le garage ou le lieu de travail.\n\n• Chargeur pour batteries de vélo électrique\n• Adapté comme chargeur de remplacement ou second chargeur\n• Pour la maison, le garage ou le lieu de travail\n\nImportant : la tension, la puissance de charge et la fiche doivent correspondre à la batterie respective. Veuillez comparer ces informations avec votre batterie de vélo électrique avant l'achat.`,
    es: `Este cargador de bicicleta eléctrica sirve para cargar baterías de bicicleta eléctrica. Es un cargador de repuesto o segundo cargador práctico, por ejemplo para casa, el garaje o el lugar de trabajo.\n\n• Cargador para baterías de bicicleta eléctrica\n• Adecuado como repuesto o segundo cargador\n• Para casa, garaje o lugar de trabajo\n\nImportante: el voltaje, la potencia de carga y el conector deben coincidir con la batería respectiva. Compare esta información con su batería antes de comprar.`,
  },
  p18: {
    en: `This e-scooter helmet is made for rides on an e-scooter and is designed to protect the head in a fall. It is part of the sensible protective equipment for everyone who regularly rides an e-scooter.\n\n• Helmet for e-scooter rides\n• Serves to protect the head in falls\n• Part of personal protective equipment\n\nPlease make sure of the right size and a correct fit so the helmet can fulfil its protective function.`,
    fr: `Ce casque pour trottinette électrique est conçu pour les trajets en trottinette électrique et doit protéger la tête en cas de chute. Il fait partie de l'équipement de protection judicieux pour tous ceux qui utilisent régulièrement une trottinette électrique.\n\n• Casque pour trajets en trottinette électrique\n• Sert à protéger la tête en cas de chute\n• Élément de l'équipement de protection individuelle\n\nVeuillez veiller à la bonne taille et à un ajustement correct afin que le casque puisse remplir sa fonction de protection.`,
    es: `Este casco para patinete eléctrico está hecho para trayectos en patinete eléctrico y debe proteger la cabeza en caso de caída. Forma parte del equipo de protección sensato para quienes usan regularmente un patinete eléctrico.\n\n• Casco para trayectos en patinete eléctrico\n• Sirve para proteger la cabeza en caídas\n• Parte del equipo de protección personal\n\nAsegúrese de la talla adecuada y un ajuste correcto para que el casco pueda cumplir su función protectora.`,
  },
  p19: {
    en: `The portable power station from EcoFlow provides electricity where no socket is available. It is suitable for charging and operating electrical devices on the go, in the garden, when camping or as an emergency power reserve at home.\n\n• Mobile energy storage in a portable design\n• For use on the go and at home\n• Suitable for camping, trips and emergencies\n\nCapacity, connections and charging options depend on the respective model. Please check the information for the specific device before buying.`,
    fr: `La station d'énergie portable d'EcoFlow fournit de l'électricité là où aucune prise n'est disponible. Elle convient pour charger et faire fonctionner des appareils électriques en déplacement, dans le jardin, en camping ou comme réserve d'urgence à la maison.\n\n• Stockage d'énergie mobile au format portable\n• Pour une utilisation en déplacement et à la maison\n• Adaptée au camping, aux excursions et aux urgences\n\nLa capacité, les connecteurs et les options de charge dépendent du modèle respectif. Veuillez vérifier avant l'achat les informations de l'appareil précis.`,
    es: `La estación de energía portátil de EcoFlow proporciona electricidad donde no hay ningún enchufe disponible. Es adecuada para cargar y alimentar aparatos eléctricos fuera de casa, en el jardín, de camping o como reserva de emergencia en casa.\n\n• Almacenamiento de energía móvil en formato portátil\n• Para uso fuera y en casa\n• Adecuada para camping, excursiones y emergencias\n\nLa capacidad, las conexiones y las opciones de carga dependen del modelo respectivo. Compruebe antes de comprar la información del dispositivo concreto.`,
  },
  p20: {
    en: `The electric moped is made for city traffic and everyday journeys, for example to work, shopping or in your free time. The electric drive works without fuel and ensures a quiet ride.\n\n• Electric drive without fuel\n• For city traffic and everyday journeys\n• Quiet ride thanks to the electric drive\n\nPlease find out about the regulations, registration and insurance obligations that apply to this vehicle where you live before use.`,
    fr: `Le cyclomoteur électrique est conçu pour la circulation urbaine et les trajets quotidiens, par exemple pour le travail, les courses ou les loisirs. La propulsion électrique fonctionne sans carburant et assure une conduite silencieuse.\n\n• Propulsion électrique sans carburant\n• Pour la circulation urbaine et les trajets quotidiens\n• Conduite silencieuse grâce à la propulsion électrique\n\nVeuillez vous informer avant utilisation sur les règles ainsi que les obligations d'immatriculation et d'assurance applicables à ce véhicule là où vous vivez.`,
    es: `El ciclomotor eléctrico está hecho para el tráfico urbano y los trayectos diarios, por ejemplo al trabajo, de compras o en el tiempo libre. La propulsión eléctrica funciona sin combustible y garantiza una conducción silenciosa.\n\n• Propulsión eléctrica sin combustible\n• Para tráfico urbano y trayectos diarios\n• Conducción silenciosa gracias a la propulsión eléctrica\n\nInfórmese antes de usarlo sobre la normativa y las obligaciones de matriculación y seguro aplicables a este vehículo donde vive.`,
  },
  p21: {
    en: `This electric motorcycle is electrically powered and works without a combustion engine. Instead of refuelling, the battery is charged at a suitable power source.\n\n• Product type: electric motorcycle\n• Drive: electric\n• Category: e-mobility\n\nPlease see the specific model documents for information on performance, range and registration. Check before buying which requirements apply to use on public roads.`,
    fr: `Cette moto électrique est à propulsion électrique et fonctionne sans moteur à combustion. Au lieu de faire le plein, la batterie se recharge sur une source d'électricité adaptée.\n\n• Type de produit : moto électrique\n• Propulsion : électrique\n• Catégorie : mobilité électrique\n\nVeuillez consulter les documents du modèle précis pour les informations sur la puissance, l'autonomie et l'immatriculation. Vérifiez avant l'achat quelles exigences s'appliquent à l'utilisation sur la voie publique.`,
    es: `Esta motocicleta eléctrica es de propulsión eléctrica y funciona sin motor de combustión. En lugar de repostar, la batería se carga en una fuente de electricidad adecuada.\n\n• Tipo de producto: motocicleta eléctrica\n• Propulsión: eléctrica\n• Categoría: movilidad eléctrica\n\nConsulte los documentos del modelo concreto para información sobre potencia, autonomía y matriculación. Compruebe antes de comprar qué requisitos se aplican al uso en vías públicas.`,
  },
  p22: {
    en: `An external SSD stores data on flash memory and can be used as a separate drive with a computer. This lets you offload files, take them with you or keep them as an additional copy.\n\n• Product type: external SSD\n• Memory type: flash memory\n• Design: external\n\nPlease see the respective version for capacity and connection. Check before buying whether the connection and file system suit your device.`,
    fr: `Un SSD externe stocke les données sur de la mémoire flash et peut être utilisé comme lecteur séparé avec un ordinateur. Vous pouvez ainsi décharger des fichiers, les emporter ou les conserver comme copie supplémentaire.\n\n• Type de produit : SSD externe\n• Type de mémoire : mémoire flash\n• Format : externe\n\nVeuillez consulter la version respective pour la capacité et la connexion. Vérifiez avant l'achat si la connexion et le système de fichiers conviennent à votre appareil.`,
    es: `Un SSD externo guarda datos en memoria flash y puede usarse como unidad independiente con un ordenador. Así puede descargar archivos, llevarlos consigo o conservarlos como copia adicional.\n\n• Tipo de producto: SSD externo\n• Tipo de memoria: memoria flash\n• Formato: externo\n\nConsulte la versión respectiva para la capacidad y la conexión. Compruebe antes de comprar si la conexión y el sistema de archivos son adecuados para su dispositivo.`,
  },
  p23: {
    en: `This e-bike combines electric pedal assistance with wide fat-tire tyres. The tyres offer a larger contact patch than narrow bicycle tyres and give the bike its distinctive appearance.\n\n• Product type: e-bike\n• Tyres: fat tire, wide version\n• Drive: electrically assisted\n\nPlease see the specific model documents for information on motor, battery and range. Check the regulations that apply to this model before use.`,
    fr: `Ce vélo électrique combine l'assistance électrique au pédalage avec de larges pneus fat tire. Les pneus offrent une plus grande surface de contact que les pneus de vélo étroits et donnent au vélo son aspect caractéristique.\n\n• Type de produit : vélo électrique\n• Pneus : fat tire, version large\n• Propulsion : assistance électrique\n\nVeuillez consulter les documents du modèle précis pour les informations sur le moteur, la batterie et l'autonomie. Vérifiez avant utilisation les règles applicables à ce modèle.`,
    es: `Esta bicicleta eléctrica combina la asistencia eléctrica al pedaleo con neumáticos anchos fat tire. Los neumáticos ofrecen una mayor superficie de contacto que los neumáticos estrechos y dan a la bicicleta su aspecto característico.\n\n• Tipo de producto: bicicleta eléctrica\n• Neumáticos: fat tire, versión ancha\n• Propulsión: asistencia eléctrica\n\nConsulte los documentos del modelo concreto para información sobre motor, batería y autonomía. Compruebe antes de usarla la normativa aplicable a este modelo.`,
  },
  p24: {
    en: `This electric bicycle can be folded up and thus stowed more compactly than a rigid bicycle. The electric assistance helps with pedalling in everyday life, for example on the way to work or when running errands.\n\n• Product type: folding electric bicycle\n• Design: foldable\n• Drive: electrically assisted\n\nPlease see the specific model documents for information on motor, battery, range and weight. Check the regulations that apply to this model before use.`,
    fr: `Ce vélo électrique peut se replier et se ranger ainsi de façon plus compacte qu'un vélo rigide. L'assistance électrique aide à pédaler au quotidien, par exemple sur le chemin du travail ou pour faire des courses.\n\n• Type de produit : vélo électrique pliable\n• Conception : pliable\n• Propulsion : assistance électrique\n\nVeuillez consulter les documents du modèle précis pour les informations sur le moteur, la batterie, l'autonomie et le poids. Vérifiez avant utilisation les règles applicables à ce modèle.`,
    es: `Esta bicicleta eléctrica puede plegarse y guardarse así de forma más compacta que una bicicleta rígida. La asistencia eléctrica ayuda a pedalear en el día a día, por ejemplo de camino al trabajo o al hacer recados.\n\n• Tipo de producto: bicicleta eléctrica plegable\n• Diseño: plegable\n• Propulsión: asistencia eléctrica\n\nConsulte los documentos del modelo concreto para información sobre motor, batería, autonomía y peso. Compruebe antes de usarla la normativa aplicable a este modelo.`,
  },
  p25: {
    en: `This charger uses GaN technology, i.e. gallium nitride as the semiconductor material. This design enables compact chargers for use at home, in the office or when travelling.\n\n• Product type: fast charger\n• Technology: GaN (gallium nitride)\n• Category: accessories\n\nPlease see the information for the respective version for power, connections and suitable devices. Only use cables and devices intended for the stated charging power.`,
    fr: `Ce chargeur utilise la technologie GaN, c'est-à-dire le nitrure de gallium comme matériau semi-conducteur. Cette conception permet des chargeurs compacts pour la maison, le bureau ou les voyages.\n\n• Type de produit : chargeur rapide\n• Technologie : GaN (nitrure de gallium)\n• Catégorie : accessoires\n\nVeuillez consulter les informations de la version respective pour la puissance, les connecteurs et les appareils adaptés. N'utilisez que des câbles et appareils prévus pour la puissance de charge indiquée.`,
    es: `Este cargador utiliza tecnología GaN, es decir, nitruro de galio como material semiconductor. Este diseño permite cargadores compactos para casa, la oficina o los viajes.\n\n• Tipo de producto: cargador rápido\n• Tecnología: GaN (nitruro de galio)\n• Categoría: accesorios\n\nConsulte la información de la versión respectiva para potencia, conexiones y dispositivos adecuados. Use solo cables y dispositivos previstos para la potencia de carga indicada.`,
  },
  p26: {
    en: `The Google Nest Camera is a camera for the connected home. It is suitable for keeping an eye on a selected area and integrating it into a Google smart home.\n\n• Brand: Google\n• Product type: smart home camera\n• Series: Nest\n\nThe Nest series includes several camera models with different features. Please see the information for the specific model for resolution, power supply and area of use.`,
    fr: `La Google Nest Camera est une caméra pour la maison connectée. Elle convient pour garder un œil sur une zone choisie et l'intégrer à une maison connectée Google.\n\n• Marque : Google\n• Type de produit : caméra de maison connectée\n• Série : Nest\n\nLa série Nest comprend plusieurs modèles de caméras aux caractéristiques différentes. Veuillez consulter les informations du modèle précis pour la résolution, l'alimentation et le domaine d'utilisation.`,
    es: `La Google Nest Camera es una cámara para el hogar conectado. Es adecuada para vigilar una zona seleccionada e integrarla en un hogar inteligente de Google.\n\n• Marca: Google\n• Tipo de producto: cámara de hogar inteligente\n• Serie: Nest\n\nLa serie Nest incluye varios modelos de cámara con características diferentes. Consulte la información del modelo concreto para resolución, alimentación y ámbito de uso.`,
  },
  p27: {
    en: `The Google Pixel 10 has a 6.3-inch Actua display with OLED technology and a resolution of 1080 x 2424 pixels. The refresh rate is 60 to 120 Hz.\n\n• Processor: Google Tensor G5\n• RAM: 12 GB\n• Storage: 128 GB or 256 GB, depending on the version\n• Battery: 4,970 mAh typical capacity according to the manufacturer\n• Operating system at launch: Android 16`,
    fr: `Le Google Pixel 10 possède un écran Actua de 6,3 pouces avec technologie OLED et une résolution de 1080 x 2424 pixels. Le taux de rafraîchissement va de 60 à 120 Hz.\n\n• Processeur : Google Tensor G5\n• Mémoire vive : 12 Go\n• Stockage : 128 Go ou 256 Go, selon la version\n• Batterie : 4 970 mAh de capacité typique selon le fabricant\n• Système d'exploitation au lancement : Android 16`,
    es: `El Google Pixel 10 tiene una pantalla Actua de 6,3 pulgadas con tecnología OLED y una resolución de 1080 x 2424 píxeles. La frecuencia de actualización es de 60 a 120 Hz.\n\n• Procesador: Google Tensor G5\n• RAM: 12 GB\n• Almacenamiento: 128 GB o 256 GB, según la versión\n• Batería: 4.970 mAh de capacidad típica según el fabricante\n• Sistema operativo en el lanzamiento: Android 16`,
  },
  p28: {
    en: `The Google Pixel 11 Pro is the Pro model within Google's Pixel 11 series. It is aimed at users who prefer a smartphone from the Pixel family in the Pro version.\n\n• Brand: Google\n• Product type: smartphone\n• Model: Google Pixel 11 Pro\n\nPlease see the manufacturer's information for the respective version for specific details on display, camera, storage and battery.`,
    fr: `Le Google Pixel 11 Pro est le modèle Pro de la série Pixel 11 de Google. Il s'adresse aux utilisateurs qui préfèrent un smartphone de la famille Pixel en version Pro.\n\n• Marque : Google\n• Type de produit : smartphone\n• Modèle : Google Pixel 11 Pro\n\nVeuillez consulter les informations du fabricant pour la version respective pour les détails précis sur l'écran, l'appareil photo, le stockage et la batterie.`,
    es: `El Google Pixel 11 Pro es el modelo Pro de la serie Pixel 11 de Google. Está dirigido a usuarios que prefieren un smartphone de la familia Pixel en versión Pro.\n\n• Marca: Google\n• Tipo de producto: smartphone\n• Modelo: Google Pixel 11 Pro\n\nConsulte la información del fabricante para la versión respectiva para detalles concretos sobre pantalla, cámara, almacenamiento y batería.`,
  },
  p29: {
    en: `The Google Pixel 11 is a smartphone from Google's Pixel series. It is suitable for everyday use with apps, photos, messages and internet.\n\n• Brand: Google\n• Product type: smartphone\n• Model: Google Pixel 11\n\nPlease see the manufacturer's information for the respective version for specific details on display, camera, storage and battery.`,
    fr: `Le Google Pixel 11 est un smartphone de la série Pixel de Google. Il convient à un usage quotidien avec applications, photos, messages et internet.\n\n• Marque : Google\n• Type de produit : smartphone\n• Modèle : Google Pixel 11\n\nVeuillez consulter les informations du fabricant pour la version respective pour les détails précis sur l'écran, l'appareil photo, le stockage et la batterie.`,
    es: `El Google Pixel 11 es un smartphone de la serie Pixel de Google. Es adecuado para el uso diario con aplicaciones, fotos, mensajes e internet.\n\n• Marca: Google\n• Tipo de producto: smartphone\n• Modelo: Google Pixel 11\n\nConsulte la información del fabricante para la versión respectiva para detalles concretos sobre pantalla, cámara, almacenamiento y batería.`,
  },
  p30: {
    en: `The Google TV Streamer brings streaming content and apps to a connected television. According to the manufacturer, it supports resolutions up to 4K HDR at 60 fps as well as the video formats Dolby Vision, HDR10, HDR10+ and HLG.\n\n• Storage: 32 GB\n• RAM: 4 GB\n• Connections: HDMI 2.1, USB-C and Ethernet\n• Wireless: Wi-Fi 802.11ac and Bluetooth 5.1\n\nAn HDMI cable is required for use. For 4K content, a suitable television, corresponding content and a sufficient internet connection are also needed.`,
    fr: `Le Google TV Streamer apporte contenus en streaming et applications sur un téléviseur raccordé. Selon le fabricant, il prend en charge des résolutions jusqu'à 4K HDR à 60 ips ainsi que les formats vidéo Dolby Vision, HDR10, HDR10+ et HLG.\n\n• Stockage : 32 Go\n• Mémoire vive : 4 Go\n• Connecteurs : HDMI 2.1, USB-C et Ethernet\n• Sans fil : Wi-Fi 802.11ac et Bluetooth 5.1\n\nUn câble HDMI est nécessaire pour l'utilisation. Pour les contenus 4K, il faut en outre un téléviseur adapté, des contenus correspondants et une connexion internet suffisante.`,
    es: `El Google TV Streamer lleva contenidos en streaming y aplicaciones a un televisor conectado. Según el fabricante, admite resoluciones de hasta 4K HDR a 60 fps, así como los formatos de vídeo Dolby Vision, HDR10, HDR10+ y HLG.\n\n• Almacenamiento: 32 GB\n• RAM: 4 GB\n• Conexiones: HDMI 2.1, USB-C y Ethernet\n• Inalámbrico: Wi-Fi 802.11ac y Bluetooth 5.1\n\nPara su uso se necesita un cable HDMI. Para contenidos 4K también se necesitan un televisor adecuado, contenidos correspondientes y una conexión a internet suficiente.`,
  },
  p31: {
    en: `This hair dryer is part of the basic bathroom equipment and supports you in drying and styling your hair. It is designed for everyday use at home, whether before work, after sport or before a special occasion.\n\nHighlights:\n• For drying and styling hair\n• For daily hair care at home\n• Practical for use in the bathroom`,
    fr: `Ce sèche-cheveux fait partie de l'équipement de base de la salle de bain et vous aide à sécher et coiffer vos cheveux. Il est conçu pour un usage quotidien à la maison, avant le travail, après le sport ou avant une occasion spéciale.\n\nPoints forts :\n• Pour sécher et coiffer les cheveux\n• Pour les soins capillaires quotidiens à la maison\n• Pratique pour la salle de bain`,
    es: `Este secador de pelo forma parte del equipamiento básico del baño y le ayuda a secar y peinar su cabello. Está pensado para el uso diario en casa, antes del trabajo, después del deporte o antes de una ocasión especial.\n\nDestacados:\n• Para secar y peinar el cabello\n• Para el cuidado diario del cabello en casa\n• Práctico para el baño`,
  },
  p32: {
    en: `With this HDMI cable, you connect devices with an HDMI port, for example a television with a games console, a receiver or a computer. Picture and sound are transmitted over a single cable, which ensures tidy cabling.\n\nHighlights:\n• HDMI connector at both ends\n• Transmission of picture and sound over one cable\n• Suitable for devices with an HDMI port, such as TV, console and computer`,
    fr: `Avec ce câble HDMI, vous reliez des appareils dotés d'un port HDMI, par exemple un téléviseur avec une console de jeux, un récepteur ou un ordinateur. L'image et le son sont transmis par un seul câble, ce qui assure un câblage bien rangé.\n\nPoints forts :\n• Connecteur HDMI aux deux extrémités\n• Transmission de l'image et du son par un câble\n• Adapté aux appareils dotés d'un port HDMI, comme téléviseur, console et ordinateur`,
    es: `Con este cable HDMI conecta dispositivos con puerto HDMI, por ejemplo un televisor con una consola de juegos, un receptor o un ordenador. La imagen y el sonido se transmiten por un solo cable, lo que garantiza un cableado ordenado.\n\nDestacados:\n• Conector HDMI en ambos extremos\n• Transmisión de imagen y sonido por un cable\n• Adecuado para dispositivos con puerto HDMI, como televisor, consola y ordenador`,
  },
  p33: {
    en: `This power bank supplies your mobile devices with additional energy on the go. It is a practical reserve for travel, the commute or long days away from home when no socket is nearby.\n\nHighlights:\n• Mobile energy reserve for on the go\n• For travel, commuting and long days away from home\n• Practical addition to your daily equipment`,
    fr: `Cette batterie externe fournit à vos appareils mobiles une énergie supplémentaire en déplacement. C'est une réserve pratique pour les voyages, les trajets domicile-travail ou les longues journées hors de chez soi lorsqu'aucune prise n'est à proximité.\n\nPoints forts :\n• Réserve d'énergie mobile pour les déplacements\n• Pour les voyages, les trajets quotidiens et les longues journées hors de chez soi\n• Complément pratique à votre équipement quotidien`,
    es: `Esta batería externa suministra energía adicional a sus dispositivos móviles fuera de casa. Es una reserva práctica para viajes, el trayecto al trabajo o días largos fuera de casa cuando no hay ningún enchufe cerca.\n\nDestacados:\n• Reserva de energía móvil para fuera de casa\n• Para viajes, desplazamientos diarios y días largos fuera\n• Complemento práctico de su equipamiento diario`,
  },
  p34: {
    en: `The HP Pavilion 15 is a notebook from HP's Pavilion series. It is suitable for daily tasks in work, study and leisure, from writing and researching to emails and web applications.\n\nHighlights:\n• Notebook from the HP Pavilion 15 series\n• For work, study and everyday use\n• For the desk and mobile use`,
    fr: `Le HP Pavilion 15 est un ordinateur portable de la série Pavilion de HP. Il convient aux tâches quotidiennes du travail, des études et des loisirs, de l'écriture et la recherche aux e-mails et applications web.\n\nPoints forts :\n• Ordinateur portable de la série HP Pavilion 15\n• Pour le travail, les études et le quotidien\n• Pour le bureau et l'usage mobile`,
    es: `El HP Pavilion 15 es un portátil de la serie Pavilion de HP. Es adecuado para las tareas diarias de trabajo, estudio y ocio, desde escribir e investigar hasta correos electrónicos y aplicaciones web.\n\nDestacados:\n• Portátil de la serie HP Pavilion 15\n• Para trabajo, estudio y día a día\n• Para el escritorio y el uso móvil`,
  },
  p35: {
    en: `This Bluetooth speaker from JBL plays music wirelessly via Bluetooth. Connect a compatible device and listen to your music, podcasts or audiobooks in everyday life without needing an audio cable.\n\nHighlights:\n• Wireless playback via Bluetooth\n• For music, podcasts and audiobooks\n• For everyday use`,
    fr: `Cette enceinte Bluetooth de JBL diffuse la musique sans fil par Bluetooth. Connectez un appareil compatible et écoutez votre musique, vos podcasts ou vos livres audio au quotidien sans câble audio.\n\nPoints forts :\n• Lecture sans fil par Bluetooth\n• Pour la musique, les podcasts et les livres audio\n• Pour un usage quotidien`,
    es: `Este altavoz Bluetooth de JBL reproduce música sin cables por Bluetooth. Conecte un dispositivo compatible y escuche su música, podcasts o audiolibros en el día a día sin necesidad de cable de audio.\n\nDestacados:\n• Reproducción inalámbrica por Bluetooth\n• Para música, podcasts y audiolibros\n• Para el uso diario`,
  },
  p36: {
    en: `This laptop stand raises your notebook on the desk, creating a more comfortable working position. At the same time, the work surface stays clearer because the device gets a fixed, raised place.\n\nHighlights:\n• Raised position for the notebook\n• For a tidy desk\n• Suitable for work and study at home and in the office`,
    fr: `Ce support pour ordinateur portable surélève votre portable sur le bureau et crée ainsi une position de travail plus confortable. En même temps, la surface de travail reste plus dégagée car l'appareil a une place fixe et surélevée.\n\nPoints forts :\n• Position surélevée pour l'ordinateur portable\n• Pour un bureau bien rangé\n• Adapté au travail et aux études à la maison et au bureau`,
    es: `Este soporte para portátil eleva su portátil sobre el escritorio, creando una posición de trabajo más cómoda. Al mismo tiempo, la superficie de trabajo queda más despejada porque el dispositivo tiene un lugar fijo y elevado.\n\nDestacados:\n• Posición elevada para el portátil\n• Para un escritorio ordenado\n• Adecuado para trabajar y estudiar en casa y en la oficina`,
  },
  p37: {
    en: `The Lenovo ThinkPad E14 is a notebook from Lenovo's ThinkPad series. It is designed for the working day in the office, in study and on the go, for example for documents, emails, research and web applications.\n\nHighlights:\n• Notebook from the Lenovo ThinkPad E14 series\n• For office, study and mobile working\n• For daily tasks on the computer`,
    fr: `Le Lenovo ThinkPad E14 est un ordinateur portable de la série ThinkPad de Lenovo. Il est conçu pour la journée de travail au bureau, dans les études et en déplacement, par exemple pour les documents, e-mails, recherches et applications web.\n\nPoints forts :\n• Ordinateur portable de la série Lenovo ThinkPad E14\n• Pour le bureau, les études et le travail mobile\n• Pour les tâches quotidiennes sur ordinateur`,
    es: `El Lenovo ThinkPad E14 es un portátil de la serie ThinkPad de Lenovo. Está pensado para la jornada laboral en la oficina, en el estudio y fuera de casa, por ejemplo para documentos, correos, investigación y aplicaciones web.\n\nDestacados:\n• Portátil de la serie Lenovo ThinkPad E14\n• Para oficina, estudio y trabajo móvil\n• Para las tareas diarias en el ordenador`,
  },
  p38: {
    en: `This LG television with OLED display and a 55-inch screen diagonal is made for the living room. The large picture area is suitable for films, series, sports broadcasts and games evenings with family and friends.\n\nHighlights:\n• OLED display\n• 55-inch screen diagonal\n• For films, series and sport in the living room`,
    fr: `Ce téléviseur LG avec écran OLED et diagonale de 55 pouces est conçu pour le salon. La grande surface d'image convient aux films, séries, retransmissions sportives et soirées jeux en famille et entre amis.\n\nPoints forts :\n• Écran OLED\n• Diagonale d'écran de 55 pouces\n• Pour les films, les séries et le sport dans le salon`,
    es: `Este televisor LG con pantalla OLED y diagonal de 55 pulgadas está hecho para el salón. La gran superficie de imagen es adecuada para películas, series, retransmisiones deportivas y veladas de juegos con familia y amigos.\n\nDestacados:\n• Pantalla OLED\n• Diagonal de pantalla de 55 pulgadas\n• Para películas, series y deporte en el salón`,
  },
  p39: {
    en: `The LG UltraGear is a gaming monitor from LG for your desk at home. It is designed for games and complements your gaming or work setup with its own picture area for games and applications.\n\nHighlights:\n• Gaming monitor from the LG UltraGear series\n• For the desk at home\n• For games and applications`,
    fr: `Le LG UltraGear est un moniteur de jeu de LG pour votre bureau à la maison. Il est conçu pour les jeux et complète votre installation de jeu ou de travail avec sa propre surface d'image pour jeux et applications.\n\nPoints forts :\n• Moniteur de jeu de la série LG UltraGear\n• Pour le bureau à la maison\n• Pour les jeux et les applications`,
    es: `El LG UltraGear es un monitor gaming de LG para su escritorio en casa. Está diseñado para juegos y complementa su puesto de juego o trabajo con su propia superficie de imagen para juegos y aplicaciones.\n\nDestacados:\n• Monitor gaming de la serie LG UltraGear\n• Para el escritorio en casa\n• Para juegos y aplicaciones`,
  },
  p40: {
    en: `The Apple MagSafe charger charges compatible devices wirelessly. The magnetic alignment helps position the device correctly on the charging surface so it simply needs to be placed on it to charge.\n\nHighlights:\n• Wireless charging\n• Magnetic alignment for the correct position\n• Accessory from Apple`,
    fr: `Le chargeur Apple MagSafe charge les appareils compatibles sans fil. L'alignement magnétique aide à positionner l'appareil correctement sur la surface de charge, de sorte qu'il suffit de le poser pour charger.\n\nPoints forts :\n• Charge sans fil\n• Alignement magnétique pour la bonne position\n• Accessoire d'Apple`,
    es: `El cargador Apple MagSafe carga dispositivos compatibles de forma inalámbrica. La alineación magnética ayuda a colocar el dispositivo correctamente sobre la superficie de carga, de modo que basta con apoyarlo para cargar.\n\nDestacados:\n• Carga inalámbrica\n• Alineación magnética para la posición correcta\n• Accesorio de Apple`,
  },
  p41: {
    en: `The Marshall Bluetooth speaker brings your music wirelessly into the room. The Bluetooth connection makes setup uncomplicated, entirely without cables between playback device and speaker.\n\n• Wireless playback via Bluetooth\n• For smartphone, tablet and other Bluetooth devices\n• Suitable for at home and on the go\n\nNote: please see the product image and the information in the shop for model and equipment.`,
    fr: `L'enceinte Bluetooth Marshall diffuse votre musique sans fil dans la pièce. La connexion Bluetooth rend l'installation simple, sans aucun câble entre l'appareil de lecture et l'enceinte.\n\n• Lecture sans fil par Bluetooth\n• Pour smartphone, tablette et autres appareils Bluetooth\n• Adaptée à la maison et aux déplacements\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour le modèle et l'équipement.`,
    es: `El altavoz Bluetooth de Marshall lleva su música sin cables a la habitación. La conexión Bluetooth hace la instalación sencilla, sin cables entre el dispositivo de reproducción y el altavoz.\n\n• Reproducción inalámbrica por Bluetooth\n• Para smartphone, tableta y otros dispositivos Bluetooth\n• Adecuado para casa y fuera\n\nNota: consulte la imagen del producto y la información de la tienda para el modelo y el equipamiento.`,
  },
  p42: {
    en: `This mechanical keyboard is designed for everyone who prefers noticeable feedback when typing. Mechanical switches give every keystroke a clear feel and are suitable for long texts as well as everyday computer use.\n\n• Mechanical switches with a tactile typing feel\n• For office, home office and gaming\n• As an accessory for your workplace\n\nNote: please see the product image and the information in the shop for layout, connection type and further equipment.`,
    fr: `Ce clavier mécanique est conçu pour tous ceux qui préfèrent un retour perceptible lors de la frappe. Les interrupteurs mécaniques donnent à chaque frappe une sensation claire et conviennent aux longs textes comme à l'usage quotidien de l'ordinateur.\n\n• Interrupteurs mécaniques avec sensation de frappe tactile\n• Pour le bureau, le télétravail et le jeu\n• Comme accessoire pour votre poste de travail\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour la disposition, le type de connexion et le reste de l'équipement.`,
    es: `Este teclado mecánico está pensado para quienes prefieren una respuesta perceptible al escribir. Los interruptores mecánicos dan a cada pulsación una sensación clara y son adecuados para textos largos y para el uso diario del ordenador.\n\n• Interruptores mecánicos con sensación de escritura táctil\n• Para oficina, teletrabajo y juegos\n• Como accesorio para su puesto de trabajo\n\nNota: consulte la imagen del producto y la información de la tienda para la distribución, el tipo de conexión y el resto del equipamiento.`,
  },
  p43: {
    en: `A mesh Wi-Fi system distributes your Wi-Fi over several access points in the home. This also supplies rooms far from the router, and your devices switch to the nearest access point as you move through the flat.\n\n• Wi-Fi coverage via several access points\n• For flat and house\n• For smartphones, tablets, computers and smart home devices\n\nNote: please see the product image and the information in the shop for the number of devices in the set and further equipment.`,
    fr: `Un système Wi-Fi maillé répartit votre Wi-Fi sur plusieurs points d'accès dans le logement. Les pièces éloignées du routeur sont ainsi aussi desservies, et vos appareils passent au point d'accès le plus proche lorsque vous vous déplacez dans l'appartement.\n\n• Couverture Wi-Fi via plusieurs points d'accès\n• Pour appartement et maison\n• Pour smartphones, tablettes, ordinateurs et appareils de maison connectée\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour le nombre d'appareils dans le lot et le reste de l'équipement.`,
    es: `Un sistema Wi-Fi mesh distribuye su Wi-Fi por varios puntos de acceso en el hogar. Así también se cubren habitaciones alejadas del router, y sus dispositivos cambian al punto de acceso más cercano al moverse por el piso.\n\n• Cobertura Wi-Fi mediante varios puntos de acceso\n• Para piso y casa\n• Para smartphones, tabletas, ordenadores y dispositivos de hogar inteligente\n\nNota: consulte la imagen del producto y la información de la tienda para el número de dispositivos del juego y el resto del equipamiento.`,
  },
  p44: {
    en: `The NAVEE XT5 Ultra is an electric scooter for mobility in everyday life and leisure. It is suitable for journeys in the city as well as trips where you want to be flexible and travel without a car.\n\n• Electric scooter from NAVEE\n• XT5 Ultra model designation\n• For city journeys and leisure rides\n\nImportant note: check the regulations that apply where you are before use in public spaces, for example on registration, insurance and permitted routes. Please see the product image and the information in the shop for equipment and performance details.`,
    fr: `La NAVEE XT5 Ultra est une trottinette électrique pour la mobilité au quotidien et pendant les loisirs. Elle convient aux trajets en ville comme aux excursions où vous souhaitez être flexible et vous déplacer sans voiture.\n\n• Trottinette électrique de NAVEE\n• Désignation de modèle XT5 Ultra\n• Pour les trajets en ville et les sorties de loisirs\n\nRemarque importante : vérifiez avant l'utilisation dans l'espace public les règles applicables chez vous, par exemple sur l'immatriculation, l'assurance et les voies autorisées. Veuillez consulter l'image du produit et les informations de la boutique pour l'équipement et les performances.`,
    es: `El NAVEE XT5 Ultra es un patinete eléctrico para la movilidad en el día a día y el ocio. Es adecuado para trayectos por la ciudad y excursiones en las que quiera ser flexible y moverse sin coche.\n\n• Patinete eléctrico de NAVEE\n• Denominación de modelo XT5 Ultra\n• Para trayectos urbanos y salidas de ocio\n\nNota importante: compruebe antes de usarlo en espacios públicos la normativa aplicable en su zona, por ejemplo sobre matriculación, seguro y vías permitidas. Consulte la imagen del producto y la información de la tienda para equipamiento y prestaciones.`,
  },
  p45: {
    en: `The electric toothbrush from Oral-B is designed for daily dental care. It supports you in cleaning your teeth and can be firmly integrated into your morning and evening routine.\n\n• Electric toothbrush from Oral-B\n• For daily dental care\n• For use at home\n\nNote: please see the product image and the information in the shop for model, included brush heads and further equipment.`,
    fr: `La brosse à dents électrique d'Oral-B est conçue pour les soins dentaires quotidiens. Elle vous aide à nettoyer vos dents et peut s'intégrer durablement à votre routine du matin et du soir.\n\n• Brosse à dents électrique d'Oral-B\n• Pour les soins dentaires quotidiens\n• Pour une utilisation à la maison\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour le modèle, les têtes de brosse fournies et le reste de l'équipement.`,
    es: `El cepillo de dientes eléctrico de Oral-B está pensado para el cuidado dental diario. Le ayuda a limpiar sus dientes y puede integrarse de forma fija en su rutina de mañana y noche.\n\n• Cepillo de dientes eléctrico de Oral-B\n• Para el cuidado dental diario\n• Para uso en casa\n\nNota: consulte la imagen del producto y la información de la tienda para el modelo, los cabezales incluidos y el resto del equipamiento.`,
  },
  p46: {
    en: `With the Philips hair clipper, you cut and trim your hair comfortably at home. The device is suitable for regular care and helps keep your hairstyle in shape between visits to the hairdresser.\n\n• Hair clipper from Philips\n• For cutting and trimming hair\n• For care at home\n\nNote: please see the product image and the information in the shop for model, attachments and further equipment.`,
    fr: `Avec la tondeuse à cheveux Philips, vous coupez et taillez vos cheveux confortablement à la maison. L'appareil convient à l'entretien régulier et aide à garder votre coiffure en forme entre les visites chez le coiffeur.\n\n• Tondeuse à cheveux de Philips\n• Pour couper et tailler les cheveux\n• Pour l'entretien à la maison\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour le modèle, les accessoires et le reste de l'équipement.`,
    es: `Con el cortapelos Philips corta y recorta su pelo cómodamente en casa. El dispositivo es adecuado para el cuidado regular y ayuda a mantener su peinado en forma entre visitas a la peluquería.\n\n• Cortapelos de Philips\n• Para cortar y recortar el pelo\n• Para el cuidado en casa\n\nNota: consulte la imagen del producto y la información de la tienda para el modelo, los accesorios y el resto del equipamiento.`,
  },
  p47: {
    en: `The Philips OneBlade is a hybrid device for facial care. It was developed for trimming, edging and shaving, so you only need one device for these steps.\n\n• Trimming, edging and shaving with one device\n• For daily facial care\n• From Philips\n\nNote: please see the product image and the information in the shop for the exact version and scope of delivery.`,
    fr: `Le Philips OneBlade est un appareil hybride pour les soins du visage. Il a été développé pour tailler, dessiner les contours et raser, de sorte qu'un seul appareil suffit pour ces étapes.\n\n• Tailler, dessiner les contours et raser avec un seul appareil\n• Pour les soins quotidiens du visage\n• De Philips\n\nRemarque : veuillez consulter l'image du produit et les informations de la boutique pour la version exacte et le contenu de la livraison.`,
    es: `El Philips OneBlade es un dispositivo híbrido para el cuidado facial. Fue desarrollado para recortar, perfilar y afeitar, de modo que solo necesita un dispositivo para estos pasos.\n\n• Recortar, perfilar y afeitar con un solo dispositivo\n• Para el cuidado facial diario\n• De Philips\n\nNota: consulte la imagen del producto y la información de la tienda para la versión exacta y el contenido del suministro.`,
  },
  p48: {
    en: `This phone case protects your smartphone in daily use. It encloses the housing and helps reduce scratches and the consequences of small impacts, for example in a bag or on the desk.\n\n• Protection for the smartphone housing\n• For everyday life at home and on the go\n• As an accessory for your smartphone\n\nImportant note: check before buying whether the case fits your exact smartphone model. Please see the product image and the information in the shop for model, material and colour details.`,
    fr: `Cette coque de téléphone protège votre smartphone dans l'usage quotidien. Elle entoure le boîtier et aide à réduire les rayures et les conséquences de petits chocs, par exemple dans un sac ou sur le bureau.\n\n• Protection pour le boîtier du smartphone\n• Pour le quotidien à la maison et en déplacement\n• Comme accessoire pour votre smartphone\n\nRemarque importante : vérifiez avant l'achat si la coque convient à votre modèle exact de smartphone. Veuillez consulter l'image du produit et les informations de la boutique pour le modèle, le matériau et la couleur.`,
    es: `Esta funda protege su smartphone en el uso diario. Envuelve la carcasa y ayuda a reducir arañazos y las consecuencias de pequeños impactos, por ejemplo en un bolso o sobre el escritorio.\n\n• Protección para la carcasa del smartphone\n• Para el día a día en casa y fuera\n• Como accesorio para su smartphone\n\nNota importante: compruebe antes de comprar si la funda se ajusta a su modelo exacto de smartphone. Consulte la imagen del producto y la información de la tienda para modelo, material y color.`,
  },
  p49: {
    en: `This e-scooter carries the designation Premium Long Range and is designed for longer journeys, for example the commute or trips. It offers a flexible way to travel in the city and beyond without a car.\n\n• Electric scooter for everyday life and leisure\n• Premium Long Range designation\n• Designed for longer journeys\n\nImportant note: check the regulations that apply where you are before use in public spaces, for example on registration, insurance and permitted routes. Please see the product image and the information in the shop for range, equipment and performance details.`,
    fr: `Cette trottinette électrique porte la désignation Premium Long Range et est conçue pour des trajets plus longs, par exemple le trajet domicile-travail ou des excursions. Elle offre une façon flexible de se déplacer en ville et au-delà sans voiture.\n\n• Trottinette électrique pour le quotidien et les loisirs\n• Désignation Premium Long Range\n• Conçue pour des trajets plus longs\n\nRemarque importante : vérifiez avant l'utilisation dans l'espace public les règles applicables chez vous, par exemple sur l'immatriculation, l'assurance et les voies autorisées. Veuillez consulter l'image du produit et les informations de la boutique pour l'autonomie, l'équipement et les performances.`,
    es: `Este patinete eléctrico lleva la denominación Premium Long Range y está pensado para trayectos más largos, por ejemplo el trayecto al trabajo o excursiones. Ofrece una forma flexible de moverse por la ciudad y más allá sin coche.\n\n• Patinete eléctrico para el día a día y el ocio\n• Denominación Premium Long Range\n• Diseñado para trayectos más largos\n\nNota importante: compruebe antes de usarlo en espacios públicos la normativa aplicable en su zona, por ejemplo sobre matriculación, seguro y vías permitidas. Consulte la imagen del producto y la información de la tienda para autonomía, equipamiento y prestaciones.`,
  },
  p50: {
    en: `This replacement battery is intended for an e-scooter and can replace an existing battery, for example if it no longer works as usual. This lets you keep using the scooter without buying a completely new vehicle.\n\n• Replacement battery for an e-scooter\n• For exchanging the existing battery\n• For continued use of your scooter\n\nImportant note: batteries are model-dependent. Be sure to check before buying whether this battery fits your exact scooter model, voltage and connections. Please see the product image and the information in the shop for capacity and version details.`,
    fr: `Cette batterie de remplacement est prévue pour une trottinette électrique et peut remplacer une batterie existante, par exemple si elle ne fonctionne plus comme d'habitude. Vous pouvez ainsi continuer à utiliser la trottinette sans acheter un véhicule entièrement nouveau.\n\n• Batterie de remplacement pour trottinette électrique\n• Pour échanger la batterie existante\n• Pour continuer à utiliser votre trottinette\n\nRemarque importante : les batteries dépendent du modèle. Vérifiez impérativement avant l'achat si cette batterie convient à votre modèle exact de trottinette, à la tension et aux connecteurs. Veuillez consulter l'image du produit et les informations de la boutique pour la capacité et la version.`,
    es: `Esta batería de repuesto está prevista para un patinete eléctrico y puede sustituir una batería existente, por ejemplo si ya no funciona como de costumbre. Así puede seguir usando el patinete sin comprar un vehículo completamente nuevo.\n\n• Batería de repuesto para patinete eléctrico\n• Para sustituir la batería existente\n• Para seguir usando su patinete\n\nNota importante: las baterías dependen del modelo. Compruebe sin falta antes de comprar si esta batería se ajusta a su modelo exacto de patinete, al voltaje y a las conexiones. Consulte la imagen del producto y la información de la tienda para capacidad y versión.`,
  },
  p51: {
    en: `The Ring Video Doorbell brings a camera to your front door and connects the doorbell with your smartphone. This lets you keep an eye on the entrance area and react to visitors even when you are not at the door.\n\n• Video doorbell with camera\n• See visitors and talk to them\n• For the entrance area at home\n\nNote: the exact model generation is not stated in the product name. Please check before buying which version and power supply are needed for your connection.`,
    fr: `La Ring Video Doorbell apporte une caméra à votre porte d'entrée et relie la sonnette à votre smartphone. Vous gardez ainsi un œil sur l'entrée et pouvez réagir aux visiteurs même lorsque vous n'êtes pas à la porte.\n\n• Sonnette vidéo avec caméra\n• Voir les visiteurs et leur parler\n• Pour l'entrée du logement\n\nRemarque : la génération exacte du modèle n'est pas indiquée dans le nom du produit. Veuillez vérifier avant l'achat quelle version et quelle alimentation sont nécessaires pour votre raccordement.`,
    es: `El Ring Video Doorbell lleva una cámara a su puerta de entrada y conecta el timbre con su smartphone. Así mantiene vigilada la zona de entrada y puede reaccionar ante las visitas aunque no esté en la puerta.\n\n• Timbre con vídeo y cámara\n• Ver a las visitas y hablar con ellas\n• Para la zona de entrada en casa\n\nNota: la generación exacta del modelo no se indica en el nombre del producto. Compruebe antes de comprar qué versión y alimentación necesita su conexión.`,
  },
  p52: {
    en: `With its 55-inch screen diagonal, this Samsung QLED TV offers a large picture area for the living room. QLED technology stands for colourful picture display for films, series and live sport.\n\n• 55-inch screen diagonal\n• QLED display technology\n• Television from Samsung\n\nNote: the exact model designation is not stated in the product name. Resolution, connections and smart TV functions depend on the respective model.`,
    fr: `Avec sa diagonale d'écran de 55 pouces, ce téléviseur Samsung QLED offre une grande surface d'image pour le salon. La technologie QLED est synonyme d'image riche en couleurs pour les films, les séries et le sport en direct.\n\n• Diagonale d'écran de 55 pouces\n• Technologie d'affichage QLED\n• Téléviseur de Samsung\n\nRemarque : la désignation exacte du modèle n'est pas indiquée dans le nom du produit. La résolution, les connecteurs et les fonctions Smart TV dépendent du modèle respectif.`,
    es: `Con su diagonal de pantalla de 55 pulgadas, este televisor Samsung QLED ofrece una gran superficie de imagen para el salón. La tecnología QLED representa una imagen rica en colores para películas, series y deporte en directo.\n\n• Diagonal de pantalla de 55 pulgadas\n• Tecnología de pantalla QLED\n• Televisor de Samsung\n\nNota: la denominación exacta del modelo no se indica en el nombre del producto. La resolución, las conexiones y las funciones Smart TV dependen del modelo respectivo.`,
  },
  p53: {
    en: `The Samsung Freestyle Projector is designed for everyone who does not want to be tied to a fixed television spot. Thanks to its compact design, the projector can be positioned flexibly in the room and aimed at a suitable projection surface.\n\n• Compact projector from Samsung\n• Can be set up flexibly\n• For films, series and presentations on a large area\n\nNote: the exact model generation is not stated in the product name. Resolution, brightness and connections depend on the respective version.`,
    fr: `Le Samsung Freestyle Projector est conçu pour tous ceux qui ne veulent pas être liés à un emplacement fixe de téléviseur. Grâce à son format compact, le vidéoprojecteur peut être placé de façon flexible dans la pièce et orienté vers une surface de projection adaptée.\n\n• Vidéoprojecteur compact de Samsung\n• Installation flexible\n• Pour films, séries et présentations en grand format\n\nRemarque : la génération exacte du modèle n'est pas indiquée dans le nom du produit. La résolution, la luminosité et les connecteurs dépendent de la version respective.`,
    es: `El Samsung Freestyle Projector está pensado para quienes no quieren depender de un lugar fijo para el televisor. Gracias a su diseño compacto, el proyector puede colocarse con flexibilidad en la habitación y orientarse hacia una superficie de proyección adecuada.\n\n• Proyector compacto de Samsung\n• Colocación flexible\n• Para películas, series y presentaciones en gran formato\n\nNota: la generación exacta del modelo no se indica en el nombre del producto. La resolución, el brillo y las conexiones dependen de la versión respectiva.`,
  },
  p54: {
    en: `The Samsung Galaxy A56 is aimed at everyone looking for a large, smooth display and a versatile camera in a smartphone. The 6.7-inch Super AMOLED display with 120 Hz ensures a calm presentation when scrolling, streaming and gaming.\n\n• 6.7-inch Super AMOLED display with 120 Hz\n• 50-megapixel main camera with optical image stabilisation\n• 5,000 mAh battery\n• Protection against dust and water to IP67\n\nThe Exynos 1580 processor provides the performance for apps, communication and media in daily use.`,
    fr: `Le Samsung Galaxy A56 s'adresse à tous ceux qui cherchent un grand écran fluide et un appareil photo polyvalent dans un smartphone. L'écran Super AMOLED de 6,7 pouces avec 120 Hz assure un affichage calme lors du défilement, du streaming et du jeu.\n\n• Écran Super AMOLED de 6,7 pouces avec 120 Hz\n• Appareil photo principal de 50 mégapixels avec stabilisation optique de l'image\n• Batterie de 5 000 mAh\n• Protection contre la poussière et l'eau selon IP67\n\nLe processeur Exynos 1580 fournit la puissance pour les applications, la communication et les médias au quotidien.`,
    es: `El Samsung Galaxy A56 está dirigido a quienes buscan una pantalla grande y fluida y una cámara versátil en un smartphone. La pantalla Super AMOLED de 6,7 pulgadas con 120 Hz garantiza una presentación tranquila al desplazarse, ver streaming y jugar.\n\n• Pantalla Super AMOLED de 6,7 pulgadas con 120 Hz\n• Cámara principal de 50 megapíxeles con estabilización óptica de imagen\n• Batería de 5.000 mAh\n• Protección contra polvo y agua según IP67\n\nEl procesador Exynos 1580 aporta el rendimiento para aplicaciones, comunicación y multimedia en el uso diario.`,
  },
  p55: {
    en: `The Samsung Galaxy Book belongs to Samsung's laptop series and is designed for tasks such as office work, learning, browsing and media playback. As a mobile work device, it can be used at home, in the office or on the go.\n\n• Laptop from Samsung\n• For work, study and everyday use\n• Mobile working in different places\n\nNote: the exact model designation is not stated in the product name. Display size, processor, RAM and storage space depend on the respective model.`,
    fr: `Le Samsung Galaxy Book appartient à la série d'ordinateurs portables de Samsung et est conçu pour des tâches comme le travail de bureau, l'apprentissage, la navigation et la lecture de médias. Comme appareil de travail mobile, il peut être utilisé à la maison, au bureau ou en déplacement.\n\n• Ordinateur portable de Samsung\n• Pour le travail, les études et le quotidien\n• Travail mobile en différents lieux\n\nRemarque : la désignation exacte du modèle n'est pas indiquée dans le nom du produit. La taille d'écran, le processeur, la mémoire vive et l'espace de stockage dépendent du modèle respectif.`,
    es: `El Samsung Galaxy Book pertenece a la serie de portátiles de Samsung y está pensado para tareas como trabajo de oficina, aprendizaje, navegación y reproducción multimedia. Como equipo de trabajo móvil puede usarse en casa, en la oficina o fuera.\n\n• Portátil de Samsung\n• Para trabajo, estudio y día a día\n• Trabajo móvil en distintos lugares\n\nNota: la denominación exacta del modelo no se indica en el nombre del producto. El tamaño de pantalla, el procesador, la RAM y el espacio de almacenamiento dependen del modelo respectivo.`,
  },
  p56: {
    en: `The Samsung Galaxy Buds are wireless earbuds without a cable between the two sides. They are suitable for music and podcasts in everyday life, during sport or on the way to work and can be stored safely in the matching case.\n\n• Wireless in-ear headphones\n• For music, podcasts and phone calls\n• With charging case for transport\n\nNote: the exact model designation is not stated in the product name. Battery life and additional functions such as noise cancellation depend on the respective model.`,
    fr: `Les Samsung Galaxy Buds sont des écouteurs sans fil, sans câble entre les deux côtés. Ils conviennent à la musique et aux podcasts au quotidien, pendant le sport ou sur le chemin du travail et se rangent en sécurité dans le boîtier correspondant.\n\n• Écouteurs intra-auriculaires sans fil\n• Pour la musique, les podcasts et les appels\n• Avec boîtier de charge pour le transport\n\nRemarque : la désignation exacte du modèle n'est pas indiquée dans le nom du produit. L'autonomie et les fonctions supplémentaires comme la réduction de bruit dépendent du modèle respectif.`,
    es: `Los Samsung Galaxy Buds son auriculares inalámbricos sin cable entre ambos lados. Son adecuados para música y podcasts en el día a día, durante el deporte o de camino al trabajo y se guardan con seguridad en el estuche correspondiente.\n\n• Auriculares intraurales inalámbricos\n• Para música, podcasts y llamadas\n• Con estuche de carga para el transporte\n\nNota: la denominación exacta del modelo no se indica en el nombre del producto. La duración de la batería y funciones adicionales como la cancelación de ruido dependen del modelo respectivo.`,
  },
  p57: {
    en: `The Samsung Galaxy S26 Ultra belongs to Samsung's Galaxy S series and carries the additional designation Ultra. As a smartphone, it covers the typical everyday tasks, from messages and phone calls to photos and videos to streaming and apps.\n\n• Smartphone from Samsung\n• Model from the Galaxy S series with the additional Ultra designation\n• For communication, camera and media\n\nNote: no verified manufacturer information is available here for this model. Display, camera, battery and other technical data are therefore deliberately not stated and should be checked against the official product data before buying.`,
    fr: `Le Samsung Galaxy S26 Ultra appartient à la série Galaxy S de Samsung et porte la désignation supplémentaire Ultra. En tant que smartphone, il couvre les tâches quotidiennes typiques, des messages et appels aux photos et vidéos, en passant par le streaming et les applications.\n\n• Smartphone de Samsung\n• Modèle de la série Galaxy S avec la désignation supplémentaire Ultra\n• Pour la communication, l'appareil photo et les médias\n\nRemarque : aucune information vérifiée du fabricant n'est disponible ici pour ce modèle. L'écran, l'appareil photo, la batterie et les autres données techniques ne sont donc délibérément pas indiqués et doivent être vérifiés à l'aide des données officielles du produit avant l'achat.`,
    es: `El Samsung Galaxy S26 Ultra pertenece a la serie Galaxy S de Samsung y lleva la denominación adicional Ultra. Como smartphone cubre las tareas típicas del día a día, desde mensajes y llamadas hasta fotos y vídeos, pasando por streaming y aplicaciones.\n\n• Smartphone de Samsung\n• Modelo de la serie Galaxy S con la denominación adicional Ultra\n• Para comunicación, cámara y multimedia\n\nNota: no hay información verificada del fabricante disponible aquí para este modelo. Por ello, la pantalla, la cámara, la batería y otros datos técnicos no se indican deliberadamente y deben comprobarse con los datos oficiales del producto antes de comprar.`,
  },
  p58: {
    en: `The Samsung Galaxy S26 belongs to Samsung's Galaxy S series. As a smartphone, it covers the typical everyday tasks, from messages and phone calls to photos and videos to streaming and apps.\n\n• Smartphone from Samsung\n• Model from the Galaxy S series\n• For communication, camera and media\n\nNote: no verified manufacturer information is available here for this model. Display, camera, battery and other technical data are therefore deliberately not stated and should be checked against the official product data before buying.`,
    fr: `Le Samsung Galaxy S26 appartient à la série Galaxy S de Samsung. En tant que smartphone, il couvre les tâches quotidiennes typiques, des messages et appels aux photos et vidéos, en passant par le streaming et les applications.\n\n• Smartphone de Samsung\n• Modèle de la série Galaxy S\n• Pour la communication, l'appareil photo et les médias\n\nRemarque : aucune information vérifiée du fabricant n'est disponible ici pour ce modèle. L'écran, l'appareil photo, la batterie et les autres données techniques ne sont donc délibérément pas indiqués et doivent être vérifiés à l'aide des données officielles du produit avant l'achat.`,
    es: `El Samsung Galaxy S26 pertenece a la serie Galaxy S de Samsung. Como smartphone cubre las tareas típicas del día a día, desde mensajes y llamadas hasta fotos y vídeos, pasando por streaming y aplicaciones.\n\n• Smartphone de Samsung\n• Modelo de la serie Galaxy S\n• Para comunicación, cámara y multimedia\n\nNota: no hay información verificada del fabricante disponible aquí para este modelo. Por ello, la pantalla, la cámara, la batería y otros datos técnicos no se indican deliberadamente y deben comprobarse con los datos oficiales del producto antes de comprar.`,
  },
  p59: {
    en: `The Samsung Galaxy Tab S10 is a tablet for everyone who wants a larger screen than on a smartphone without taking a laptop along. It is suitable for streaming, reading, learning and light office tasks on the go or at home.\n\n• Tablet from Samsung\n• For media, learning and mobile working\n• Larger picture area than a smartphone\n\nNote: the exact version is not stated in the product name. Display size, processor, storage and stylus support depend on the respective model.`,
    fr: `La Samsung Galaxy Tab S10 est une tablette pour tous ceux qui souhaitent un écran plus grand que sur un smartphone sans emporter un ordinateur portable. Elle convient au streaming, à la lecture, à l'apprentissage et aux tâches de bureau légères en déplacement ou à la maison.\n\n• Tablette de Samsung\n• Pour les médias, l'apprentissage et le travail mobile\n• Surface d'image plus grande qu'un smartphone\n\nRemarque : la version exacte n'est pas indiquée dans le nom du produit. La taille d'écran, le processeur, le stockage et la prise en charge du stylet dépendent du modèle respectif.`,
    es: `La Samsung Galaxy Tab S10 es una tableta para quienes quieren una pantalla más grande que la de un smartphone sin llevar un portátil. Es adecuada para streaming, lectura, aprendizaje y tareas ofimáticas ligeras fuera o en casa.\n\n• Tableta de Samsung\n• Para multimedia, aprendizaje y trabajo móvil\n• Superficie de imagen mayor que un smartphone\n\nNota: la versión exacta no se indica en el nombre del producto. El tamaño de pantalla, el procesador, el almacenamiento y la compatibilidad con lápiz dependen del modelo respectivo.`,
  },
  p60: {
    en: `An SD card offers additional storage space for devices with an SD card slot, for example cameras or other compatible electronics. Photos, videos and other files can be stored on the card and transferred between devices.\n\n• Memory card in SD format\n• For photos, videos and files\n• For devices with an SD card slot\n\nNote: storage capacity, speed class and manufacturer are not stated in the product name. Please check before buying which capacity and speed your device supports.`,
    fr: `Une carte SD offre un espace de stockage supplémentaire pour les appareils dotés d'un emplacement pour carte SD, par exemple des appareils photo ou d'autres appareils électroniques compatibles. Photos, vidéos et autres fichiers peuvent être stockés sur la carte et transférés entre appareils.\n\n• Carte mémoire au format SD\n• Pour photos, vidéos et fichiers\n• Pour les appareils dotés d'un emplacement pour carte SD\n\nRemarque : la capacité de stockage, la classe de vitesse et le fabricant ne sont pas indiqués dans le nom du produit. Veuillez vérifier avant l'achat quelle capacité et quelle vitesse votre appareil prend en charge.`,
    es: `Una tarjeta SD ofrece espacio de almacenamiento adicional para dispositivos con ranura para tarjeta SD, por ejemplo cámaras u otros aparatos electrónicos compatibles. En la tarjeta se pueden guardar fotos, vídeos y otros archivos y transferirlos entre dispositivos.\n\n• Tarjeta de memoria en formato SD\n• Para fotos, vídeos y archivos\n• Para dispositivos con ranura para tarjeta SD\n\nNota: la capacidad de almacenamiento, la clase de velocidad y el fabricante no se indican en el nombre del producto. Compruebe antes de comprar qué capacidad y velocidad admite su dispositivo.`,
  },
  p61: {
    en: `The Segway Ninebot KickScooter MAX G2 D is designed for journeys in the city and on longer routes. According to the manufacturer, the rear-wheel drive achieves a maximum power of 900 W, and the climbing ability is up to 22 percent.\n\n• Theoretical range up to 70 km, depending on riding style, load and route\n• Top speed up to 20 km/h\n• 10-inch tubeless, self-healing pneumatic tyres\n• Battery with 551 Wh\n\nPlease check the current regulations and traffic rules at your place of use before riding.`,
    fr: `La Segway Ninebot KickScooter MAX G2 D est conçue pour les trajets en ville et sur de plus longues distances. Selon le fabricant, la propulsion arrière atteint une puissance maximale de 900 W et la capacité de franchissement va jusqu'à 22 pour cent.\n\n• Autonomie théorique jusqu'à 70 km, selon le style de conduite, la charge et le trajet\n• Vitesse maximale jusqu'à 20 km/h\n• Pneus pneumatiques tubeless autoréparateurs de 10 pouces\n• Batterie de 551 Wh\n\nVeuillez vérifier avant utilisation les règles et le code de la route en vigueur sur votre lieu d'utilisation.`,
    es: `El Segway Ninebot KickScooter MAX G2 D está diseñado para trayectos por la ciudad y rutas más largas. Según el fabricante, la tracción trasera alcanza una potencia máxima de 900 W y la capacidad de subida es de hasta el 22 por ciento.\n\n• Autonomía teórica de hasta 70 km, según estilo de conducción, carga y ruta\n• Velocidad máxima de hasta 20 km/h\n• Neumáticos sin cámara autorreparables de 10 pulgadas\n• Batería de 551 Wh\n\nCompruebe antes de usarlo la normativa y las normas de tráfico vigentes en su lugar de uso.`,
  },
  p62: {
    en: `This smart bathroom scale supports you in keeping an eye on your body weight at home. It is designed for simple, regular use in the bathroom or bedroom.\n\n• Bathroom scale for home use\n• For regular weight checks\n• Household category\n\nPlease note the instructions on set-up and use in the enclosed manual.`,
    fr: `Ce pèse-personne connecté vous aide à garder un œil sur votre poids à la maison. Il est conçu pour une utilisation simple et régulière dans la salle de bain ou la chambre.\n\n• Pèse-personne pour usage domestique\n• Pour un contrôle régulier du poids\n• Catégorie maison\n\nVeuillez tenir compte des indications d'installation et d'utilisation du mode d'emploi fourni.`,
    es: `Esta báscula inteligente le ayuda a controlar su peso corporal en casa. Está pensada para un uso sencillo y regular en el baño o el dormitorio.\n\n• Báscula para uso doméstico\n• Para el control regular del peso\n• Categoría hogar\n\nTenga en cuenta las indicaciones de instalación y uso del manual adjunto.`,
  },
  p63: {
    en: `The Smart Door Lock is an electronic door lock for the home. It is aimed at everyone who wants to equip access to a door with a smart solution.\n\n• Electronic door lock\n• For use in the smart home\n• Check door type and installation dimensions before buying\n\nPlease check before ordering whether the lock fits your door and your existing locking system.`,
    fr: `La Smart Door Lock est une serrure de porte électronique pour le logement. Elle s'adresse à tous ceux qui souhaitent équiper l'accès à une porte d'une solution connectée.\n\n• Serrure de porte électronique\n• Pour une utilisation dans la maison connectée\n• Vérifier le type de porte et les dimensions d'installation avant l'achat\n\nVeuillez vérifier avant de commander si la serrure convient à votre porte et à votre système de fermeture existant.`,
    es: `La Smart Door Lock es una cerradura electrónica para el hogar. Está dirigida a quienes quieren equipar el acceso a una puerta con una solución inteligente.\n\n• Cerradura electrónica\n• Para uso en el hogar inteligente\n• Comprobar tipo de puerta y medidas de instalación antes de comprar\n\nCompruebe antes de pedir si la cerradura se ajusta a su puerta y a su sistema de cierre existente.`,
  },
  p64: {
    en: `This set contains smart LED bulbs for use in suitable lights in the living area. LED bulbs generate light with lower energy consumption than classic light bulbs.\n\n• LED bulbs in a set\n• For the smart home\n• Check fitting and dimensions before buying\n\nPlease compare fitting, size and the information for your light with the product data before ordering.`,
    fr: `Ce lot contient des ampoules LED connectées pour une utilisation dans des luminaires adaptés de l'espace de vie. Les ampoules LED produisent de la lumière avec une consommation d'énergie inférieure à celle des ampoules classiques.\n\n• Ampoules LED en lot\n• Pour la maison connectée\n• Vérifier le culot et les dimensions avant l'achat\n\nVeuillez comparer avant de commander le culot, la taille et les informations de votre luminaire avec les données du produit.`,
    es: `Este juego contiene bombillas LED inteligentes para usar en lámparas adecuadas de la zona de estar. Las bombillas LED generan luz con menor consumo de energía que las bombillas clásicas.\n\n• Bombillas LED en juego\n• Para el hogar inteligente\n• Comprobar casquillo y medidas antes de comprar\n\nCompare antes de pedir el casquillo, el tamaño y la información de su lámpara con los datos del producto.`,
  },
  p65: {
    en: `The Smart Plug is used between the wall socket and a connected device. This lets suitable electrical devices be integrated into a smart home.\n\n• Smart plug for home use\n• For suitable connected devices\n• Check maximum load capacity before use\n\nPlease note the permitted load and the instructions in the manual before connecting a device.`,
    fr: `La Smart Plug s'utilise entre la prise murale et un appareil raccordé. Les appareils électriques adaptés peuvent ainsi être intégrés à une maison connectée.\n\n• Prise connectée pour usage domestique\n• Pour les appareils raccordés adaptés\n• Vérifier la charge maximale avant utilisation\n\nVeuillez tenir compte de la charge autorisée et des indications du mode d'emploi avant de raccorder un appareil.`,
    es: `El Smart Plug se usa entre la toma de pared y un dispositivo conectado. Así, los aparatos eléctricos adecuados pueden integrarse en un hogar inteligente.\n\n• Enchufe inteligente para uso doméstico\n• Para dispositivos conectados adecuados\n• Comprobar la carga máxima antes de usar\n\nTenga en cuenta la carga permitida y las indicaciones del manual antes de conectar un dispositivo.`,
  },
  p66: {
    en: `This Solar Panel Kit is designed as a set around solar panels for the smart home. Solar panels convert sunlight into electrical energy and can thus contribute to your own power supply.\n\n• Solar panel set\n• Electricity generation from sunlight\n• Check components and scope of delivery before buying\n\nPlease check the scope of delivery, installation location and local requirements for installation and connection before ordering.`,
    fr: `Ce Solar Panel Kit est conçu comme un kit autour de panneaux solaires pour la maison connectée. Les panneaux solaires convertissent la lumière du soleil en énergie électrique et peuvent ainsi contribuer à votre propre alimentation.\n\n• Kit de panneaux solaires\n• Production d'électricité à partir de la lumière du soleil\n• Vérifier les composants et le contenu de la livraison avant l'achat\n\nVeuillez vérifier avant de commander le contenu de la livraison, le lieu de montage et les exigences locales pour l'installation et le raccordement.`,
    es: `Este Solar Panel Kit está pensado como un kit en torno a paneles solares para el hogar inteligente. Los paneles solares convierten la luz solar en energía eléctrica y pueden contribuir así a su propio suministro.\n\n• Kit de paneles solares\n• Generación de electricidad a partir de la luz solar\n• Comprobar componentes y contenido del suministro antes de comprar\n\nCompruebe antes de pedir el contenido del suministro, el lugar de montaje y los requisitos locales de instalación y conexión.`,
  },
  p67: {
    en: `The Sony BRAVIA XR 65-inch A95L is an OLED television with a large screen diagonal for film, sport and games. The 4K resolution with 3840 x 2160 pixels ensures a detailed picture, and HDR formats such as Dolby Vision extend contrast and colour display with suitable content.\n\n• 65 inches, 164 cm screen diagonal\n• QD-OLED panel with 4K resolution\n• Google TV as the smart TV platform\n• Four HDMI ports, two of them HDMI 2.1\n\nVia Google TV, streaming services and content can be used bundled on the television.`,
    fr: `Le Sony BRAVIA XR A95L de 65 pouces est un téléviseur OLED avec une grande diagonale d'écran pour les films, le sport et les jeux. La résolution 4K de 3840 x 2160 pixels assure une image détaillée, et les formats HDR comme Dolby Vision étendent le contraste et l'affichage des couleurs avec des contenus adaptés.\n\n• 65 pouces, diagonale d'écran de 164 cm\n• Dalle QD-OLED avec résolution 4K\n• Google TV comme plateforme Smart TV\n• Quatre ports HDMI, dont deux HDMI 2.1\n\nVia Google TV, les services et contenus de streaming peuvent être utilisés de façon regroupée sur le téléviseur.`,
    es: `El Sony BRAVIA XR A95L de 65 pulgadas es un televisor OLED con gran diagonal de pantalla para cine, deporte y juegos. La resolución 4K de 3840 x 2160 píxeles garantiza una imagen detallada, y formatos HDR como Dolby Vision amplían el contraste y la representación del color con contenidos adecuados.\n\n• 65 pulgadas, diagonal de pantalla de 164 cm\n• Panel QD-OLED con resolución 4K\n• Google TV como plataforma Smart TV\n• Cuatro puertos HDMI, dos de ellos HDMI 2.1\n\nMediante Google TV, los servicios y contenidos de streaming pueden usarse agrupados en el televisor.`,
  },
  p68: {
    en: `These Sony headphones belong to the WH-1000XM series and are designed for listening to music, podcasts and other media. They are suitable for use at home and on the go.\n\n• Headphones from Sony\n• WH-1000XM model series\n• For music and media in everyday life\n\nPlease note that the exact generation of the WH-1000XM series is not stated in the product name.`,
    fr: `Ce casque Sony appartient à la série WH-1000XM et est conçu pour écouter de la musique, des podcasts et d'autres médias. Il convient à une utilisation à la maison et en déplacement.\n\n• Casque de Sony\n• Série WH-1000XM\n• Pour la musique et les médias au quotidien\n\nVeuillez noter que la génération exacte de la série WH-1000XM n'est pas indiquée dans le nom du produit.`,
    es: `Estos auriculares Sony pertenecen a la serie WH-1000XM y están pensados para escuchar música, podcasts y otros contenidos. Son adecuados para usar en casa y fuera.\n\n• Auriculares de Sony\n• Serie WH-1000XM\n• Para música y multimedia en el día a día\n\nTenga en cuenta que la generación exacta de la serie WH-1000XM no se indica en el nombre del producto.`,
  },
  p69: {
    en: `This soundbar with subwoofer is designed for sound playback on the television. While the soundbar provides the main sound, the subwoofer takes over the low frequencies and provides more foundation for film and music.\n\n• Soundbar for the television\n• Including subwoofer for the bass range\n• For film, series and music\n\nPlease check the placement space and the connections of your television before buying.`,
    fr: `Cette barre de son avec caisson de basses est conçue pour la restitution sonore du téléviseur. Tandis que la barre de son fournit le son principal, le caisson prend en charge les basses fréquences et apporte plus d'assise aux films et à la musique.\n\n• Barre de son pour le téléviseur\n• Caisson de basses inclus pour les graves\n• Pour les films, les séries et la musique\n\nVeuillez vérifier avant l'achat l'emplacement et les connecteurs de votre téléviseur.`,
    es: `Esta barra de sonido con subwoofer está pensada para la reproducción de sonido del televisor. Mientras la barra de sonido aporta el sonido principal, el subwoofer se encarga de las frecuencias bajas y da más base al cine y la música.\n\n• Barra de sonido para el televisor\n• Subwoofer incluido para los graves\n• Para cine, series y música\n\nCompruebe antes de comprar el espacio de colocación y las conexiones de su televisor.`,
  },
  p70: {
    en: `This tempered glass screen protector is applied to the screen surface of a suitable device. It forms an additional protective layer against scratches and everyday wear.\n\n• Tempered glass screen protector\n• Additional protective layer for the screen surface\n• Check the fit for your device before buying\n\nPlease compare the model and dimensions of your device with the fit information before ordering.`,
    fr: `Cette protection d'écran en verre trempé s'applique sur la surface d'écran d'un appareil adapté. Elle forme une couche de protection supplémentaire contre les rayures et l'usure quotidienne.\n\n• Protection d'écran en verre trempé\n• Couche de protection supplémentaire pour la surface de l'écran\n• Vérifier l'ajustement pour votre appareil avant l'achat\n\nVeuillez comparer avant de commander le modèle et les dimensions de votre appareil avec les informations d'ajustement.`,
    es: `Este protector de pantalla de cristal templado se aplica sobre la superficie de pantalla de un dispositivo adecuado. Forma una capa protectora adicional contra arañazos y el desgaste diario.\n\n• Protector de pantalla de cristal templado\n• Capa protectora adicional para la superficie de la pantalla\n• Comprobar el ajuste para su dispositivo antes de comprar\n\nCompare antes de pedir el modelo y las medidas de su dispositivo con la información de ajuste.`,
  },
  p71: {
    en: `The TP-Link Smart Security Camera helps you keep an eye on your home. As part of your smart home, it can be integrated into your existing home network.\n\n• Brand: TP-Link\n• Product type: smart security camera\n• Area of use: smart home\n\nPlease check before buying, based on the product details, whether the model and functions suit your intended use.`,
    fr: `La TP-Link Smart Security Camera vous aide à garder un œil sur votre logement. Dans le cadre de votre maison connectée, elle peut s'intégrer à votre réseau domestique existant.\n\n• Marque : TP-Link\n• Type de produit : caméra de sécurité connectée\n• Domaine d'utilisation : maison connectée\n\nVeuillez vérifier avant l'achat, à l'aide des détails du produit, si le modèle et les fonctions conviennent à votre usage prévu.`,
    es: `La TP-Link Smart Security Camera le ayuda a vigilar su hogar. Como parte de su hogar inteligente, puede integrarse en su red doméstica existente.\n\n• Marca: TP-Link\n• Tipo de producto: cámara de seguridad inteligente\n• Ámbito de uso: hogar inteligente\n\nCompruebe antes de comprar, según los detalles del producto, si el modelo y las funciones se ajustan a su uso previsto.`,
  },
  p72: {
    en: `This USB-C cable connects devices with a USB-C port and is part of the basic equipment for smartphone, tablet and laptop. It is suitable as a replacement cable or as an additional cable for another charging spot.\n\n• Connector: USB-C\n• Product type: cable\n• Category: accessories\n\nPlease note that charging power and data transfer also depend on the respective device and power supply.`,
    fr: `Ce câble USB-C relie les appareils dotés d'un port USB-C et fait partie de l'équipement de base pour smartphone, tablette et ordinateur portable. Il convient comme câble de remplacement ou câble supplémentaire pour un autre point de charge.\n\n• Connecteur : USB-C\n• Type de produit : câble\n• Catégorie : accessoires\n\nVeuillez noter que la puissance de charge et le transfert de données dépendent aussi de l'appareil et de l'alimentation respectifs.`,
    es: `Este cable USB-C conecta dispositivos con puerto USB-C y forma parte del equipamiento básico para smartphone, tableta y portátil. Es adecuado como cable de repuesto o como cable adicional para otro punto de carga.\n\n• Conector: USB-C\n• Tipo de producto: cable\n• Categoría: accesorios\n\nTenga en cuenta que la potencia de carga y la transferencia de datos también dependen del dispositivo y la fuente de alimentación respectivos.`,
  },
  p73: {
    en: `This USB-C laptop charger supplies laptops with a USB-C port with power. It is suitable as a replacement for a defective power supply or as a second charger so you do not constantly have to replug.\n\n• Connector: USB-C\n• Product type: laptop charger\n• Category: computers & laptops\n\nPlease check before buying what charging power your laptop needs and whether your device can be charged via USB-C.`,
    fr: `Ce chargeur USB-C pour ordinateur portable alimente les portables dotés d'un port USB-C. Il convient comme remplacement d'une alimentation défectueuse ou comme second chargeur pour ne pas avoir à rebrancher constamment.\n\n• Connecteur : USB-C\n• Type de produit : chargeur pour ordinateur portable\n• Catégorie : ordinateurs et portables\n\nVeuillez vérifier avant l'achat quelle puissance de charge votre portable nécessite et si votre appareil peut être chargé par USB-C.`,
    es: `Este cargador USB-C para portátil suministra energía a portátiles con puerto USB-C. Es adecuado como repuesto de una fuente de alimentación defectuosa o como segundo cargador para no tener que cambiar de enchufe constantemente.\n\n• Conector: USB-C\n• Tipo de producto: cargador para portátil\n• Categoría: ordenadores y portátiles\n\nCompruebe antes de comprar qué potencia de carga necesita su portátil y si su dispositivo puede cargarse por USB-C.`,
  },
  p74: {
    en: `With this USB-C to HDMI adapter, you transfer the picture from a device with a USB-C port to a screen with an HDMI input. This lets content be shown on a larger display, for example in the office, home office or at presentations.\n\n• Input: USB-C\n• Output: HDMI\n• Product type: adapter\n\nThe prerequisite is that your device's USB-C port can output a video signal. Please check this in your device information before buying.`,
    fr: `Avec cet adaptateur USB-C vers HDMI, vous transférez l'image d'un appareil doté d'un port USB-C vers un écran avec entrée HDMI. Les contenus peuvent ainsi être affichés sur un écran plus grand, par exemple au bureau, en télétravail ou lors de présentations.\n\n• Entrée : USB-C\n• Sortie : HDMI\n• Type de produit : adaptateur\n\nLa condition est que le port USB-C de votre appareil puisse émettre un signal vidéo. Veuillez vérifier cela dans les informations de votre appareil avant l'achat.`,
    es: `Con este adaptador de USB-C a HDMI transfiere la imagen de un dispositivo con puerto USB-C a una pantalla con entrada HDMI. Así los contenidos pueden mostrarse en una pantalla más grande, por ejemplo en la oficina, en teletrabajo o en presentaciones.\n\n• Entrada: USB-C\n• Salida: HDMI\n• Tipo de producto: adaptador\n\nEl requisito es que el puerto USB-C de su dispositivo pueda emitir una señal de vídeo. Compruebe esto en la información de su dispositivo antes de comprar.`,
  },
  p75: {
    en: `This USB flash drive offers mobile storage space for your files. Simply plug it into a USB port to store documents, presentations or photos and transfer them between devices.\n\n• Product type: USB flash drive\n• Use: storing and transferring files\n• Category: computers & laptops`,
    fr: `Cette clé USB offre un espace de stockage mobile pour vos fichiers. Branchez-la simplement sur un port USB pour stocker documents, présentations ou photos et les transférer entre appareils.\n\n• Type de produit : clé USB\n• Utilisation : stocker et transférer des fichiers\n• Catégorie : ordinateurs et portables`,
    es: `Esta memoria USB ofrece espacio de almacenamiento móvil para sus archivos. Solo hay que conectarla a un puerto USB para guardar documentos, presentaciones o fotos y transferirlos entre dispositivos.\n\n• Tipo de producto: memoria USB\n• Uso: guardar y transferir archivos\n• Categoría: ordenadores y portátiles`,
  },
  p76: {
    en: `This router supports the Wi-Fi 6 wireless standard and forms the centre of your home network. It connects your devices wirelessly to the internet and is suitable for household, home office and entertainment.\n\n• Wireless standard: Wi-Fi 6 (IEEE 802.11ax)\n• Product type: Wi-Fi router\n• Category: smart home\n\nPlease check before buying whether the router suits your internet connection.`,
    fr: `Ce routeur prend en charge la norme sans fil Wi-Fi 6 et constitue le centre de votre réseau domestique. Il connecte vos appareils sans fil à internet et convient au foyer, au télétravail et au divertissement.\n\n• Norme sans fil : Wi-Fi 6 (IEEE 802.11ax)\n• Type de produit : routeur Wi-Fi\n• Catégorie : maison connectée\n\nVeuillez vérifier avant l'achat si le routeur convient à votre connexion internet.`,
    es: `Este router admite el estándar inalámbrico Wi-Fi 6 y forma el centro de su red doméstica. Conecta sus dispositivos de forma inalámbrica a internet y es adecuado para el hogar, el teletrabajo y el entretenimiento.\n\n• Estándar inalámbrico: Wi-Fi 6 (IEEE 802.11ax)\n• Tipo de producto: router Wi-Fi\n• Categoría: hogar inteligente\n\nCompruebe antes de comprar si el router se ajusta a su conexión a internet.`,
  },
  p77: {
    en: `With this wireless charger, you charge compatible devices wirelessly, entirely without plugging a charging cable into the device. This is practical on the desk, by the bed or in the entrance area.\n\n• Product type: wireless charger\n• Category: accessories\n\nPlease check before buying whether your device supports wireless charging and is compatible with this charger.`,
    fr: `Avec ce chargeur sans fil, vous chargez les appareils compatibles sans fil, sans brancher de câble de charge sur l'appareil. C'est pratique sur le bureau, près du lit ou dans l'entrée.\n\n• Type de produit : chargeur sans fil\n• Catégorie : accessoires\n\nVeuillez vérifier avant l'achat si votre appareil prend en charge la charge sans fil et est compatible avec ce chargeur.`,
    es: `Con este cargador inalámbrico carga dispositivos compatibles sin cables, sin conectar ningún cable de carga al dispositivo. Es práctico en el escritorio, junto a la cama o en la entrada.\n\n• Tipo de producto: cargador inalámbrico\n• Categoría: accesorios\n\nCompruebe antes de comprar si su dispositivo admite carga inalámbrica y es compatible con este cargador.`,
  },
  p78: {
    en: `This wireless mouse controls your computer or laptop wirelessly and gives you more freedom of movement at the workplace. It is suitable for office, home office and everyday use at home.\n\n• Product type: wireless mouse\n• Category: accessories\n\nPlease check before buying, based on the product details, how the mouse connects to your device.`,
    fr: `Cette souris sans fil contrôle votre ordinateur ou portable sans fil et vous donne plus de liberté de mouvement au poste de travail. Elle convient au bureau, au télétravail et à l'usage quotidien à la maison.\n\n• Type de produit : souris sans fil\n• Catégorie : accessoires\n\nVeuillez vérifier avant l'achat, à l'aide des détails du produit, comment la souris se connecte à votre appareil.`,
    es: `Este ratón inalámbrico controla su ordenador o portátil sin cables y le da más libertad de movimiento en el puesto de trabajo. Es adecuado para oficina, teletrabajo y uso diario en casa.\n\n• Tipo de producto: ratón inalámbrico\n• Categoría: accesorios\n\nCompruebe antes de comprar, según los detalles del producto, cómo se conecta el ratón a su dispositivo.`,
  },
  p79: {
    en: `The XGIMI Horizon projector projects your content onto a large picture area and is suitable for films, series and presentations. This turns the living room into a home cinema and the meeting room into a presentation area.\n\n• Brand: XGIMI\n• Model series: Horizon\n• Product type: projector\n• Category: TV & projectors\n\nPlease see the product details for the exact technical data of the respective model version.`,
    fr: `Le vidéoprojecteur XGIMI Horizon projette vos contenus sur une grande surface d'image et convient aux films, séries et présentations. Le salon devient ainsi un home cinéma et la salle de réunion une surface de présentation.\n\n• Marque : XGIMI\n• Série : Horizon\n• Type de produit : vidéoprojecteur\n• Catégorie : TV et vidéoprojecteurs\n\nVeuillez consulter les détails du produit pour les données techniques exactes de la version respective du modèle.`,
    es: `El proyector XGIMI Horizon proyecta sus contenidos en una gran superficie de imagen y es adecuado para películas, series y presentaciones. Así el salón se convierte en cine en casa y la sala de reuniones en superficie de presentación.\n\n• Marca: XGIMI\n• Serie: Horizon\n• Tipo de producto: proyector\n• Categoría: TV y proyectores\n\nConsulte los detalles del producto para los datos técnicos exactos de la versión respectiva del modelo.`,
  },
  p80: {
    en: `The Xiaomi Electric Scooter is an electric scooter for mobility in everyday life, for example on the way to work, to the train or shopping. It can be parked in a space-saving way and is suitable for short to medium distances in the city.\n\n• Brand: Xiaomi\n• Product type: electric scooter\n• Category: e-mobility\n\nPlease find out about the regulations and registration requirements that apply where you are before use in public traffic.`,
    fr: `La Xiaomi Electric Scooter est une trottinette électrique pour la mobilité au quotidien, par exemple sur le chemin du travail, vers le train ou pour les courses. Elle se gare de façon peu encombrante et convient aux distances courtes à moyennes en ville.\n\n• Marque : Xiaomi\n• Type de produit : trottinette électrique\n• Catégorie : mobilité électrique\n\nVeuillez vous informer avant l'utilisation dans la circulation publique sur les règles et exigences d'immatriculation applicables chez vous.`,
    es: `El Xiaomi Electric Scooter es un patinete eléctrico para la movilidad en el día a día, por ejemplo de camino al trabajo, al tren o de compras. Se aparca ahorrando espacio y es adecuado para distancias cortas a medias en la ciudad.\n\n• Marca: Xiaomi\n• Tipo de producto: patinete eléctrico\n• Categoría: movilidad eléctrica\n\nInfórmese antes de usarlo en el tráfico público sobre la normativa y los requisitos de matriculación aplicables en su zona.`,
  },
  'bea-shiatsu-neck-massage-pillow': {
    en: `A cosy kneading pillow for slow evenings on the sofa. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-crystal-hair-remover': {
    en: `A smooth glass surface for gentle hair removal at home, no blades to change. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-multi-head-massage-gun': {
    en: `A compact massage gun with a wide multi-node head for a relaxing wind-down. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-wireless-neck-shoulder-massager': {
    en: `A wireless wrap-around massager for relaxed evenings at home. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-electric-heating-knee-wrap': {
    en: `A soft wrap that adds gentle warmth while you put your feet up. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-electric-head-massager': {
    en: `A small round massager for a calm, relaxing head massage at home. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-back-massage-cushion': {
    en: `A tall cushion that turns an armchair into a relaxing seat. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-lumbar-support-cushion-heat': {
    en: `A contoured cushion with gentle warmth for your desk chair or armchair. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-silicone-body-scrubber-set': {
    en: `Soft silicone bristles for a gentle, refreshing shower routine. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-microfiber-hair-drying-towel': {
    en: `A plush wrap that holds damp hair up while you get ready. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-moon-sun-bracelets': {
    en: `One of you is the moon, the other is the sun. Wear it that way. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-infinity-rose-dome': {
    en: `Fresh flowers fade in a week, but the occasion deserves longer. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-date-night-cards': {
    en: `Same sofa, same screens, same conversation every evening. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-mug-set-two': {
    en: `Two people, two favourite mugs, and neither one matches. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-touch-lamp-duo': {
    en: `One bedside lamp means one of you reads in the dark. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-couples-spa-set': {
    en: `A spa day for two is lovely, and rarely fits the diary. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-picnic-set-two': {
    en: `A picnic for two always ends with mismatched plates in a tote bag. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-matching-bracelets': {
    en: `You want a small matching gift, without anything engraved or overdone. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-throw-for-two': {
    en: `One throw blanket, two people, and someone always loses. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-couples-candle-duo': {
    en: `One candle by the bed is nice. A matching pair sets the evening. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-star-map-frame': {
    en: `A bare wall above the sofa, and nothing that means anything on it. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-wine-glass-pair': {
    en: `Two different glasses from two different sets, every single toast. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-breakfast-tray-two': {
    en: `Breakfast in bed usually means crumbs, spills and a wobbling plate. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-fondue-set-two': {
    en: `Dessert for two deserves better than a shared bar of chocolate. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-couples-journal': {
    en: `The good days blur together unless somebody writes them down. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-matching-pyjamas': {
    en: `Matching pyjamas sound like a joke, until the first cosy evening in. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-heart-mug-pair': {
    en: `Morning coffee tastes better when the mugs belong together. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-heart-pillowcase-pair': {
    en: `Plain white pillowcases say nothing about who sleeps there. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-matching-sweatshirts': {
    en: `Matching outfits usually shout. These ones whisper. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-blanket-for-two': {
    en: `A normal throw covers one person well and the second person badly. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-towel-pair-two': {
    en: `Two identical towels, and nobody remembers which one is whose. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-puzzle-heart-keychains': {
    en: `You each carry a house key. The keyrings may as well match. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-love-letter-blanket': {
    en: `A card gets read once. A blanket gets used every evening. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-apron-set-two': {
    en: `Cooking together is romantic until one apron has to do for two. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-romantic-breakfast-basket': {
    en: `Slow mornings for two, gathered into one woven basket. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sparkling-grape-chocolate-box': {
    en: `A celebration toast for two, with no alcohol involved. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-spa-pamper-basket': {
    en: `An evening in, set up like a small spa for two. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-movie-night-basket': {
    en: `Film night for two, with the snacks already sorted. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-coffee-lovers-basket': {
    en: `For the couple whose day starts with coffee, together. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sweet-treats-hamper': {
    en: `Hot chocolate, marshmallows and something sweet to share. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-picnic-hamper-two': {
    en: `A proper picnic for two, packed and ready to carry. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-anniversary-gift-box': {
    en: `Candles, chocolates and a frame for the photo that matters. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-spin-scrubber': {
    en: `Grout, tubs and tiles eat your whole Saturday. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-heatless-curls': {
    en: `Curls usually mean heat, time and a hot tool near your face. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sleep-mask': {
    en: `Street light and early sun cut your rest short. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-portable-blender': {
    en: `Smoothies need a kitchen, a counter and a sink full of parts. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sensor-lights': {
    en: `Cabinets, stairs and hallways go pitch black at night. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-led-mask': {
    en: `Your evening skincare routine feels rushed and forgettable. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sunrise-clock': {
    en: `A harsh alarm in a dark room is a rough way to start. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-power-bank': {
    en: `Your phone battery gives up halfway through the day. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-car-vacuum': {
    en: `Crumbs and grit hide in every seat gap. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pet-groom-kit': {
    en: `Loose pet hair ends up on clothes, sofas and floors. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-scalp-massager': {
    en: `Your head feels tense after a long day at a screen. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-packing-cubes': {
    en: `Your suitcase will not close and everything arrives creased. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-mini-projector': {
    en: `Movie night is squeezed onto a small laptop screen. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-galaxy-projector': {
    en: `Plain ceilings and harsh bedside lamps kill the evening mood. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pepper-grinder': {
    en: `Twisting a stiff grinder with wet or busy hands is a fight. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-shower-filter': {
    en: `Hard water leaves your shower feeling harsh and your glass spotty. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pet-rolling-toy': {
    en: `Your cat is bored and your ankles are the entertainment. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pet-hair-roller': {
    en: `Pet hair coats the sofa, bed and every dark jumper you own. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-solar-garden-lights': {
    en: `The garden path goes pitch black the moment the sun drops. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-ice-roller': {
    en: `Your morning skincare routine needs a cool, calm finishing step. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-vegetable-chopper': {
    en: `Chopping, slicing and grating by hand makes dinner prep take forever. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-milk-frother': {
    en: `Cafe-style foam at home usually means a big machine on the counter. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-storage-jars': {
    en: `Half-open packets spill, go stale and hide at the back of the cupboard. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-toiletry-bag': {
    en: `Hotel bathrooms have no counter space and your toiletries end up everywhere. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-neck-pillow': {
    en: `Flights and long train rides leave your neck stiff and sore. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-travel-adapter': {
    en: `Every country has a different socket and your chargers never fit. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-tire-inflator': {
    en: `A soft tyre on a Sunday morning means hunting for a petrol station pump. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-seat-organizer': {
    en: `Bottles, toys and tablets slide around the back seat on every trip. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-silk-pillowcase': {
    en: `Rough cotton pillowcases tug at hair and feel warm against your face. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-white-noise': {
    en: `Traffic, neighbours and thin walls keep breaking the quiet at night. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-wireless-charger': {
    en: `Phone, watch and earbuds each need their own cable by the bed. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-lint-remover': {
    en: `Bobbles and lint make favourite jumpers look old before their time. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-hot-air-styler': {
    en: `Dryer, curler, straightener and brushes take over the whole bathroom shelf. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-led-makeup-mirror': {
    en: `Dim bathroom light makes makeup a guessing game. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-makeup-brush-set': {
    en: `One tired brush cannot do foundation, blush, eyes and detail work. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-facial-cleansing-brush': {
    en: `Washing your face by hand never feels like a proper routine. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-gua-sha-set': {
    en: `Your evening routine has no slow, relaxing moment in it. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-electric-manicure-set': {
    en: `Salon manicures cost time and money every single week. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-makeup-brush-cleaner': {
    en: `Dirty makeup brushes pile up because washing them by hand is a chore. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-facial-steamer': {
    en: `Your skincare routine starts cold, rushed and forgettable. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-violet-crystal-twist-ring': {
    en: `A plain band is fine. A violet stone gets noticed. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-crystal-pendant-necklace': {
    en: `A bare neckline can make a good outfit feel unfinished. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pearl-drop-earrings': {
    en: `Stud earrings disappear. A pearl-look drop moves with you. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-gold-tone-crystal-bangle': {
    en: `A bare wrist next to a dressed-up outfit looks like an afterthought. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-midnight-blue-crystal-ring': {
    en: `Some evenings call for one deep blue stone and nothing else. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-crystal-tennis-bracelet': {
    en: `A classic line of crystals works with almost everything you own. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-heated-massage-mat': {
    en: `The sofa is comfortable, but it never quite helps you unwind. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-neck-massager': {
    en: `Long days at a desk leave your neck asking for a break. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-sleep-light-orb': {
    en: `A bright bedside lamp is the wrong light for the last hour of the day. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-electric-wine-opener': {
    en: `A stubborn cork can hold up dinner and break into the wine. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-levitating-speaker': {
    en: `Most speakers sit on a shelf and get ignored. This one floats. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-portable-espresso-maker': {
    en: `Good espresso usually means a cafe queue or a big machine. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-aurora-crystal-solitaire-necklace': {
    en: `One clear crystal, worn close, catches light with every move. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-pearl-look-drop-necklace': {
    en: `A plain chain is easy to forget. A pearl-look drop is not. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-heart-crystal-pendant-necklace': {
    en: `Some gifts should say it plainly, in crystal. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-circle-crystal-pendant-necklace': {
    en: `A full circle of crystals frames a neckline like nothing else. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-cross-crystal-pendant-necklace': {
    en: `A small cross, set with crystals, kept close every day. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-layered-gold-tone-chain-necklace': {
    en: `Layering three chains by hand takes patience. This one is ready. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-crystal-tennis-necklace': {
    en: `A full line of crystals turns a simple dress into an occasion. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
  'bea-gold-tone-charm-necklace': {
    en: `Three small charms carry more meaning than one big pendant. Price incl. VAT. Currently out of stock. Availability and delivery are confirmed before sale.`,
  },
};
