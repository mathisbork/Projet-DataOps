require("dotenv").config();
const axios = require("axios");

test(`Verif des positions des stations`, async () => {
  const nowhereStations = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-nowhere-stations`,
  );

  expect(nowhereStations.data.count).toBe(0);
});

test(`Verif des temperatures`, async () => {
  const crazyTemps = await axios.get(
    `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/get-crazy-temps`,
  );

  expect(crazyTemps.data.count).toBe(0);
});
