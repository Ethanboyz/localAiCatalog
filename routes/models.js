"use strict";

const express = require("express");
const router = express.Router();

/* Use Hugging Face's API to search with the query keywords and get a few results */
router.get("/", async (request, response) => {
    let search = "GGUF";    /* Good default ig */
    if (typeof request.query.search === "string" && request.query.search.trim() !== "") {
        search = request.query.search.trim();
    }

    try {
        /* Retrieve up to 6 model results from quicksearch */
        /* https://huggingface.co/spaces/huggingface/openapi#tag/repo-search/GET/api/quicksearch */
        const url = `https://huggingface.co/api/quicksearch?q=${search}&limit=6&type=model`;
        const searchResults = await (await fetch(url)).json();

        /* Start the table rows and the model dropdown options */
        const models = searchResults.models;
        let modelRows = "";
        let modelOptions = '<option value="">Choose a model from the above search results</option>';

        /* Each result supplies both a table row and a dropdown option */
        for (const model of models) {
            const id = model.id;
            modelRows += `<tr>
                <td><a href="https://huggingface.co/${id}" target="_blank">${id}</a></td>
            </tr>`;
            modelOptions += `<option value="${id}">${id}</option>`;
        }

        /* Generated rows into a table */
        let results = `<table border="1"><tr><th>Model ID</th></tr>${modelRows}</table>`;
        let benchmarkForm = `<form action="/runs" method="post">
            <p>
                <label for="modelId">Model:</label>
                <select id="modelId" name="modelId" required>${modelOptions}</select>
            </p>
            <p>
                <label for="hardware">Hardware/runtime:</label>
                <input id="hardware" name="hardware" type="text" maxlength="200" required>
            </p>
            <p>
                <label for="quantization">Quantization:</label>
                <input id="quantization" name="quantization" type="text" maxlength="80" required>
            </p>
            <p>
                <label for="tokensPerSecond">Generation (decode) speed (tokens/second):</label>
                <input id="tokensPerSecond" name="tokensPerSecond" type="number" min="0" step="any" required>
            </p>
            <p>
                <label for="notes">Testing notes (optional):</label><br>
                <textarea id="notes" name="notes" rows="4" cols="50" maxlength="2000"></textarea>
            </p>
            <input type="submit" value="Save run">
        </form>`;

        /* In case of an empty table (empty search) */
        if (models.length === 0) {
            results = '<p>No search results were found. Try another search.</p>';
            benchmarkForm = '<p>Search for a model above to record a benchmark.</p>';
        }

        /* Combine the search form, results, and benchmark form into the page */
        const answer = `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Find Models | Local AI Benchmarks Catalog</title>
                <link href="https://fonts.googleapis.com/css2?family=Ubuntu&display=swap" rel="stylesheet">
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <h1>Local AI Benchmarks Catalog</h1>
                <p><a href="/models">Find Models</a> | <a href="/runs">Benchmark Catalog</a></p>
                <hr>
                <h2>Find a Model</h2>
                <p>Search Hugging Face by model or repository name (i.e. "gemma-4").</p>
                <form action="/models" method="get">
                    <p>
                        <label for="search">Model search:</label>
                        <input id="search" name="search" type="text" value="${search}" required>
                        <input type="submit" value="Search models">
                    </p>
                </form>
                ${results}
                <h2>Record a Benchmark</h2>
                <p>Enter a measurement from a model you tested locally.</p>
                ${benchmarkForm}
            </body>
            </html>`;

        response.send(answer);
    } catch (err) {
        response.status(502).send("Unable to reach Hugging Face. Try again later?");
    }
});

module.exports = router;
