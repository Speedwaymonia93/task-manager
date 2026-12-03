// Entry point. The commented example below shows how Node can serve HTTP directly.
// WITHOUT EXPRESS

// import { createServer } from "node:http";

// const PORT = Number(process.env.PORT) || 3000;

// const server = createServer((req, res) => {
//   if (req.method === "GET" && req.url === "/health") {
//     res.statusCode = 200;
//     res.setHeader("Content-Type", "application/json");

//     res.end(JSON.stringify({
//       status: "ok",
//     }));

//     return;
//   }

//   res.statusCode = 404;
//   res.setHeader("Content-Type", "application/json");

//   res.end(JSON.stringify({
//     error: "Not found",
//   }));
// });

// server.listen(PORT, "0.0.0.0", () => {
//   console.log(`Server running on port ${PORT}`);
// });

// WITH EXPRESS
// Load the configured Express app. Node uses the .js path after TypeScript emits JavaScript.
import { app } from "./app.js";

// Environment variables are strings. Convert PORT to a number and fall back to 3000 if the result is falsy.
const PORT = Number(process.env.PORT) || 3000;

// Listen on all IPv4 interfaces. The callback runs when the HTTP server is listening.
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
