import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import jwt from "jsonwebtoken";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";
import { initDb } from "./db.js";
import { config } from "./config/index.js";
import authRoutes from "./routes/authRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

try {
  await initDb();
} catch (err) {
  console.error("Database initialization failed:", err);
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is live! Use /graphql or /api/auth.");
});

app.use("/api/auth", authRoutes);

// Mount GraphQL at /graphql (or "/" if you want it at the root URL)
app.use(
  "/graphql",
  expressMiddleware(server, {
    context: async ({ req }) => {
      const authHeader = req.headers.authorization || "";
      const [scheme, token] = authHeader.trim().split(/\s+/);

      if (scheme?.toLowerCase() === "bearer" && token) {
        try {
          const user = jwt.verify(token, config.jwtSecret);
          return { user };
        } catch {
          return { user: null };
        }
      }
      return { user: null };
    },
  }),
);

app.use(errorHandler);

// Only listen on a port during local development
if (!config.isProduction) {
  app.listen(config.port, () => {
    console.log(`Server ready at http://localhost:${config.port}`);
    console.log(`GraphQL ready at http://localhost:${config.port}/graphql`);
  });
}
// const { url } = await startStandaloneServer(server, {
//   listen: { port: Number(process.env.PORT) || 4000 },
//   context: async ({ req }) => {
//     const authHeader = req.headers.authorization || "";
//     const token = authHeader.replace("Bearer ", "").trim();
//     console.log("auth header:", authHeader);

//     if (token) {
//       try {
//         const user = jwt.verify(token, process.env.JWT_SECRET);
//         console.log("user:", user);
//         return { user };
//       } catch {
//         return { user: null };
//       }
//     }
//     return { user: null };
//   },
// });

// Export the Express app for Vercel
export default app;
