"use strict";

const express = require("express");
const app = express();
const path = require("path");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");

require("dotenv").config({ path: path.resolve(__dirname, ".env") });
/* Read the port supplied by the environment or .env to listen */
const portNumber = process.env.PORT;

const models = require("./routes/models");
const runs = require("./routes/runs");

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.resolve(__dirname, "css")));
app.use("/models", models);
app.use("/runs", runs);

/* Model search page as the starting page */
app.get("/", (request, response) => {
    response.redirect("/models");
});

/* For bad routes */
app.use((request, response) => {
    response.status(404).send("The requested page could not be found.");
});

/* Connect before accepting requests so submitted benchmarks can be saved. */
(async () => {
    /* Stop startup if no database connection string was provided */
    if (!process.env.MONGO_CONNECTION_STRING) {
        console.error("MONGO_CONNECTION_STRING is not set in .env or environment.");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        app.listen(portNumber);
        console.log("Press Ctrl+C to stop the server.");
    } catch (err) {
        console.error("Could not connect to MongoDB. Check MONGO_CONNECTION_STRING and network access?");
        process.exit(1);
    }
})();
