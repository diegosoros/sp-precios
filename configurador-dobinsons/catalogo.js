// Compatibilidad pieza → vehículo. SIN PRECIOS: este archivo es público; los precios se cargan en el navegador.
// Origen de cada dato:
//   D = publicado por Dobinsons para ese vehículo (páginas de dobinsons.com indexadas, dic-2026)
//   R = publicado por distribuidores de Dobinsons, no confirmado en dobinsons.com
//   L = según la descripción de la lista de precios, no confirmado en dobinsons.com
//   P = por confirmar (la compatibilidad o la posición es una inferencia)
// Pieza: [código, posición, alza mm | null, origen, nota]
// Posición: RD resorte del., AD amortiguador del., RT resorte/muelle tras., AT amortiguador tras., EX complemento.
// En amortiguadores, el alza sólo se indica cuando son exclusivos de una altura.
(function (root) {
  const B = 'https://dobinsons.com/';
  const CATALOGO = [
    { id: 'hilux-n80', marca: 'Toyota', modelo: 'Hilux Revo N80', anios: '2015–2025', url: B + 'toyota/toy-118/suspension',
      nota: 'No aplica a Hilux Rogue / GR Sport de vía ancha (2022+).', piezas: [
      ['C59-302', 'RD', 40, 'D', ''],
      ['C59-350', 'RD', 45, 'D', 'Hasta 60 kg de carga extra. Dobinsons lo publica también en el kit de 75 mm.'],
      ['C59-352', 'RD', 75, 'D', ''],
      ['GS59-228', 'AD', null, 'D', ''], ['IMS59-50220', 'AD', null, 'L', ''], ['MRA59-A220', 'AD', null, 'L', ''],
      ['IMS59-50700', 'AD', null, 'P', 'En dobinsons.com sólo se localizó para la versión 4x2.'],
      ['GS59-229', 'AT', null, 'D', ''], ['IMS59-50229', 'AT', null, 'D', ''], ['MRA59-A229', 'AT', null, 'D', ''],
      ['UB59-453-2K', 'EX', null, 'L', 'Cada kit trae 2 pernos en U; el vehículo lleva 2 kits.'], ['DD59-527K', 'EX', null, 'P', ''],
      ['QR59-552K', 'RT', 32, 'L', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.'],
      ['UB59-437K', 'EX', null, 'R', 'Para muelles Dobinsons de paquete grueso. La lista indica 2 pernos por kit; el vehículo lleva 4.']] },
    { id: 'hilux-n70', marca: 'Toyota', modelo: 'Hilux Vigo N70', anios: '2005–2015', url: B + 'toyota/toy-84/kits?id=20', piezas: [
      ['C59-302', 'RD', 50, 'D', ''], ['C59-352', 'RD', 75, 'D', ''],
      ['GS59-220', 'AD', null, 'D', 'Recorrido largo: Dobinsons pide bajar el diferencial.'], ['IMS59-50220', 'AD', null, 'L', 'Recorrido largo: Dobinsons pide bajar el diferencial.'], ['MRA59-A220', 'AD', null, 'L', ''],
      ['GS59-229', 'AT', null, 'L', ''], ['IMS59-50229', 'AT', null, 'L', ''], ['MRA59-A229', 'AT', null, 'L', ''],
      ['UCA59-003K', 'EX', null, 'L', ''], ['DD59-527K', 'EX', null, 'P', ''], ['UB59-453-2K', 'EX', null, 'L', 'Cada kit trae 2 pernos en U; el vehículo lleva 2 kits.'],
      ['GS59-649', 'AT', null, 'R', 'Opción confort.'],
      ['MRA59-A649', 'AT', null, 'R', 'Para 0 a 50 mm de alza.'],
      ['QR59-552K', 'RT', 32, 'L', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.'],
      ['UB59-437K', 'EX', null, 'R', 'Para muelles Dobinsons de paquete grueso. La lista indica 2 pernos por kit; el vehículo lleva 4.']] },
    { id: 'tacoma-3', marca: 'Toyota', modelo: 'Tacoma 3ª gen', anios: '2016–2023', url: B + 'toyota/toy-121/suspension', piezas: [
      ['C59-352', 'RD', 75, 'D', 'Dobinsons lo publica como 50 mm y como 75 mm según la página.'], ['C59-448', 'RD', 75, 'D', ''],
      ['GS59-220', 'AD', null, 'D', 'Recorrido largo: Dobinsons pide bajar el diferencial.'], ['IMS59-50220', 'AD', null, 'D', 'Recorrido largo: Dobinsons pide bajar el diferencial.'], ['MRA59-A220', 'AD', null, 'D', ''],
      ['L59-111-R', 'RT', 55, 'D', 'Trabajo pesado: 280 kg de carga constante.'],
      ['GS59-940', 'AT', null, 'D', ''], ['IMS59-50941', 'AT', 75, 'L', ''], ['MRA59-A940', 'AT', null, 'D', ''],
      ['DD59-527K', 'EX', null, 'P', ''], ['PB59-1101K', 'EX', null, 'L', ''],
      ['QR59-552K', 'RT', 32, 'R', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.'],
      ['UB59-437K', 'EX', null, 'R', 'Para muelles Dobinsons de paquete grueso. La lista indica 2 pernos por kit; el vehículo lleva 4.']] },
    { id: 'tacoma-2', marca: 'Toyota', modelo: 'Tacoma 2ª gen', anios: '2005–2015', url: B + 'toyota/toy-103/suspension', piezas: [
      ['C59-302', 'RD', 50, 'D', 'Publicado con 40 y 50 mm según la página.'], ['C59-352', 'RD', 75, 'L', ''], ['C59-448', 'RD', 75, 'P', 'La lista dice "Tacoma" sin generación.'],
      ['GS59-221', 'AD', null, 'D', ''], ['L59-111-R', 'RT', 55, 'D', 'Trabajo pesado: 280 kg de carga constante.'],
      ['GS59-940', 'AT', null, 'D', ''], ['MRA59-A940', 'AT', null, 'D', ''], ['MRA59-A941', 'AT', null, 'L', ''],
      ['UCA59-003K', 'EX', null, 'L', ''], ['DD59-527K', 'EX', null, 'P', ''],
      ['QR59-552K', 'RT', 32, 'R', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.'],
      ['UB59-437K', 'EX', null, 'R', 'Para muelles Dobinsons de paquete grueso. La lista indica 2 pernos por kit; el vehículo lleva 4.']] },
    { id: '4runner-5', marca: 'Toyota', modelo: '4Runner 5ª gen', anios: '2009–2024', url: B + 'toyota/toy-101/suspension', piezas: [
      ['C59-325', 'RT', 50, 'D', ''], ['C59-675V', 'RT', 60, 'D', 'Tasa variable, opción confort.'],
      ['IMS59-50574', 'AD', null, 'L', ''], ['MRA59-A574', 'AD', null, 'L', ''],
      ['GS59-705', 'AT', null, 'D', 'Dobinsons registra cambios en su disponibilidad.'], ['IMS59-50701', 'AT', null, 'D', '']] },
    { id: '4runner-4', marca: 'Toyota', modelo: '4Runner 4ª gen', anios: '2003–2009', url: B + 'toyota/toy-92/suspension', piezas: [
      ['C59-675V', 'RT', 75, 'D', 'Tasa variable.'], ['C59-325', 'RT', 50, 'L', ''],
      ['GS59-220', 'AD', null, 'L', ''], ['GS59-221', 'AD', null, 'L', ''],
      ['GS59-705', 'AT', null, 'L', ''], ['IMS59-50701', 'AT', null, 'D', '']] },
    { id: 'fj', marca: 'Toyota', modelo: 'FJ Cruiser', anios: '2006–2022', url: B + 'toyota/toy-94/suspension', piezas: [
      ['C59-350', 'RD', 60, 'D', '80–100 kg de carga extra.'], ['C59-325', 'RT', 60, 'D', ''],
      ['GS59-221', 'AD', null, 'D', 'Sólo 11/2006 a 11/2010; de 2011 en adelante lleva otro código.'], ['MRA59-A574', 'AD', null, 'L', ''],
      ['GS59-705', 'AT', null, 'L', ''], ['IMS59-50701', 'AT', null, 'L', '']] },
    { id: 'prado-150', marca: 'Toyota / Lexus', modelo: 'Prado 150 / GX 460', anios: '2009–2023', url: B + 'toyota/toy-130/suspension', piezas: [
      ['C59-352', 'RD', 75, 'D', 'Publicado para Prado 150.'], ['C59-325', 'RT', 50, 'D', 'Publicado para Prado 150.'],
      ['IMS59-50574', 'AD', null, 'D', ''], ['MRA59-A574', 'AD', null, 'L', ''],
      ['GS59-705', 'AT', null, 'L', ''], ['IMS59-50701', 'AT', null, 'L', '']] },
    { id: 'lc200', marca: 'Toyota', modelo: 'Land Cruiser 200', anios: '2007–2021', url: B + 'toyota/toy-97/suspension', piezas: [
      ['C59-568', 'RD', null, 'P', 'La lista dice "Land Cruiser" sin serie.'],
      ['C59-535', 'RT', 30, 'D', 'Es resorte trasero, aunque la lista diga "amortiguadores".'], ['GS59-682', 'AT', null, 'D', '']] },
    { id: 'sequoia', marca: 'Toyota', modelo: 'Sequoia XK80', anios: '2022+', url: B + 'toyota/toy-136/suspension', piezas: [
      ['C59-838', 'RD', 100, 'D', '50–100 kg. En TRD Pro levanta 25 mm menos.']] },
    { id: 'tundra-k70', marca: 'Toyota', modelo: 'Tundra K70', anios: '2022+', url: B + 'toyota/toy-135/suspension', piezas: [
      ['C59-841V', 'RT', null, 'L', '']] },
    { id: 'tundra-1', marca: 'Toyota', modelo: 'Tundra 1ª gen', anios: '2000–2006', url: B + 'toyota/toy-132/suspension', piezas: [
      ['C59-302', 'RD', null, 'D', ''], ['GS59-940', 'AT', null, 'L', ''],
      ['QR59-552K', 'RT', 32, 'R', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.']] },
    { id: 'tacoma-1', marca: 'Toyota', modelo: 'Tacoma 1ª gen', anios: '1998–2004', url: 'https://exitoffroad.com/product/dobinsons-rear-shocks-for-toyota-tacoma-1998-to-2004/', piezas: [
      ['GS59-649', 'AT', null, 'R', 'Opción confort.'],
      ['MRA59-A649', 'AT', null, 'R', 'Para 0 a 50 mm de alza.'],
      ['GS59-229', 'AT', null, 'L', ''], ['IMS59-50229', 'AT', null, 'L', ''],
      ['QR59-552K', 'RT', 32, 'R', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.']] },
    { id: 'lc70', marca: 'Toyota', modelo: 'Land Cruiser 70', anios: '1985–1999', url: B + 'toyota/toy-57/suspension', piezas: [
      ['GS59-649', 'AT', null, 'D', '']] },
    { id: 'explorer', marca: 'Ford', modelo: 'Explorer U502', anios: '2012–2019', url: B + 'shop/ford-66_front_coil-spring_c19-438-detail', piezas: [
      ['C19-438', 'RD', 50, 'D', '']] },
    { id: 'mondeo', marca: 'Ford', modelo: 'Mondeo', anios: '1995–1998', url: B + 'catalogues', piezas: [
      ['C19-211', 'RT', null, 'P', 'Vehículo según el catálogo de resortes; versión y posición por confirmar.']] },
    { id: 'pajero-v7', marca: 'Mitsubishi', modelo: 'Pajero / Montero V7', anios: '2000+', url: B + 'mitsubishi/mits-56/suspension', piezas: [
      ['C43-126', 'RD', 40, 'D', 'Hasta 100 kg de carga extra.']] },
    { id: 'ranger-px3', marca: 'Ford', modelo: 'Ranger PX3 / T7', anios: '06/2018–2022', url: B + 'ford/ford-67/suspension',
      nota: 'Versiones 4x4 con tope delantero montado en el amortiguador.', piezas: [
      ['C19-510', 'RD', 45, 'D', ''], ['C19-512', 'RD', 45, 'D', '40–70 kg de carga extra.'],
      ['GS19-094', 'AD', null, 'D', ''], ['MRA19-A094', 'AD', null, 'D', ''],
      ['L19-135-RP', 'RT', 60, 'D', 'Parabólico 3+1. Precio por par.'],
      ['GS19-081T', 'AT', null, 'D', ''], ['IMS19-50081T', 'AT', null, 'D', ''], ['MRA19-A081T', 'AT', null, 'D', ''],
      ['UCA19-004', 'EX', null, 'L', ''],
      ['C19-516', 'RD', 75, 'R', 'Sin carga extra. No es para Ranger de EUA.']] },
    { id: 'ranger-px1', marca: 'Ford', modelo: 'Ranger PX1–PX2 / T6', anios: '2011–06/2018', url: B + 'ford/ford-69/suspension',
      nota: 'Versiones con tope delantero montado en el chasis.', piezas: [
      ['C19-458', 'RD', 75, 'D', 'Sólo 4x4 motor 3.2 L. Para motor 2.2 L Dobinsons pide C19-442.'],
      ['C19-420', 'RD', 40, 'D', 'Publicado para 4x2 High-Rider.'], ['C19-422', 'RD', 40, 'D', 'Publicado para 4x2 High-Rider, 50–90 kg.'],
      ['GS19-092', 'AD', null, 'D', ''], ['IMS19-50092', 'AD', null, 'D', ''], ['MRA19-A092', 'AD', null, 'D', ''],
      ['L19-135-RP', 'RT', 60, 'D', 'Parabólico 3+1. Precio por par.'],
      ['GS19-081T', 'AT', null, 'D', ''], ['IMS19-50081T', 'AT', null, 'D', ''], ['MRA19-A081T', 'AT', null, 'D', ''],
      ['UCA19-004', 'EX', null, 'D', 'Dobinsons lo exige con más de 50 mm de alza.']] },
    { id: 'ranger-ng', marca: 'Ford', modelo: 'Ranger Next Gen', anios: '2022+', url: B + 'ford/ford-81/suspension', piezas: [
      ['C19-582', 'RD', 50, 'D', ''], ['C19-584', 'RD', 50, 'D', 'Más carga que C19-582.'], ['C19-592', 'RD', 50, 'D', 'Opción confort. En Everest levanta 75 mm.'],
      ['GS19-108', 'AD', null, 'D', ''], ['MRA19-A108', 'AD', null, 'D', ''],
      ['GS19-109', 'AT', null, 'D', ''], ['MRA19-A109', 'AT', null, 'L', ''],
      ['UCA19-224K', 'EX', null, 'D', 'Dobinsons lo marca sólo para modelos USA.'], ['WA19-594K', 'EX', null, 'P', ''], ['WA19-527K', 'EX', null, 'P', '']] },
    { id: 'raptor-ng', marca: 'Ford', modelo: 'Ranger Raptor Next Gen', anios: '2022+', url: B + 'ford/ford-86/suspension', piezas: [
      ['C19-527', 'RT', 15, 'D', 'OJO: la lista dice "delantero, Raptor 2018-2022"; Dobinsons lo publica como TRASERO 2022+.']] },
    { id: 'everest-1', marca: 'Ford', modelo: 'Everest UA', anios: '2012–06/2018', url: B + 'ford/ford-70/suspension', nota: 'Versiones con tope delantero en el chasis.', piezas: [
      ['C19-420', 'RD', 45, 'D', 'Motor 2.2 L.'], ['C19-422', 'RD', 45, 'D', 'Motores 2.2 y 3.2 L.'], ['IMS19-50092', 'AD', null, 'D', '']] },
    { id: 'everest-2', marca: 'Ford', modelo: 'Everest UA', anios: '06/2018–2022', url: B + 'ford/ford-71/kits/results,1-16', nota: 'Versiones con tope delantero montado en el amortiguador.', piezas: [
      ['GS19-094', 'AD', null, 'D', ''], ['MRA19-A094', 'AD', null, 'L', '']] },
    { id: 'bronco', marca: 'Ford', modelo: 'Bronco', anios: '2021+', url: B + 'ford/ford-80/suspension', nota: 'No aplica a Bronco Sport.', piezas: [
      ['C19-566', 'RD', null, 'D', '4 puertas 2.7 L.'], ['C19-565V', 'RT', null, 'D', '50–100 kg de carga constante.'],
      ['IMS19-50098', 'AD', null, 'L', ''], ['IMS19-50099', 'AT', null, 'D', '']] },
    { id: 'f150', marca: 'Ford', modelo: 'F-150', anios: '2014–2020', url: B + 'ford/ford-74/suspension', piezas: [
      ['GS19-042', 'AD', null, 'D', ''],
      ['C19-348', 'RD', 60, 'R', 'Motor V8 gasolina, carga original. Los años varían según el vendedor (2014-2018 o 2014-2022).']] },
    { id: 'f150-blindada', marca: 'Ford', modelo: 'F-150 blindada', anios: '2009–2014', url: 'https://www.dynamicdefensesolutions.com/Dobinson-armored-cars-suspension.pdf', nota: 'Sólo para vehículos blindados.', piezas: [
      ['C19-468', 'RD', null, 'R', 'Del catálogo Dobinsons de blindados: para 150–250 kg de blindaje.']] },
    { id: 'bt50', marca: 'Mazda', modelo: 'BT-50 UP/UR', anios: '2011–2020', url: B + 'mazda/maz-54/suspension', piezas: [
      ['C19-458', 'RD', 75, 'L', '0–50 kg.'], ['GS19-092', 'AD', null, 'D', ''], ['IMS19-50092', 'AD', null, 'L', ''],
      ['GS19-081T', 'AT', null, 'D', ''], ['IMS19-50081T', 'AT', null, 'D', ''], ['MRA19-A081T', 'AT', null, 'D', ''],
      ['UCA19-004', 'EX', null, 'L', '']] },
    { id: 'jeep-jl', marca: 'Jeep', modelo: 'Wrangler JL', anios: '2018+', url: B + 'jeep/jeep-67/suspension', piezas: [
      ['C29-212', 'RD', 50, 'D', ''], ['C29-214', 'RD', 50, 'D', '50–90 kg de carga extra.'], ['C29-213', 'RT', 50, 'D', ''],
      ['IMS29-60736', 'AD', null, 'L', ''], ['MRA29-A736', 'AD', null, 'L', ''],
      ['IMS29-60737', 'AT', null, 'D', ''], ['MRA29-A737', 'AT', null, 'D', ''],
      ['SE29-569', 'EX', null, 'D', 'Obligatorio con 75 mm de alza.']] },
    { id: 'jeep-jt', marca: 'Jeep', modelo: 'Gladiator JT', anios: '2018+', url: B + 'jeep/jeep-66/suspension',
      nota: 'Dobinsons advierte que ciertos resortes requieren retenes con IMS29-60743 y MRA29-A743.', piezas: [
      ['C29-234', 'RD', 50, 'D', '50–90 kg de carga extra.'], ['C29-228V', 'RD', 75, 'P', 'Vehículo confirmado; posición delantera inferida.'],
      ['C29-229V', 'RT', 50, 'D', '0–100 kg de carga constante.'],
      ['IMS29-60736', 'AD', null, 'D', ''], ['MRA29-A736', 'AD', null, 'P', 'La lista sólo menciona JL.'],
      ['IMS29-60743', 'AT', null, 'D', ''], ['MRA29-A743', 'AT', null, 'D', ''],
      ['SE29-568', 'EX', null, 'D', 'Obligatorio con 75 mm de alza.'], ['SE29-575', 'EX', null, 'L', ''], ['BS29-577', 'EX', null, 'D', 'Necesario con llantas de 35".']] },
    { id: 'jeep-jk-2p', marca: 'Jeep', modelo: 'Wrangler JK 2 puertas', anios: '2007–2018', url: B + 'jeep/jeep-65/suspension', piezas: [
      ['C29-166V', 'RD', 90, 'D', 'Extra suave. En 2 puertas sube 90 mm.'],
      ['C29-167V', 'RT', 90, 'D', 'Extra suave. En 2 puertas sube 90 mm.'],
      ['C29-179V', 'RT', 65, 'D', 'Extra suave. Con C29-166V sube menos atrás y la camioneta queda nivelada.'],
      ['GS29-718', 'AD', null, 'D', 'Para 90 a 110 mm; también 65 mm con resortes extra suaves.'],
      ['GS29-719', 'AT', null, 'D', 'Para 90 a 110 mm; también 65 mm con resortes extra suaves.']] },
    { id: 'jeep-jk-4p', marca: 'Jeep', modelo: 'Wrangler JK 4 puertas', anios: '2007–2018', url: B + 'jeep/jeep-65/suspension', piezas: [
      ['C29-166V', 'RD', 65, 'D', 'Extra suave. En 4 puertas sube 65 mm.'],
      ['C29-182V', 'RD', 110, 'D', 'Dobinsons indica que 100 mm o más es sólo para uso fuera de camino.'],
      ['C29-167V', 'RT', 65, 'D', 'Extra suave. En 4 puertas sube 65 mm.'],
      ['C29-181V', 'RT', 110, 'D', 'Dobinsons indica que 100 mm o más es sólo para uso fuera de camino.'],
      ['GS29-718', 'AD', null, 'D', 'Para 90 a 110 mm; también 65 mm con resortes extra suaves.'],
      ['GS29-719', 'AT', null, 'D', 'Para 90 a 110 mm; también 65 mm con resortes extra suaves.']] },
    { id: 'jeep-xj', marca: 'Jeep', modelo: 'Cherokee XJ', anios: '1984–2001', url: B + 'shop/jeep-51_front_shock-absorber_gs29-420-detail', piezas: [
      ['GS29-420', 'AD', null, 'D', ''],
      ['GS29-425S', 'AT', null, 'R', 'La guía 4x4 pide GS29-425 (sin S); un distribuidor publica la versión S para XJ.']] },
    { id: 'jeep-tj', marca: 'Jeep', modelo: 'Wrangler TJ', anios: '1996–2007', url: B + 'shop/jeep-60_front_coil-spring_c29-048-detail', piezas: [
      ['C29-048', 'RD', 75, 'D', ''], ['C29-049', 'RT', null, 'P', ''], ['GS29-420', 'AD', null, 'D', ''],
      ['GS29-425S', 'AT', null, 'R', 'En la guía 4x4 el GS29-425 (sin S) es trasero en Cherokee XJ. Falta ver la página de TJ.']] },
    { id: 'l200-mv', marca: 'Mitsubishi', modelo: 'L200 MV', anios: '2024+', url: B + 'mitsubishi/mits-68', piezas: [
      ['C43-330', 'RD', 75, 'D', ''],
      ['GS43-806', 'AD', null, 'D', ''], ['IMS43-50806', 'AD', null, 'L', ''], ['MRA43-A806', 'AD', null, 'D', ''],
      ['GS43-807', 'AT', null, 'L', ''], ['IMS43-50807', 'AT', null, 'D', ''], ['MRA43-A807', 'AT', null, 'L', '']] },
    { id: 'l200-mq', marca: 'Mitsubishi', modelo: 'L200 MQ / MR', anios: '2015–2023', url: B + 'mitsubishi/mits-66/suspension', piezas: [
      ['C43-314', 'RD', 30, 'D', 'Hasta 40 kg de carga extra.'], ['C43-316', 'RD', 30, 'D', '40–90 kg de carga extra.'], ['C43-204', 'RD', null, 'D', ''],
      ['GS43-800', 'AD', null, 'D', ''], ['IMS43-50800', 'AD', null, 'D', ''], ['MRA43-A800', 'AD', null, 'P', 'La lista sólo menciona 2006-2015.'],
      ['L43-162-R', 'RT', 30, 'D', '80 kg de carga constante.'], ['L43-163-R', 'RT', 30, 'D', 'Confort, carga mínima.'],
      ['IMS43-50801', 'AT', null, 'D', ''], ['MRA43-A801', 'AT', null, 'P', 'La lista sólo menciona 2006-2015.'],
      ['UB59-453-2K', 'EX', null, 'D', 'Cada kit trae 2 pernos en U; el vehículo lleva 2 kits. Aplica con L43-162-R.'],
      ['QR59-552K', 'RT', 32, 'L', 'Bloques de 1.25" que van bajo el muelle original; no incluye muelle.']] },
    { id: 'l200-ml', marca: 'Mitsubishi', modelo: 'L200 ML / MN', anios: '2006–2015', url: B + 'mitsubishi/mits-59/suspension', piezas: [
      ['GS43-800', 'AD', null, 'D', ''], ['IMS43-50800', 'AD', null, 'D', ''], ['MRA43-A800', 'AD', null, 'L', ''],
      ['IMS43-50801', 'AT', null, 'D', ''], ['MRA43-A801', 'AT', null, 'L', '']] },
    { id: 'montero-sport', marca: 'Mitsubishi', modelo: 'Montero Sport / Nativa QE', anios: '2016+', url: B + 'mitsubishi/mits-62/kits?id=414', piezas: [
      ['C43-316', 'RD', 35, 'D', ''], ['C43-204', 'RD', null, 'L', ''], ['GS43-800', 'AD', null, 'D', '']] },
    { id: 'np300', marca: 'Nissan', modelo: 'NP300 / Navara D23', anios: '2014+', url: B + 'nissan/niss-86/suspension', nota: 'Con suspensión trasera de resortes.', piezas: [
      ['C45-468', 'RD', 75, 'D', '0–50 kg de carga extra.'],
      ['GS45-642', 'AD', null, 'D', ''], ['IMS45-50648', 'AD', null, 'L', 'Recorrido largo.'],
      ['GS45-646', 'AT', null, 'D', ''], ['IMS45-50653', 'AT', null, 'L', ''],
      ['WA45-540K', 'EX', null, 'L', ''], ['WA45-541K', 'EX', null, 'L', ''], ['SE45-523K', 'EX', null, 'L', '']] },
    { id: 'jimny-3p', marca: 'Suzuki', modelo: 'Jimny 3 puertas', anios: '2018+', url: B + 'suzuki/suz-59/suspension', piezas: [
      ['C57-142', 'RD', 40, 'D', ''], ['C57-146', 'RD', 75, 'D', ''], ['C57-148', 'RD', 75, 'D', ''], ['C57-143', 'RT', 40, 'D', ''],
      ['GS57-617', 'AD', 40, 'L', ''], ['IMS57-50617', 'AD', 40, 'L', ''], ['IMS57-50613', 'AD', 75, 'D', 'Recorrido largo.'], ['MRA57-A617', 'AD', null, 'P', ''],
      ['GS57-618', 'AT', 40, 'L', ''], ['IMS57-50618', 'AT', 40, 'L', ''], ['IMS57-50614', 'AT', 75, 'D', 'Recorrido largo.'],
      ['PR57-1426', 'EX', null, 'L', ''], ['WA57-580', 'EX', null, 'P', ''], ['WA57-596K', 'EX', null, 'P', '']] },
    { id: 'jimny-5p', marca: 'Suzuki', modelo: 'Jimny 5 puertas', anios: '2023+', url: B + 'suzuki/suz-61/suspension/results,1-16', piezas: [
      ['C57-170', 'RD', 40, 'P', 'Vehículo confirmado; posición delantera inferida.'], ['C57-172', 'RD', 40, 'P', '40–70 kg. Vehículo confirmado; posición delantera inferida.'],
      ['C57-174', 'RD', 75, 'D', ''], ['C57-171', 'RT', 40, 'P', 'Hasta 60 kg constantes. Vehículo confirmado; posición trasera inferida.'],
      ['GS57-617', 'AD', 40, 'P', ''], ['IMS57-50617', 'AD', 40, 'P', ''], ['IMS57-50613', 'AD', 75, 'D', 'Recorrido largo.'],
      ['GS57-618', 'AT', 40, 'D', ''], ['IMS57-50618', 'AT', 40, 'D', ''], ['IMS57-50614', 'AT', 75, 'P', 'Recorrido largo.']] },
    { id: 'jimny-old', marca: 'Suzuki', modelo: 'Jimny SN413 / JB43', anios: '1998–2018', url: B + 'suzuki/suz-55/suspension',
      nota: 'La lista ofrece C57-146 y C57-148 para 1998-2018+, pero Dobinsons sólo los publica para 2018+.', piezas: [
      ['GS57-617', 'AD', null, 'D', 'Dobinsons lo pide con resortes C57-046 o C57-048.'], ['IMS57-50617', 'AD', null, 'L', ''], ['MRA57-A617', 'AD', null, 'L', ''],
      ['GS57-618', 'AT', null, 'D', 'Dobinsons lo pide con resorte C57-053.'], ['IMS57-50618', 'AT', null, 'L', ''], ['PR57-1426', 'EX', null, 'L', ''],
      ['C57-073', 'RT', 75, 'D', 'Del catálogo de resortes de enero 2026; hace pareja con C57-072.']] },
    { id: 'amarok', marca: 'Volkswagen', modelo: 'Amarok', anios: '2010–2020', url: B + 'volkswagen/volk-51/suspension', piezas: [
      ['C63-036', 'RD', 35, 'D', 'Hasta 70 kg de carga extra.'], ['C63-038T', 'RD', null, 'D', 'Sólo V6.'],
      ['GS63-010', 'AD', null, 'D', ''], ['GS63-011', 'AT', null, 'D', '']] },
    { id: 'duster', marca: 'Renault / Dacia', modelo: 'Duster', anios: '2010+', url: B + 'dacia/dac-50/suspension', piezas: [
      ['C52-011', 'RT', 35, 'D', 'Publicado con 35 y 50 mm según la página.'], ['GS52-056', 'AD', null, 'D', ''], ['GS52-057', 'AT', null, 'D', '']] },
    { id: 'tank300', marca: 'GWM', modelo: 'Tank 300', anios: '2021+', url: B + 'great-wall-gwm/gwm-54/suspension', piezas: [
      ['C59-302', 'RD', null, 'D', 'Agregado por Dobinsons en su revisión de agosto 2025.'], ['C59-863', 'RT', 40, 'D', ''],
      ['IMS20-50702', 'AD', null, 'L', ''], ['IMS20-50709', 'AT', null, 'L', '']] },
    { id: 'silverado', marca: 'Chevrolet / GMC', modelo: 'Silverado / Sierra 1500', anios: '2019+', url: B + 'gmc/gmc-12/suspension', piezas: [
      ['C09-072', 'RD', 50, 'D', 'Hasta 60 kg de carga extra.'], ['IMS09-60178', 'AD', null, 'D', ''], ['IMS09-60179', 'AT', null, 'D', ''], ['QR09-583K', 'EX', null, 'P', '']] },
    { id: 'tahoe-1', marca: 'Chevrolet / GMC', modelo: 'Tahoe / Suburban / Yukon', anios: '2007–2014', url: B + 'gmc-chevrolet/gmc-11/suspension', nota: 'Confirma año y si trae Magnaride o suspensión de aire.', piezas: [
      ['C09-040T', 'RD', null, 'L', ''], ['C09-036', 'RT', null, 'P', 'Vehículo y posición inferidos.'],
      ['GS09-170', 'AD', null, 'D', '2007 a 2013.'], ['GS09-176', 'AD', null, 'D', ''], ['GS09-171', 'AT', null, 'L', '']] },
    { id: 'tahoe-2', marca: 'Chevrolet / GMC', modelo: 'Tahoe / Suburban / Yukon', anios: '2015–2020', url: B + 'gmc/gmc-53', nota: 'Dobinsons indica que el kit no aplica con Magnaride o suspensión de aire.', piezas: [
      ['C09-040T', 'RD', null, 'P', 'La lista no indica años.'], ['C09-037', 'RT', null, 'P', '300–400 kg constantes. Vehículo confirmado; posición inferida.'],
      ['GS09-176', 'AD', null, 'D', 'Con Magnaride requiere reprogramar y lo desactiva.'], ['GS09-171', 'AT', null, 'D', '']] },
    { id: 'colorado', marca: 'Chevrolet', modelo: 'Colorado RG', anios: '2012+', url: B + 'holden/hold-62/suspension', piezas: [
      ['C59-354', 'RD', 75, 'D', '70–100 kg de carga extra.'], ['C59-350', 'RD', null, 'L', ''], ['MRA43-A801', 'AT', null, 'L', '']] },
    { id: 'ram1500', marca: 'RAM', modelo: 'RAM 1500', anios: '1994–2008', url: B + 'ineos/dod-18_rear_shock-absorber_ims45-60913-detail', piezas: [
      ['IMS45-60913B', 'AT', null, 'D', 'Dobinsons lo renombró IMS45-60913.']] }
  ].map(v => ({ ...v, piezas: v.piezas.map(([codigo, pos, alza, origen, nota]) => ({ codigo, pos, alza, origen, nota })) }));
  if (typeof module !== 'undefined') module.exports = CATALOGO; else root.CATALOGO = CATALOGO;
})(typeof window !== 'undefined' ? window : globalThis);
