const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/fetchCityBikes", FetchCityBikes);
router.get("/fetchOpenMeteo", FetchOpenMeteo);

module.exports = router;

async function FetchCityBikes(req, res) {
  try {
    const response = await axios.get(
      "https://api.citybik.es/v2/networks/villo",
    );

    const data = await response.data.network.stations;

    return res.status(200).json(data.slice(0, 50));
  } catch (e) {
    return res
      .status(400)
      .json({ message: "error FetchCityBikes : " + e.message });
  }
}

async function FetchOpenMeteo(req, res) {
  try {
    const response = await axios.get(
      "https://api.open-meteo.com/v1/forecast?latitude=50.8503&longitude=4.3517&current_weather=true&timezone=Europe/Brussels",
    );

    const data = await response.data;

    return res.status(200).json(data);
  } catch (e) {
    return res
      .status(400)
      .json({ message: "error FetchOpenMeteo : " + e.message });
  }
}
