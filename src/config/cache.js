const redis = require("redis").default;
const client = new Redis({
  host: process.env.ReDIS_URL,
  port: process.env.port,
  password: process.env.Password
}); 
client.on("connect", (err) => {
  console.log("Redis Client Connected");
});
client.on("error", (err) => {
  console.log("Redis Client Error", err);
});
module.exports = client;