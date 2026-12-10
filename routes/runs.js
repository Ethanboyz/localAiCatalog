"use strict";

const express = require("express");
const router = express.Router();
const Run = require("../models/Run");

/* Display the benchmark catalog */
router.get("/", async (request, response) => {
    try {
        const runs = await Run.find({});
        /* For when the catalog has nothing */
        let catalog = '<p>No benchmarks saved yet.</p>';
        if (runs.length > 0) {
            let rows = "";
            /* Add one table row for each saved benchmark */
            for (const run of runs) {
                const id = run.modelId;
                rows += `<tr>
                    <td><a href="https://huggingface.co/${id}">${id}</a></td>
                    <td>${run.hardware}</td>
                    <td>${run.quantization}</td>
                    <td>${run.tokensPerSecond}</td>
                    <td>${run.notes || ""}</td>
                </tr>`;
            }

            /* Populated table */
            catalog = `<table border="1">
                <tr>
                    <th>Model</th><th>Hardware / runtime</th><th>Quantization</th>
                    <th>Tokens/sec</th><th>Testing notes</th>
                </tr>
                ${rows}
            </table>`;
        }

        const answer = `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Benchmark Catalog | Local AI Benchmarks Catalog</title>
                <link href="https://fonts.googleapis.com/css2?family=Ubuntu&display=swap" rel="stylesheet">
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <h1>Local AI Benchmarks Catalog</h1>
                <p><a href="/models">Find Models</a> | <a href="/runs">Benchmark Catalog</a></p>
                <hr>
                <h2>Benchmark Catalog</h2>
                ${catalog}
                <form action="/runs/clear" method="post"
                    onsubmit="return window.confirm('You are about to clear all benchmarks. Continue?');">
                    <p><input type="submit" value="Clear all benchmarks"></p>
                </form>
            </body>
            </html>`;

        response.send(answer);
    } catch (err) {
        response.status(503).send("The saved benchmark runs could not be retrieved from MongoDB. Try again?");
    }
});

/* Process a benchmark submitted from the model search page */
router.post("/", async (request, response) => {
    /* Reading form fields */
    const fields = request.body;

    const modelId = fields.modelId.trim();
    const hardware = fields.hardware.trim();
    const quantization = fields.quantization.trim();
    const speed = fields.tokensPerSecond.trim();
    const notes = fields.notes.trim();

    /* The only non-string field */
    const tokensPerSecond = Number(speed);

    /* Fetched repos have alphanumerics and some special chars, separated by slashes */
    const validRepo = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;
    /* Check the model ID, required fields, and positive generation speed */
    if (!validRepo.test(modelId) || hardware === "" || quantization === "" || speed === "" ||
        Number.isNaN(tokensPerSecond) || tokensPerSecond <= 0) {
        response.status(400).send(
            "Check your benchmark (choose a model and provide hardware, quantization, and a finite generation speed greater than zero)."
        );
        return;
    }

    try {
        /* Create the benchmark run document */
        await Run.create({
            modelId,
            hardware,
            quantization,
            tokensPerSecond,
            notes
        });
        /* Open the catalog after the db finishes saving */
        response.redirect("/runs");
    } catch (err) {
        response.status(503).send("Failed to save benchmark to MongoDB. Try again?");
    }
});

/* Handle the clear form after the user confirms in the browser */
router.post("/clear", async (request, response) => {
    try {
        await Run.deleteMany({});
        /* Load the catalog again to show it's empty */
        response.redirect("/runs");
    } catch (err) {
        response.status(503).send("MongoDB could not clear the benchmarks. Try again?");
    }
});

module.exports = router;
