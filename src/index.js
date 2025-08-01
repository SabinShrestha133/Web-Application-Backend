import express from "express";
import bodyParser from "body-parser";
import { db } from "./database/index.js";
import { userRouter } from "./route/index.js";
import { authRouter } from "./route/index.js";
import dotenv from "dotenv";
import { authenticateToken } from "./middleware/token-middleware.js";
import router from "./route/uploadRoutes.js";
import { createUploadsFolder } from "./security/helper.js";
import cors from "cors"
import { appointmentRouter } from "./route/index.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",  // Frontend URL
  credentials: true                // If you're using cookies or tokens
}));



app.use(bodyParser.json());
// app.use(authenticateToken);
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/file", router);
app.use("/api/appointments", appointmentRouter);
createUploadsFolder();
app.listen(4000, async function () {
  console.log("Project running on port 4000");
  await db();
});


// import express from "express";
// import bodyParser from "body-parser";
// import cors from "cors"; // ✅ Import cors
// import { db } from "./database/index.js";
// import { userRouter } from "./route/index.js";
// import { authRouter } from "./route/index.js";
// import dotenv from "dotenv";
// import { authenticateToken } from "./middleware/token-middleware.js";
// import router from "./route/uploadRoutes.js";
// import { createUploadsFolder } from "./security/helper.js";

// dotenv.config();

// const app = express();
// const port = process.env.PORT || 4000;

// // ✅ Enable CORS for frontend origin
// app.use(cors({
//   origin: "http://localhost:5173",  // Frontend URL
//   credentials: true                // If you're using cookies or tokens
// }));

// app.use(bodyParser.json());

// // ✅ Routes that don't require auth
// app.use("/api/auth", authRouter);

// // ✅ Token middleware only after auth routes
// app.use(authenticateToken);

// // ✅ Protected routes
// app.use("/api/users", userRouter);
// app.use("/api/file", router);

// createUploadsFolder();

// app.listen(port, () => {
//   console.log(project running on port ${port});
//   db();
// });