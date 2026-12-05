require("dotenv").config({ quiet: true });
const axios = require("axios");

test(`Verif des positions des stations`, async () => {
  const stations = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-stations`,
  );

  const countNoWhereStations = stations.data.result.filter(
    (s) => s.latitude == null && s.longitude == null,
  ).length;

  expect(countNoWhereStations).toBe(0);
});

test(`Verif des temperatures`, async () => {
  const historiqueDispo = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-historique-dispos`,
  );

  const countCrazyTemps = historiqueDispo.data.result.filter(
    (s) =>
      s.temperatureActuelle == null ||
      s.temperatureActuelle < -20 ||
      s.temperatureActuelle > 50,
  ).length;

  expect(countCrazyTemps).toBe(0);
});

test(`Verif de l'indempotence`, async () => {
  const [brutBikes, brutMeteo] = await Promise.all([
    await axios.get(
      `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/ext/fetchaaaCityBikes`,
    ),
    await axios.get(
      `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/ext/fetchOpenMeteo`,
    ),
  ]);

  await axios.post(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/add`,
    { brutBikes: brutBikes.data, brutMeteo: brutMeteo.data },
  );

  const stations1 = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-stations`,
  );

  await axios.post(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/add`,
    { brutBikes: brutBikes.data, brutMeteo: brutMeteo.data },
  );

  const stations2 = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-stations`,
  );

  expect(stations1.data.result.count).toBe(stations2.data.result.count);
});
