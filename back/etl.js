require("dotenv").config();
const cron = require("node-cron");
const axios = require("axios");

async function GetCityBikes() {
  try {
    const response = await axios.get(
      "https://api.citybik.es/v2/networks/villo",
    );

    const data = await response.data.network.stations;

    return data.slice(0, 50);
  } catch (e) {
    return "error GetCityBikes : " + e;
  }
}

async function GetOpenMeteo() {
  try {
    const response = await axios.get(
      "https://api.open-meteo.com/v1/forecast?latitude=50.8503&longitude=4.3517&current_weather=true&timezone=Europe/Brussels",
    );

    const data = await response.data;

    return data;
  } catch (e) {
    return "error GetCityBikes : " + e;
  }
}

async function Main() {
  try {
    const [brutBikes, brutMeteo] = await Promise.all([
      GetCityBikes(),
      GetOpenMeteo(),
    ]);

    const response = await axios.post(
      `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/add`,
      { brutBikes: brutBikes, brutMeteo: brutMeteo },
    );

    return response.data;
  } catch (e) {
    return "error " + e;
  }
}

(async () => {
  console.log(await Main());
})();

cron.schedule("*/10 * * * *", async () => {
  console.log(await Main());
});
