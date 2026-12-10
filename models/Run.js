"use strict";
const mongoose = require("mongoose");

/* Benchmarks (stored runs) */
const runsSchema = new mongoose.Schema({
    modelId: {
        type: String,
        required: true
    },
    hardware: {
        type: String,
        required: true
    },
    quantization: {
        type: String,
        required: true
    },
    tokensPerSecond: {
        type: Number,
        required: true
    },
    notes: {
        type: String,
        required: false
    }
});

const Run = mongoose.model("Run", runsSchema);
module.exports = Run;
