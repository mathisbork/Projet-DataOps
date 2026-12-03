import axios from "axios";
import "dotenv/config";

async function GetCityBikes() {
  try {
    const response = await axios.get(
      "https://api.citybik.es/v2/networks/villo",
    );

    const data = await response.data.network;

    return data;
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
    const bikes = await GetCityBikes();
    // console.log(bikes);
    const brutMeteo = await GetOpenMeteo();

    console.log(brutMeteo);

    const response = await axios.post(
      `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/api/meteo/add`,
      { brutMeteo: brutMeteo },
    );

    console.log("ok");

    console.log(response);
  } catch (e) {
    return e;
  }
}

Main();
