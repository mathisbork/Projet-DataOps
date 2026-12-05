require("dotenv").config();
const cron = require("node-cron");
const axios = require("axios");

async function Main() {
  try {
    const [brutBikes, brutMeteo] = await Promise.all([
      await axios.get(
        `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/ext/fetchCityBikes`,
      ),
      await axios.get(
        `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/ext/fetchOpenMeteo`,
      ),
    ]);

    const response = await axios.post(
      `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/bikes/add`,
      { brutBikes: brutBikes.data, brutMeteo: brutMeteo.data },
    );

    return response.data;
  } catch (e) {
    return "error " + e.message;
  }
}

(async () => {
  console.log(await Main());
})();

cron.schedule("*/10 * * * *", async () => {
  console.log(await Main());
});
